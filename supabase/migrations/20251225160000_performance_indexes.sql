-- ============================================================================
-- PERFORMANCE INDEXES MIGRATION
-- Critical indexes to prevent performance collapse under load
-- Note: Using regular CREATE INDEX (not CONCURRENTLY) for migration compatibility
-- ============================================================================

-- Products table - most queried table
CREATE INDEX IF NOT EXISTS idx_products_status_active 
ON products(status, is_available) 
WHERE status = 'active' AND is_available = true;

CREATE INDEX IF NOT EXISTS idx_products_seller_status 
ON products(seller_id, status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_products_category_status 
ON products(category_path, status) 
WHERE status = 'active';

CREATE INDEX IF NOT EXISTS idx_products_price_range 
ON products(price, status) 
WHERE status = 'active';

CREATE INDEX IF NOT EXISTS idx_products_created_recent 
ON products(created_at DESC) 
WHERE status = 'active' AND created_at > NOW() - INTERVAL '30 days';

-- Full-text search index for products
CREATE INDEX IF NOT EXISTS idx_products_search 
ON products USING gin(to_tsvector('english', title || ' ' || COALESCE(description, '')));

-- Orders table
CREATE INDEX IF NOT EXISTS idx_orders_buyer_status 
ON orders(buyer_id, status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_orders_seller_status 
ON orders(seller_id, status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_orders_pending 
ON orders(status, created_at) 
WHERE status IN ('pending', 'processing', 'shipped');

-- Auctions table
CREATE INDEX IF NOT EXISTS idx_auctions_active 
ON auctions(status, end_time) 
WHERE status = 'active';

CREATE INDEX IF NOT EXISTS idx_auctions_ending_soon 
ON auctions(end_time) 
WHERE status = 'active' AND end_time > NOW() AND end_time < NOW() + INTERVAL '24 hours';

CREATE INDEX IF NOT EXISTS idx_auctions_seller 
ON auctions(seller_id, status, created_at DESC);

-- Auction bids
CREATE INDEX IF NOT EXISTS idx_auction_bids_auction_amount 
ON auction_bids(auction_id, amount DESC);

CREATE INDEX IF NOT EXISTS idx_auction_bids_bidder 
ON auction_bids(bidder_id, created_at DESC);

-- Posts/Feed
CREATE INDEX IF NOT EXISTS idx_posts_feed 
ON posts(created_at DESC) 
WHERE is_deleted = false OR is_deleted IS NULL;

CREATE INDEX IF NOT EXISTS idx_posts_user 
ON posts(user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_posts_engagement 
ON posts(engagement_score DESC NULLS LAST, created_at DESC) 
WHERE is_deleted = false OR is_deleted IS NULL;

-- User interactions (for recommendations)
CREATE INDEX IF NOT EXISTS idx_user_interactions_user_type 
ON user_interactions(user_id, content_type, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_user_interactions_content 
ON user_interactions(content_type, content_id);

-- Follows (for feed building)
CREATE INDEX IF NOT EXISTS idx_follows_follower 
ON follows(follower_id);

CREATE INDEX IF NOT EXISTS idx_follows_following 
ON follows(following_id);

-- Reviews
CREATE INDEX IF NOT EXISTS idx_reviews_product 
ON reviews(product_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_reviews_seller 
ON reviews(seller_id, rating);

-- Notifications
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread 
ON notifications(user_id, is_read, created_at DESC) 
WHERE is_read = false;

-- Messages
CREATE INDEX IF NOT EXISTS idx_messages_conversation 
ON messages(conversation_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_conversations_user 
ON conversations(created_at DESC);

-- Cart items
CREATE INDEX IF NOT EXISTS idx_cart_items_cart 
ON cart_items(cart_id, product_id);

-- Wishlists
CREATE INDEX IF NOT EXISTS idx_wishlist_items_user 
ON wishlist_items(user_id, created_at DESC);

-- Categories
CREATE INDEX IF NOT EXISTS idx_categories_parent 
ON categories(parent_id, sort_order);

CREATE INDEX IF NOT EXISTS idx_categories_slug 
ON categories(slug);

-- Shipping
CREATE INDEX IF NOT EXISTS idx_shipments_order 
ON shipments(order_id);

CREATE INDEX IF NOT EXISTS idx_tracking_shipment 
ON tracking_events(shipment_id, event_time DESC);

-- Payments
CREATE INDEX IF NOT EXISTS idx_payments_order 
ON payments(order_id);

CREATE INDEX IF NOT EXISTS idx_payments_escrow 
ON payments(escrow_status, release_scheduled_at) 
WHERE escrow_status = 'held';

-- ============================================================================
-- ANALYZE TABLES FOR QUERY PLANNER
-- ============================================================================

ANALYZE products;
ANALYZE orders;
ANALYZE auctions;
ANALYZE auction_bids;
ANALYZE posts;
ANALYZE profiles;
ANALYZE user_interactions;
ANALYZE follows;
ANALYZE reviews;
ANALYZE notifications;
ANALYZE messages;

-- ============================================================================
-- PERFORMANCE MONITORING VIEW
-- ============================================================================

CREATE OR REPLACE VIEW slow_queries AS
SELECT 
    query,
    calls,
    total_exec_time / 1000 as total_seconds,
    mean_exec_time / 1000 as mean_seconds,
    rows
FROM pg_stat_statements
WHERE mean_exec_time > 100  -- queries slower than 100ms
ORDER BY mean_exec_time DESC
LIMIT 50;

-- ============================================================================
-- INDEX USAGE MONITORING VIEW
-- ============================================================================

CREATE OR REPLACE VIEW index_usage AS
SELECT 
    schemaname,
    tablename,
    indexname,
    idx_scan as scans,
    idx_tup_read as tuples_read,
    idx_tup_fetch as tuples_fetched,
    pg_size_pretty(pg_relation_size(indexrelid)) as index_size
FROM pg_stat_user_indexes
ORDER BY idx_scan DESC;

-- ============================================================================
-- UNUSED INDEXES VIEW (candidates for removal)
-- ============================================================================

CREATE OR REPLACE VIEW unused_indexes AS
SELECT 
    schemaname,
    tablename,
    indexname,
    pg_size_pretty(pg_relation_size(indexrelid)) as index_size
FROM pg_stat_user_indexes
WHERE idx_scan = 0
AND indexrelid NOT IN (
    SELECT indexrelid FROM pg_constraint WHERE conindid = indexrelid
)
ORDER BY pg_relation_size(indexrelid) DESC;
