-- Seller Dashboard Migration
-- Comprehensive seller back-office functionality

-- ============================================================================
-- SELLER STATISTICS VIEW
-- ============================================================================

-- Function to get seller dashboard stats
CREATE OR REPLACE FUNCTION get_seller_dashboard_stats(p_seller_id uuid)
RETURNS jsonb AS $$
DECLARE
    v_total_sales numeric;
    v_net_profit numeric;
    v_orders_today integer;
    v_pending_shipments integer;
    v_refunds_pending integer;
    v_active_products integer;
    v_low_stock_count integer;
    v_avg_rating numeric;
    v_total_reviews integer;
BEGIN
    -- Total sales (all time)
    SELECT COALESCE(SUM(total), 0) INTO v_total_sales
    FROM orders
    WHERE seller_id = p_seller_id AND status IN ('completed', 'delivered');

    -- Net profit (sales - platform fees, estimated at 10%)
    v_net_profit := v_total_sales * 0.9;

    -- Orders today
    SELECT COUNT(*) INTO v_orders_today
    FROM orders
    WHERE seller_id = p_seller_id
    AND created_at >= CURRENT_DATE;

    -- Pending shipments
    SELECT COUNT(*) INTO v_pending_shipments
    FROM orders
    WHERE seller_id = p_seller_id
    AND status IN ('pending', 'processing', 'paid')
    AND shipping_status IS DISTINCT FROM 'shipped';

    -- Refunds in review
    SELECT COUNT(*) INTO v_refunds_pending
    FROM orders
    WHERE seller_id = p_seller_id
    AND refund_status = 'requested';

    -- Active products
    SELECT COUNT(*) INTO v_active_products
    FROM products
    WHERE seller_id = p_seller_id
    AND status = 'active';

    -- Low stock count (stock < 5)
    SELECT COUNT(*) INTO v_low_stock_count
    FROM products
    WHERE seller_id = p_seller_id
    AND stock > 0 AND stock < 5
    AND status = 'active';

    -- Average rating
    SELECT COALESCE(AVG(rating), 0), COUNT(*) INTO v_avg_rating, v_total_reviews
    FROM reviews r
    JOIN products p ON r.product_id = p.id
    WHERE p.seller_id = p_seller_id;

    RETURN jsonb_build_object(
        'total_sales', v_total_sales,
        'net_profit', v_net_profit,
        'orders_today', v_orders_today,
        'pending_shipments', v_pending_shipments,
        'refunds_pending', v_refunds_pending,
        'active_products', v_active_products,
        'low_stock_count', v_low_stock_count,
        'avg_rating', ROUND(v_avg_rating, 2),
        'total_reviews', v_total_reviews
    );
EXCEPTION
    WHEN OTHERS THEN
        RETURN jsonb_build_object(
            'total_sales', 0,
            'net_profit', 0,
            'orders_today', 0,
            'pending_shipments', 0,
            'refunds_pending', 0,
            'active_products', 0,
            'low_stock_count', 0,
            'avg_rating', 0,
            'total_reviews', 0
        );
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================================================
-- SALES ANALYTICS
-- ============================================================================

-- Function to get sales by period
CREATE OR REPLACE FUNCTION get_seller_sales_analytics(
    p_seller_id uuid,
    p_period text DEFAULT 'month',
    p_limit integer DEFAULT 30
)
RETURNS TABLE (
    period_date date,
    order_count bigint,
    total_sales numeric,
    avg_order_value numeric
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        CASE 
            WHEN p_period = 'day' THEN DATE(o.created_at)
            WHEN p_period = 'week' THEN DATE_TRUNC('week', o.created_at)::date
            WHEN p_period = 'month' THEN DATE_TRUNC('month', o.created_at)::date
            ELSE DATE(o.created_at)
        END AS period_date,
        COUNT(*)::bigint AS order_count,
        COALESCE(SUM(o.total), 0)::numeric AS total_sales,
        COALESCE(AVG(o.total), 0)::numeric AS avg_order_value
    FROM orders o
    WHERE o.seller_id = p_seller_id
    AND o.status NOT IN ('cancelled', 'refunded')
    GROUP BY 1
    ORDER BY 1 DESC
    LIMIT p_limit;
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================================================
-- TOP PRODUCTS
-- ============================================================================

CREATE OR REPLACE FUNCTION get_seller_top_products(
    p_seller_id uuid,
    p_limit integer DEFAULT 10,
    p_days integer DEFAULT 30
)
RETURNS TABLE (
    product_id uuid,
    product_title text,
    product_image text,
    units_sold bigint,
    revenue numeric,
    views integer
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        p.id AS product_id,
        p.title AS product_title,
        p.images[1] AS product_image,
        COALESCE(SUM(oi.quantity), 0)::bigint AS units_sold,
        COALESCE(SUM(oi.quantity * oi.price), 0)::numeric AS revenue,
        COALESCE(p.views, 0) AS views
    FROM products p
    LEFT JOIN order_items oi ON p.id = oi.product_id
    LEFT JOIN orders o ON oi.order_id = o.id 
        AND o.created_at >= CURRENT_DATE - p_days
        AND o.status NOT IN ('cancelled', 'refunded')
    WHERE p.seller_id = p_seller_id
    GROUP BY p.id, p.title, p.images, p.views
    ORDER BY units_sold DESC, revenue DESC
    LIMIT p_limit;
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================================================
-- INVENTORY MANAGEMENT
-- ============================================================================

-- Low stock products
CREATE OR REPLACE FUNCTION get_low_stock_products(
    p_seller_id uuid,
    p_threshold integer DEFAULT 5
)
RETURNS TABLE (
    product_id uuid,
    product_title text,
    current_stock integer,
    last_sold_at timestamptz
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        p.id AS product_id,
        p.title AS product_title,
        p.stock AS current_stock,
        (
            SELECT MAX(o.created_at) 
            FROM order_items oi 
            JOIN orders o ON oi.order_id = o.id 
            WHERE oi.product_id = p.id
        ) AS last_sold_at
    FROM products p
    WHERE p.seller_id = p_seller_id
    AND p.stock <= p_threshold
    AND p.status = 'active'
    ORDER BY p.stock ASC;
END;
$$ LANGUAGE plpgsql STABLE;

-- Bulk update stock
CREATE OR REPLACE FUNCTION bulk_update_stock(
    p_seller_id uuid,
    p_updates jsonb -- [{product_id, new_stock}]
)
RETURNS jsonb AS $$
DECLARE
    v_update jsonb;
    v_updated_count integer := 0;
BEGIN
    FOR v_update IN SELECT * FROM jsonb_array_elements(p_updates)
    LOOP
        UPDATE products
        SET 
            stock = (v_update->>'new_stock')::integer,
            updated_at = now()
        WHERE 
            id = (v_update->>'product_id')::uuid
            AND seller_id = p_seller_id;
        
        IF FOUND THEN
            v_updated_count := v_updated_count + 1;
        END IF;
    END LOOP;
    
    RETURN jsonb_build_object('success', true, 'updated_count', v_updated_count);
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- ORDER MANAGEMENT
-- ============================================================================

-- Get seller orders with details
CREATE OR REPLACE FUNCTION get_seller_orders_detailed(
    p_seller_id uuid,
    p_status text DEFAULT NULL,
    p_limit integer DEFAULT 50,
    p_offset integer DEFAULT 0
)
RETURNS TABLE (
    order_id uuid,
    order_number text,
    buyer_name text,
    buyer_email text,
    shipping_address jsonb,
    items jsonb,
    subtotal numeric,
    shipping_cost numeric,
    total numeric,
    payment_status text,
    order_status text,
    shipping_status text,
    fraud_score numeric,
    created_at timestamptz
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        o.id AS order_id,
        o.order_number,
        pr.display_name AS buyer_name,
        u.email AS buyer_email,
        o.shipping_address,
        (
            SELECT jsonb_agg(jsonb_build_object(
                'product_id', oi.product_id,
                'title', p.title,
                'quantity', oi.quantity,
                'price', oi.price,
                'image', p.images[1]
            ))
            FROM order_items oi
            JOIN products p ON oi.product_id = p.id
            WHERE oi.order_id = o.id
        ) AS items,
        o.subtotal,
        o.shipping_cost,
        o.total,
        o.payment_status,
        o.status AS order_status,
        o.shipping_status,
        COALESCE(o.fraud_score, 0) AS fraud_score,
        o.created_at
    FROM orders o
    JOIN profiles pr ON o.buyer_id = pr.id
    JOIN auth.users u ON o.buyer_id = u.id
    WHERE o.seller_id = p_seller_id
    AND (p_status IS NULL OR o.status = p_status)
    ORDER BY o.created_at DESC
    LIMIT p_limit
    OFFSET p_offset;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- ============================================================================
-- EARNINGS & PAYOUTS
-- ============================================================================

-- Get earnings breakdown
CREATE OR REPLACE FUNCTION get_seller_earnings_breakdown(
    p_seller_id uuid,
    p_start_date timestamptz DEFAULT NULL,
    p_end_date timestamptz DEFAULT NULL
)
RETURNS jsonb AS $$
DECLARE
    v_start_date timestamptz;
    v_end_date timestamptz;
    v_gross_sales numeric;
    v_platform_fees numeric;
    v_payment_fees numeric;
    v_refunds numeric;
    v_net_earnings numeric;
    v_pending_payout numeric;
    v_paid_out numeric;
BEGIN
    v_start_date := COALESCE(p_start_date, CURRENT_DATE - INTERVAL '30 days');
    v_end_date := COALESCE(p_end_date, now());
    
    -- Gross sales
    SELECT COALESCE(SUM(total), 0) INTO v_gross_sales
    FROM orders
    WHERE seller_id = p_seller_id
    AND status IN ('completed', 'delivered')
    AND created_at BETWEEN v_start_date AND v_end_date;
    
    -- Platform fees (10%)
    v_platform_fees := v_gross_sales * 0.10;
    
    -- Payment processing fees (2.9% + $0.30 per transaction)
    SELECT COALESCE(SUM(total * 0.029 + 0.30), 0) INTO v_payment_fees
    FROM orders
    WHERE seller_id = p_seller_id
    AND status IN ('completed', 'delivered')
    AND created_at BETWEEN v_start_date AND v_end_date;
    
    -- Refunds
    SELECT COALESCE(SUM(refund_amount), 0) INTO v_refunds
    FROM orders
    WHERE seller_id = p_seller_id
    AND refund_status = 'completed'
    AND created_at BETWEEN v_start_date AND v_end_date;
    
    v_net_earnings := v_gross_sales - v_platform_fees - v_payment_fees - v_refunds;
    
    -- Pending payout
    SELECT COALESCE(pending_balance, 0) INTO v_pending_payout
    FROM wallets
    WHERE user_id = p_seller_id;
    
    -- Total paid out
    SELECT COALESCE(SUM(amount), 0) INTO v_paid_out
    FROM payouts
    WHERE user_id = p_seller_id
    AND status = 'completed';
    
    RETURN jsonb_build_object(
        'period', jsonb_build_object('start', v_start_date, 'end', v_end_date),
        'gross_sales', v_gross_sales,
        'platform_fees', v_platform_fees,
        'payment_fees', ROUND(v_payment_fees, 2),
        'refunds', v_refunds,
        'net_earnings', v_net_earnings,
        'pending_payout', v_pending_payout,
        'total_paid_out', v_paid_out
    );
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================================================
-- PROMOTIONS
-- ============================================================================

CREATE TABLE IF NOT EXISTS seller_promotions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    name text NOT NULL,
    promo_type text NOT NULL CHECK (promo_type IN ('discount_code', 'flash_sale', 'bundle', 'free_shipping')),
    -- Discount details
    discount_type text CHECK (discount_type IN ('percentage', 'fixed_amount')),
    discount_value numeric(10,2),
    discount_code text,
    -- Conditions
    min_purchase numeric(10,2),
    max_uses integer,
    current_uses integer DEFAULT 0,
    applies_to text DEFAULT 'all', -- 'all', 'specific_products', 'category'
    product_ids uuid[] DEFAULT '{}',
    category_path text,
    -- Timing
    starts_at timestamptz NOT NULL,
    ends_at timestamptz NOT NULL,
    -- Status
    is_active boolean DEFAULT true,
    created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_seller_promotions_seller ON seller_promotions(seller_id);
CREATE INDEX IF NOT EXISTS idx_seller_promotions_code ON seller_promotions(discount_code) WHERE discount_code IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_seller_promotions_active ON seller_promotions(is_active, starts_at, ends_at);

-- RLS
ALTER TABLE seller_promotions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Sellers can manage their promotions" ON seller_promotions;
CREATE POLICY "Sellers can manage their promotions" ON seller_promotions
    FOR ALL USING (seller_id = auth.uid());

DROP POLICY IF EXISTS "Anyone can view active promotions" ON seller_promotions;
CREATE POLICY "Anyone can view active promotions" ON seller_promotions
    FOR SELECT USING (is_active = true AND starts_at <= now() AND ends_at >= now());

-- ============================================================================
-- REVIEW MANAGEMENT
-- ============================================================================

-- Seller review responses
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'reviews' AND column_name = 'seller_response') THEN
        ALTER TABLE reviews ADD COLUMN seller_response text;
        ALTER TABLE reviews ADD COLUMN seller_response_at timestamptz;
    END IF;
END $$;

-- Get reviews for seller with analytics
CREATE OR REPLACE FUNCTION get_seller_reviews_analytics(p_seller_id uuid)
RETURNS jsonb AS $$
DECLARE
    v_total_reviews integer;
    v_avg_rating numeric;
    v_rating_distribution jsonb;
    v_response_rate numeric;
BEGIN
    -- Total reviews
    SELECT COUNT(*), COALESCE(AVG(rating), 0) INTO v_total_reviews, v_avg_rating
    FROM reviews r
    JOIN products p ON r.product_id = p.id
    WHERE p.seller_id = p_seller_id;
    
    -- Rating distribution
    SELECT jsonb_object_agg(rating::text, cnt) INTO v_rating_distribution
    FROM (
        SELECT r.rating, COUNT(*) as cnt
        FROM reviews r
        JOIN products p ON r.product_id = p.id
        WHERE p.seller_id = p_seller_id
        GROUP BY r.rating
    ) AS dist;
    
    -- Response rate
    SELECT 
        CASE WHEN COUNT(*) > 0 
            THEN ROUND((COUNT(*) FILTER (WHERE seller_response IS NOT NULL)::numeric / COUNT(*)) * 100, 1)
            ELSE 0 
        END INTO v_response_rate
    FROM reviews r
    JOIN products p ON r.product_id = p.id
    WHERE p.seller_id = p_seller_id;
    
    RETURN jsonb_build_object(
        'total_reviews', v_total_reviews,
        'avg_rating', ROUND(v_avg_rating, 2),
        'rating_distribution', COALESCE(v_rating_distribution, '{}'::jsonb),
        'response_rate', v_response_rate
    );
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================================================
-- AUDIT LOG FOR SELLER ACTIONS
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

-- Trigger to log product changes
CREATE OR REPLACE FUNCTION log_product_changes()
RETURNS trigger AS $$
BEGIN
    IF TG_OP = 'UPDATE' THEN
        INSERT INTO seller_audit_log (seller_id, action, entity_type, entity_id, old_value, new_value)
        VALUES (NEW.seller_id, 'update', 'product', NEW.id::text, to_jsonb(OLD), to_jsonb(NEW));
    ELSIF TG_OP = 'DELETE' THEN
        INSERT INTO seller_audit_log (seller_id, action, entity_type, entity_id, old_value)
        VALUES (OLD.seller_id, 'delete', 'product', OLD.id::text, to_jsonb(OLD));
    ELSIF TG_OP = 'INSERT' THEN
        INSERT INTO seller_audit_log (seller_id, action, entity_type, entity_id, new_value)
        VALUES (NEW.seller_id, 'create', 'product', NEW.id::text, to_jsonb(NEW));
    END IF;
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_log_product_changes ON products;
CREATE TRIGGER trg_log_product_changes
    AFTER INSERT OR UPDATE OR DELETE ON products
    FOR EACH ROW EXECUTE FUNCTION log_product_changes();

-- ============================================================================
-- SAFETY: Prevent editing shipped orders
-- ============================================================================

CREATE OR REPLACE FUNCTION prevent_shipped_order_edit()
RETURNS trigger AS $$
BEGIN
    IF OLD.shipping_status = 'shipped' OR OLD.status = 'delivered' THEN
        IF NEW.status != OLD.status OR NEW.total != OLD.total THEN
            RAISE EXCEPTION 'Cannot modify order after shipment';
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_prevent_shipped_order_edit ON orders;

DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'orders') THEN
        CREATE TRIGGER trg_prevent_shipped_order_edit
            BEFORE UPDATE ON orders
            FOR EACH ROW EXECUTE FUNCTION prevent_shipped_order_edit();
    END IF;
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

