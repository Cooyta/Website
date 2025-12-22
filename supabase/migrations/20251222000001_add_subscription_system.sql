-- Migration: Add subscription plans and user subscriptions
-- Date: 2025-12-22 00:00:01
-- Description: Implements paid features with Free/Pro/Enterprise tiers

-- Create subscription plans table
CREATE TABLE subscription_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(50) NOT NULL UNIQUE,
  display_name VARCHAR(100) NOT NULL,
  description TEXT,
  price_monthly DECIMAL(10,2) NOT NULL DEFAULT 0,
  price_yearly DECIMAL(10,2) NOT NULL DEFAULT 0,
  features JSONB NOT NULL DEFAULT '{}',
  max_products INTEGER,
  max_storage_gb INTEGER DEFAULT 5,
  analytics_level VARCHAR(20) DEFAULT 'basic',
  support_level VARCHAR(20) DEFAULT 'community',
  custom_domain BOOLEAN DEFAULT FALSE,
  api_access BOOLEAN DEFAULT FALSE,
  team_accounts INTEGER DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_active BOOLEAN DEFAULT TRUE
);

-- Create user subscriptions table
CREATE TABLE user_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  plan_id UUID NOT NULL REFERENCES subscription_plans(id),
  stripe_subscription_id VARCHAR(255) UNIQUE,
  status VARCHAR(20) NOT NULL DEFAULT 'active', -- active, canceled, past_due, incomplete
  current_period_start TIMESTAMP WITH TIME ZONE,
  current_period_end TIMESTAMP WITH TIME ZONE,
  cancel_at_period_end BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, plan_id)
);

-- Create subscription features table for granular feature access
CREATE TABLE subscription_features (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID NOT NULL REFERENCES subscription_plans(id) ON DELETE CASCADE,
  feature_key VARCHAR(100) NOT NULL,
  feature_value JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(plan_id, feature_key)
);

-- Insert default subscription plans
INSERT INTO subscription_plans (name, display_name, description, price_monthly, price_yearly, features, max_products, max_storage_gb, analytics_level, support_level, custom_domain, api_access, team_accounts) VALUES
('free', 'Free', 'Perfect for getting started with basic marketplace features', 0, 0, '["basic_products", "community_support", "basic_analytics"]', 50, 5, 'basic', 'community', FALSE, FALSE, 1),
('pro', 'Pro Seller', 'Advanced features for serious sellers and growing businesses', 29.99, 299.99, '["unlimited_products", "advanced_analytics", "priority_support", "promotion_credits", "bulk_operations", "custom_seo"]', NULL, 50, 'advanced', 'priority', FALSE, TRUE, 1),
('enterprise', 'Enterprise', 'Complete solution for large businesses and marketplaces', 99.99, 999.99, '["all_features", "dedicated_manager", "custom_integrations", "white_label", "advanced_security", "sla_guarantee", "custom_development"]', NULL, 500, 'enterprise', 'dedicated', TRUE, TRUE, 10);

-- Insert subscription features for granular control
INSERT INTO subscription_features (plan_id, feature_key, feature_value) VALUES
-- Free plan features
((SELECT id FROM subscription_plans WHERE name = 'free'), 'max_products', '50'),
((SELECT id FROM subscription_plans WHERE name = 'free'), 'storage_gb', '5'),
((SELECT id FROM subscription_plans WHERE name = 'free'), 'analytics_dashboard', 'true'),
((SELECT id FROM subscription_plans WHERE name = 'free'), 'basic_support', 'true'),
((SELECT id FROM subscription_plans WHERE name = 'free'), 'community_forum', 'true'),

-- Pro plan features
((SELECT id FROM subscription_plans WHERE name = 'pro'), 'unlimited_products', 'true'),
((SELECT id FROM subscription_plans WHERE name = 'pro'), 'storage_gb', '50'),
((SELECT id FROM subscription_plans WHERE name = 'pro'), 'advanced_analytics', 'true'),
((SELECT id FROM subscription_plans WHERE name = 'pro'), 'priority_support', 'true'),
((SELECT id FROM subscription_plans WHERE name = 'pro'), 'api_access', 'true'),
((SELECT id FROM subscription_plans WHERE name = 'pro'), 'promotion_credits', '100'),
((SELECT id FROM subscription_plans WHERE name = 'pro'), 'bulk_operations', 'true'),
((SELECT id FROM subscription_plans WHERE name = 'pro'), 'custom_seo', 'true'),

-- Enterprise plan features
((SELECT id FROM subscription_plans WHERE name = 'enterprise'), 'unlimited_products', 'true'),
((SELECT id FROM subscription_plans WHERE name = 'enterprise'), 'storage_gb', '500'),
((SELECT id FROM subscription_plans WHERE name = 'enterprise'), 'enterprise_analytics', 'true'),
((SELECT id FROM subscription_plans WHERE name = 'enterprise'), 'dedicated_support', 'true'),
((SELECT id FROM subscription_plans WHERE name = 'enterprise'), 'white_label', 'true'),
((SELECT id FROM subscription_plans WHERE name = 'enterprise'), 'custom_integrations', 'true'),
((SELECT id FROM subscription_plans WHERE name = 'enterprise'), 'advanced_security', 'true'),
((SELECT id FROM subscription_plans WHERE name = 'enterprise'), 'sla_guarantee', 'true'),
((SELECT id FROM subscription_plans WHERE name = 'enterprise'), 'custom_development', 'true'),
((SELECT id FROM subscription_plans WHERE name = 'enterprise'), 'team_accounts', '10');

-- Add RLS policies
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_features ENABLE ROW LEVEL SECURITY;

-- Policies for subscription_plans (public read)
CREATE POLICY "subscription_plans_public_read" ON subscription_plans
  FOR SELECT USING (is_active = true);

-- Policies for user_subscriptions
CREATE POLICY "user_subscriptions_read_own" ON user_subscriptions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "user_subscriptions_admin_read" ON user_subscriptions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Policies for subscription_features (public read for active plans)
CREATE POLICY "subscription_features_public_read" ON subscription_features
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM subscription_plans
      WHERE subscription_plans.id = subscription_features.plan_id
      AND subscription_plans.is_active = true
    )
  );

-- Create indexes for performance
CREATE INDEX idx_user_subscriptions_user_id ON user_subscriptions(user_id);
CREATE INDEX idx_user_subscriptions_status ON user_subscriptions(status);
CREATE INDEX idx_subscription_features_plan_id ON subscription_features(plan_id);
CREATE INDEX idx_subscription_features_feature_key ON subscription_features(feature_key);

-- Add trigger to update updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_subscription_plans_updated_at
  BEFORE UPDATE ON subscription_plans
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_subscriptions_updated_at
  BEFORE UPDATE ON user_subscriptions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create RPC functions for subscription management
CREATE OR REPLACE FUNCTION get_user_subscription_plan(user_id_param UUID)
RETURNS TABLE (
  plan_id UUID,
  plan_name VARCHAR(50),
  plan_display_name VARCHAR(100),
  status VARCHAR(20),
  current_period_end TIMESTAMP WITH TIME ZONE,
  features JSONB
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    sp.id,
    sp.name,
    sp.display_name,
    us.status,
    us.current_period_end,
    sp.features
  FROM user_subscriptions us
  JOIN subscription_plans sp ON us.plan_id = sp.id
  WHERE us.user_id = user_id_param
  AND us.status = 'active'
  AND sp.is_active = true
  ORDER BY us.created_at DESC
  LIMIT 1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if user has feature access
CREATE OR REPLACE FUNCTION user_has_feature_access(user_id_param UUID, feature_key_param VARCHAR)
RETURNS BOOLEAN AS $$
DECLARE
  has_access BOOLEAN := FALSE;
BEGIN
  -- Check if user has an active subscription with the feature
  SELECT EXISTS(
    SELECT 1
    FROM user_subscriptions us
    JOIN subscription_features sf ON us.plan_id = sf.plan_id
    WHERE us.user_id = user_id_param
    AND us.status = 'active'
    AND sf.feature_key = feature_key_param
    AND sf.feature_value::text = 'true'
  ) INTO has_access;

  -- If no active subscription, check if it's a free feature
  IF NOT has_access THEN
    SELECT EXISTS(
      SELECT 1
      FROM subscription_plans sp
      JOIN subscription_features sf ON sp.id = sf.plan_id
      WHERE sp.name = 'free'
      AND sf.feature_key = feature_key_param
      AND sf.feature_value::text = 'true'
    ) INTO has_access;
  END IF;

  RETURN has_access;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get user's current plan limits
CREATE OR REPLACE FUNCTION get_user_plan_limits(user_id_param UUID)
RETURNS TABLE (
  max_products INTEGER,
  storage_gb INTEGER,
  analytics_level VARCHAR(20)
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    sp.max_products,
    sp.max_storage_gb,
    sp.analytics_level
  FROM user_subscriptions us
  JOIN subscription_plans sp ON us.plan_id = sp.id
  WHERE us.user_id = user_id_param
  AND us.status = 'active'
  AND sp.is_active = true
  ORDER BY us.created_at DESC
  LIMIT 1;

  -- If no active subscription, return free plan limits
  IF NOT FOUND THEN
    RETURN QUERY
    SELECT
      sp.max_products,
      sp.max_storage_gb,
      sp.analytics_level
    FROM subscription_plans sp
    WHERE sp.name = 'free'
    AND sp.is_active = true;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;