-- Enhanced Search System
-- Adds full-text search, typo tolerance, and smart ranking

-- ============================================================================
-- ENABLE FULL-TEXT SEARCH EXTENSIONS
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS unaccent;

-- ============================================================================
-- SEARCH CONFIGURATION
-- ============================================================================

-- Create search configuration with unaccent
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_ts_config WHERE cfgname = 'bor_search') THEN
        CREATE TEXT SEARCH CONFIGURATION bor_search (COPY = english);
        ALTER TEXT SEARCH CONFIGURATION bor_search
            ALTER MAPPING FOR hword, hword_part, word
            WITH unaccent, english_stem;
    END IF;
END $$;

-- ============================================================================
-- PRODUCTS SEARCH VECTOR
-- ============================================================================

-- Add search vector column to products
ALTER TABLE products ADD COLUMN IF NOT EXISTS search_vector tsvector;

-- Create function to update search vector
CREATE OR REPLACE FUNCTION products_search_vector_update()
RETURNS trigger AS $$
BEGIN
    NEW.search_vector := 
        setweight(to_tsvector('bor_search', COALESCE(NEW.title, '')), 'A') ||
        setweight(to_tsvector('bor_search', COALESCE(NEW.brand, '')), 'B') ||
        setweight(to_tsvector('bor_search', COALESCE(NEW.description, '')), 'C') ||
        setweight(to_tsvector('bor_search', COALESCE(array_to_string(NEW.tags, ' '), '')), 'B');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
DROP TRIGGER IF EXISTS trg_products_search_vector ON products;
CREATE TRIGGER trg_products_search_vector
    BEFORE INSERT OR UPDATE OF title, brand, description, tags ON products
    FOR EACH ROW
    EXECUTE FUNCTION products_search_vector_update();

-- Create GIN index for full-text search
CREATE INDEX IF NOT EXISTS idx_products_search_vector ON products USING gin(search_vector);

-- Create trigram indexes for fuzzy matching
CREATE INDEX IF NOT EXISTS idx_products_title_trgm ON products USING gin(title gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_products_brand_trgm ON products USING gin(brand gin_trgm_ops);

-- ============================================================================
-- SERVICES SEARCH VECTOR
-- ============================================================================

ALTER TABLE services ADD COLUMN IF NOT EXISTS search_vector tsvector;

CREATE OR REPLACE FUNCTION services_search_vector_update()
RETURNS trigger AS $$
BEGIN
    NEW.search_vector := 
        setweight(to_tsvector('bor_search', COALESCE(NEW.title, '')), 'A') ||
        setweight(to_tsvector('bor_search', COALESCE(NEW.description, '')), 'C') ||
        setweight(to_tsvector('bor_search', COALESCE(array_to_string(NEW.tags, ' '), '')), 'B');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_services_search_vector ON services;
CREATE TRIGGER trg_services_search_vector
    BEFORE INSERT OR UPDATE OF title, description, tags ON services
    FOR EACH ROW
    EXECUTE FUNCTION services_search_vector_update();

CREATE INDEX IF NOT EXISTS idx_services_search_vector ON services USING gin(search_vector);
CREATE INDEX IF NOT EXISTS idx_services_title_trgm ON services USING gin(title gin_trgm_ops);

-- ============================================================================
-- PROFILES SEARCH VECTOR
-- ============================================================================

ALTER TABLE profiles ADD COLUMN IF NOT EXISTS search_vector tsvector;

CREATE OR REPLACE FUNCTION profiles_search_vector_update()
RETURNS trigger AS $$
BEGIN
    NEW.search_vector := 
        setweight(to_tsvector('bor_search', COALESCE(NEW.username, '')), 'A') ||
        setweight(to_tsvector('bor_search', COALESCE(NEW.display_name, '')), 'A') ||
        setweight(to_tsvector('bor_search', COALESCE(NEW.store_name, '')), 'B') ||
        setweight(to_tsvector('bor_search', COALESCE(NEW.bio, '')), 'C');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_profiles_search_vector ON profiles;
CREATE TRIGGER trg_profiles_search_vector
    BEFORE INSERT OR UPDATE OF username, display_name, store_name, bio ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION profiles_search_vector_update();

CREATE INDEX IF NOT EXISTS idx_profiles_search_vector ON profiles USING gin(search_vector);
CREATE INDEX IF NOT EXISTS idx_profiles_username_trgm ON profiles USING gin(username gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_profiles_display_name_trgm ON profiles USING gin(display_name gin_trgm_ops);

-- ============================================================================
-- UNIFIED SEARCH FUNCTION
-- ============================================================================

CREATE OR REPLACE FUNCTION search_all(
    query_text text,
    search_type text DEFAULT 'all', -- 'all', 'products', 'services', 'sellers', 'auctions'
    page_num integer DEFAULT 1,
    page_size integer DEFAULT 20,
    sort_by text DEFAULT 'relevance', -- 'relevance', 'newest', 'popular', 'price_low', 'price_high'
    min_price numeric DEFAULT NULL,
    max_price numeric DEFAULT NULL,
    category_path text DEFAULT NULL
)
RETURNS jsonb AS $$
DECLARE
    normalized_query text;
    tsquery_str tsquery;
    results jsonb := '[]'::jsonb;
    product_results jsonb;
    service_results jsonb;
    seller_results jsonb;
    offset_val integer;
    total_count integer := 0;
BEGIN
    -- Normalize query
    normalized_query := lower(trim(regexp_replace(query_text, '\s+', ' ', 'g')));
    
    -- Convert to tsquery with prefix matching for typo tolerance
    tsquery_str := websearch_to_tsquery('bor_search', normalized_query);
    
    offset_val := (page_num - 1) * page_size;
    
    -- Search Products
    IF search_type IN ('all', 'products') THEN
        WITH ranked_products AS (
            SELECT 
                p.id,
                p.title,
                p.images,
                p.price,
                p.currency,
                p.slug,
                p.seller_id,
                pr.username as seller_username,
                pr.display_name as seller_name,
                -- Relevance score calculation
                (
                    ts_rank_cd(p.search_vector, tsquery_str, 32) * 10 +
                    CASE WHEN p.title ILIKE '%' || normalized_query || '%' THEN 5 ELSE 0 END +
                    CASE WHEN p.brand ILIKE '%' || normalized_query || '%' THEN 3 ELSE 0 END +
                    COALESCE(p.views_count, 0)::float / 10000 + -- Popularity
                    CASE WHEN p.created_at > now() - interval '7 days' THEN 1 ELSE 0 END + -- Recency boost
                    similarity(p.title, normalized_query) * 3 -- Fuzzy match score
                ) as relevance_score
            FROM products p
            LEFT JOIN profiles pr ON p.seller_id = pr.id
            WHERE 
                p.status = 'active'
                AND p.is_available = true
                AND (
                    p.search_vector @@ tsquery_str
                    OR p.title ILIKE '%' || normalized_query || '%'
                    OR similarity(p.title, normalized_query) > 0.3
                )
                AND (min_price IS NULL OR p.price >= min_price)
                AND (max_price IS NULL OR p.price <= max_price)
                AND (category_path IS NULL OR p.category_path ILIKE category_path || '%')
            ORDER BY 
                CASE sort_by
                    WHEN 'relevance' THEN relevance_score
                    WHEN 'popular' THEN COALESCE(p.views_count, 0)
                    ELSE relevance_score
                END DESC,
                CASE sort_by WHEN 'newest' THEN p.created_at END DESC NULLS LAST,
                CASE sort_by WHEN 'price_low' THEN p.price END ASC NULLS LAST,
                CASE sort_by WHEN 'price_high' THEN p.price END DESC NULLS LAST
            LIMIT page_size
            OFFSET offset_val
        )
        SELECT jsonb_agg(jsonb_build_object(
            'type', 'product',
            'id', rp.id,
            'title', rp.title,
            'image', rp.images[1],
            'price', rp.price,
            'currency', rp.currency,
            'slug', rp.slug,
            'seller_id', rp.seller_id,
            'seller_name', rp.seller_name,
            'seller_username', rp.seller_username,
            'relevance', rp.relevance_score
        ))
        INTO product_results
        FROM ranked_products rp;
        
        IF product_results IS NOT NULL THEN
            results := results || product_results;
        END IF;
    END IF;
    
    -- Search Services
    IF search_type IN ('all', 'services') THEN
        WITH ranked_services AS (
            SELECT 
                s.id,
                s.title,
                s.images,
                s.price,
                s.provider_id,
                pr.username as provider_username,
                pr.display_name as provider_name,
                (
                    ts_rank_cd(s.search_vector, tsquery_str, 32) * 10 +
                    CASE WHEN s.title ILIKE '%' || normalized_query || '%' THEN 5 ELSE 0 END +
                    similarity(s.title, normalized_query) * 3
                ) as relevance_score
            FROM services s
            LEFT JOIN profiles pr ON s.provider_id = pr.id
            WHERE 
                s.is_active = true
                AND (
                    s.search_vector @@ tsquery_str
                    OR s.title ILIKE '%' || normalized_query || '%'
                    OR similarity(s.title, normalized_query) > 0.3
                )
            ORDER BY relevance_score DESC
            LIMIT page_size
            OFFSET offset_val
        )
        SELECT jsonb_agg(jsonb_build_object(
            'type', 'service',
            'id', rs.id,
            'title', rs.title,
            'image', rs.images[1],
            'price', rs.price,
            'provider_id', rs.provider_id,
            'provider_name', rs.provider_name,
            'provider_username', rs.provider_username,
            'relevance', rs.relevance_score
        ))
        INTO service_results
        FROM ranked_services rs;
        
        IF service_results IS NOT NULL THEN
            results := results || service_results;
        END IF;
    END IF;
    
    -- Search Sellers
    IF search_type IN ('all', 'sellers') THEN
        WITH ranked_sellers AS (
            SELECT 
                p.id,
                p.username,
                p.display_name,
                p.avatar_url,
                p.store_name,
                p.seller_rating,
                p.total_sales,
                p.seller_verified,
                (
                    ts_rank_cd(p.search_vector, tsquery_str, 32) * 10 +
                    CASE WHEN p.username ILIKE '%' || normalized_query || '%' THEN 5 ELSE 0 END +
                    CASE WHEN p.store_name ILIKE '%' || normalized_query || '%' THEN 5 ELSE 0 END +
                    COALESCE(p.seller_rating, 0) +
                    CASE WHEN p.seller_verified THEN 2 ELSE 0 END +
                    similarity(COALESCE(p.store_name, p.display_name, p.username), normalized_query) * 3
                ) as relevance_score
            FROM profiles p
            WHERE 
                p.is_seller = true
                AND (
                    p.search_vector @@ tsquery_str
                    OR p.username ILIKE '%' || normalized_query || '%'
                    OR p.display_name ILIKE '%' || normalized_query || '%'
                    OR p.store_name ILIKE '%' || normalized_query || '%'
                    OR similarity(COALESCE(p.store_name, p.display_name, p.username), normalized_query) > 0.3
                )
            ORDER BY relevance_score DESC
            LIMIT page_size / 2 -- Fewer seller results
            OFFSET offset_val
        )
        SELECT jsonb_agg(jsonb_build_object(
            'type', 'seller',
            'id', rs.id,
            'username', rs.username,
            'name', COALESCE(rs.store_name, rs.display_name, rs.username),
            'avatar', rs.avatar_url,
            'rating', rs.seller_rating,
            'sales', rs.total_sales,
            'verified', rs.seller_verified,
            'relevance', rs.relevance_score
        ))
        INTO seller_results
        FROM ranked_sellers rs;
        
        IF seller_results IS NOT NULL THEN
            results := results || seller_results;
        END IF;
    END IF;
    
    RETURN jsonb_build_object(
        'results', results,
        'query', normalized_query,
        'page', page_num,
        'page_size', page_size,
        'total_results', jsonb_array_length(results)
    );
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================================================
-- SEARCH SUGGESTIONS (AUTOCOMPLETE)
-- ============================================================================

CREATE OR REPLACE FUNCTION get_search_suggestions(
    partial_query text,
    max_results integer DEFAULT 10
)
RETURNS TABLE (
    suggestion text,
    suggestion_type text,
    relevance float
) AS $$
DECLARE
    normalized text := lower(trim(partial_query));
BEGIN
    RETURN QUERY
    (
        -- Product titles
        SELECT DISTINCT 
            p.title as suggestion,
            'product' as suggestion_type,
            similarity(p.title, normalized) as relevance
        FROM products p
        WHERE 
            p.status = 'active'
            AND (
                p.title ILIKE normalized || '%'
                OR similarity(p.title, normalized) > 0.3
            )
        ORDER BY similarity(p.title, normalized) DESC
        LIMIT max_results / 3
    )
    UNION ALL
    (
        -- Category names
        SELECT DISTINCT 
            c.name as suggestion,
            'category' as suggestion_type,
            similarity(c.name, normalized) as relevance
        FROM categories c
        WHERE 
            c.is_active = true
            AND c.level <= 2
            AND (
                c.name ILIKE normalized || '%'
                OR similarity(c.name, normalized) > 0.3
            )
        ORDER BY similarity(c.name, normalized) DESC
        LIMIT max_results / 3
    )
    UNION ALL
    (
        -- Seller/store names
        SELECT DISTINCT 
            COALESCE(pr.store_name, pr.display_name, pr.username) as suggestion,
            'seller' as suggestion_type,
            similarity(COALESCE(pr.store_name, pr.display_name, pr.username), normalized) as relevance
        FROM profiles pr
        WHERE 
            pr.is_seller = true
            AND (
                pr.store_name ILIKE normalized || '%'
                OR pr.display_name ILIKE normalized || '%'
                OR pr.username ILIKE normalized || '%'
            )
        ORDER BY relevance DESC
        LIMIT max_results / 3
    )
    ORDER BY relevance DESC
    LIMIT max_results;
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================================================
-- SEARCH HISTORY (OPTIONAL - FOR PERSONALIZATION)
-- ============================================================================

CREATE TABLE IF NOT EXISTS search_history (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
    query text NOT NULL,
    result_count integer,
    clicked_result_id text,
    clicked_result_type text,
    session_id text,
    created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_search_history_user ON search_history(user_id);
CREATE INDEX IF NOT EXISTS idx_search_history_query ON search_history(query);
CREATE INDEX IF NOT EXISTS idx_search_history_created ON search_history(created_at DESC);

-- RLS for search history
ALTER TABLE search_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own search history"
    ON search_history FOR SELECT
    USING (user_id = auth.uid());

CREATE POLICY "Users can insert their own search history"
    ON search_history FOR INSERT
    WITH CHECK (user_id = auth.uid());

-- ============================================================================
-- UPDATE EXISTING RECORDS
-- ============================================================================

-- Trigger search vector update for existing products
UPDATE products SET updated_at = now() WHERE search_vector IS NULL;
UPDATE services SET updated_at = now() WHERE search_vector IS NULL;
UPDATE profiles SET updated_at = now() WHERE search_vector IS NULL;

