-- Enterprise-Scale Category System
-- 4 Levels: Category → Subcategory → Segment → Sub-segment
-- Designed for Amazon-scale taxonomy

-- Drop existing category tables if they exist (clean slate)
DROP TABLE IF EXISTS entity_tags CASCADE;
DROP TABLE IF EXISTS product_filters CASCADE;
DROP TABLE IF EXISTS tags CASCADE;
DROP TABLE IF EXISTS categories CASCADE;

-- Create the main categories table with 4-level hierarchy
CREATE TABLE categories (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Basic info
    name text NOT NULL,
    slug text NOT NULL,
    description text,
    
    -- Hierarchy (1=Category, 2=Subcategory, 3=Segment, 4=Sub-segment)
    level integer NOT NULL CHECK (level >= 1 AND level <= 4),
    parent_id uuid REFERENCES categories(id) ON DELETE CASCADE,
    
    -- Path for efficient querying (e.g., "electronics.phones.smartphones.android")
    path ltree NOT NULL,
    
    -- Display & ordering
    sort_order integer DEFAULT 0,
    icon text, -- Emoji or icon name
    icon_url text, -- URL to icon image
    image_url text, -- Category banner image
    
    -- Status
    is_active boolean DEFAULT true,
    is_featured boolean DEFAULT false,
    
    -- SEO
    seo_title text,
    seo_description text,
    seo_keywords text[],
    
    -- Metadata for flexible attributes
    metadata jsonb DEFAULT '{}',
    
    -- Entity type binding (product, auction, service, content, all)
    entity_type text CHECK (entity_type IN ('product', 'auction', 'service', 'content', 'all')) DEFAULT 'all',
    
    -- Stats (denormalized for performance)
    product_count integer DEFAULT 0,
    
    -- Timestamps
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    
    -- Constraints
    UNIQUE (slug, parent_id),
    UNIQUE (path)
);

-- Create indexes for fast queries
CREATE INDEX idx_categories_level ON categories(level);
CREATE INDEX idx_categories_parent ON categories(parent_id);
CREATE INDEX idx_categories_path ON categories USING gist(path);
CREATE INDEX idx_categories_slug ON categories(slug);
CREATE INDEX idx_categories_active ON categories(is_active) WHERE is_active = true;
CREATE INDEX idx_categories_featured ON categories(is_featured) WHERE is_featured = true;
CREATE INDEX idx_categories_entity_type ON categories(entity_type);

-- Tags table for cross-cutting classification
CREATE TABLE tags (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text UNIQUE NOT NULL,
    slug text UNIQUE NOT NULL,
    description text,
    usage_count integer DEFAULT 0,
    is_trending boolean DEFAULT false,
    tag_type text DEFAULT 'general', -- general, style, material, audience, etc.
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE INDEX idx_tags_slug ON tags(slug);
CREATE INDEX idx_tags_trending ON tags(is_trending) WHERE is_trending = true;
CREATE INDEX idx_tags_usage ON tags(usage_count DESC);

-- Entity-Tag pivot table
CREATE TABLE entity_tags (
    entity_id uuid NOT NULL,
    entity_type text CHECK (entity_type IN ('product', 'auction', 'service', 'post')) NOT NULL,
    tag_id uuid REFERENCES tags(id) ON DELETE CASCADE NOT NULL,
    created_at timestamptz DEFAULT now(),
    PRIMARY KEY (entity_id, entity_type, tag_id)
);

CREATE INDEX idx_entity_tags_entity ON entity_tags(entity_id, entity_type);
CREATE INDEX idx_entity_tags_tag ON entity_tags(tag_id);

-- Category-specific filters (for faceted search)
CREATE TABLE category_filters (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id uuid REFERENCES categories(id) ON DELETE CASCADE NOT NULL,
    filter_name text NOT NULL,
    filter_key text NOT NULL, -- e.g., "brand", "size", "color"
    filter_type text CHECK (filter_type IN ('select', 'multiselect', 'range', 'boolean', 'text')) NOT NULL,
    options jsonb, -- For select/multiselect: array of options
    min_value numeric,
    max_value numeric,
    unit text,
    sort_order integer DEFAULT 0,
    is_required boolean DEFAULT false,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    UNIQUE (category_id, filter_key)
);

CREATE INDEX idx_category_filters_category ON category_filters(category_id);

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION update_categories_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER categories_updated_at
    BEFORE UPDATE ON categories
    FOR EACH ROW
    EXECUTE FUNCTION update_categories_timestamp();

CREATE TRIGGER tags_updated_at
    BEFORE UPDATE ON tags
    FOR EACH ROW
    EXECUTE FUNCTION update_categories_timestamp();

-- Trigger to update tag usage count
CREATE OR REPLACE FUNCTION update_tag_usage_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE tags SET usage_count = usage_count + 1 WHERE id = NEW.tag_id;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE tags SET usage_count = GREATEST(0, usage_count - 1) WHERE id = OLD.tag_id;
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER entity_tags_usage_count
    AFTER INSERT OR DELETE ON entity_tags
    FOR EACH ROW
    EXECUTE FUNCTION update_tag_usage_count();

-- Function to get full category path as breadcrumb
CREATE OR REPLACE FUNCTION get_category_breadcrumb(p_category_id uuid)
RETURNS TABLE (
    id uuid,
    name text,
    slug text,
    level integer
) AS $$
BEGIN
    RETURN QUERY
    WITH RECURSIVE category_path AS (
        SELECT c.id, c.name, c.slug, c.level, c.parent_id
        FROM categories c
        WHERE c.id = p_category_id
        
        UNION ALL
        
        SELECT p.id, p.name, p.slug, p.level, p.parent_id
        FROM categories p
        INNER JOIN category_path cp ON p.id = cp.parent_id
    )
    SELECT cp.id, cp.name, cp.slug, cp.level
    FROM category_path cp
    ORDER BY cp.level;
END;
$$ LANGUAGE plpgsql STABLE;

-- Function to get all descendants of a category
CREATE OR REPLACE FUNCTION get_category_descendants(p_root_category_id uuid)
RETURNS TABLE (
    id uuid,
    name text,
    slug text,
    level integer,
    path ltree
) AS $$
BEGIN
    RETURN QUERY
    WITH RECURSIVE descendants AS (
        SELECT c.id, c.name, c.slug, c.level, c.path
        FROM categories c
        WHERE c.id = p_root_category_id
        
        UNION ALL
        
        SELECT c.id, c.name, c.slug, c.level, c.path
        FROM categories c
        INNER JOIN descendants d ON c.parent_id = d.id
    )
    SELECT d.id, d.name, d.slug, d.level, d.path
    FROM descendants d
    WHERE d.id != p_root_category_id
    ORDER BY d.path;
END;
$$ LANGUAGE plpgsql STABLE;

-- Enable RLS
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE entity_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE category_filters ENABLE ROW LEVEL SECURITY;

-- Public read access for categories
CREATE POLICY "Categories are viewable by everyone"
    ON categories FOR SELECT
    USING (is_active = true);

-- Admin can manage categories
CREATE POLICY "Admins can manage categories"
    ON categories FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid()
            AND profiles.role = 'admin'
        )
    );

-- Public read access for tags
CREATE POLICY "Tags are viewable by everyone"
    ON tags FOR SELECT
    USING (true);

-- Admin can manage tags
CREATE POLICY "Admins can manage tags"
    ON tags FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid()
            AND profiles.role = 'admin'
        )
    );

-- Users can manage their own entity tags
CREATE POLICY "Users can manage their entity tags"
    ON entity_tags FOR ALL
    USING (true);

-- Public read access for category filters
CREATE POLICY "Category filters are viewable by everyone"
    ON category_filters FOR SELECT
    USING (true);

-- Admin can manage category filters
CREATE POLICY "Admins can manage category filters"
    ON category_filters FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid()
            AND profiles.role = 'admin'
        )
    );

