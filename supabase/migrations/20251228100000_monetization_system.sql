-- Monetization System
-- Featured listings, ads, subscriptions, wallet, and payment infrastructure

-- ============================================================================
-- WALLET & BALANCE SYSTEM
-- ============================================================================

CREATE TABLE IF NOT EXISTS wallets (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    balance numeric(12, 2) DEFAULT 0.00,
    pending_balance numeric(12, 2) DEFAULT 0.00, -- From sales not yet cleared
    currency text DEFAULT 'USD',
    is_active boolean DEFAULT true,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    UNIQUE(user_id)
);

CREATE INDEX IF NOT EXISTS idx_wallets_user ON wallets(user_id);

-- Wallet transactions
CREATE TABLE IF NOT EXISTS wallet_transactions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    wallet_id uuid NOT NULL REFERENCES wallets(id) ON DELETE CASCADE,
    type text NOT NULL, -- 'credit', 'debit', 'hold', 'release'
    amount numeric(12, 2) NOT NULL,
    balance_after numeric(12, 2) NOT NULL,
    description text,
    reference_type text, -- 'order', 'payout', 'refund', 'ad_spend', 'subscription', 'featured_listing'
    reference_id uuid,
    status text DEFAULT 'completed', -- 'pending', 'completed', 'failed', 'reversed'
    metadata jsonb DEFAULT '{}',
    created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_wallet_tx_wallet ON wallet_transactions(wallet_id);
CREATE INDEX IF NOT EXISTS idx_wallet_tx_created ON wallet_transactions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_wallet_tx_type ON wallet_transactions(type);
CREATE INDEX IF NOT EXISTS idx_wallet_tx_reference ON wallet_transactions(reference_type, reference_id);

-- ============================================================================
-- PAYOUT SYSTEM
-- ============================================================================

CREATE TABLE IF NOT EXISTS payout_methods (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    type text NOT NULL, -- 'bank_account', 'paypal', 'stripe'
    details jsonb NOT NULL DEFAULT '{}', -- Encrypted/masked details
    is_default boolean DEFAULT false,
    is_verified boolean DEFAULT false,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_payout_methods_user ON payout_methods(user_id);

CREATE TABLE IF NOT EXISTS payouts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    wallet_id uuid NOT NULL REFERENCES wallets(id) ON DELETE CASCADE,
    payout_method_id uuid REFERENCES payout_methods(id) ON DELETE SET NULL,
    amount numeric(12, 2) NOT NULL,
    currency text DEFAULT 'USD',
    status text DEFAULT 'pending', -- 'pending', 'processing', 'completed', 'failed', 'cancelled'
    processed_at timestamptz,
    failure_reason text,
    transaction_reference text, -- External payment reference
    metadata jsonb DEFAULT '{}',
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_payouts_user ON payouts(user_id);
CREATE INDEX IF NOT EXISTS idx_payouts_status ON payouts(status);
CREATE INDEX IF NOT EXISTS idx_payouts_created ON payouts(created_at DESC);

-- ============================================================================
-- SUBSCRIPTIONS
-- ============================================================================

-- Subscription plans
CREATE TABLE IF NOT EXISTS subscription_plans (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    slug text UNIQUE NOT NULL,
    description text,
    features jsonb DEFAULT '[]', -- Array of feature strings
    price_monthly numeric(10, 2) NOT NULL,
    price_yearly numeric(10, 2), -- Discounted yearly price
    currency text DEFAULT 'USD',
    limits jsonb DEFAULT '{}', -- e.g., { "listings": 100, "featured_per_month": 5 }
    is_active boolean DEFAULT true,
    display_order integer DEFAULT 0,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- User subscriptions
CREATE TABLE IF NOT EXISTS user_subscriptions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    plan_id uuid NOT NULL REFERENCES subscription_plans(id),
    status text DEFAULT 'active', -- 'active', 'paused', 'cancelled', 'expired', 'trial'
    billing_period text DEFAULT 'monthly', -- 'monthly', 'yearly'
    current_period_start timestamptz NOT NULL DEFAULT now(),
    current_period_end timestamptz NOT NULL,
    trial_end timestamptz,
    cancelled_at timestamptz,
    cancel_at_period_end boolean DEFAULT false,
    payment_method_id text, -- Stripe/external payment method ID
    stripe_subscription_id text,
    metadata jsonb DEFAULT '{}',
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    UNIQUE(user_id) -- One active subscription per user
);

CREATE INDEX IF NOT EXISTS idx_user_subscriptions_user ON user_subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_status ON user_subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_period_end ON user_subscriptions(current_period_end);

-- Subscription invoices
CREATE TABLE IF NOT EXISTS subscription_invoices (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    subscription_id uuid NOT NULL REFERENCES user_subscriptions(id) ON DELETE CASCADE,
    user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    amount numeric(10, 2) NOT NULL,
    currency text DEFAULT 'USD',
    status text DEFAULT 'pending', -- 'pending', 'paid', 'failed', 'refunded'
    stripe_invoice_id text,
    paid_at timestamptz,
    due_date timestamptz,
    created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_subscription_invoices_subscription ON subscription_invoices(subscription_id);
CREATE INDEX IF NOT EXISTS idx_subscription_invoices_user ON subscription_invoices(user_id);

-- ============================================================================
-- FEATURED LISTINGS
-- ============================================================================

CREATE TABLE IF NOT EXISTS featured_listing_packages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    description text,
    duration_days integer NOT NULL,
    price numeric(10, 2) NOT NULL,
    currency text DEFAULT 'USD',
    boost_multiplier numeric(3, 2) DEFAULT 1.5, -- How much to boost in search
    placement_types jsonb DEFAULT '["search", "category", "home"]',
    is_active boolean DEFAULT true,
    display_order integer DEFAULT 0,
    created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS featured_listings (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id uuid REFERENCES products(id) ON DELETE CASCADE,
    auction_id uuid REFERENCES auctions(id) ON DELETE CASCADE,
    service_id uuid REFERENCES services(id) ON DELETE SET NULL,
    user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    package_id uuid NOT NULL REFERENCES featured_listing_packages(id),
    placement_type text DEFAULT 'search', -- 'search', 'category', 'home', 'sidebar'
    start_date timestamptz NOT NULL DEFAULT now(),
    end_date timestamptz NOT NULL,
    impressions integer DEFAULT 0,
    clicks integer DEFAULT 0,
    status text DEFAULT 'active', -- 'pending', 'active', 'paused', 'expired', 'cancelled'
    amount_paid numeric(10, 2) NOT NULL,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    -- Ensure at least one listing type is set
    CONSTRAINT featured_listing_type CHECK (
        product_id IS NOT NULL OR auction_id IS NOT NULL OR service_id IS NOT NULL
    )
);

CREATE INDEX IF NOT EXISTS idx_featured_listings_product ON featured_listings(product_id);
CREATE INDEX IF NOT EXISTS idx_featured_listings_auction ON featured_listings(auction_id);
CREATE INDEX IF NOT EXISTS idx_featured_listings_user ON featured_listings(user_id);
CREATE INDEX IF NOT EXISTS idx_featured_listings_status ON featured_listings(status, end_date);
CREATE INDEX IF NOT EXISTS idx_featured_listings_placement ON featured_listings(placement_type, status);

-- ============================================================================
-- ADVERTISING SYSTEM
-- ============================================================================

CREATE TABLE IF NOT EXISTS ad_campaigns (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    advertiser_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    name text NOT NULL,
    type text NOT NULL, -- 'banner', 'sidebar', 'sponsored_product', 'category_takeover'
    status text DEFAULT 'draft', -- 'draft', 'pending_review', 'active', 'paused', 'completed', 'rejected'
    budget_total numeric(12, 2) NOT NULL,
    budget_daily numeric(10, 2),
    budget_spent numeric(12, 2) DEFAULT 0,
    bid_type text DEFAULT 'cpc', -- 'cpc', 'cpm', 'cpa'
    bid_amount numeric(10, 4) NOT NULL,
    start_date timestamptz,
    end_date timestamptz,
    targeting jsonb DEFAULT '{}', -- { categories: [], locations: [], demographics: {} }
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ad_campaigns_advertiser ON ad_campaigns(advertiser_id);
CREATE INDEX IF NOT EXISTS idx_ad_campaigns_status ON ad_campaigns(status);
CREATE INDEX IF NOT EXISTS idx_ad_campaigns_dates ON ad_campaigns(start_date, end_date);

CREATE TABLE IF NOT EXISTS ad_creatives (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id uuid NOT NULL REFERENCES ad_campaigns(id) ON DELETE CASCADE,
    name text NOT NULL,
    type text NOT NULL, -- 'image', 'text', 'product'
    content jsonb NOT NULL, -- { image_url, headline, description, cta_text, destination_url }
    dimensions text, -- e.g., '728x90', '300x250'
    status text DEFAULT 'active', -- 'active', 'paused', 'rejected'
    rejection_reason text,
    created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ad_creatives_campaign ON ad_creatives(campaign_id);

CREATE TABLE IF NOT EXISTS ad_placements (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    slug text UNIQUE NOT NULL,
    description text,
    dimensions text NOT NULL, -- e.g., '728x90'
    location text NOT NULL, -- 'homepage_banner', 'sidebar', 'category_header'
    price_cpm numeric(10, 4), -- Cost per 1000 impressions
    is_active boolean DEFAULT true,
    created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ad_impressions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    creative_id uuid NOT NULL REFERENCES ad_creatives(id) ON DELETE CASCADE,
    campaign_id uuid NOT NULL REFERENCES ad_campaigns(id) ON DELETE CASCADE,
    placement_id uuid REFERENCES ad_placements(id) ON DELETE SET NULL,
    session_id text,
    user_id_hash text,
    page_url text,
    device_type text,
    cost numeric(10, 6), -- Actual cost of this impression
    clicked boolean DEFAULT false,
    click_time timestamptz,
    created_at timestamptz DEFAULT now()
);

-- Partitioned index for high-volume table
CREATE INDEX IF NOT EXISTS idx_ad_impressions_campaign ON ad_impressions(campaign_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ad_impressions_creative ON ad_impressions(creative_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ad_impressions_date ON ad_impressions(created_at DESC);

-- ============================================================================
-- TRANSACTION LOGS (FRAUD PROTECTION)
-- ============================================================================

CREATE TABLE IF NOT EXISTS payment_transactions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    type text NOT NULL, -- 'purchase', 'subscription', 'featured_listing', 'ad_spend', 'payout'
    amount numeric(12, 2) NOT NULL,
    currency text DEFAULT 'USD',
    status text DEFAULT 'pending', -- 'pending', 'processing', 'completed', 'failed', 'refunded', 'disputed'
    payment_method text, -- 'card', 'wallet', 'paypal'
    payment_provider text, -- 'stripe', 'paypal', 'internal'
    external_transaction_id text,
    reference_type text, -- 'order', 'subscription', 'featured_listing', 'ad_campaign'
    reference_id uuid,
    ip_address inet,
    user_agent text,
    fraud_score numeric(5, 2),
    fraud_flags jsonb DEFAULT '[]',
    metadata jsonb DEFAULT '{}',
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_payment_tx_user ON payment_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_payment_tx_status ON payment_transactions(status);
CREATE INDEX IF NOT EXISTS idx_payment_tx_type ON payment_transactions(type);
CREATE INDEX IF NOT EXISTS idx_payment_tx_external ON payment_transactions(external_transaction_id);
CREATE INDEX IF NOT EXISTS idx_payment_tx_reference ON payment_transactions(reference_type, reference_id);

-- ============================================================================
-- HELPER FUNCTIONS
-- ============================================================================

-- Create wallet for new user
CREATE OR REPLACE FUNCTION create_user_wallet()
RETURNS trigger AS $$
BEGIN
    INSERT INTO wallets (user_id, currency)
    VALUES (NEW.id, 'USD')
    ON CONFLICT (user_id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_create_wallet ON profiles;
CREATE TRIGGER trg_create_wallet
    AFTER INSERT ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION create_user_wallet();

-- Process wallet transaction
CREATE OR REPLACE FUNCTION process_wallet_transaction(
    p_user_id uuid,
    p_type text,
    p_amount numeric,
    p_description text,
    p_reference_type text DEFAULT NULL,
    p_reference_id uuid DEFAULT NULL
)
RETURNS jsonb AS $$
DECLARE
    v_wallet_id uuid;
    v_current_balance numeric;
    v_new_balance numeric;
    v_tx_id uuid;
BEGIN
    -- Get or create wallet
    SELECT id, balance INTO v_wallet_id, v_current_balance
    FROM wallets
    WHERE user_id = p_user_id
    FOR UPDATE;
    
    IF v_wallet_id IS NULL THEN
        INSERT INTO wallets (user_id)
        VALUES (p_user_id)
        RETURNING id, balance INTO v_wallet_id, v_current_balance;
    END IF;
    
    -- Calculate new balance
    IF p_type = 'credit' THEN
        v_new_balance := v_current_balance + p_amount;
    ELSIF p_type = 'debit' THEN
        IF v_current_balance < p_amount THEN
            RETURN jsonb_build_object('success', false, 'error', 'Insufficient balance');
        END IF;
        v_new_balance := v_current_balance - p_amount;
    ELSE
        RETURN jsonb_build_object('success', false, 'error', 'Invalid transaction type');
    END IF;
    
    -- Update wallet
    UPDATE wallets
    SET balance = v_new_balance, updated_at = now()
    WHERE id = v_wallet_id;
    
    -- Create transaction record
    INSERT INTO wallet_transactions (
        wallet_id, type, amount, balance_after, description, reference_type, reference_id
    )
    VALUES (
        v_wallet_id, p_type, p_amount, v_new_balance, p_description, p_reference_type, p_reference_id
    )
    RETURNING id INTO v_tx_id;
    
    RETURN jsonb_build_object(
        'success', true,
        'transaction_id', v_tx_id,
        'new_balance', v_new_balance
    );
END;
$$ LANGUAGE plpgsql;

-- Check subscription status
CREATE OR REPLACE FUNCTION get_user_subscription_status(p_user_id uuid)
RETURNS jsonb AS $$
DECLARE
    v_subscription record;
    v_plan record;
BEGIN
    SELECT * INTO v_subscription
    FROM user_subscriptions
    WHERE user_id = p_user_id
    AND status IN ('active', 'trial');
    
    IF v_subscription IS NULL THEN
        RETURN jsonb_build_object(
            'has_subscription', false,
            'plan', null,
            'features', '[]'::jsonb,
            'limits', '{}'::jsonb
        );
    END IF;
    
    SELECT * INTO v_plan
    FROM subscription_plans
    WHERE id = v_subscription.plan_id;
    
    RETURN jsonb_build_object(
        'has_subscription', true,
        'plan', jsonb_build_object(
            'id', v_plan.id,
            'name', v_plan.name,
            'slug', v_plan.slug
        ),
        'status', v_subscription.status,
        'current_period_end', v_subscription.current_period_end,
        'cancel_at_period_end', v_subscription.cancel_at_period_end,
        'features', v_plan.features,
        'limits', v_plan.limits
    );
END;
$$ LANGUAGE plpgsql STABLE;

-- Get active featured listings for display
CREATE OR REPLACE FUNCTION get_featured_listings(
    p_placement_type text DEFAULT 'search',
    p_category_path text DEFAULT NULL,
    p_limit integer DEFAULT 10
)
RETURNS TABLE (
    id uuid,
    product_id uuid,
    auction_id uuid,
    service_id uuid,
    boost_multiplier numeric
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        fl.id,
        fl.product_id,
        fl.auction_id,
        fl.service_id,
        flp.boost_multiplier
    FROM featured_listings fl
    JOIN featured_listing_packages flp ON fl.package_id = flp.id
    WHERE fl.status = 'active'
    AND fl.placement_type = p_placement_type
    AND now() BETWEEN fl.start_date AND fl.end_date
    ORDER BY flp.boost_multiplier DESC, RANDOM()
    LIMIT p_limit;
END;
$$ LANGUAGE plpgsql STABLE;

-- Update featured listing impressions
CREATE OR REPLACE FUNCTION record_featured_impression(p_featured_id uuid, p_clicked boolean DEFAULT false)
RETURNS void AS $$
BEGIN
    UPDATE featured_listings
    SET 
        impressions = impressions + 1,
        clicks = clicks + CASE WHEN p_clicked THEN 1 ELSE 0 END,
        updated_at = now()
    WHERE id = p_featured_id;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- SEED DATA
-- ============================================================================

-- Insert default subscription plans
INSERT INTO subscription_plans (name, slug, description, price_monthly, price_yearly, features, limits, display_order)
VALUES 
    ('Free', 'free', 'Basic access to the marketplace', 0, 0, 
     '["Up to 5 listings", "Basic analytics", "Community support"]'::jsonb,
     '{"listings": 5, "featured_per_month": 0}'::jsonb, 0),
    ('Pro Seller', 'pro-seller', 'For serious sellers', 19.99, 199.99,
     '["Unlimited listings", "Advanced analytics", "Priority support", "Verified badge", "Lower fees (2%)", "5 featured listings/month"]'::jsonb,
     '{"listings": -1, "featured_per_month": 5, "fee_percent": 2}'::jsonb, 1),
    ('Business', 'business', 'For businesses and power sellers', 49.99, 499.99,
     '["Everything in Pro", "Multi-user access", "API access", "Custom branding", "Dedicated support", "20 featured listings/month", "Zero auction fees"]'::jsonb,
     '{"listings": -1, "featured_per_month": 20, "fee_percent": 1, "auction_fee": 0}'::jsonb, 2)
ON CONFLICT (slug) DO NOTHING;

-- Insert default featured listing packages
INSERT INTO featured_listing_packages (name, description, duration_days, price, boost_multiplier, display_order)
VALUES 
    ('Basic Boost', 'Get noticed for 3 days', 3, 2.99, 1.25, 0),
    ('Standard Boost', 'Featured for 7 days', 7, 5.99, 1.50, 1),
    ('Premium Boost', 'Maximum visibility for 14 days', 14, 9.99, 2.00, 2),
    ('Ultimate Boost', '30 days of top placement', 30, 19.99, 2.50, 3)
ON CONFLICT DO NOTHING;

-- Insert default ad placements
INSERT INTO ad_placements (name, slug, description, dimensions, location, price_cpm)
VALUES 
    ('Homepage Banner', 'homepage-banner', 'Large banner on homepage', '1200x300', 'homepage_banner', 5.00),
    ('Sidebar Rectangle', 'sidebar-rect', 'Sidebar placement', '300x250', 'sidebar', 2.00),
    ('Category Header', 'category-header', 'Top of category pages', '728x90', 'category_header', 3.50),
    ('Search Results', 'search-results', 'Sponsored product in search', '300x200', 'search_results', 4.00)
ON CONFLICT (slug) DO NOTHING;

-- ============================================================================
-- RLS POLICIES
-- ============================================================================

ALTER TABLE wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallet_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE payout_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE payouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE featured_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE ad_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE ad_creatives ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_transactions ENABLE ROW LEVEL SECURITY;

-- Wallet policies
CREATE POLICY "Users can view their own wallet" ON wallets
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can view their own transactions" ON wallet_transactions
    FOR SELECT USING (EXISTS (SELECT 1 FROM wallets WHERE wallets.id = wallet_transactions.wallet_id AND wallets.user_id = auth.uid()));

-- Payout policies
CREATE POLICY "Users can manage their own payout methods" ON payout_methods
    FOR ALL USING (user_id = auth.uid());

CREATE POLICY "Users can view their own payouts" ON payouts
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can request payouts" ON payouts
    FOR INSERT WITH CHECK (user_id = auth.uid());

-- Subscription policies
CREATE POLICY "Users can view their own subscription" ON user_subscriptions
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can view their own invoices" ON subscription_invoices
    FOR SELECT USING (user_id = auth.uid());

-- Featured listing policies
CREATE POLICY "Users can view their own featured listings" ON featured_listings
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can create featured listings" ON featured_listings
    FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own featured listings" ON featured_listings
    FOR UPDATE USING (user_id = auth.uid());

-- Ad campaign policies
CREATE POLICY "Users can manage their own campaigns" ON ad_campaigns
    FOR ALL USING (advertiser_id = auth.uid());

CREATE POLICY "Users can manage their own creatives" ON ad_creatives
    FOR ALL USING (EXISTS (SELECT 1 FROM ad_campaigns WHERE ad_campaigns.id = ad_creatives.campaign_id AND ad_campaigns.advertiser_id = auth.uid()));

-- Payment transaction policies
CREATE POLICY "Users can view their own payment transactions" ON payment_transactions
    FOR SELECT USING (user_id = auth.uid());

-- Plans and placements are publicly viewable
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE featured_listing_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE ad_placements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view subscription plans" ON subscription_plans
    FOR SELECT USING (is_active = true);

CREATE POLICY "Anyone can view featured packages" ON featured_listing_packages
    FOR SELECT USING (is_active = true);

CREATE POLICY "Anyone can view ad placements" ON ad_placements
    FOR SELECT USING (is_active = true);

