-- Add search indexes for performance optimization
-- Full-text search indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS products_search_idx ON products USING gin(to_tsvector('english', title || ' ' || description));
CREATE INDEX CONCURRENTLY IF NOT EXISTS posts_search_idx ON posts USING gin(to_tsvector('english', content));
CREATE INDEX CONCURRENTLY IF NOT EXISTS profiles_search_idx ON profiles USING gin(to_tsvector('english', username || ' ' || display_name || ' ' || bio));

-- Regular indexes for filters
CREATE INDEX CONCURRENTLY IF NOT EXISTS products_price_idx ON products(price);
CREATE INDEX CONCURRENTLY IF NOT EXISTS products_category_idx ON products USING gin(category_path);
CREATE INDEX CONCURRENTLY IF NOT EXISTS products_stock_idx ON products(stock_quantity) WHERE stock_quantity > 0;
CREATE INDEX CONCURRENTLY IF NOT EXISTS products_status_idx ON products(status);
CREATE INDEX CONCURRENTLY IF NOT EXISTS products_created_at_idx ON products(created_at DESC);

-- Posts indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS posts_created_at_idx ON posts(created_at DESC);
CREATE INDEX CONCURRENTLY IF NOT EXISTS posts_visibility_idx ON posts(visibility);

-- Categories index
CREATE INDEX CONCURRENTLY IF NOT EXISTS categories_name_idx ON categories(name);