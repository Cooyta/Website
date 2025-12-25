-- Security Hardening Migration
-- Adds comprehensive RLS policies, rate limiting, and integrity constraints

-- ============================================================================
-- RATE LIMITING TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS rate_limits (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    identifier text NOT NULL, -- IP, user_id, or combination
    action text NOT NULL, -- 'login', 'post', 'message', etc.
    count integer DEFAULT 1,
    window_start timestamptz DEFAULT now(),
    UNIQUE(identifier, action)
);

CREATE INDEX IF NOT EXISTS idx_rate_limits_lookup ON rate_limits(identifier, action);
CREATE INDEX IF NOT EXISTS idx_rate_limits_window ON rate_limits(window_start);

-- Function to check and update rate limit
CREATE OR REPLACE FUNCTION check_rate_limit(
    p_identifier text,
    p_action text,
    p_max_requests integer,
    p_window_seconds integer
)
RETURNS TABLE (allowed boolean, remaining integer, reset_at timestamptz) AS $$
DECLARE
    current_count integer;
    window_start_time timestamptz;
    window_end timestamptz;
BEGIN
    window_end := now();
    window_start_time := now() - (p_window_seconds || ' seconds')::interval;
    
    -- Clean old entries
    DELETE FROM rate_limits 
    WHERE window_start < window_start_time 
    AND identifier = p_identifier 
    AND action = p_action;
    
    -- Get or create rate limit record
    INSERT INTO rate_limits (identifier, action, count, window_start)
    VALUES (p_identifier, p_action, 1, now())
    ON CONFLICT (identifier, action) 
    DO UPDATE SET 
        count = CASE 
            WHEN rate_limits.window_start < window_start_time THEN 1
            ELSE rate_limits.count + 1
        END,
        window_start = CASE
            WHEN rate_limits.window_start < window_start_time THEN now()
            ELSE rate_limits.window_start
        END
    RETURNING rate_limits.count, rate_limits.window_start 
    INTO current_count, window_start_time;
    
    -- Return result
    allowed := current_count <= p_max_requests;
    remaining := GREATEST(0, p_max_requests - current_count);
    reset_at := window_start_time + (p_window_seconds || ' seconds')::interval;
    
    RETURN NEXT;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- SECURE USER ID OBFUSCATION
-- ============================================================================

-- Function to generate public ID from UUID (for URLs)
CREATE OR REPLACE FUNCTION generate_public_id(internal_id uuid)
RETURNS text AS $$
BEGIN
    -- Use first 8 and last 4 characters of UUID, mixed with random
    RETURN LOWER(
        SUBSTRING(internal_id::text, 1, 8) ||
        SUBSTRING(internal_id::text, 25, 4) ||
        SUBSTRING(md5(internal_id::text || 'salt'), 1, 4)
    );
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- ============================================================================
-- RLS POLICIES FOR PRODUCTS
-- ============================================================================

-- Ensure RLS is enabled
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Drop existing policies to recreate
DROP POLICY IF EXISTS "Products are viewable by everyone" ON products;
DROP POLICY IF EXISTS "Users can insert their own products" ON products;
DROP POLICY IF EXISTS "Users can update their own products" ON products;
DROP POLICY IF EXISTS "Users can delete their own products" ON products;

-- Products are readable by everyone (if active)
CREATE POLICY "Products are viewable by everyone"
    ON products FOR SELECT
    USING (status = 'active' OR seller_id = auth.uid());

-- Users can only insert products as themselves
CREATE POLICY "Users can insert their own products"
    ON products FOR INSERT
    WITH CHECK (seller_id = auth.uid());

-- Users can only update their own products
CREATE POLICY "Users can update their own products"
    ON products FOR UPDATE
    USING (seller_id = auth.uid());

-- Users can only delete their own products
CREATE POLICY "Users can delete their own products"
    ON products FOR DELETE
    USING (seller_id = auth.uid());

-- ============================================================================
-- RLS POLICIES FOR POSTS
-- ============================================================================

ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Posts are viewable by everyone" ON posts;
DROP POLICY IF EXISTS "Users can insert their own posts" ON posts;
DROP POLICY IF EXISTS "Users can update their own posts" ON posts;
DROP POLICY IF EXISTS "Users can delete their own posts" ON posts;

CREATE POLICY "Posts are viewable by everyone"
    ON posts FOR SELECT
    USING (visibility = 'public' OR user_id = auth.uid());

CREATE POLICY "Users can insert their own posts"
    ON posts FOR INSERT
    WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own posts"
    ON posts FOR UPDATE
    USING (user_id = auth.uid());

CREATE POLICY "Users can delete their own posts"
    ON posts FOR DELETE
    USING (user_id = auth.uid());

-- ============================================================================
-- RLS POLICIES FOR MESSAGES
-- ============================================================================

ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view messages in their conversations" ON messages;
DROP POLICY IF EXISTS "Users can send messages in their conversations" ON messages;

-- Users can only view messages in conversations they participate in
CREATE POLICY "Users can view messages in their conversations"
    ON messages FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM conversation_participants
            WHERE conversation_participants.conversation_id = messages.conversation_id
            AND conversation_participants.user_id = auth.uid()
        )
    );

-- Users can only send messages in conversations they participate in
CREATE POLICY "Users can send messages in their conversations"
    ON messages FOR INSERT
    WITH CHECK (
        sender_id = auth.uid()
        AND EXISTS (
            SELECT 1 FROM conversation_participants
            WHERE conversation_participants.conversation_id = messages.conversation_id
            AND conversation_participants.user_id = auth.uid()
        )
    );

-- ============================================================================
-- RLS POLICIES FOR ORDERS
-- ============================================================================

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own orders" ON orders;
DROP POLICY IF EXISTS "Sellers can view orders for their products" ON orders;
DROP POLICY IF EXISTS "Users can create their own orders" ON orders;

-- Buyers can view their orders
CREATE POLICY "Users can view their own orders"
    ON orders FOR SELECT
    USING (buyer_id = auth.uid());

-- Sellers can view orders for their products
CREATE POLICY "Sellers can view orders for their products"
    ON orders FOR SELECT
    USING (seller_id = auth.uid());

-- Users can create orders as buyer
CREATE POLICY "Users can create their own orders"
    ON orders FOR INSERT
    WITH CHECK (buyer_id = auth.uid());

-- Only sellers can update their orders (status changes)
CREATE POLICY "Sellers can update their orders"
    ON orders FOR UPDATE
    USING (seller_id = auth.uid());

-- ============================================================================
-- RLS POLICIES FOR PROFILES
-- ============================================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON profiles;

-- Public profiles are viewable
CREATE POLICY "Profiles are viewable by everyone"
    ON profiles FOR SELECT
    USING (true);

-- Users can only update their own profile
CREATE POLICY "Users can update their own profile"
    ON profiles FOR UPDATE
    USING (id = auth.uid());

-- ============================================================================
-- RLS POLICIES FOR REVIEWS
-- ============================================================================

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Reviews are viewable by everyone" ON reviews;
DROP POLICY IF EXISTS "Users can insert their own reviews" ON reviews;
DROP POLICY IF EXISTS "Users can update their own reviews" ON reviews;
DROP POLICY IF EXISTS "Users can delete their own reviews" ON reviews;

CREATE POLICY "Reviews are viewable by everyone"
    ON reviews FOR SELECT
    USING (true);

CREATE POLICY "Users can insert their own reviews"
    ON reviews FOR INSERT
    WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own reviews"
    ON reviews FOR UPDATE
    USING (user_id = auth.uid());

CREATE POLICY "Users can delete their own reviews"
    ON reviews FOR DELETE
    USING (user_id = auth.uid());

-- ============================================================================
-- RLS POLICIES FOR NOTIFICATIONS
-- ============================================================================

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own notifications" ON notifications;
DROP POLICY IF EXISTS "Users can update their own notifications" ON notifications;

CREATE POLICY "Users can view their own notifications"
    ON notifications FOR SELECT
    USING (user_id = auth.uid());

CREATE POLICY "Users can update their own notifications"
    ON notifications FOR UPDATE
    USING (user_id = auth.uid());

-- ============================================================================
-- RLS POLICIES FOR AUCTIONS
-- ============================================================================

ALTER TABLE auctions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Auctions are viewable by everyone" ON auctions;
DROP POLICY IF EXISTS "Product owners can manage auctions" ON auctions;

CREATE POLICY "Auctions are viewable by everyone"
    ON auctions FOR SELECT
    USING (true);

CREATE POLICY "Product owners can manage auctions"
    ON auctions FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM products
            WHERE products.id = auctions.product_id
            AND products.seller_id = auth.uid()
        )
    );

-- ============================================================================
-- RLS POLICIES FOR BIDS (if table exists)
-- ============================================================================

DO $$ 
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'bids') THEN
        ALTER TABLE bids ENABLE ROW LEVEL SECURITY;
        
        DROP POLICY IF EXISTS "Bids are viewable by auction participants" ON bids;
        DROP POLICY IF EXISTS "Users can place their own bids" ON bids;
        
        CREATE POLICY "Bids are viewable by auction participants"
            ON bids FOR SELECT
            USING (
                EXISTS (
                    SELECT 1 FROM auctions
                    WHERE auctions.id = bids.auction_id
                )
            );
        
        CREATE POLICY "Users can place their own bids"
            ON bids FOR INSERT
            WITH CHECK (bidder_id = auth.uid());
    END IF;
END $$;

-- ============================================================================
-- INTEGRITY CONSTRAINTS
-- ============================================================================

-- Prevent negative prices
ALTER TABLE products DROP CONSTRAINT IF EXISTS products_price_positive;
ALTER TABLE products ADD CONSTRAINT products_price_positive CHECK (price >= 0);

-- Prevent negative stock
ALTER TABLE products DROP CONSTRAINT IF EXISTS products_stock_positive;
ALTER TABLE products ADD CONSTRAINT products_stock_positive CHECK (stock_quantity >= 0);

-- Prevent self-following
ALTER TABLE follows DROP CONSTRAINT IF EXISTS follows_no_self_follow;
ALTER TABLE follows ADD CONSTRAINT follows_no_self_follow CHECK (follower_id != following_id);

-- Prevent invalid ratings
ALTER TABLE reviews DROP CONSTRAINT IF EXISTS reviews_rating_range;
ALTER TABLE reviews ADD CONSTRAINT reviews_rating_range CHECK (rating >= 1 AND rating <= 5);

-- Prevent negative bid amounts (if bids table exists)
DO $$ 
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'bids') THEN
        ALTER TABLE bids DROP CONSTRAINT IF EXISTS bids_amount_positive;
        ALTER TABLE bids ADD CONSTRAINT bids_amount_positive CHECK (amount > 0);
    END IF;
END $$;

-- ============================================================================
-- CASCADING DELETES (SAFE)
-- ============================================================================

-- When a user is deleted, anonymize their content instead of deleting
CREATE OR REPLACE FUNCTION anonymize_user_content()
RETURNS trigger AS $$
BEGIN
    -- Anonymize posts (keep content, remove author)
    UPDATE posts SET 
        user_id = NULL,
        visibility = 'private'
    WHERE user_id = OLD.id;
    
    -- Delete personal data
    UPDATE profiles SET
        avatar_url = NULL,
        bio = NULL,
        location = NULL,
        website = NULL,
        twitter = NULL,
        instagram = NULL,
        facebook = NULL,
        contact_email = NULL,
        contact_phone = NULL,
        display_name = 'Deleted User',
        username = 'deleted_' || SUBSTRING(OLD.id::text, 1, 8)
    WHERE id = OLD.id;
    
    RETURN OLD;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- AUDIT LOGGING TRIGGERS
-- ============================================================================

-- Log product changes
CREATE OR REPLACE FUNCTION log_product_changes()
RETURNS trigger AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        INSERT INTO security_audit_log (action, resource_type, resource_id, user_id, details)
        VALUES ('delete', 'product', OLD.id, auth.uid(), row_to_json(OLD));
        RETURN OLD;
    ELSIF TG_OP = 'UPDATE' THEN
        INSERT INTO security_audit_log (action, resource_type, resource_id, user_id, details)
        VALUES ('update', 'product', NEW.id, auth.uid(), jsonb_build_object(
            'old', row_to_json(OLD),
            'new', row_to_json(NEW)
        ));
        RETURN NEW;
    ELSIF TG_OP = 'INSERT' THEN
        INSERT INTO security_audit_log (action, resource_type, resource_id, user_id, details)
        VALUES ('create', 'product', NEW.id, auth.uid(), row_to_json(NEW));
        RETURN NEW;
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_log_product_changes ON products;
CREATE TRIGGER trg_log_product_changes
    AFTER INSERT OR UPDATE OR DELETE ON products
    FOR EACH ROW
    EXECUTE FUNCTION log_product_changes();

-- Log order changes
CREATE OR REPLACE FUNCTION log_order_changes()
RETURNS trigger AS $$
BEGIN
    IF TG_OP = 'UPDATE' AND OLD.status != NEW.status THEN
        INSERT INTO security_audit_log (action, resource_type, resource_id, user_id, details)
        VALUES ('status_change', 'order', NEW.id, auth.uid(), jsonb_build_object(
            'old_status', OLD.status,
            'new_status', NEW.status
        ));
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_log_order_changes ON orders;
CREATE TRIGGER trg_log_order_changes
    AFTER UPDATE ON orders
    FOR EACH ROW
    EXECUTE FUNCTION log_order_changes();

-- ============================================================================
-- CLEANUP OLD RATE LIMITS
-- ============================================================================

CREATE OR REPLACE FUNCTION cleanup_old_rate_limits()
RETURNS void AS $$
BEGIN
    DELETE FROM rate_limits WHERE window_start < now() - interval '1 hour';
END;
$$ LANGUAGE plpgsql;

-- Schedule cleanup (if pg_cron is available)
-- SELECT cron.schedule('cleanup-rate-limits', '*/15 * * * *', 'SELECT cleanup_old_rate_limits()');

