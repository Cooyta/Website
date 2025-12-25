-- Analytics & Event Tracking System
-- Privacy-safe, structured analytics with offline support

-- ============================================================================
-- ANALYTICS EVENTS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS analytics_events (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    namespace text NOT NULL,
    event_name text NOT NULL,
    event_data jsonb DEFAULT '{}',
    user_id_hash text, -- Anonymized user ID
    session_id text,
    page_url text,
    device_type text,
    created_at timestamptz DEFAULT now()
);

-- Indexes for efficient querying
CREATE INDEX IF NOT EXISTS idx_analytics_events_namespace ON analytics_events(namespace);
CREATE INDEX IF NOT EXISTS idx_analytics_events_name ON analytics_events(event_name);
CREATE INDEX IF NOT EXISTS idx_analytics_events_created ON analytics_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_events_session ON analytics_events(session_id);
CREATE INDEX IF NOT EXISTS idx_analytics_events_namespace_created ON analytics_events(namespace, created_at DESC);

-- Composite index for dashboard queries
CREATE INDEX IF NOT EXISTS idx_analytics_events_dashboard 
    ON analytics_events(namespace, event_name, created_at DESC);

-- JSONB index for event data queries
CREATE INDEX IF NOT EXISTS idx_analytics_events_data ON analytics_events USING gin(event_data);

-- ============================================================================
-- ANALYTICS AGGREGATIONS (FOR DASHBOARDS)
-- ============================================================================

-- Daily aggregated metrics
CREATE TABLE IF NOT EXISTS analytics_daily_metrics (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    date date NOT NULL,
    namespace text NOT NULL,
    event_name text NOT NULL,
    count integer DEFAULT 0,
    unique_sessions integer DEFAULT 0,
    unique_users integer DEFAULT 0,
    metadata jsonb DEFAULT '{}',
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    UNIQUE(date, namespace, event_name)
);

CREATE INDEX IF NOT EXISTS idx_analytics_daily_date ON analytics_daily_metrics(date DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_daily_namespace ON analytics_daily_metrics(namespace, date DESC);

-- ============================================================================
-- PRODUCT ANALYTICS
-- ============================================================================

-- Product view counts (real-time counter)
CREATE TABLE IF NOT EXISTS product_analytics (
    product_id uuid PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE,
    views_today integer DEFAULT 0,
    views_week integer DEFAULT 0,
    views_month integer DEFAULT 0,
    views_total integer DEFAULT 0,
    cart_adds_today integer DEFAULT 0,
    cart_adds_total integer DEFAULT 0,
    purchases_total integer DEFAULT 0,
    wishlist_adds_total integer DEFAULT 0,
    shares_total integer DEFAULT 0,
    last_viewed_at timestamptz,
    updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_product_analytics_views ON product_analytics(views_total DESC);

-- ============================================================================
-- SEARCH ANALYTICS
-- ============================================================================

CREATE TABLE IF NOT EXISTS search_analytics (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    query text NOT NULL,
    query_normalized text NOT NULL,
    search_type text DEFAULT 'text',
    results_count integer DEFAULT 0,
    clicked_result_id text,
    clicked_position integer,
    session_id text,
    user_id_hash text,
    created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_search_analytics_query ON search_analytics(query_normalized);
CREATE INDEX IF NOT EXISTS idx_search_analytics_created ON search_analytics(created_at DESC);

-- Popular searches view
CREATE OR REPLACE VIEW popular_searches AS
SELECT 
    query_normalized,
    COUNT(*) as search_count,
    AVG(results_count) as avg_results,
    COUNT(clicked_result_id)::float / NULLIF(COUNT(*), 0) as click_through_rate
FROM search_analytics
WHERE created_at > now() - interval '7 days'
GROUP BY query_normalized
HAVING COUNT(*) >= 3
ORDER BY search_count DESC
LIMIT 100;

-- ============================================================================
-- CONVERSION FUNNELS
-- ============================================================================

CREATE TABLE IF NOT EXISTS conversion_events (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    funnel_name text NOT NULL,
    step_number integer NOT NULL,
    step_name text NOT NULL,
    session_id text NOT NULL,
    user_id_hash text,
    metadata jsonb DEFAULT '{}',
    created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_conversion_funnel ON conversion_events(funnel_name, step_number);
CREATE INDEX IF NOT EXISTS idx_conversion_session ON conversion_events(session_id);
CREATE INDEX IF NOT EXISTS idx_conversion_created ON conversion_events(created_at DESC);

-- ============================================================================
-- REAL-TIME DASHBOARD FUNCTIONS
-- ============================================================================

-- Get event counts for dashboard
CREATE OR REPLACE FUNCTION get_analytics_summary(
    p_namespace text DEFAULT NULL,
    p_start_date timestamptz DEFAULT now() - interval '7 days',
    p_end_date timestamptz DEFAULT now()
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
        COUNT(*) as event_count,
        COUNT(DISTINCT ae.session_id) as unique_sessions,
        ROUND(COUNT(*)::numeric / GREATEST(EXTRACT(EPOCH FROM (p_end_date - p_start_date)) / 86400, 1), 2) as avg_per_day
    FROM analytics_events ae
    WHERE ae.created_at BETWEEN p_start_date AND p_end_date
    AND (p_namespace IS NULL OR ae.namespace = p_namespace)
    GROUP BY ae.event_name
    ORDER BY event_count DESC;
END;
$$ LANGUAGE plpgsql STABLE;

-- Get conversion funnel analysis
CREATE OR REPLACE FUNCTION get_funnel_analysis(
    p_funnel_name text,
    p_start_date timestamptz DEFAULT now() - interval '30 days'
)
RETURNS TABLE (
    step_number integer,
    step_name text,
    sessions bigint,
    conversion_rate numeric
) AS $$
DECLARE
    first_step_count bigint;
BEGIN
    -- Get first step count
    SELECT COUNT(DISTINCT session_id) INTO first_step_count
    FROM conversion_events
    WHERE funnel_name = p_funnel_name
    AND step_number = 1
    AND created_at >= p_start_date;

    RETURN QUERY
    SELECT 
        ce.step_number,
        ce.step_name,
        COUNT(DISTINCT ce.session_id) as sessions,
        ROUND(COUNT(DISTINCT ce.session_id)::numeric / NULLIF(first_step_count, 0) * 100, 2) as conversion_rate
    FROM conversion_events ce
    WHERE ce.funnel_name = p_funnel_name
    AND ce.created_at >= p_start_date
    GROUP BY ce.step_number, ce.step_name
    ORDER BY ce.step_number;
END;
$$ LANGUAGE plpgsql STABLE;

-- Get top products by engagement
CREATE OR REPLACE FUNCTION get_top_products_by_engagement(
    p_limit integer DEFAULT 10,
    p_period text DEFAULT 'week'
)
RETURNS TABLE (
    product_id uuid,
    product_title text,
    views integer,
    cart_adds integer,
    purchases integer,
    engagement_score numeric
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        pa.product_id,
        p.title as product_title,
        CASE p_period 
            WHEN 'day' THEN pa.views_today
            WHEN 'week' THEN pa.views_week
            WHEN 'month' THEN pa.views_month
            ELSE pa.views_total
        END as views,
        pa.cart_adds_total as cart_adds,
        pa.purchases_total as purchases,
        (
            CASE p_period 
                WHEN 'day' THEN pa.views_today
                WHEN 'week' THEN pa.views_week
                WHEN 'month' THEN pa.views_month
                ELSE pa.views_total
            END * 1 +
            pa.cart_adds_total * 5 +
            pa.purchases_total * 10
        )::numeric as engagement_score
    FROM product_analytics pa
    JOIN products p ON p.id = pa.product_id
    WHERE p.status = 'active'
    ORDER BY engagement_score DESC
    LIMIT p_limit;
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================================================
-- AGGREGATION TRIGGER
-- ============================================================================

-- Function to update daily aggregations
CREATE OR REPLACE FUNCTION update_daily_analytics()
RETURNS trigger AS $$
BEGIN
    INSERT INTO analytics_daily_metrics (date, namespace, event_name, count, unique_sessions)
    VALUES (
        DATE(NEW.created_at),
        NEW.namespace,
        NEW.event_name,
        1,
        1
    )
    ON CONFLICT (date, namespace, event_name)
    DO UPDATE SET
        count = analytics_daily_metrics.count + 1,
        unique_sessions = analytics_daily_metrics.unique_sessions + 
            CASE WHEN NOT EXISTS (
                SELECT 1 FROM analytics_events 
                WHERE session_id = NEW.session_id 
                AND namespace = NEW.namespace 
                AND event_name = NEW.event_name
                AND DATE(created_at) = DATE(NEW.created_at)
                AND id != NEW.id
            ) THEN 1 ELSE 0 END,
        updated_at = now();
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_analytics_daily_update ON analytics_events;
CREATE TRIGGER trg_analytics_daily_update
    AFTER INSERT ON analytics_events
    FOR EACH ROW
    EXECUTE FUNCTION update_daily_analytics();

-- ============================================================================
-- PRODUCT ANALYTICS TRIGGER
-- ============================================================================

-- Update product analytics on view events
CREATE OR REPLACE FUNCTION update_product_analytics()
RETURNS trigger AS $$
DECLARE
    prod_id uuid;
BEGIN
    -- Only process marketplace events with product_id
    IF NEW.namespace = 'marketplace' AND NEW.event_data ? 'product_id' THEN
        prod_id := (NEW.event_data->>'product_id')::uuid;
        
        IF prod_id IS NOT NULL THEN
            INSERT INTO product_analytics (product_id, views_today, views_week, views_month, views_total, last_viewed_at)
            VALUES (prod_id, 1, 1, 1, 1, now())
            ON CONFLICT (product_id) DO UPDATE SET
                views_today = CASE 
                    WHEN DATE(product_analytics.last_viewed_at) < CURRENT_DATE 
                    THEN 1 
                    ELSE product_analytics.views_today + 1 
                END,
                views_week = product_analytics.views_week + 1,
                views_month = product_analytics.views_month + 1,
                views_total = product_analytics.views_total + 1,
                cart_adds_today = CASE 
                    WHEN NEW.event_name = 'add_to_cart' THEN product_analytics.cart_adds_today + 1
                    ELSE product_analytics.cart_adds_today
                END,
                cart_adds_total = CASE 
                    WHEN NEW.event_name = 'add_to_cart' THEN product_analytics.cart_adds_total + 1
                    ELSE product_analytics.cart_adds_total
                END,
                purchases_total = CASE 
                    WHEN NEW.event_name = 'purchase_completed' THEN product_analytics.purchases_total + 1
                    ELSE product_analytics.purchases_total
                END,
                wishlist_adds_total = CASE 
                    WHEN NEW.event_name = 'wishlist_add' THEN product_analytics.wishlist_adds_total + 1
                    ELSE product_analytics.wishlist_adds_total
                END,
                shares_total = CASE 
                    WHEN NEW.event_name = 'product_share' THEN product_analytics.shares_total + 1
                    ELSE product_analytics.shares_total
                END,
                last_viewed_at = now(),
                updated_at = now();
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_product_analytics_update ON analytics_events;
CREATE TRIGGER trg_product_analytics_update
    AFTER INSERT ON analytics_events
    FOR EACH ROW
    WHEN (NEW.namespace = 'marketplace')
    EXECUTE FUNCTION update_product_analytics();

-- ============================================================================
-- CLEANUP OLD EVENTS (GDPR COMPLIANCE)
-- ============================================================================

-- Function to clean old analytics data (run as cron job)
CREATE OR REPLACE FUNCTION cleanup_old_analytics(retention_days integer DEFAULT 90)
RETURNS integer AS $$
DECLARE
    deleted_count integer;
BEGIN
    DELETE FROM analytics_events
    WHERE created_at < now() - (retention_days || ' days')::interval;
    
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    
    -- Also clean old search analytics
    DELETE FROM search_analytics
    WHERE created_at < now() - (retention_days || ' days')::interval;
    
    -- Reset weekly/monthly counters at appropriate intervals
    UPDATE product_analytics
    SET views_today = 0
    WHERE DATE(updated_at) < CURRENT_DATE;
    
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- RLS POLICIES
-- ============================================================================

ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_daily_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE search_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversion_events ENABLE ROW LEVEL SECURITY;

-- Anyone can insert analytics events (they're anonymized)
CREATE POLICY "Anyone can insert analytics events"
    ON analytics_events FOR INSERT
    WITH CHECK (true);

-- Only admins can view analytics
CREATE POLICY "Admins can view analytics"
    ON analytics_events FOR SELECT
    USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

CREATE POLICY "Admins can view daily metrics"
    ON analytics_daily_metrics FOR SELECT
    USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

CREATE POLICY "Admins can view product analytics"
    ON product_analytics FOR SELECT
    USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

CREATE POLICY "Anyone can insert conversion events"
    ON conversion_events FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Admins can view conversion events"
    ON conversion_events FOR SELECT
    USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

-- Sellers can view their own product analytics
CREATE POLICY "Sellers can view own product analytics"
    ON product_analytics FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM products p 
        WHERE p.id = product_analytics.product_id 
        AND p.seller_id = auth.uid()
    ));

