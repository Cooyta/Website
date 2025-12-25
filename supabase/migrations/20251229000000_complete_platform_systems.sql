-- Complete Platform Systems Migration
-- Analytics, Monetization, Chat Reliability, and Content Moderation

-- ============================================================================
-- ANALYTICS SYSTEM
-- ============================================================================

-- Analytics events table
CREATE TABLE IF NOT EXISTS analytics_events (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    namespace text NOT NULL,
    event_name text NOT NULL,
    event_data jsonb DEFAULT '{}',
    session_id text,
    user_id text, -- Anonymized
    created_at timestamptz DEFAULT now()
);

-- Index for efficient querying
CREATE INDEX IF NOT EXISTS idx_analytics_events_namespace ON analytics_events(namespace, event_name);
CREATE INDEX IF NOT EXISTS idx_analytics_events_created ON analytics_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_events_session ON analytics_events(session_id) WHERE session_id IS NOT NULL;

-- Daily metrics materialized view (updated by trigger or cron)
CREATE TABLE IF NOT EXISTS analytics_daily_metrics (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    date date NOT NULL,
    namespace text NOT NULL,
    event_name text NOT NULL,
    count integer DEFAULT 0,
    unique_sessions integer DEFAULT 0,
    UNIQUE(date, namespace, event_name)
);

CREATE INDEX IF NOT EXISTS idx_analytics_daily_date ON analytics_daily_metrics(date DESC);

-- Popular searches tracking (only create if not already a view)
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.views WHERE table_name = 'popular_searches') THEN
        CREATE TABLE IF NOT EXISTS popular_searches (
            id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
            query text NOT NULL UNIQUE,
            search_count integer DEFAULT 1,
            result_click_count integer DEFAULT 0,
            avg_results integer DEFAULT 0,
            last_searched_at timestamptz DEFAULT now(),
            created_at timestamptz DEFAULT now()
        );
    END IF;
END $$;

-- Create index only if popular_searches is a table
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'popular_searches' AND table_type = 'BASE TABLE') THEN
        CREATE INDEX IF NOT EXISTS idx_popular_searches_count ON popular_searches(search_count DESC);
    END IF;
END $$;

-- Function to get analytics summary (drop first to handle signature changes)
DROP FUNCTION IF EXISTS get_analytics_summary(text, timestamptz, timestamptz);
DROP FUNCTION IF EXISTS get_analytics_summary;

CREATE OR REPLACE FUNCTION get_analytics_summary(
    p_namespace text,
    p_start_date timestamptz,
    p_end_date timestamptz
)
RETURNS TABLE (
    event_name text,
    event_count bigint,
    unique_sessions bigint,
    avg_per_day numeric
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        ae.event_name,
        COUNT(*)::bigint AS event_count,
        COUNT(DISTINCT ae.session_id)::bigint AS unique_sessions,
        ROUND(COUNT(*)::numeric / GREATEST(1, EXTRACT(DAY FROM p_end_date - p_start_date)), 2) AS avg_per_day
    FROM analytics_events ae
    WHERE 
        (p_namespace IS NULL OR ae.namespace = p_namespace)
        AND ae.created_at BETWEEN p_start_date AND p_end_date
    GROUP BY ae.event_name
    ORDER BY event_count DESC;
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================================================
-- MONETIZATION SYSTEM
-- ============================================================================

-- Wallets
CREATE TABLE IF NOT EXISTS wallets (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL UNIQUE,
    balance numeric(12,2) DEFAULT 0 CHECK (balance >= 0),
    pending_balance numeric(12,2) DEFAULT 0 CHECK (pending_balance >= 0),
    currency text DEFAULT 'USD',
    is_active boolean DEFAULT true,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- Wallet transactions
CREATE TABLE IF NOT EXISTS wallet_transactions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    wallet_id uuid REFERENCES wallets(id) ON DELETE CASCADE NOT NULL,
    type text CHECK (type IN ('credit', 'debit', 'hold', 'release')) NOT NULL,
    amount numeric(12,2) NOT NULL CHECK (amount > 0),
    balance_after numeric(12,2) NOT NULL,
    description text,
    reference_type text,
    reference_id text,
    status text DEFAULT 'completed',
    created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_wallet_transactions_wallet ON wallet_transactions(wallet_id, created_at DESC);

-- Process wallet transaction (drop first)
DROP FUNCTION IF EXISTS process_wallet_transaction(uuid, text, numeric, text, text, text);

CREATE OR REPLACE FUNCTION process_wallet_transaction(
    p_user_id uuid,
    p_type text,
    p_amount numeric,
    p_description text,
    p_reference_type text DEFAULT NULL,
    p_reference_id text DEFAULT NULL
)
RETURNS jsonb AS $$
DECLARE
    v_wallet wallets%ROWTYPE;
    v_new_balance numeric;
BEGIN
    -- Get wallet with lock
    SELECT * INTO v_wallet FROM wallets WHERE user_id = p_user_id FOR UPDATE;
    
    IF NOT FOUND THEN
        -- Create wallet if not exists
        INSERT INTO wallets (user_id) VALUES (p_user_id) RETURNING * INTO v_wallet;
    END IF;
    
    -- Calculate new balance
    IF p_type = 'credit' THEN
        v_new_balance := v_wallet.balance + p_amount;
    ELSIF p_type = 'debit' THEN
        IF v_wallet.balance < p_amount THEN
            RETURN jsonb_build_object('success', false, 'error', 'Insufficient balance');
        END IF;
        v_new_balance := v_wallet.balance - p_amount;
    ELSE
        RETURN jsonb_build_object('success', false, 'error', 'Invalid transaction type');
    END IF;
    
    -- Update wallet
    UPDATE wallets SET balance = v_new_balance, updated_at = now() WHERE id = v_wallet.id;
    
    -- Record transaction
    INSERT INTO wallet_transactions (wallet_id, type, amount, balance_after, description, reference_type, reference_id)
    VALUES (v_wallet.id, p_type, p_amount, v_new_balance, p_description, p_reference_type, p_reference_id);
    
    RETURN jsonb_build_object('success', true, 'new_balance', v_new_balance);
END;
$$ LANGUAGE plpgsql;

-- Subscription plans
CREATE TABLE IF NOT EXISTS subscription_plans (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    slug text NOT NULL UNIQUE,
    description text,
    features text[] DEFAULT '{}',
    price_monthly numeric(10,2) NOT NULL,
    price_yearly numeric(10,2) NOT NULL,
    currency text DEFAULT 'USD',
    limits jsonb DEFAULT '{}',
    is_active boolean DEFAULT true,
    display_order integer DEFAULT 0,
    created_at timestamptz DEFAULT now()
);

-- User subscriptions
CREATE TABLE IF NOT EXISTS user_subscriptions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    plan_id uuid REFERENCES subscription_plans(id) NOT NULL,
    status text CHECK (status IN ('active', 'paused', 'cancelled', 'expired', 'trial')) DEFAULT 'active',
    billing_period text CHECK (billing_period IN ('monthly', 'yearly')) DEFAULT 'monthly',
    current_period_start timestamptz DEFAULT now(),
    current_period_end timestamptz,
    cancel_at_period_end boolean DEFAULT false,
    cancelled_at timestamptz,
    stripe_subscription_id text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_user_subscriptions_user ON user_subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_status ON user_subscriptions(status);

-- Get user subscription status (drop first)
DROP FUNCTION IF EXISTS get_user_subscription_status(uuid);

CREATE OR REPLACE FUNCTION get_user_subscription_status(p_user_id uuid)
RETURNS jsonb AS $$
DECLARE
    v_sub user_subscriptions%ROWTYPE;
    v_plan subscription_plans%ROWTYPE;
BEGIN
    SELECT * INTO v_sub FROM user_subscriptions 
    WHERE user_id = p_user_id AND status IN ('active', 'trial') 
    ORDER BY created_at DESC LIMIT 1;
    
    IF NOT FOUND THEN
        RETURN jsonb_build_object(
            'has_subscription', false,
            'plan', null,
            'status', null,
            'features', '[]'::jsonb,
            'limits', '{}'::jsonb
        );
    END IF;
    
    SELECT * INTO v_plan FROM subscription_plans WHERE id = v_sub.plan_id;
    
    RETURN jsonb_build_object(
        'has_subscription', true,
        'plan', jsonb_build_object('id', v_plan.id, 'name', v_plan.name, 'slug', v_plan.slug),
        'status', v_sub.status,
        'current_period_end', v_sub.current_period_end,
        'cancel_at_period_end', v_sub.cancel_at_period_end,
        'features', to_jsonb(v_plan.features),
        'limits', v_plan.limits
    );
END;
$$ LANGUAGE plpgsql STABLE;

-- Featured listing packages
CREATE TABLE IF NOT EXISTS featured_listing_packages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    description text,
    duration_days integer NOT NULL,
    price numeric(10,2) NOT NULL,
    currency text DEFAULT 'USD',
    boost_multiplier numeric(3,2) DEFAULT 1.5,
    max_impressions integer,
    is_active boolean DEFAULT true,
    display_order integer DEFAULT 0,
    created_at timestamptz DEFAULT now()
);

-- Featured listings
CREATE TABLE IF NOT EXISTS featured_listings (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id uuid REFERENCES products(id) ON DELETE CASCADE,
    auction_id uuid,
    service_id uuid,
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    package_id uuid REFERENCES featured_listing_packages(id) NOT NULL,
    placement_type text DEFAULT 'search',
    start_date timestamptz DEFAULT now(),
    end_date timestamptz NOT NULL,
    impressions integer DEFAULT 0,
    clicks integer DEFAULT 0,
    status text DEFAULT 'active' CHECK (status IN ('pending', 'active', 'paused', 'expired', 'cancelled')),
    amount_paid numeric(10,2) NOT NULL,
    created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_featured_listings_active ON featured_listings(status, end_date) WHERE status = 'active';
CREATE INDEX IF NOT EXISTS idx_featured_listings_user ON featured_listings(user_id);

-- Get featured listings (drop first to handle return type changes)
DROP FUNCTION IF EXISTS get_featured_listings(text, text, integer);
DROP FUNCTION IF EXISTS get_featured_listings;

CREATE OR REPLACE FUNCTION get_featured_listings(
    p_placement_type text,
    p_category_path text,
    p_limit integer DEFAULT 10
)
RETURNS TABLE (
    id uuid,
    product_id uuid,
    auction_id uuid,
    boost_multiplier numeric
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        fl.id,
        fl.product_id,
        fl.auction_id,
        flp.boost_multiplier
    FROM featured_listings fl
    JOIN featured_listing_packages flp ON fl.package_id = flp.id
    WHERE 
        fl.status = 'active'
        AND fl.end_date > now()
        AND fl.placement_type = p_placement_type
    ORDER BY flp.boost_multiplier DESC, RANDOM()
    LIMIT p_limit;
END;
$$ LANGUAGE plpgsql STABLE;

-- Payout methods
CREATE TABLE IF NOT EXISTS payout_methods (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    type text CHECK (type IN ('bank_account', 'paypal', 'stripe')) NOT NULL,
    details jsonb NOT NULL DEFAULT '{}',
    is_default boolean DEFAULT false,
    is_verified boolean DEFAULT false,
    created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_payout_methods_user ON payout_methods(user_id);

-- Payouts
CREATE TABLE IF NOT EXISTS payouts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    wallet_id uuid REFERENCES wallets(id),
    payout_method_id uuid REFERENCES payout_methods(id),
    amount numeric(12,2) NOT NULL CHECK (amount > 0),
    currency text DEFAULT 'USD',
    status text DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'cancelled')),
    processed_at timestamptz,
    failure_reason text,
    created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_payouts_user ON payouts(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_payouts_status ON payouts(status);

-- ============================================================================
-- CONTENT MODERATION SYSTEM
-- ============================================================================

-- User reports
CREATE TABLE IF NOT EXISTS user_reports (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    reporter_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
    reported_user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
    content_type text,
    content_id text,
    reason text NOT NULL,
    description text,
    evidence_urls text[],
    status text DEFAULT 'pending' CHECK (status IN ('pending', 'reviewing', 'resolved', 'dismissed')),
    resolved_at timestamptz,
    resolver_id uuid REFERENCES profiles(id),
    created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_user_reports_status ON user_reports(status);
CREATE INDEX IF NOT EXISTS idx_user_reports_reported ON user_reports(reported_user_id);

-- Flagged content
CREATE TABLE IF NOT EXISTS flagged_content (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    content_type text NOT NULL,
    content_id text NOT NULL,
    content_snapshot jsonb DEFAULT '{}',
    content_owner_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
    flag_reason text NOT NULL,
    flag_source text CHECK (flag_source IN ('auto', 'user', 'admin')) DEFAULT 'user',
    reporter_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
    auto_detection_score numeric(5,2),
    priority integer DEFAULT 5,
    status text DEFAULT 'pending' CHECK (status IN ('pending', 'reviewing', 'approved', 'rejected', 'escalated')),
    reviewer_id uuid REFERENCES profiles(id),
    reviewed_at timestamptz,
    action_taken text,
    notes text,
    created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_flagged_content_status ON flagged_content(status, priority DESC);
CREATE INDEX IF NOT EXISTS idx_flagged_content_owner ON flagged_content(content_owner_id);

-- Flag content function (drop first)
DROP FUNCTION IF EXISTS flag_content(text, text, text, text, uuid, numeric);

CREATE OR REPLACE FUNCTION flag_content(
    p_content_type text,
    p_content_id text,
    p_flag_reason text,
    p_flag_source text,
    p_reporter_id uuid DEFAULT NULL,
    p_auto_score numeric DEFAULT NULL
)
RETURNS jsonb AS $$
DECLARE
    v_content_owner_id uuid;
    v_content_snapshot jsonb;
    v_priority integer := 5;
BEGIN
    -- Get content owner and snapshot based on type
    IF p_content_type = 'product' THEN
        SELECT seller_id, to_jsonb(p.*) INTO v_content_owner_id, v_content_snapshot 
        FROM products p WHERE id = p_content_id::uuid;
    ELSIF p_content_type = 'post' THEN
        SELECT user_id, to_jsonb(p.*) INTO v_content_owner_id, v_content_snapshot 
        FROM posts p WHERE id = p_content_id::uuid;
    ELSIF p_content_type = 'profile' THEN
        v_content_owner_id := p_content_id::uuid;
        SELECT to_jsonb(p.*) INTO v_content_snapshot FROM profiles p WHERE id = p_content_id::uuid;
    END IF;
    
    -- Calculate priority based on reason
    IF p_flag_reason IN ('illegal', 'scam') THEN
        v_priority := 1;
    ELSIF p_flag_reason IN ('hate', 'harassment') THEN
        v_priority := 2;
    ELSIF p_flag_reason IN ('fake', 'spam') THEN
        v_priority := 3;
    END IF;
    
    -- Insert or update flag
    INSERT INTO flagged_content (
        content_type, content_id, content_snapshot, content_owner_id,
        flag_reason, flag_source, reporter_id, auto_detection_score, priority
    ) VALUES (
        p_content_type, p_content_id, v_content_snapshot, v_content_owner_id,
        p_flag_reason, p_flag_source, p_reporter_id, p_auto_score, v_priority
    )
    ON CONFLICT (content_type, content_id) WHERE status = 'pending'
    DO UPDATE SET 
        priority = LEAST(flagged_content.priority, v_priority),
        updated_at = now();
    
    RETURN jsonb_build_object('success', true);
END;
$$ LANGUAGE plpgsql;

-- Get moderation queue (drop first)
DROP FUNCTION IF EXISTS get_moderation_queue(text, text, integer, integer);

CREATE OR REPLACE FUNCTION get_moderation_queue(
    p_status text,
    p_content_type text,
    p_limit integer,
    p_offset integer
)
RETURNS TABLE (
    id uuid,
    content_type text,
    content_id text,
    content_snapshot jsonb,
    content_owner_id uuid,
    content_owner_username text,
    flag_reason text,
    flag_source text,
    reporter_username text,
    auto_detection_score numeric,
    priority integer,
    status text,
    created_at timestamptz
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        fc.id,
        fc.content_type,
        fc.content_id,
        fc.content_snapshot,
        fc.content_owner_id,
        owner.username AS content_owner_username,
        fc.flag_reason,
        fc.flag_source,
        reporter.username AS reporter_username,
        fc.auto_detection_score,
        fc.priority,
        fc.status,
        fc.created_at
    FROM flagged_content fc
    LEFT JOIN profiles owner ON fc.content_owner_id = owner.id
    LEFT JOIN profiles reporter ON fc.reporter_id = reporter.id
    WHERE 
        fc.status = p_status
        AND (p_content_type IS NULL OR fc.content_type = p_content_type)
    ORDER BY fc.priority ASC, fc.created_at ASC
    LIMIT p_limit
    OFFSET p_offset;
END;
$$ LANGUAGE plpgsql STABLE;

-- User moderation history
CREATE TABLE IF NOT EXISTS user_moderation_history (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    action text NOT NULL CHECK (action IN ('warning', 'strike', 'temp_ban', 'perm_ban', 'content_removed', 'appeal_approved')),
    reason text,
    details text,
    moderator_id uuid REFERENCES profiles(id),
    expires_at timestamptz,
    is_active boolean DEFAULT true,
    created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_user_moderation_history_user ON user_moderation_history(user_id, created_at DESC);

-- User strikes
CREATE TABLE IF NOT EXISTS user_strikes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL UNIQUE,
    strike_count integer DEFAULT 0,
    permanent_strike_count integer DEFAULT 0,
    last_strike_at timestamptz,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- Get user moderation summary (drop first)
DROP FUNCTION IF EXISTS get_user_moderation_summary(uuid);

CREATE OR REPLACE FUNCTION get_user_moderation_summary(p_user_id uuid)
RETURNS jsonb AS $$
DECLARE
    v_strikes user_strikes%ROWTYPE;
    v_active_warnings integer;
    v_total_flags integer;
    v_pending_appeals integer;
    v_is_suspended boolean;
BEGIN
    SELECT * INTO v_strikes FROM user_strikes WHERE user_id = p_user_id;
    
    SELECT COUNT(*) INTO v_active_warnings 
    FROM user_moderation_history 
    WHERE user_id = p_user_id AND action = 'warning' AND is_active = true;
    
    SELECT COUNT(*) INTO v_total_flags 
    FROM flagged_content 
    WHERE content_owner_id = p_user_id;
    
    SELECT COUNT(*) INTO v_pending_appeals 
    FROM moderation_appeals 
    WHERE user_id = p_user_id AND status = 'pending';
    
    SELECT is_suspended INTO v_is_suspended FROM profiles WHERE id = p_user_id;
    
    RETURN jsonb_build_object(
        'strikes', COALESCE(v_strikes.strike_count, 0),
        'permanent_strikes', COALESCE(v_strikes.permanent_strike_count, 0),
        'last_strike_at', v_strikes.last_strike_at,
        'active_warnings', COALESCE(v_active_warnings, 0),
        'total_flags', COALESCE(v_total_flags, 0),
        'pending_appeals', COALESCE(v_pending_appeals, 0),
        'is_suspended', COALESCE(v_is_suspended, false)
    );
END;
$$ LANGUAGE plpgsql STABLE;

-- Moderation appeals
CREATE TABLE IF NOT EXISTS moderation_appeals (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    appeal_type text NOT NULL CHECK (appeal_type IN ('content_removal', 'warning', 'ban', 'strike')),
    flagged_content_id uuid REFERENCES flagged_content(id),
    moderation_history_id uuid REFERENCES user_moderation_history(id),
    appeal_reason text NOT NULL,
    supporting_evidence text,
    status text DEFAULT 'pending' CHECK (status IN ('pending', 'reviewing', 'approved', 'denied', 'closed')),
    reviewer_id uuid REFERENCES profiles(id),
    review_notes text,
    reviewed_at timestamptz,
    created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_moderation_appeals_status ON moderation_appeals(status, created_at);
CREATE INDEX IF NOT EXISTS idx_moderation_appeals_user ON moderation_appeals(user_id);

-- Moderation audit log
CREATE TABLE IF NOT EXISTS moderation_audit_log (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id uuid REFERENCES profiles(id),
    actor_type text DEFAULT 'admin',
    action text NOT NULL,
    target_type text NOT NULL,
    target_id text NOT NULL,
    details jsonb DEFAULT '{}',
    created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_moderation_audit_log_created ON moderation_audit_log(created_at DESC);

-- Blocked keywords
CREATE TABLE IF NOT EXISTS blocked_keywords (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    keyword text NOT NULL,
    category text NOT NULL,
    severity text CHECK (severity IN ('low', 'medium', 'high', 'critical')) DEFAULT 'medium',
    is_regex boolean DEFAULT false,
    is_active boolean DEFAULT true,
    created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_blocked_keywords_active ON blocked_keywords(is_active) WHERE is_active = true;

-- Review flagged content (drop first)
DROP FUNCTION IF EXISTS review_flagged_content(uuid, uuid, text, text, text);

CREATE OR REPLACE FUNCTION review_flagged_content(
    p_flag_id uuid,
    p_reviewer_id uuid,
    p_action text,
    p_action_taken text,
    p_notes text
)
RETURNS jsonb AS $$
DECLARE
    v_flag flagged_content%ROWTYPE;
BEGIN
    SELECT * INTO v_flag FROM flagged_content WHERE id = p_flag_id FOR UPDATE;
    
    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Flag not found');
    END IF;
    
    -- Update flag status
    UPDATE flagged_content SET
        status = CASE WHEN p_action = 'approve' THEN 'approved' ELSE 'rejected' END,
        reviewer_id = p_reviewer_id,
        reviewed_at = now(),
        action_taken = p_action_taken,
        notes = p_notes
    WHERE id = p_flag_id;
    
    -- If rejected (content is bad), apply action
    IF p_action = 'reject' AND p_action_taken != 'none' THEN
        -- Add to moderation history
        INSERT INTO user_moderation_history (user_id, action, reason, moderator_id)
        VALUES (v_flag.content_owner_id, p_action_taken, v_flag.flag_reason, p_reviewer_id);
        
        -- Update strike count if needed
        IF p_action_taken IN ('strike', 'temp_ban', 'perm_ban') THEN
            INSERT INTO user_strikes (user_id, strike_count, last_strike_at)
            VALUES (v_flag.content_owner_id, 1, now())
            ON CONFLICT (user_id) DO UPDATE SET
                strike_count = user_strikes.strike_count + 1,
                last_strike_at = now();
        END IF;
        
        -- Handle bans
        IF p_action_taken IN ('ban_temp', 'ban_perm') THEN
            UPDATE profiles SET is_suspended = true WHERE id = v_flag.content_owner_id;
        END IF;
    END IF;
    
    -- Log action
    INSERT INTO moderation_audit_log (actor_id, action, target_type, target_id, details)
    VALUES (p_reviewer_id, p_action, 'flagged_content', p_flag_id::text, 
            jsonb_build_object('action_taken', p_action_taken, 'notes', p_notes));
    
    RETURN jsonb_build_object('success', true);
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- UNIQUE CONSTRAINTS FOR FLAGGED CONTENT
-- ============================================================================

DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'flagged_content_unique_pending') THEN
        CREATE UNIQUE INDEX flagged_content_unique_pending 
        ON flagged_content(content_type, content_id) 
        WHERE status = 'pending';
    END IF;
END $$;

-- ============================================================================
-- RLS POLICIES
-- ============================================================================

-- Wallets
ALTER TABLE wallets ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view their own wallet" ON wallets;
CREATE POLICY "Users can view their own wallet" ON wallets FOR SELECT USING (user_id = auth.uid());

-- Wallet transactions
ALTER TABLE wallet_transactions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view their own transactions" ON wallet_transactions;
CREATE POLICY "Users can view their own transactions" ON wallet_transactions FOR SELECT 
USING (EXISTS (SELECT 1 FROM wallets WHERE id = wallet_transactions.wallet_id AND user_id = auth.uid()));

-- User subscriptions
ALTER TABLE user_subscriptions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view their own subscription" ON user_subscriptions;
CREATE POLICY "Users can view their own subscription" ON user_subscriptions FOR SELECT USING (user_id = auth.uid());

-- Featured listings
ALTER TABLE featured_listings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view their own featured listings" ON featured_listings;
CREATE POLICY "Users can view their own featured listings" ON featured_listings FOR SELECT USING (user_id = auth.uid());
DROP POLICY IF EXISTS "Users can create featured listings" ON featured_listings;
CREATE POLICY "Users can create featured listings" ON featured_listings FOR INSERT WITH CHECK (user_id = auth.uid());

-- Payout methods
ALTER TABLE payout_methods ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can manage their payout methods" ON payout_methods;
CREATE POLICY "Users can manage their payout methods" ON payout_methods FOR ALL USING (user_id = auth.uid());

-- Payouts
ALTER TABLE payouts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view their payouts" ON payouts;
CREATE POLICY "Users can view their payouts" ON payouts FOR SELECT USING (user_id = auth.uid());

-- User reports
ALTER TABLE user_reports ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view their own reports" ON user_reports;
CREATE POLICY "Users can view their own reports" ON user_reports FOR SELECT USING (reporter_id = auth.uid());
DROP POLICY IF EXISTS "Users can create reports" ON user_reports;
CREATE POLICY "Users can create reports" ON user_reports FOR INSERT WITH CHECK (reporter_id = auth.uid());

-- Moderation appeals
ALTER TABLE moderation_appeals ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view their appeals" ON moderation_appeals;
CREATE POLICY "Users can view their appeals" ON moderation_appeals FOR SELECT USING (user_id = auth.uid());
DROP POLICY IF EXISTS "Users can create appeals" ON moderation_appeals;
CREATE POLICY "Users can create appeals" ON moderation_appeals FOR INSERT WITH CHECK (user_id = auth.uid());

-- User moderation history
ALTER TABLE user_moderation_history ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can view their moderation history" ON user_moderation_history;
CREATE POLICY "Users can view their moderation history" ON user_moderation_history FOR SELECT USING (user_id = auth.uid());

-- ============================================================================
-- SEED DEFAULT SUBSCRIPTION PLANS
-- ============================================================================

INSERT INTO subscription_plans (name, slug, description, features, price_monthly, price_yearly, limits, display_order)
VALUES 
    ('Free', 'free', 'Basic features for casual sellers', 
     '["5 active listings", "Basic analytics", "Standard support"]'::jsonb,
     0, 0, '{"listings": 5, "featured_per_month": 0}'::jsonb, 1),
    ('Pro Seller', 'pro-seller', 'Perfect for growing businesses',
     '["50 active listings", "Advanced analytics", "Priority support", "3 featured listings/month", "Lower fees"]'::jsonb,
     19.99, 199.99, '{"listings": 50, "featured_per_month": 3, "fee_discount": 0.2}'::jsonb, 2),
    ('Business', 'business', 'For established businesses',
     '["Unlimited listings", "Full analytics suite", "24/7 support", "10 featured listings/month", "Lowest fees", "API access"]'::jsonb,
     49.99, 499.99, '{"listings": -1, "featured_per_month": 10, "fee_discount": 0.4}'::jsonb, 3)
ON CONFLICT (slug) DO NOTHING;

-- Seed featured packages
INSERT INTO featured_listing_packages (name, description, duration_days, price, boost_multiplier, display_order)
VALUES
    ('Basic Boost', 'Get noticed for 3 days', 3, 4.99, 1.5, 1),
    ('Weekly Spotlight', 'Stand out for a full week', 7, 9.99, 2.0, 2),
    ('Premium Feature', 'Maximum visibility for 14 days', 14, 17.99, 3.0, 3),
    ('Monthly Showcase', 'Top placement for 30 days', 30, 29.99, 4.0, 4)
ON CONFLICT DO NOTHING;

-- ============================================================================
-- SEED DEFAULT BLOCKED KEYWORDS
-- ============================================================================

INSERT INTO blocked_keywords (keyword, category, severity)
VALUES
    ('counterfeit', 'illegal', 'critical'),
    ('replica', 'fake', 'high'),
    ('pirated', 'illegal', 'critical'),
    ('stolen', 'illegal', 'critical'),
    ('drugs', 'illegal', 'critical'),
    ('weapons', 'illegal', 'critical'),
    ('nude', 'adult', 'high'),
    ('xxx', 'adult', 'high')
ON CONFLICT DO NOTHING;

