-- ============================================================================
-- COMPLETE PLATFORM SYSTEMS MIGRATION
-- Push Notifications, Auction Reports, Seller Promotions, Audit Logs
-- ============================================================================

-- ============================================================================
-- PUSH NOTIFICATIONS SUBSCRIPTIONS
-- ============================================================================

CREATE TABLE IF NOT EXISTS push_subscriptions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    endpoint text NOT NULL,
    p256dh text,
    auth text,
    user_agent text,
    is_active boolean DEFAULT true,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    UNIQUE(user_id, endpoint)
);

CREATE INDEX IF NOT EXISTS idx_push_subscriptions_user ON push_subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_push_subscriptions_active ON push_subscriptions(is_active) WHERE is_active = true;

-- ============================================================================
-- AUCTION REPORTS (Fraud reporting)
-- ============================================================================

CREATE TABLE IF NOT EXISTS auction_reports (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    auction_id uuid NOT NULL,
    reporter_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    report_type text NOT NULL CHECK (report_type IN (
        'shill_bidding', 'fake_bids', 'price_manipulation', 'bot_activity', 'other'
    )),
    description text NOT NULL,
    evidence_urls text[] DEFAULT '{}',
    status text DEFAULT 'pending' CHECK (status IN ('pending', 'investigating', 'resolved', 'dismissed')),
    resolution_notes text,
    resolved_by uuid REFERENCES profiles(id),
    resolved_at timestamptz,
    created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_auction_reports_auction ON auction_reports(auction_id);
CREATE INDEX IF NOT EXISTS idx_auction_reports_status ON auction_reports(status);

-- ============================================================================
-- SELLER PROMOTIONS
-- ============================================================================

CREATE TABLE IF NOT EXISTS seller_promotions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    name text NOT NULL,
    promo_type text NOT NULL CHECK (promo_type IN ('discount_code', 'flash_sale', 'bundle', 'free_shipping')),
    discount_type text CHECK (discount_type IN ('percentage', 'fixed_amount')),
    discount_value numeric(10,2) NOT NULL,
    discount_code text,
    min_purchase numeric(10,2) DEFAULT 0,
    max_uses integer,
    current_uses integer DEFAULT 0,
    applies_to text DEFAULT 'all' CHECK (applies_to IN ('all', 'specific_products', 'specific_categories')),
    product_ids uuid[] DEFAULT '{}',
    category_ids uuid[] DEFAULT '{}',
    starts_at timestamptz DEFAULT now(),
    ends_at timestamptz,
    is_active boolean DEFAULT true,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_seller_promotions_seller ON seller_promotions(seller_id);
CREATE INDEX IF NOT EXISTS idx_seller_promotions_active ON seller_promotions(is_active, starts_at, ends_at);
CREATE UNIQUE INDEX IF NOT EXISTS idx_seller_promotions_code ON seller_promotions(discount_code) WHERE discount_code IS NOT NULL;

-- ============================================================================
-- SELLER AUDIT LOG
-- ============================================================================

CREATE TABLE IF NOT EXISTS seller_audit_log (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    action text NOT NULL,
    entity_type text NOT NULL,
    entity_id text,
    old_value jsonb,
    new_value jsonb,
    ip_address text,
    user_agent text,
    created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_seller_audit_log_seller ON seller_audit_log(seller_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_seller_audit_log_entity ON seller_audit_log(entity_type, entity_id);

-- ============================================================================
-- PAYOUTS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS payouts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    amount numeric(10,2) NOT NULL,
    currency text DEFAULT 'USD',
    status text DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    payout_method text CHECK (payout_method IN ('bank_transfer', 'paypal', 'stripe')),
    payout_details jsonb DEFAULT '{}',
    reference text,
    notes text,
    processed_at timestamptz,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_payouts_user ON payouts(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_payouts_status ON payouts(status);

-- ============================================================================
-- EARNINGS BREAKDOWN FUNCTION
-- ============================================================================

CREATE OR REPLACE FUNCTION get_seller_earnings_breakdown(
    p_seller_id uuid,
    p_start_date timestamptz DEFAULT NULL,
    p_end_date timestamptz DEFAULT NULL
)
RETURNS jsonb AS $$
DECLARE
    v_gross_sales numeric;
    v_platform_fees numeric;
    v_payment_fees numeric;
    v_refunds numeric;
    v_pending_payout numeric;
    v_total_paid numeric;
BEGIN
    -- Default to last 30 days if no dates specified
    IF p_start_date IS NULL THEN
        p_start_date := CURRENT_DATE - INTERVAL '30 days';
    END IF;
    IF p_end_date IS NULL THEN
        p_end_date := now();
    END IF;

    -- Gross sales from completed orders
    SELECT COALESCE(SUM(total), 0) INTO v_gross_sales
    FROM orders
    WHERE seller_id = p_seller_id
    AND status IN ('completed', 'delivered')
    AND created_at BETWEEN p_start_date AND p_end_date;

    -- Platform fees (10% estimated)
    v_platform_fees := v_gross_sales * 0.10;

    -- Payment processing fees (2.9% + $0.30 estimated per transaction)
    SELECT COALESCE(COUNT(*) * 0.30 + SUM(total) * 0.029, 0) INTO v_payment_fees
    FROM orders
    WHERE seller_id = p_seller_id
    AND status IN ('completed', 'delivered')
    AND created_at BETWEEN p_start_date AND p_end_date;

    -- Refunds
    SELECT COALESCE(SUM(refund_amount), 0) INTO v_refunds
    FROM orders
    WHERE seller_id = p_seller_id
    AND refund_status = 'completed'
    AND created_at BETWEEN p_start_date AND p_end_date;

    -- Pending payout (orders completed but not yet paid out)
    SELECT COALESCE(SUM(total), 0) INTO v_pending_payout
    FROM orders
    WHERE seller_id = p_seller_id
    AND status IN ('completed', 'delivered')
    AND id NOT IN (SELECT DISTINCT order_id FROM payouts WHERE status = 'completed');

    -- Total already paid out
    SELECT COALESCE(SUM(amount), 0) INTO v_total_paid
    FROM payouts
    WHERE user_id = p_seller_id
    AND status = 'completed';

    RETURN jsonb_build_object(
        'period', jsonb_build_object('start', p_start_date, 'end', p_end_date),
        'gross_sales', ROUND(v_gross_sales, 2),
        'platform_fees', ROUND(v_platform_fees, 2),
        'payment_fees', ROUND(v_payment_fees, 2),
        'refunds', ROUND(v_refunds, 2),
        'net_earnings', ROUND(v_gross_sales - v_platform_fees - v_payment_fees - v_refunds, 2),
        'pending_payout', ROUND(v_pending_payout * 0.9, 2), -- After fees
        'total_paid_out', ROUND(v_total_paid, 2)
    );
EXCEPTION
    WHEN OTHERS THEN
        RETURN jsonb_build_object(
            'error', SQLERRM,
            'gross_sales', 0,
            'platform_fees', 0,
            'payment_fees', 0,
            'refunds', 0,
            'net_earnings', 0,
            'pending_payout', 0,
            'total_paid_out', 0
        );
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================================================
-- REVIEWS ANALYTICS FUNCTION
-- ============================================================================

CREATE OR REPLACE FUNCTION get_seller_reviews_analytics(p_seller_id uuid)
RETURNS jsonb AS $$
DECLARE
    v_total_reviews integer;
    v_avg_rating numeric;
    v_responded_count integer;
    v_rating_dist jsonb;
BEGIN
    -- Get review stats for products owned by seller
    SELECT 
        COUNT(*)::integer,
        COALESCE(AVG(r.rating), 0)
    INTO v_total_reviews, v_avg_rating
    FROM reviews r
    JOIN products p ON r.product_id = p.id
    WHERE p.seller_id = p_seller_id;

    -- Count responded reviews
    SELECT COUNT(*)::integer INTO v_responded_count
    FROM reviews r
    JOIN products p ON r.product_id = p.id
    WHERE p.seller_id = p_seller_id
    AND r.seller_response IS NOT NULL;

    -- Rating distribution
    SELECT jsonb_object_agg(rating::text, count) INTO v_rating_dist
    FROM (
        SELECT r.rating, COUNT(*)::integer as count
        FROM reviews r
        JOIN products p ON r.product_id = p.id
        WHERE p.seller_id = p_seller_id
        GROUP BY r.rating
    ) sub;

    RETURN jsonb_build_object(
        'total_reviews', v_total_reviews,
        'avg_rating', ROUND(v_avg_rating, 2),
        'rating_distribution', COALESCE(v_rating_dist, '{}'::jsonb),
        'response_rate', CASE WHEN v_total_reviews > 0 
            THEN ROUND((v_responded_count::numeric / v_total_reviews) * 100, 1)
            ELSE 0 END
    );
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================================================
-- RLS POLICIES
-- ============================================================================

ALTER TABLE push_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE auction_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE seller_promotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE seller_audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE payouts ENABLE ROW LEVEL SECURITY;

-- Push subscriptions
DROP POLICY IF EXISTS "Users manage own subscriptions" ON push_subscriptions;
CREATE POLICY "Users manage own subscriptions" ON push_subscriptions
    FOR ALL USING (user_id = auth.uid());

-- Auction reports
DROP POLICY IF EXISTS "Users can create reports" ON auction_reports;
CREATE POLICY "Users can create reports" ON auction_reports
    FOR INSERT WITH CHECK (reporter_id = auth.uid());

DROP POLICY IF EXISTS "Users can view own reports" ON auction_reports;
CREATE POLICY "Users can view own reports" ON auction_reports
    FOR SELECT USING (reporter_id = auth.uid());

-- Seller promotions
DROP POLICY IF EXISTS "Sellers manage own promotions" ON seller_promotions;
CREATE POLICY "Sellers manage own promotions" ON seller_promotions
    FOR ALL USING (seller_id = auth.uid());

DROP POLICY IF EXISTS "Anyone can view active promotions" ON seller_promotions;
CREATE POLICY "Anyone can view active promotions" ON seller_promotions
    FOR SELECT USING (is_active = true AND starts_at <= now() AND (ends_at IS NULL OR ends_at > now()));

-- Seller audit log
DROP POLICY IF EXISTS "Sellers view own audit log" ON seller_audit_log;
CREATE POLICY "Sellers view own audit log" ON seller_audit_log
    FOR SELECT USING (seller_id = auth.uid());

-- Payouts
DROP POLICY IF EXISTS "Users view own payouts" ON payouts;
CREATE POLICY "Users view own payouts" ON payouts
    FOR SELECT USING (user_id = auth.uid());

-- ============================================================================
-- AUDIT LOG TRIGGER FUNCTION
-- ============================================================================

CREATE OR REPLACE FUNCTION log_seller_action()
RETURNS trigger AS $$
BEGIN
    INSERT INTO seller_audit_log (seller_id, action, entity_type, entity_id, old_value, new_value)
    VALUES (
        COALESCE(NEW.seller_id, OLD.seller_id),
        TG_OP,
        TG_TABLE_NAME,
        COALESCE(NEW.id::text, OLD.id::text),
        CASE WHEN TG_OP = 'DELETE' THEN row_to_json(OLD) ELSE NULL END,
        CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN row_to_json(NEW) ELSE NULL END
    );
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Add audit triggers to key tables
DROP TRIGGER IF EXISTS audit_products ON products;
CREATE TRIGGER audit_products
    AFTER INSERT OR UPDATE OR DELETE ON products
    FOR EACH ROW EXECUTE FUNCTION log_seller_action();

DROP TRIGGER IF EXISTS audit_seller_promotions ON seller_promotions;
CREATE TRIGGER audit_seller_promotions
    AFTER INSERT OR UPDATE OR DELETE ON seller_promotions
    FOR EACH ROW EXECUTE FUNCTION log_seller_action();
