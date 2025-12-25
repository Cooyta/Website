-- Enhanced Search System (Simplified)
-- Adds basic full-text search capability

-- ============================================================================
-- ENABLE FULL-TEXT SEARCH EXTENSIONS
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- ============================================================================
-- PRODUCTS SEARCH VECTOR
-- ============================================================================

-- Add search vector column to products
ALTER TABLE products ADD COLUMN IF NOT EXISTS search_vector tsvector;

-- Create function to update search vector (uses only guaranteed columns)
CREATE OR REPLACE FUNCTION products_search_vector_update()
RETURNS trigger AS $$
BEGIN
    NEW.search_vector := 
        setweight(to_tsvector('english', COALESCE(NEW.title, '')), 'A') ||
        setweight(to_tsvector('english', COALESCE(NEW.description, '')), 'C');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
DROP TRIGGER IF EXISTS trg_products_search_vector ON products;
CREATE TRIGGER trg_products_search_vector
    BEFORE INSERT OR UPDATE OF title, description ON products
    FOR EACH ROW
    EXECUTE FUNCTION products_search_vector_update();

-- Create GIN index for full-text search
CREATE INDEX IF NOT EXISTS idx_products_search_vector ON products USING gin(search_vector);

-- Create trigram index for fuzzy matching
CREATE INDEX IF NOT EXISTS idx_products_title_trgm ON products USING gin(title gin_trgm_ops);

-- ============================================================================
-- PROFILES SEARCH VECTOR
-- ============================================================================

ALTER TABLE profiles ADD COLUMN IF NOT EXISTS search_vector tsvector;

CREATE OR REPLACE FUNCTION profiles_search_vector_update()
RETURNS trigger AS $$
BEGIN
    NEW.search_vector := 
        setweight(to_tsvector('english', COALESCE(NEW.username, '')), 'A') ||
        setweight(to_tsvector('english', COALESCE(NEW.bio, '')), 'C');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_profiles_search_vector ON profiles;
CREATE TRIGGER trg_profiles_search_vector
    BEFORE INSERT OR UPDATE OF username, bio ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION profiles_search_vector_update();

CREATE INDEX IF NOT EXISTS idx_profiles_search_vector ON profiles USING gin(search_vector);
CREATE INDEX IF NOT EXISTS idx_profiles_username_trgm ON profiles USING gin(username gin_trgm_ops);

-- ============================================================================
-- SIMPLE SEARCH FUNCTION
-- ============================================================================

CREATE OR REPLACE FUNCTION search_products(
    query_text text,
    page_num integer DEFAULT 1,
    page_size integer DEFAULT 20,
    min_price numeric DEFAULT NULL,
    max_price numeric DEFAULT NULL
)
RETURNS TABLE (
    id uuid,
    title text,
    price numeric,
    relevance real
) AS $$
DECLARE
    normalized_query text;
    offset_val integer;
BEGIN
    normalized_query := lower(trim(query_text));
    offset_val := (page_num - 1) * page_size;
    
    RETURN QUERY
    SELECT 
        p.id,
        p.title,
        p.price,
        (
            CASE WHEN p.title ILIKE '%' || normalized_query || '%' THEN 10 ELSE 0 END +
            similarity(p.title, normalized_query) * 5
        )::real as relevance
    FROM products p
    WHERE 
        p.status = 'active'
        AND (
            p.title ILIKE '%' || normalized_query || '%'
            OR similarity(p.title, normalized_query) > 0.2
        )
        AND (min_price IS NULL OR p.price >= min_price)
        AND (max_price IS NULL OR p.price <= max_price)
    ORDER BY relevance DESC
    LIMIT page_size
    OFFSET offset_val;
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================================================
-- SEARCH SUGGESTIONS
-- ============================================================================

CREATE OR REPLACE FUNCTION get_search_suggestions(
    partial_query text,
    max_results integer DEFAULT 10
)
RETURNS TABLE (
    suggestion text,
    suggestion_type text
) AS $$
DECLARE
    normalized text := lower(trim(partial_query));
BEGIN
    RETURN QUERY
    (
        -- Product titles
        SELECT DISTINCT 
            p.title as suggestion,
            'product' as suggestion_type
        FROM products p
        WHERE 
            p.status = 'active'
            AND p.title ILIKE normalized || '%'
        ORDER BY p.title
        LIMIT max_results / 2
    )
    UNION ALL
    (
        -- Category names (if categories table exists)
        SELECT DISTINCT 
            c.name as suggestion,
            'category' as suggestion_type
        FROM categories c
        WHERE 
            c.is_active = true
            AND c.name ILIKE normalized || '%'
        ORDER BY c.name
        LIMIT max_results / 2
    )
    LIMIT max_results;
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================================================
-- SEARCH HISTORY (OPTIONAL)
-- ============================================================================

CREATE TABLE IF NOT EXISTS search_history (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
    query text NOT NULL,
    result_count integer DEFAULT 0,
    created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_search_history_user ON search_history(user_id);
CREATE INDEX IF NOT EXISTS idx_search_history_created ON search_history(created_at DESC);

-- RLS for search history
ALTER TABLE search_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own search history" ON search_history;
CREATE POLICY "Users can view their own search history"
    ON search_history FOR SELECT
    USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can insert their own search history" ON search_history;
CREATE POLICY "Users can insert their own search history"
    ON search_history FOR INSERT
    WITH CHECK (user_id = auth.uid());

-- ============================================================================
-- UPDATE EXISTING RECORDS
-- ============================================================================

-- Trigger search vector update for existing products
UPDATE products SET updated_at = now() WHERE search_vector IS NULL AND title IS NOT NULL;
UPDATE profiles SET updated_at = now() WHERE search_vector IS NULL AND username IS NOT NULL;
