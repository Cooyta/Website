-- Performance optimization migration
-- Add indexes for better query performance

-- Products table indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_products_category_path_gist ON products USING gist (category_path);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_products_user_id ON products(user_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_products_status ON products(status);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_products_created_at_desc ON products(created_at DESC);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_products_price ON products(price);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_products_views ON products(views DESC);

-- Posts table indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_posts_user_id ON posts(user_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_posts_created_at_desc ON posts(created_at DESC);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_posts_visibility ON posts(visibility);

-- Users and profiles indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_profiles_username ON profiles(username);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_profiles_email ON profiles(email);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_profiles_user_type ON profiles(user_type);

-- Orders and payments indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_orders_seller_id ON orders(seller_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_orders_created_at_desc ON orders(created_at DESC);

-- Search optimization - add text search indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_products_search_english ON products USING gin(to_tsvector('english', coalesce(title, '') || ' ' || coalesce(description, '')));
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_posts_search_english ON posts USING gin(to_tsvector('english', coalesce(content, '')));

-- User interactions for recommendations
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_interactions_user_id ON user_interactions(user_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_interactions_type ON user_interactions(content_type);

-- Auctions indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_auctions_product_id ON auctions(product_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_auctions_status ON auctions(status);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_auctions_end_time ON auctions(end_time);

-- Services indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_services_user_id ON services(user_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_services_category ON services(category);

-- Messages indexes for real-time chat
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_messages_created_at_desc ON messages(created_at DESC);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_conversation_participants_conversation_id ON conversation_participants(conversation_id);

-- Notifications indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_notifications_created_at_desc ON notifications(created_at DESC);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);

-- Subscription indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_subscriptions_user_id ON user_subscriptions(user_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_subscriptions_plan_id ON user_subscriptions(plan_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_subscriptions_status ON user_subscriptions(status);

-- Analytics indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_daily_stats_date ON daily_stats(date);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_daily_stats_metric ON daily_stats(metric_type);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_seller_stats_seller_date ON seller_stats(seller_id, date);

-- Partial indexes for better performance
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_products_active_only ON products(status) WHERE status = 'active';
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_posts_deleted_false ON posts(deleted_at) WHERE deleted_at IS NULL;
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_orders_recent ON orders(created_at DESC) WHERE created_at > NOW() - INTERVAL '30 days';