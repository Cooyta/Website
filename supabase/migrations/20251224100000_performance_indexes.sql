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

-- Featured products query
CREATE INDEX IF NOT EXISTS idx_products_featured 
ON products(featured_until) 
WHERE featured_until > now() AND status = 'active';

-- Trending/popular products (if trending_score exists)
CREATE INDEX IF NOT EXISTS idx_products_trending 
ON products(trending_score DESC NULLS LAST) 
WHERE status = 'active';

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

-- Seller queries
CREATE INDEX IF NOT EXISTS idx_profiles_sellers 
ON profiles(seller_verified, seller_rating DESC NULLS LAST) 
WHERE seller_verified = true;

-- Role-based queries
CREATE INDEX IF NOT EXISTS idx_profiles_role 
ON profiles(role);

-- ============================================================================
-- POSTS TABLE INDEXES
-- ============================================================================

-- User's posts
CREATE INDEX IF NOT EXISTS idx_posts_user_created 
ON posts(user_id, created_at DESC);

-- Public posts feed
CREATE INDEX IF NOT EXISTS idx_posts_public_created 
ON posts(created_at DESC) 
WHERE visibility = 'public';

-- ============================================================================
-- AUCTIONS TABLE INDEXES
-- ============================================================================

-- Active auctions ending soon
CREATE INDEX IF NOT EXISTS idx_auctions_active_ending 
ON auctions(end_time) 
WHERE status = 'active';

-- Seller's auctions
CREATE INDEX IF NOT EXISTS idx_auctions_seller 
ON auctions(seller_id, status);

-- ============================================================================
-- NOTIFICATIONS TABLE INDEXES
-- ============================================================================

-- User's unread notifications (primary query)
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread 
ON notifications(user_id, created_at DESC) 
WHERE read_at IS NULL;

-- User's all notifications
CREATE INDEX IF NOT EXISTS idx_notifications_user 
ON notifications(user_id, created_at DESC);

-- ============================================================================
-- FOLLOWS TABLE INDEXES
-- ============================================================================

-- Follower queries (who follows user X)
CREATE INDEX IF NOT EXISTS idx_follows_following 
ON follows(following_id);

-- Following queries (who does user X follow)
CREATE INDEX IF NOT EXISTS idx_follows_follower 
ON follows(follower_id);

-- ============================================================================
-- LIKES TABLE INDEXES
-- ============================================================================

-- Check if user liked a post
CREATE INDEX IF NOT EXISTS idx_likes_user_post 
ON likes(user_id, post_id);

-- Post like counts
CREATE INDEX IF NOT EXISTS idx_likes_post 
ON likes(post_id);

-- ============================================================================
-- REVIEWS TABLE INDEXES
-- ============================================================================

-- Product reviews
CREATE INDEX IF NOT EXISTS idx_reviews_product 
ON reviews(product_id, created_at DESC);

-- Seller reviews
CREATE INDEX IF NOT EXISTS idx_reviews_seller 
ON reviews(seller_id, created_at DESC);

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
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_conversations_updated 
        ON conversations(updated_at DESC)';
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
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_services_provider 
        ON services(provider_id, status)';
        
        EXECUTE 'CREATE INDEX IF NOT EXISTS idx_services_category 
        ON services(category, status) WHERE status = ''active''';
    END IF;
END $$;

-- ============================================================================
-- STATISTICS
-- ============================================================================

-- Analyze tables to update query planner statistics
ANALYZE products;
ANALYZE profiles;
ANALYZE orders;
ANALYZE posts;
ANALYZE categories;

-- Note: These indexes are created with IF NOT EXISTS to be idempotent
-- Run ANALYZE periodically in production to keep statistics fresh

