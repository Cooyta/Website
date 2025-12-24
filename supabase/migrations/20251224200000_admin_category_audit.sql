-- Admin Category Management - Audit & Safety Features
-- Adds audit logging, item counts, and safety constraints

-- ============================================================================
-- CATEGORY AUDIT LOG TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS category_audit_log (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
    action text NOT NULL CHECK (action IN ('create', 'update', 'delete', 'merge', 'move', 'enable', 'disable')),
    actor_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
    actor_email text,
    old_data jsonb,
    new_data jsonb,
    metadata jsonb DEFAULT '{}',
    ip_address inet,
    user_agent text,
    created_at timestamptz DEFAULT now()
);

CREATE INDEX idx_category_audit_category ON category_audit_log(category_id);
CREATE INDEX idx_category_audit_actor ON category_audit_log(actor_id);
CREATE INDEX idx_category_audit_action ON category_audit_log(action);
CREATE INDEX idx_category_audit_created ON category_audit_log(created_at DESC);

-- ============================================================================
-- TAG MANAGEMENT ENHANCEMENTS
-- ============================================================================

-- Add tag visibility and admin controls
ALTER TABLE tags ADD COLUMN IF NOT EXISTS is_active boolean DEFAULT true;
ALTER TABLE tags ADD COLUMN IF NOT EXISTS is_featured boolean DEFAULT false;
ALTER TABLE tags ADD COLUMN IF NOT EXISTS category_id uuid REFERENCES categories(id) ON DELETE SET NULL;
ALTER TABLE tags ADD COLUMN IF NOT EXISTS color text;

CREATE INDEX IF NOT EXISTS idx_tags_active ON tags(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_tags_category ON tags(category_id);

-- ============================================================================
-- CATEGORY ITEM COUNT FUNCTION
-- ============================================================================

CREATE OR REPLACE FUNCTION get_category_item_counts(cat_id uuid)
RETURNS TABLE (
    products_count bigint,
    services_count bigint,
    auctions_count bigint,
    posts_count bigint,
    total_count bigint
) AS $$
DECLARE
    cat_path ltree;
BEGIN
    -- Get category path
    SELECT path INTO cat_path FROM categories WHERE id = cat_id;
    
    IF cat_path IS NULL THEN
        RETURN QUERY SELECT 0::bigint, 0::bigint, 0::bigint, 0::bigint, 0::bigint;
        RETURN;
    END IF;
    
    RETURN QUERY
    SELECT 
        (SELECT COUNT(*) FROM products WHERE category_path::ltree <@ cat_path)::bigint as products_count,
        (SELECT COUNT(*) FROM services WHERE category::ltree <@ cat_path)::bigint as services_count,
        (SELECT COUNT(*) FROM auctions a JOIN products p ON a.product_id = p.id WHERE p.category_path::ltree <@ cat_path)::bigint as auctions_count,
        0::bigint as posts_count, -- Posts may not have category_path
        (
            (SELECT COUNT(*) FROM products WHERE category_path::ltree <@ cat_path) +
            (SELECT COUNT(*) FROM services WHERE category::ltree <@ cat_path) +
            (SELECT COUNT(*) FROM auctions a JOIN products p ON a.product_id = p.id WHERE p.category_path::ltree <@ cat_path)
        )::bigint as total_count;
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================================================
-- SAFE DELETE CHECK FUNCTION
-- ============================================================================

CREATE OR REPLACE FUNCTION can_delete_category(cat_id uuid)
RETURNS jsonb AS $$
DECLARE
    result jsonb;
    cat_path ltree;
    product_count bigint;
    service_count bigint;
    auction_count bigint;
    child_count bigint;
BEGIN
    SELECT path INTO cat_path FROM categories WHERE id = cat_id;
    
    IF cat_path IS NULL THEN
        RETURN jsonb_build_object('can_delete', false, 'reason', 'Category not found');
    END IF;
    
    -- Count items
    SELECT COUNT(*) INTO product_count FROM products WHERE category_path::ltree <@ cat_path;
    SELECT COUNT(*) INTO service_count FROM services WHERE category::ltree <@ cat_path;
    SELECT COUNT(*) INTO auction_count FROM auctions a JOIN products p ON a.product_id = p.id WHERE p.category_path::ltree <@ cat_path;
    SELECT COUNT(*) INTO child_count FROM categories WHERE parent_id = cat_id;
    
    IF product_count > 0 OR service_count > 0 OR auction_count > 0 THEN
        RETURN jsonb_build_object(
            'can_delete', false,
            'reason', 'Category contains items that must be migrated first',
            'products', product_count,
            'services', service_count,
            'auctions', auction_count,
            'children', child_count
        );
    END IF;
    
    IF child_count > 0 THEN
        RETURN jsonb_build_object(
            'can_delete', false,
            'reason', 'Category has subcategories that must be deleted or moved first',
            'children', child_count
        );
    END IF;
    
    RETURN jsonb_build_object('can_delete', true);
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================================================
-- MIGRATE ITEMS FUNCTION
-- ============================================================================

CREATE OR REPLACE FUNCTION migrate_category_items(
    source_cat_id uuid,
    target_cat_id uuid,
    actor_id uuid DEFAULT NULL
)
RETURNS jsonb AS $$
DECLARE
    source_path ltree;
    target_path ltree;
    migrated_products integer := 0;
    migrated_services integer := 0;
BEGIN
    SELECT path INTO source_path FROM categories WHERE id = source_cat_id;
    SELECT path INTO target_path FROM categories WHERE id = target_cat_id;
    
    IF source_path IS NULL OR target_path IS NULL THEN
        RETURN jsonb_build_object('success', false, 'error', 'Invalid source or target category');
    END IF;
    
    -- Migrate products
    UPDATE products 
    SET category_path = target_path::text
    WHERE category_path::ltree <@ source_path;
    GET DIAGNOSTICS migrated_products = ROW_COUNT;
    
    -- Migrate services
    UPDATE services 
    SET category = target_path::text
    WHERE category::ltree <@ source_path;
    GET DIAGNOSTICS migrated_services = ROW_COUNT;
    
    -- Log the migration
    INSERT INTO category_audit_log (category_id, action, actor_id, metadata)
    VALUES (source_cat_id, 'merge', actor_id, jsonb_build_object(
        'target_category_id', target_cat_id,
        'migrated_products', migrated_products,
        'migrated_services', migrated_services
    ));
    
    RETURN jsonb_build_object(
        'success', true,
        'migrated_products', migrated_products,
        'migrated_services', migrated_services
    );
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- UPDATE CATEGORY PRODUCT COUNTS (MATERIALIZED)
-- ============================================================================

CREATE OR REPLACE FUNCTION update_category_product_count()
RETURNS trigger AS $$
BEGIN
    -- Update source category count
    IF TG_OP = 'DELETE' OR TG_OP = 'UPDATE' THEN
        UPDATE categories 
        SET product_count = product_count - 1 
        WHERE path::text = split_part(OLD.category_path, '.', 1);
    END IF;
    
    -- Update target category count
    IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
        UPDATE categories 
        SET product_count = product_count + 1 
        WHERE path::text = split_part(NEW.category_path, '.', 1);
    END IF;
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Trigger for product count updates
DROP TRIGGER IF EXISTS trg_update_category_product_count ON products;
CREATE TRIGGER trg_update_category_product_count
    AFTER INSERT OR UPDATE OF category_path OR DELETE ON products
    FOR EACH ROW
    EXECUTE FUNCTION update_category_product_count();

-- ============================================================================
-- SLUG VALIDATION FUNCTION
-- ============================================================================

CREATE OR REPLACE FUNCTION validate_category_slug(
    new_slug text,
    parent_id uuid DEFAULT NULL,
    exclude_id uuid DEFAULT NULL
)
RETURNS boolean AS $$
DECLARE
    slug_exists boolean;
BEGIN
    SELECT EXISTS(
        SELECT 1 FROM categories 
        WHERE slug = new_slug 
        AND (parent_id IS NOT DISTINCT FROM parent_id)
        AND (exclude_id IS NULL OR id != exclude_id)
    ) INTO slug_exists;
    
    RETURN NOT slug_exists;
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================================================
-- RLS POLICIES
-- ============================================================================

ALTER TABLE category_audit_log ENABLE ROW LEVEL SECURITY;

-- Only admins can view audit logs
CREATE POLICY "Admins can view category audit logs"
    ON category_audit_log FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid()
            AND profiles.role = 'admin'
        )
    );

-- Only admins can insert audit logs
CREATE POLICY "Admins can insert category audit logs"
    ON category_audit_log FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid()
            AND profiles.role = 'admin'
        )
    );

