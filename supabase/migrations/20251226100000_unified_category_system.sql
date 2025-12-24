-- ===============================
-- UNIFIED CATEGORY SYSTEM REDESIGN
-- ===============================
-- This migration implements a comprehensive categorization system
-- supporting Products, Auctions, Services, and Content entities

-- Add entity_type to categories for filtering
ALTER TABLE categories ADD COLUMN IF NOT EXISTS entity_type text 
  CHECK (entity_type IN ('product', 'auction', 'service', 'content', 'all')) 
  DEFAULT 'all';

-- Add icon column for UI display
ALTER TABLE categories ADD COLUMN IF NOT EXISTS icon text;

-- Add SEO fields to categories
ALTER TABLE categories ADD COLUMN IF NOT EXISTS seo_title text;
ALTER TABLE categories ADD COLUMN IF NOT EXISTS seo_description text;
ALTER TABLE categories ADD COLUMN IF NOT EXISTS seo_keywords text[];

-- Create index for entity_type filtering
CREATE INDEX IF NOT EXISTS categories_entity_type_idx ON categories(entity_type);

-- ===============================
-- TAGS SYSTEM
-- ===============================
CREATE TABLE IF NOT EXISTS tags (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    slug text UNIQUE NOT NULL,
    description text,
    usage_count integer DEFAULT 0,
    is_trending boolean DEFAULT false,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- Entity tags pivot table
CREATE TABLE IF NOT EXISTS entity_tags (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_id uuid NOT NULL,
    entity_type text CHECK (entity_type IN ('product', 'auction', 'service', 'content')) NOT NULL,
    tag_id uuid REFERENCES tags(id) ON DELETE CASCADE NOT NULL,
    created_at timestamptz DEFAULT now(),
    UNIQUE(entity_id, entity_type, tag_id)
);

-- Indexes for tags
CREATE INDEX IF NOT EXISTS tags_slug_idx ON tags(slug);
CREATE INDEX IF NOT EXISTS tags_trending_idx ON tags(is_trending) WHERE is_trending = true;
CREATE INDEX IF NOT EXISTS tags_usage_count_idx ON tags(usage_count DESC);

-- Indexes for entity_tags
CREATE INDEX IF NOT EXISTS entity_tags_entity_idx ON entity_tags(entity_id, entity_type);
CREATE INDEX IF NOT EXISTS entity_tags_tag_id_idx ON entity_tags(tag_id);

-- RLS for tags
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE entity_tags ENABLE ROW LEVEL SECURITY;

-- Everyone can read tags
CREATE POLICY "Tags are viewable by everyone" ON tags FOR SELECT USING (true);

-- Authenticated users can create tags
CREATE POLICY "Authenticated users can create tags" ON tags FOR INSERT 
  TO authenticated WITH CHECK (true);

-- Entity tags readable by everyone
CREATE POLICY "Entity tags are viewable by everyone" ON entity_tags FOR SELECT USING (true);

-- Authenticated users can manage their entity tags
CREATE POLICY "Users can manage their entity tags" ON entity_tags 
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ===============================
-- PRODUCT FILTERS TABLE
-- ===============================
CREATE TABLE IF NOT EXISTS product_filters (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    category_path ltree,
    filter_type text CHECK (filter_type IN ('condition', 'price_range', 'brand', 'size', 'color', 'material', 'shipping', 'location', 'rating', 'availability', 'seller_type')) NOT NULL,
    filter_values jsonb NOT NULL,
    display_order integer DEFAULT 0,
    is_active boolean DEFAULT true,
    created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS product_filters_category_idx ON product_filters USING gist(category_path);

-- ===============================
-- FUNCTIONS FOR TAG MANAGEMENT
-- ===============================

-- Function to increment tag usage count
CREATE OR REPLACE FUNCTION increment_tag_usage()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE tags SET usage_count = usage_count + 1, updated_at = now() 
    WHERE id = NEW.tag_id;
    RETURN NEW;
END;
$$;

-- Function to decrement tag usage count
CREATE OR REPLACE FUNCTION decrement_tag_usage()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE tags SET usage_count = GREATEST(0, usage_count - 1), updated_at = now() 
    WHERE id = OLD.tag_id;
    RETURN OLD;
END;
$$;

-- Triggers for tag usage
DROP TRIGGER IF EXISTS trigger_increment_tag_usage ON entity_tags;
CREATE TRIGGER trigger_increment_tag_usage
    AFTER INSERT ON entity_tags
    FOR EACH ROW EXECUTE FUNCTION increment_tag_usage();

DROP TRIGGER IF EXISTS trigger_decrement_tag_usage ON entity_tags;
CREATE TRIGGER trigger_decrement_tag_usage
    AFTER DELETE ON entity_tags
    FOR EACH ROW EXECUTE FUNCTION decrement_tag_usage();

-- Function to update trending tags daily
CREATE OR REPLACE FUNCTION update_trending_tags()
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
    -- Reset all trending flags
    UPDATE tags SET is_trending = false;
    
    -- Mark top 50 most used tags as trending
    UPDATE tags SET is_trending = true
    WHERE id IN (
        SELECT id FROM tags 
        ORDER BY usage_count DESC 
        LIMIT 50
    );
END;
$$;

-- ===============================
-- ADD TAGS COLUMN TO SERVICES
-- ===============================
ALTER TABLE services ADD COLUMN IF NOT EXISTS tags text[] DEFAULT '{}';

-- ===============================
-- CONTENT/POSTS CATEGORY SUPPORT
-- ===============================
ALTER TABLE posts ADD COLUMN IF NOT EXISTS category_path ltree;
CREATE INDEX IF NOT EXISTS posts_category_path_idx ON posts USING gist(category_path);

-- Grant permissions
GRANT ALL ON tags TO authenticated;
GRANT ALL ON entity_tags TO authenticated;
GRANT ALL ON product_filters TO authenticated;

