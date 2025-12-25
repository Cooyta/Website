-- Recommendations & Auction Fraud Protection Migration

-- ============================================================================
-- USER BEHAVIOR TRACKING (Privacy-Safe)
-- ============================================================================

CREATE TABLE IF NOT EXISTS user_interactions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
    session_id text,
    -- Interaction type
    interaction_type text NOT NULL CHECK (interaction_type IN (
        'view', 'click', 'add_to_cart', 'purchase', 'wishlist',
        'search', 'category_view', 'time_spent', 'scroll'
    )),
    -- Target
    target_type text NOT NULL CHECK (target_type IN ('product', 'category', 'post', 'auction', 'search', 'creator')),
    target_id text NOT NULL,
    -- Context
    category_path text,
    search_query text,
    -- Engagement metrics
    time_spent_seconds integer,
    scroll_depth integer,
    -- Privacy: no personal data stored
    created_at timestamptz DEFAULT now()
);

-- Partition by time for efficient cleanup
-- Create user_interactions indexes only if the required columns exist (avoid failures on schema drift)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'user_interactions' AND column_name = 'user_id') THEN
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_user_interactions_user_time ON user_interactions(user_id, created_at DESC)';
    END IF;

    IF (
        EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'user_interactions' AND column_name = 'target_type')
        AND EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'user_interactions' AND column_name = 'target_id')
    ) THEN
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_user_interactions_target ON user_interactions(target_type, target_id)';
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'user_interactions' AND column_name = 'interaction_type') THEN
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_user_interactions_type ON user_interactions(interaction_type)';
    END IF;
END $$;

-- Cleanup old interactions (keep 90 days)
CREATE OR REPLACE FUNCTION cleanup_old_interactions()
RETURNS void AS $$
BEGIN
    DELETE FROM user_interactions WHERE created_at < now() - INTERVAL '90 days';
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- PRODUCT SIMILARITY (For recommendations)
-- ============================================================================

CREATE TABLE IF NOT EXISTS product_similarities (
    product_id uuid NOT NULL,
    similar_product_id uuid NOT NULL,
    similarity_score numeric(5,4) NOT NULL CHECK (similarity_score >= 0 AND similarity_score <= 1),
    similarity_type text DEFAULT 'category', -- 'category', 'purchase', 'view', 'attribute'
    updated_at timestamptz DEFAULT now(),
    PRIMARY KEY (product_id, similar_product_id)
);

CREATE INDEX IF NOT EXISTS idx_product_similarities_product ON product_similarities(product_id, similarity_score DESC);

-- ============================================================================
-- TRENDING & POPULAR PRODUCTS
-- ============================================================================

CREATE TABLE IF NOT EXISTS trending_products (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id uuid NOT NULL,
    period text NOT NULL CHECK (period IN ('hourly', 'daily', 'weekly')),
    score numeric NOT NULL DEFAULT 0,
    view_count integer DEFAULT 0,
    purchase_count integer DEFAULT 0,
    wishlist_count integer DEFAULT 0,
    calculated_at timestamptz DEFAULT now(),
    UNIQUE(product_id, period)
);

CREATE INDEX IF NOT EXISTS idx_trending_products_period ON trending_products(period, score DESC);

-- Calculate trending scores
CREATE OR REPLACE FUNCTION calculate_trending_products()
RETURNS void AS $$
BEGIN
    -- Clear old data
    DELETE FROM trending_products WHERE calculated_at < now() - INTERVAL '1 hour';
    
    -- Calculate daily trending
    INSERT INTO trending_products (product_id, period, score, view_count, purchase_count, wishlist_count)
    SELECT 
        p.id AS product_id,
        'daily' AS period,
        (
            COALESCE(view_counts.cnt, 0) * 1 +
            COALESCE(cart_counts.cnt, 0) * 5 +
            COALESCE(purchase_counts.cnt, 0) * 10 +
            COALESCE(wishlist_counts.cnt, 0) * 3
        )::numeric AS score,
        COALESCE(view_counts.cnt, 0) AS view_count,
        COALESCE(purchase_counts.cnt, 0) AS purchase_count,
        COALESCE(wishlist_counts.cnt, 0) AS wishlist_count
    FROM products p
    LEFT JOIN (
        SELECT target_id, COUNT(*) as cnt 
        FROM user_interactions 
        WHERE interaction_type = 'view' 
        AND target_type = 'product'
        AND created_at > now() - INTERVAL '24 hours'
        GROUP BY target_id
    ) view_counts ON p.id::text = view_counts.target_id
    LEFT JOIN (
        SELECT target_id, COUNT(*) as cnt 
        FROM user_interactions 
        WHERE interaction_type = 'add_to_cart' 
        AND target_type = 'product'
        AND created_at > now() - INTERVAL '24 hours'
        GROUP BY target_id
    ) cart_counts ON p.id::text = cart_counts.target_id
    LEFT JOIN (
        SELECT target_id, COUNT(*) as cnt 
        FROM user_interactions 
        WHERE interaction_type = 'purchase' 
        AND target_type = 'product'
        AND created_at > now() - INTERVAL '24 hours'
        GROUP BY target_id
    ) purchase_counts ON p.id::text = purchase_counts.target_id
    LEFT JOIN (
        SELECT target_id, COUNT(*) as cnt 
        FROM user_interactions 
        WHERE interaction_type = 'wishlist' 
        AND target_type = 'product'
        AND created_at > now() - INTERVAL '24 hours'
        GROUP BY target_id
    ) wishlist_counts ON p.id::text = wishlist_counts.target_id
    WHERE p.status = 'active'
    AND (
        COALESCE(view_counts.cnt, 0) > 0 OR
        COALESCE(cart_counts.cnt, 0) > 0 OR
        COALESCE(purchase_counts.cnt, 0) > 0
    )
    ON CONFLICT (product_id, period) 
    DO UPDATE SET 
        score = EXCLUDED.score,
        view_count = EXCLUDED.view_count,
        purchase_count = EXCLUDED.purchase_count,
        wishlist_count = EXCLUDED.wishlist_count,
        calculated_at = now();
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- RECOMMENDATION FUNCTIONS
-- ============================================================================

-- Get personalized recommendations for logged-in user
DROP FUNCTION IF EXISTS get_personalized_recommendations(uuid, integer);
CREATE OR REPLACE FUNCTION get_personalized_recommendations(
    p_user_id uuid,
    p_limit integer DEFAULT 20
)
RETURNS TABLE (
    product_id uuid,
    score numeric,
    reason text,
    reason_detail text
) AS $$
DECLARE
    v_viewed_categories text[];
    v_viewed_products uuid[];
BEGIN
    -- Get user's viewed categories
    SELECT ARRAY_AGG(DISTINCT category_path) INTO v_viewed_categories
    FROM user_interactions
    WHERE user_id = p_user_id
    AND category_path IS NOT NULL
    AND created_at > now() - INTERVAL '30 days';
    
    -- Get user's viewed products (to exclude)
    SELECT ARRAY_AGG(DISTINCT target_id::uuid) INTO v_viewed_products
    FROM user_interactions
    WHERE user_id = p_user_id
    AND target_type = 'product'
    AND interaction_type = 'view'
    AND created_at > now() - INTERVAL '7 days';
    
    RETURN QUERY
    (
    -- Products from viewed categories
    SELECT DISTINCT ON (p.id)
        p.id AS product_id,
        100::numeric AS score,
        'category' AS reason,
        'Based on categories you browsed' AS reason_detail
    FROM products p
    WHERE p.status = 'active'
    AND p.category_path = ANY(v_viewed_categories)
    AND (v_viewed_products IS NULL OR NOT p.id = ANY(v_viewed_products))
    ORDER BY p.id, p.views DESC NULLS LAST
    LIMIT p_limit / 2
    )
    UNION ALL
    (
    -- Similar to products user liked
    SELECT DISTINCT ON (ps.similar_product_id)
        ps.similar_product_id AS product_id,
        (ps.similarity_score * 100)::numeric AS score,
        'similar' AS reason,
        'Similar to items you viewed' AS reason_detail
    FROM product_similarities ps
    JOIN user_interactions ui ON ps.product_id::text = ui.target_id
    JOIN products p ON ps.similar_product_id = p.id
    WHERE ui.user_id = p_user_id
    AND ui.interaction_type IN ('view', 'add_to_cart', 'wishlist')
    AND ui.created_at > now() - INTERVAL '30 days'
    AND p.status = 'active'
    ORDER BY ps.similar_product_id, ps.similarity_score DESC
    LIMIT p_limit / 2
    );
END;
$$ LANGUAGE plpgsql STABLE;

-- Get non-personalized recommendations (trending/popular)
CREATE OR REPLACE FUNCTION get_trending_recommendations(
    p_category_path text DEFAULT NULL,
    p_limit integer DEFAULT 20
)
RETURNS TABLE (
    product_id uuid,
    score numeric,
    reason text
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        tp.product_id,
        tp.score,
        'Trending now' AS reason
    FROM trending_products tp
    JOIN products p ON tp.product_id = p.id
    WHERE tp.period = 'daily'
    AND p.status = 'active'
    AND (p_category_path IS NULL OR p.category_path LIKE p_category_path || '%')
    ORDER BY tp.score DESC
    LIMIT p_limit;
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================================================
-- AUCTION FRAUD PROTECTION
-- ============================================================================

-- Bid validation table
CREATE TABLE IF NOT EXISTS bid_validations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    bid_id uuid,
    auction_id uuid NOT NULL,
    bidder_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    -- Validation checks
    account_age_days integer,
    has_payment_method boolean,
    previous_bids_count integer,
    previous_wins_count integer,
    unpaid_wins_count integer,
    bid_velocity integer, -- bids in last hour
    -- Risk assessment
    risk_score numeric(5,2) DEFAULT 0,
    risk_factors text[] DEFAULT '{}',
    is_blocked boolean DEFAULT false,
    block_reason text,
    -- Metadata
    ip_address text,
    device_fingerprint text,
    created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_bid_validations_auction ON bid_validations(auction_id);
CREATE INDEX IF NOT EXISTS idx_bid_validations_bidder ON bid_validations(bidder_id);

-- Auction extension log (anti-sniping)
CREATE TABLE IF NOT EXISTS auction_extensions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    auction_id uuid NOT NULL,
    triggered_by_bid_id uuid,
    original_end_time timestamptz NOT NULL,
    new_end_time timestamptz NOT NULL,
    extension_seconds integer NOT NULL,
    created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_auction_extensions_auction ON auction_extensions(auction_id);

-- Shill bidding detection
CREATE TABLE IF NOT EXISTS shill_bid_alerts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    auction_id uuid NOT NULL,
    seller_id uuid REFERENCES profiles(id),
    bidder_id uuid REFERENCES profiles(id),
    alert_type text NOT NULL CHECK (alert_type IN ('ip_match', 'device_match', 'pattern', 'timing', 'relationship')),
    details jsonb DEFAULT '{}',
    is_confirmed boolean DEFAULT false,
    reviewed_by uuid REFERENCES profiles(id),
    reviewed_at timestamptz,
    created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_shill_bid_alerts_auction ON shill_bid_alerts(auction_id);

-- Bid validation function
CREATE OR REPLACE FUNCTION validate_auction_bid(
    p_auction_id uuid,
    p_bidder_id uuid,
    p_bid_amount numeric,
    p_ip_address text DEFAULT NULL,
    p_device_fingerprint text DEFAULT NULL
)
RETURNS jsonb AS $$
DECLARE
    v_auction RECORD;
    v_bidder RECORD;
    v_account_age_days integer;
    v_has_payment_method boolean;
    v_previous_bids integer;
    v_previous_wins integer;
    v_unpaid_wins integer;
    v_bid_velocity integer;
    v_risk_score numeric := 0;
    v_risk_factors text[] := '{}';
    v_is_blocked boolean := false;
    v_block_reason text;
BEGIN
    -- Get auction details
    SELECT * INTO v_auction FROM auctions WHERE id = p_auction_id;
    
    IF NOT FOUND THEN
        RETURN jsonb_build_object('valid', false, 'error', 'Auction not found');
    END IF;
    
    -- Check auction is still active
    IF v_auction.status != 'active' OR v_auction.end_time < now() THEN
        RETURN jsonb_build_object('valid', false, 'error', 'Auction has ended');
    END IF;
    
    -- Check seller not bidding on own auction
    IF v_auction.seller_id = p_bidder_id THEN
        RETURN jsonb_build_object('valid', false, 'error', 'Cannot bid on your own auction');
    END IF;
    
    -- Get bidder details
    SELECT * INTO v_bidder FROM profiles WHERE id = p_bidder_id;
    
    IF NOT FOUND THEN
        RETURN jsonb_build_object('valid', false, 'error', 'Bidder not found');
    END IF;
    
    -- Calculate account age
    v_account_age_days := EXTRACT(DAY FROM now() - v_bidder.created_at);
    
    -- Check for payment method
    SELECT EXISTS(SELECT 1 FROM payout_methods WHERE user_id = p_bidder_id) INTO v_has_payment_method;
    
    -- Count previous bids and wins
    SELECT COUNT(*) INTO v_previous_bids FROM bid_validations WHERE bidder_id = p_bidder_id;
    SELECT COUNT(*) INTO v_previous_wins FROM bid_validations WHERE bidder_id = p_bidder_id; -- Simplified
    
    -- Count unpaid wins (would need actual order data)
    v_unpaid_wins := 0;
    
    -- Bid velocity (bids in last hour)
    SELECT COUNT(*) INTO v_bid_velocity 
    FROM bid_validations 
    WHERE bidder_id = p_bidder_id 
    AND created_at > now() - INTERVAL '1 hour';
    
    -- Risk assessment
    -- New account
    IF v_account_age_days < 7 THEN
        v_risk_score := v_risk_score + 20;
        v_risk_factors := array_append(v_risk_factors, 'new_account');
    END IF;
    
    -- No payment method
    IF NOT v_has_payment_method THEN
        v_risk_score := v_risk_score + 30;
        v_risk_factors := array_append(v_risk_factors, 'no_payment_method');
    END IF;
    
    -- High bid velocity (potential bot)
    IF v_bid_velocity > 10 THEN
        v_risk_score := v_risk_score + 40;
        v_risk_factors := array_append(v_risk_factors, 'high_velocity');
    END IF;
    
    -- Check bid increment
    IF p_bid_amount < v_auction.current_price + COALESCE(v_auction.min_increment, 1) THEN
        RETURN jsonb_build_object('valid', false, 'error', 'Bid must meet minimum increment');
    END IF;
    
    -- Block if risk too high
    IF v_risk_score >= 70 THEN
        v_is_blocked := true;
        v_block_reason := 'High risk score: ' || array_to_string(v_risk_factors, ', ');
    END IF;
    
    -- Store validation
    INSERT INTO bid_validations (
        auction_id, bidder_id, account_age_days, has_payment_method,
        previous_bids_count, previous_wins_count, unpaid_wins_count,
        bid_velocity, risk_score, risk_factors, is_blocked, block_reason,
        ip_address, device_fingerprint
    ) VALUES (
        p_auction_id, p_bidder_id, v_account_age_days, v_has_payment_method,
        v_previous_bids, v_previous_wins, v_unpaid_wins,
        v_bid_velocity, v_risk_score, v_risk_factors, v_is_blocked, v_block_reason,
        p_ip_address, p_device_fingerprint
    );
    
    IF v_is_blocked THEN
        RETURN jsonb_build_object('valid', false, 'error', 'Bid blocked: ' || v_block_reason);
    END IF;
    
    RETURN jsonb_build_object(
        'valid', true,
        'risk_score', v_risk_score,
        'risk_factors', to_jsonb(v_risk_factors)
    );
END;
$$ LANGUAGE plpgsql;

-- Anti-sniping: Extend auction if bid in last 30 seconds
CREATE OR REPLACE FUNCTION extend_auction_on_late_bid(
    p_auction_id uuid,
    p_bid_id uuid,
    p_extension_seconds integer DEFAULT 30
)
RETURNS jsonb AS $$
DECLARE
    v_auction RECORD;
    v_time_remaining integer;
    v_new_end_time timestamptz;
BEGIN
    SELECT * INTO v_auction FROM auctions WHERE id = p_auction_id;
    
    IF NOT FOUND THEN
        RETURN jsonb_build_object('extended', false, 'reason', 'Auction not found');
    END IF;
    
    -- Calculate time remaining
    v_time_remaining := EXTRACT(EPOCH FROM v_auction.end_time - now());
    
    -- If less than 30 seconds remaining, extend
    IF v_time_remaining <= 30 AND v_time_remaining > 0 THEN
        v_new_end_time := now() + (p_extension_seconds || ' seconds')::interval;
        
        UPDATE auctions SET end_time = v_new_end_time WHERE id = p_auction_id;
        
        INSERT INTO auction_extensions (
            auction_id, triggered_by_bid_id, original_end_time, new_end_time, extension_seconds
        ) VALUES (
            p_auction_id, p_bid_id, v_auction.end_time, v_new_end_time, p_extension_seconds
        );
        
        RETURN jsonb_build_object('extended', true, 'new_end_time', v_new_end_time);
    END IF;
    
    RETURN jsonb_build_object('extended', false, 'reason', 'Not in sniping window');
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- RLS POLICIES
-- ============================================================================

ALTER TABLE user_interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE bid_validations ENABLE ROW LEVEL SECURITY;
ALTER TABLE shill_bid_alerts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own interactions" ON user_interactions;
CREATE POLICY "Users can view own interactions" ON user_interactions
    FOR SELECT USING (user_id = auth.uid());

DROP POLICY IF EXISTS "System can insert interactions" ON user_interactions;
CREATE POLICY "System can insert interactions" ON user_interactions
    FOR INSERT WITH CHECK (true);

-- Bid validations visible to admin only
DROP POLICY IF EXISTS "Bid validations admin only" ON bid_validations;
CREATE POLICY "Bid validations admin only" ON bid_validations
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
    );

-- Shill alerts admin only
DROP POLICY IF EXISTS "Shill alerts admin only" ON shill_bid_alerts;
CREATE POLICY "Shill alerts admin only" ON shill_bid_alerts
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
    );

