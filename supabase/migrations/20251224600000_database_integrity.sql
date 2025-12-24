-- Database Integrity & Safe Migration Patterns
-- Adds data validation, rollback procedures, and integrity checks

-- ============================================================================
-- MIGRATION TRANSACTION WRAPPER
-- ============================================================================

-- This migration uses transactions for atomicity
-- If any part fails, the entire migration is rolled back

BEGIN;

-- ============================================================================
-- DATA VALIDATION FUNCTIONS
-- ============================================================================

-- Validate email format
CREATE OR REPLACE FUNCTION is_valid_email(email text)
RETURNS boolean AS $$
BEGIN
    RETURN email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$';
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Validate URL format
CREATE OR REPLACE FUNCTION is_valid_url(url text)
RETURNS boolean AS $$
BEGIN
    IF url IS NULL THEN RETURN true; END IF;
    RETURN url ~* '^https?://[^\s/$.?#].[^\s]*$';
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Validate username format
CREATE OR REPLACE FUNCTION is_valid_username(username text)
RETURNS boolean AS $$
BEGIN
    -- 3-30 chars, starts with letter, alphanumeric + underscores only
    RETURN username ~ '^[a-zA-Z][a-zA-Z0-9_]{2,29}$';
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- ============================================================================
-- ORPHAN RECORD CLEANUP
-- ============================================================================

-- Function to find and optionally clean orphan records
CREATE OR REPLACE FUNCTION find_orphan_records()
RETURNS TABLE (
    table_name text,
    orphan_count bigint,
    sample_ids text[]
) AS $$
BEGIN
    -- Find posts without valid users
    RETURN QUERY
    SELECT 
        'posts'::text,
        COUNT(*)::bigint,
        ARRAY_AGG(p.id::text) FILTER (WHERE p.id IS NOT NULL) LIMIT 5
    FROM posts p
    LEFT JOIN profiles pr ON p.user_id = pr.id
    WHERE p.user_id IS NOT NULL AND pr.id IS NULL;
    
    -- Find products without valid sellers
    RETURN QUERY
    SELECT 
        'products'::text,
        COUNT(*)::bigint,
        ARRAY_AGG(p.id::text) FILTER (WHERE p.id IS NOT NULL) LIMIT 5
    FROM products p
    LEFT JOIN profiles pr ON p.seller_id = pr.id
    WHERE p.seller_id IS NOT NULL AND pr.id IS NULL;
    
    -- Find orders without valid buyers
    RETURN QUERY
    SELECT 
        'orders'::text,
        COUNT(*)::bigint,
        ARRAY_AGG(o.id::text) FILTER (WHERE o.id IS NOT NULL) LIMIT 5
    FROM orders o
    LEFT JOIN profiles pr ON o.buyer_id = pr.id
    WHERE o.buyer_id IS NOT NULL AND pr.id IS NULL;
    
    -- Find reviews without valid products
    RETURN QUERY
    SELECT 
        'reviews'::text,
        COUNT(*)::bigint,
        ARRAY_AGG(r.id::text) FILTER (WHERE r.id IS NOT NULL) LIMIT 5
    FROM reviews r
    LEFT JOIN products p ON r.product_id = p.id
    WHERE r.product_id IS NOT NULL AND p.id IS NULL;
    
    -- Find messages without valid conversations
    RETURN QUERY
    SELECT 
        'messages'::text,
        COUNT(*)::bigint,
        ARRAY_AGG(m.id::text) FILTER (WHERE m.id IS NOT NULL) LIMIT 5
    FROM messages m
    LEFT JOIN conversations c ON m.conversation_id = c.id
    WHERE m.conversation_id IS NOT NULL AND c.id IS NULL;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- DATA QUALITY CHECKS
-- ============================================================================

-- Function to run all data quality checks
CREATE OR REPLACE FUNCTION run_data_quality_checks()
RETURNS TABLE (
    check_name text,
    status text,
    details jsonb
) AS $$
DECLARE
    invalid_count integer;
BEGIN
    -- Check for duplicate usernames (case-insensitive)
    SELECT COUNT(*) INTO invalid_count
    FROM (
        SELECT LOWER(username) as username, COUNT(*) 
        FROM profiles 
        WHERE username IS NOT NULL
        GROUP BY LOWER(username) 
        HAVING COUNT(*) > 1
    ) dupes;
    
    check_name := 'duplicate_usernames';
    IF invalid_count = 0 THEN
        status := 'PASS';
        details := '{"message": "No duplicate usernames found"}'::jsonb;
    ELSE
        status := 'FAIL';
        details := jsonb_build_object('count', invalid_count, 'message', 'Duplicate usernames found');
    END IF;
    RETURN NEXT;
    
    -- Check for products with invalid prices
    SELECT COUNT(*) INTO invalid_count
    FROM products WHERE price < 0 OR price IS NULL;
    
    check_name := 'invalid_product_prices';
    IF invalid_count = 0 THEN
        status := 'PASS';
        details := '{"message": "All product prices valid"}'::jsonb;
    ELSE
        status := 'WARN';
        details := jsonb_build_object('count', invalid_count, 'message', 'Products with invalid prices');
    END IF;
    RETURN NEXT;
    
    -- Check for orders with invalid status
    SELECT COUNT(*) INTO invalid_count
    FROM orders 
    WHERE status NOT IN ('pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded');
    
    check_name := 'invalid_order_status';
    IF invalid_count = 0 THEN
        status := 'PASS';
        details := '{"message": "All order statuses valid"}'::jsonb;
    ELSE
        status := 'WARN';
        details := jsonb_build_object('count', invalid_count, 'message', 'Orders with invalid status');
    END IF;
    RETURN NEXT;
    
    -- Check for profiles without usernames
    SELECT COUNT(*) INTO invalid_count
    FROM profiles WHERE username IS NULL OR username = '';
    
    check_name := 'profiles_without_username';
    IF invalid_count = 0 THEN
        status := 'PASS';
        details := '{"message": "All profiles have usernames"}'::jsonb;
    ELSE
        status := 'WARN';
        details := jsonb_build_object('count', invalid_count, 'message', 'Profiles missing usernames');
    END IF;
    RETURN NEXT;
    
    -- Check for self-follows
    SELECT COUNT(*) INTO invalid_count
    FROM follows WHERE follower_id = following_id;
    
    check_name := 'self_follows';
    IF invalid_count = 0 THEN
        status := 'PASS';
        details := '{"message": "No self-follows found"}'::jsonb;
    ELSE
        status := 'FAIL';
        details := jsonb_build_object('count', invalid_count, 'message', 'Users following themselves');
    END IF;
    RETURN NEXT;
    
    -- Check for reviews with invalid ratings
    SELECT COUNT(*) INTO invalid_count
    FROM reviews WHERE rating < 1 OR rating > 5;
    
    check_name := 'invalid_ratings';
    IF invalid_count = 0 THEN
        status := 'PASS';
        details := '{"message": "All ratings valid"}'::jsonb;
    ELSE
        status := 'FAIL';
        details := jsonb_build_object('count', invalid_count, 'message', 'Reviews with invalid ratings');
    END IF;
    RETURN NEXT;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- SAFE DELETE FUNCTIONS
-- ============================================================================

-- Safely delete a product (checks for active orders)
CREATE OR REPLACE FUNCTION safe_delete_product(product_id uuid, force boolean DEFAULT false)
RETURNS jsonb AS $$
DECLARE
    active_orders integer;
    product_owner uuid;
    result jsonb;
BEGIN
    -- Check if product exists
    SELECT seller_id INTO product_owner FROM products WHERE id = product_id;
    IF product_owner IS NULL THEN
        RETURN jsonb_build_object('success', false, 'error', 'Product not found');
    END IF;
    
    -- Check for active orders
    SELECT COUNT(*) INTO active_orders
    FROM order_items oi
    JOIN orders o ON oi.order_id = o.id
    WHERE oi.product_id = product_id
    AND o.status IN ('pending', 'paid', 'processing', 'shipped');
    
    IF active_orders > 0 AND NOT force THEN
        RETURN jsonb_build_object(
            'success', false, 
            'error', 'Product has active orders',
            'active_orders', active_orders
        );
    END IF;
    
    -- Archive instead of delete if has history
    IF active_orders > 0 THEN
        UPDATE products SET status = 'archived', is_available = false WHERE id = product_id;
        RETURN jsonb_build_object('success', true, 'action', 'archived');
    ELSE
        DELETE FROM products WHERE id = product_id;
        RETURN jsonb_build_object('success', true, 'action', 'deleted');
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Safely delete a user (anonymizes data)
CREATE OR REPLACE FUNCTION safe_delete_user(user_id uuid)
RETURNS jsonb AS $$
DECLARE
    user_exists boolean;
BEGIN
    -- Check if user exists
    SELECT EXISTS(SELECT 1 FROM profiles WHERE id = user_id) INTO user_exists;
    IF NOT user_exists THEN
        RETURN jsonb_build_object('success', false, 'error', 'User not found');
    END IF;
    
    -- Anonymize profile
    UPDATE profiles SET
        display_name = 'Deleted User',
        username = 'deleted_' || SUBSTRING(user_id::text, 1, 8),
        avatar_url = NULL,
        bio = NULL,
        location = NULL,
        website = NULL,
        twitter = NULL,
        instagram = NULL,
        facebook = NULL,
        linkedin = NULL,
        youtube = NULL,
        tiktok = NULL,
        contact_email = NULL,
        contact_phone = NULL,
        is_seller = false,
        store_name = NULL,
        store_description = NULL
    WHERE id = user_id;
    
    -- Set posts to anonymous
    UPDATE posts SET user_id = NULL WHERE user_id = user_id;
    
    -- Delete personal notifications
    DELETE FROM notifications WHERE user_id = user_id;
    
    -- Delete search history
    DELETE FROM search_history WHERE user_id = user_id;
    
    -- Delete sessions
    DELETE FROM user_sessions WHERE user_id = user_id;
    
    RETURN jsonb_build_object('success', true, 'action', 'anonymized');
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- MIGRATION VERSIONING TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS migration_history (
    id serial PRIMARY KEY,
    migration_name text NOT NULL UNIQUE,
    applied_at timestamptz DEFAULT now(),
    rolled_back_at timestamptz,
    checksum text,
    details jsonb
);

-- Function to record migration
CREATE OR REPLACE FUNCTION record_migration(
    p_name text,
    p_checksum text DEFAULT NULL,
    p_details jsonb DEFAULT '{}'::jsonb
)
RETURNS void AS $$
BEGIN
    INSERT INTO migration_history (migration_name, checksum, details)
    VALUES (p_name, p_checksum, p_details)
    ON CONFLICT (migration_name) 
    DO UPDATE SET applied_at = now(), rolled_back_at = NULL;
END;
$$ LANGUAGE plpgsql;

-- Function to record rollback
CREATE OR REPLACE FUNCTION record_rollback(p_name text)
RETURNS void AS $$
BEGIN
    UPDATE migration_history 
    SET rolled_back_at = now() 
    WHERE migration_name = p_name;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- AUTO-FIX COMMON ISSUES
-- ============================================================================

-- Auto-generate usernames for profiles missing them
CREATE OR REPLACE FUNCTION auto_fix_missing_usernames()
RETURNS integer AS $$
DECLARE
    fixed_count integer := 0;
    profile_record RECORD;
BEGIN
    FOR profile_record IN 
        SELECT id, COALESCE(display_name, 'user') as base_name 
        FROM profiles 
        WHERE username IS NULL OR username = ''
    LOOP
        UPDATE profiles 
        SET username = LOWER(REGEXP_REPLACE(profile_record.base_name, '[^a-zA-Z0-9]', '', 'g')) || '_' || SUBSTRING(profile_record.id::text, 1, 8)
        WHERE id = profile_record.id;
        fixed_count := fixed_count + 1;
    END LOOP;
    
    RETURN fixed_count;
END;
$$ LANGUAGE plpgsql;

-- Remove self-follows
CREATE OR REPLACE FUNCTION fix_self_follows()
RETURNS integer AS $$
DECLARE
    deleted_count integer;
BEGIN
    DELETE FROM follows WHERE follower_id = following_id;
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

-- Fix invalid ratings
CREATE OR REPLACE FUNCTION fix_invalid_ratings()
RETURNS integer AS $$
DECLARE
    fixed_count integer;
BEGIN
    UPDATE reviews 
    SET rating = LEAST(GREATEST(rating, 1), 5)
    WHERE rating < 1 OR rating > 5;
    GET DIAGNOSTICS fixed_count = ROW_COUNT;
    RETURN fixed_count;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- RECORD THIS MIGRATION
-- ============================================================================

SELECT record_migration(
    '20251224600000_database_integrity',
    md5(current_timestamp::text),
    '{"purpose": "Add integrity checks and safe deletion"}'::jsonb
);

COMMIT;

