-- Performance Optimization: Database Indexes
-- These indexes improve query performance for common operations

-- ============================================================================
-- PRODUCTS TABLE INDEXES
-- ============================================================================

-- Primary product queries: active products by seller
CREATE INDEX IF NOT EXISTS idx_products_seller_status 
ON products(seller_id, status) 
WHERE status = 'active';

-- Category filtering (most common filter)
CREATE INDEX IF NOT EXISTS idx_products_category_status 
ON products(category_path, status) 
WHERE status = 'active';

-- Price range queries
CREATE INDEX IF NOT EXISTS idx_products_price_status 
ON products(price, status) 
WHERE status = 'active';

-- Featured products query (indexed by featured_until for range scans)
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'featured_until') THEN
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_products_featured 
        ON products(featured_until DESC NULLS LAST, status) 
        WHERE status = ''active''';
    END IF;
END $$;

-- Trending/popular products (only if trending_score column exists)
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'trending_score') THEN
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_products_trending 
        ON products(trending_score DESC NULLS LAST) 
        WHERE status = ''active''';
    END IF;
END $$;

-- Text search optimization
CREATE INDEX IF NOT EXISTS idx_products_title_trgm 
ON products USING gin(title gin_trgm_ops);

-- Created date for sorting
CREATE INDEX IF NOT EXISTS idx_products_created 
ON products(created_at DESC) 
WHERE status = 'active';

-- ============================================================================
-- ORDERS TABLE INDEXES
-- ============================================================================

-- Buyer's orders
CREATE INDEX IF NOT EXISTS idx_orders_buyer_created 
ON orders(buyer_id, created_at DESC);

-- Seller's orders
CREATE INDEX IF NOT EXISTS idx_orders_seller_created 
ON orders(seller_id, created_at DESC);

-- Order status filtering
CREATE INDEX IF NOT EXISTS idx_orders_status 
ON orders(status);

-- Recent orders (24h queries)
CREATE INDEX IF NOT EXISTS idx_orders_created 
ON orders(created_at DESC);

-- ============================================================================
-- PROFILES TABLE INDEXES
-- ============================================================================

-- Username lookup (primary profile query)
CREATE INDEX IF NOT EXISTS idx_profiles_username 
ON profiles(username);

-- Seller queries (if seller_verified column exists)
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'seller_verified') THEN
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_profiles_sellers 
        ON profiles(seller_verified, seller_rating DESC NULLS LAST) 
        WHERE seller_verified = true';
    ELSIF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'is_seller') THEN
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_profiles_sellers 
        ON profiles(is_seller) 
        WHERE is_seller = true';
    END IF;
END $$;

-- Role-based queries
CREATE INDEX IF NOT EXISTS idx_profiles_role 
ON profiles(role);

-- ============================================================================
-- POSTS TABLE INDEXES
-- ============================================================================

DO $$ 
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'posts') THEN
        -- User's posts
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_posts_user_created 
        ON posts(user_id, created_at DESC)';
    END IF;
END $$;

-- Public posts feed (check if visibility column exists, otherwise use is_public)
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'posts' AND column_name = 'visibility') THEN
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_posts_public_created 
        ON posts(created_at DESC) 
        WHERE visibility = ''public''';
    ELSIF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'posts' AND column_name = 'is_public') THEN
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_posts_public_created 
        ON posts(created_at DESC) 
        WHERE is_public = true';
    END IF;
END $$;

-- ============================================================================
-- AUCTIONS TABLE INDEXES
-- ============================================================================

DO $$ 
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'auctions') THEN
        -- Active auctions ending soon
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_auctions_active_ending 
        ON auctions(end_time) 
        WHERE status = ''active''';
        
        -- Seller's auctions
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_auctions_seller 
        ON auctions(seller_id, status)';
    END IF;
END $$;

-- ============================================================================
-- NOTIFICATIONS TABLE INDEXES
-- ============================================================================

-- User's unread notifications (check for is_read or read_at column)
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'notifications' AND column_name = 'read_at') THEN
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_notifications_user_unread 
        ON notifications(user_id, created_at DESC) 
        WHERE read_at IS NULL';
    ELSIF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'notifications' AND column_name = 'is_read') THEN
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_notifications_user_unread 
        ON notifications(user_id, created_at DESC) 
        WHERE is_read = false';
    END IF;
END $$;

-- User's all notifications
DO $$ 
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'notifications') THEN
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_notifications_user 
        ON notifications(user_id, created_at DESC)';
    END IF;
END $$;

-- ============================================================================
-- FOLLOWS TABLE INDEXES
-- ============================================================================

DO $$ 
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'follows') THEN
        -- Follower queries (who follows user X)
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_follows_following 
        ON follows(following_id)';
        
        -- Following queries (who does user X follow)
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_follows_follower 
        ON follows(follower_id)';
    END IF;
END $$;

-- ============================================================================
-- LIKES TABLE INDEXES
-- ============================================================================

DO $$ 
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'likes') THEN
        -- Check if user liked a post
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_likes_user_post 
        ON likes(user_id, post_id)';
        
        -- Post like counts
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_likes_post 
        ON likes(post_id)';
    END IF;
END $$;

-- ============================================================================
-- REVIEWS TABLE INDEXES
-- ============================================================================

DO $$ 
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'reviews') THEN
        -- Product reviews
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_reviews_product 
        ON reviews(product_id, created_at DESC)';
        
        -- Seller reviews (if seller_id column exists)
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'reviews' AND column_name = 'seller_id') THEN
            EXECUTE 'CREATE INDEX IF NOT EXISTS idx_reviews_seller 
            ON reviews(seller_id, created_at DESC)';
        END IF;
    END IF;
END $$;

-- ============================================================================
-- CATEGORIES TABLE INDEXES
-- ============================================================================

-- Already created in previous migration, verify existence
CREATE INDEX IF NOT EXISTS idx_categories_parent 
ON categories(parent_id);

CREATE INDEX IF NOT EXISTS idx_categories_active_level 
ON categories(level, sort_order) 
WHERE is_active = true;

-- ============================================================================
-- ANALYTICS EVENTS INDEXES (if table exists)
-- ============================================================================

DO $$ 
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'analytics_events') THEN
        -- User's recent events
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_analytics_user_type 
        ON analytics_events(user_id, event_type, created_at DESC)';
        
        -- Event type queries
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_analytics_type_created 
        ON analytics_events(event_type, created_at DESC)';
    END IF;
END $$;

-- ============================================================================
-- CONVERSATIONS TABLE INDEXES
-- ============================================================================

DO $$ 
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'conversations') THEN
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'conversations' AND column_name = 'updated_at') THEN
            EXECUTE 'CREATE INDEX IF NOT EXISTS idx_conversations_updated 
            ON conversations(updated_at DESC)';
        ELSIF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'conversations' AND column_name = 'created_at') THEN
            EXECUTE 'CREATE INDEX IF NOT EXISTS idx_conversations_created 
            ON conversations(created_at DESC)';
        END IF;
    END IF;
END $$;

DO $$ 
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'conversation_participants') THEN
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_conversation_participants_user 
        ON conversation_participants(user_id)';
    END IF;
END $$;

-- ============================================================================
-- MESSAGES TABLE INDEXES
-- ============================================================================

DO $$ 
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'messages') THEN
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_messages_conversation 
        ON messages(conversation_id, created_at DESC)';
    END IF;
END $$;

-- ============================================================================
-- WISHLIST TABLE INDEXES
-- ============================================================================

DO $$ 
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'wishlist') THEN
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_wishlist_user 
        ON wishlist(user_id, created_at DESC)';
        
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_wishlist_product 
        ON wishlist(product_id)';
    END IF;
END $$;

-- ============================================================================
-- SERVICES TABLE INDEXES
-- ============================================================================

DO $$ 
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'services') THEN
        -- Provider index (check if provider_id column exists)
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'services' AND column_name = 'provider_id') THEN
            EXECUTE 'CREATE INDEX IF NOT EXISTS idx_services_provider 
            ON services(provider_id, status)';
        END IF;
        
        -- Category index (check if category column exists)
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'services' AND column_name = 'category') THEN
            EXECUTE 'CREATE INDEX IF NOT EXISTS idx_services_category 
            ON services(category, status) WHERE status = ''active''';
        END IF;
    END IF;
END $$;

-- ============================================================================
-- STATISTICS
-- ============================================================================

-- Analyze tables to update query planner statistics (only if tables exist)
DO $$ 
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'products') THEN
        ANALYZE products;
    END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'profiles') THEN
        ANALYZE profiles;
    END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'orders') THEN
        ANALYZE orders;
    END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'posts') THEN
        ANALYZE posts;
    END IF;
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'categories') THEN
        ANALYZE categories;
    END IF;
END $$;

-- Note: These indexes are created with IF NOT EXISTS to be idempotent
-- Run ANALYZE periodically in production to keep statistics fresh

