-- ===============================
-- FIX RPC FUNCTIONS
-- ===============================
-- Created: 2025-12-26
-- Purpose: Fix RPC functions that reference non-existent columns/tables

-- ===============================
-- 1. FIX GET_PERSONALIZED_FEED (uses engagement_score)
-- ===============================
CREATE OR REPLACE FUNCTION get_personalized_feed(
    p_user_id uuid DEFAULT NULL,
    p_limit integer DEFAULT 20,
    p_offset integer DEFAULT 0
)
RETURNS TABLE (
    post_id uuid,
    score numeric,
    user_id uuid,
    content text,
    images text[],
    type text,
    created_at timestamptz,
    username text,
    display_name text,
    avatar_url text,
    likes_count bigint,
    comments_count bigint
) AS $$
BEGIN
    RETURN QUERY
    WITH user_following AS (
        SELECT following_id 
        FROM follows 
        WHERE follower_id = p_user_id
    ),
    post_engagement AS (
        SELECT 
            p.id,
            COALESCE(COUNT(DISTINCT pl.id), 0) as likes,
            COALESCE(COUNT(DISTINCT pc.id), 0) as comments
        FROM posts p
        LEFT JOIN post_likes pl ON pl.post_id = p.id
        LEFT JOIN post_comments pc ON pc.post_id = p.id
        WHERE p.visibility = 'public'
        AND p.created_at > now() - interval '7 days'
        GROUP BY p.id
    ),
    post_scores AS (
        SELECT 
            p.id,
            p.user_id,
            p.content,
            p.images,
            p.type,
            p.created_at,
            pr.username,
            pr.display_name,
            pr.avatar_url,
            pe.likes,
            pe.comments,
            (
                -- Engagement score (40%)
                (LN(pe.likes + pe.comments * 2 + 1) * 10) * 0.4
                +
                -- Recency score (30%)
                (100.0 / (1 + EXTRACT(EPOCH FROM (now() - p.created_at)) / 3600)) * 0.3
                +
                -- Affinity score (20%) - boost posts from followed users
                (CASE WHEN p.user_id IN (SELECT following_id FROM user_following) THEN 25 ELSE 0 END) * 0.2
                +
                -- Content type diversity (10%)
                (CASE 
                    WHEN p.images IS NOT NULL AND array_length(p.images, 1) > 0 THEN 10
                    ELSE 5
                END) * 0.1
                +
                -- Use stored engagement score if available
                COALESCE(p.engagement_score, 0) * 0.1
            ) AS calculated_score
        FROM posts p
        JOIN profiles pr ON pr.id = p.user_id
        JOIN post_engagement pe ON pe.id = p.id
        WHERE p.visibility = 'public'
        AND p.created_at > now() - interval '7 days'
        AND (p_user_id IS NULL OR p.user_id != p_user_id)
    )
    SELECT 
        ps.id,
        ps.calculated_score,
        ps.user_id,
        ps.content,
        ps.images,
        ps.type,
        ps.created_at,
        ps.username,
        ps.display_name,
        ps.avatar_url,
        ps.likes,
        ps.comments
    FROM post_scores ps
    ORDER BY ps.calculated_score DESC, ps.created_at DESC
    LIMIT p_limit
    OFFSET p_offset;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ===============================
-- 2. FIX GET_ENHANCED_FEED (correct table references)
-- ===============================
CREATE OR REPLACE FUNCTION get_enhanced_feed(
    p_user_id uuid,
    p_feed_type text DEFAULT 'for_you',
    p_limit integer DEFAULT 20,
    p_offset integer DEFAULT 0
)
RETURNS TABLE (
    post_id uuid,
    author_id uuid,
    content text,
    images text[],
    videos text[],
    type text,
    visibility text,
    product_id uuid,
    created_at timestamptz,
    engagement_score numeric,
    is_following boolean,
    author_username text,
    author_display_name text,
    author_avatar_url text,
    likes_count bigint,
    comments_count bigint,
    rank_score numeric
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    WITH user_following AS (
        SELECT following_id FROM follows WHERE follower_id = p_user_id
    ),
    post_stats AS (
        SELECT 
            p.id,
            COUNT(DISTINCT pl.id) as likes,
            COUNT(DISTINCT pc.id) as comments
        FROM posts p
        LEFT JOIN post_likes pl ON p.id = pl.post_id
        LEFT JOIN post_comments pc ON p.id = pc.post_id
        GROUP BY p.id
    )
    SELECT 
        p.id as post_id,
        p.user_id as author_id,
        p.content,
        p.images,
        p.videos,
        p.type,
        p.visibility,
        p.product_id,
        p.created_at,
        COALESCE(p.engagement_score, 0) as engagement_score,
        EXISTS (SELECT 1 FROM user_following WHERE following_id = p.user_id) as is_following,
        pr.username as author_username,
        pr.display_name as author_display_name,
        pr.avatar_url as author_avatar_url,
        COALESCE(ps.likes, 0) as likes_count,
        COALESCE(ps.comments, 0) as comments_count,
        -- Rank score calculation
        CASE p_feed_type
            WHEN 'following' THEN
                CASE WHEN EXISTS (SELECT 1 FROM user_following WHERE following_id = p.user_id) 
                     THEN 1000 ELSE 0 END + COALESCE(p.engagement_score, 0)
            WHEN 'trending' THEN
                COALESCE(p.engagement_score, 0) * 10
            ELSE -- 'for_you'
                COALESCE(p.engagement_score, 0) * 0.4
                + CASE WHEN EXISTS (SELECT 1 FROM user_following WHERE following_id = p.user_id) 
                       THEN 200 ELSE 0 END
                + (100 - EXTRACT(EPOCH FROM (now() - p.created_at)) / 3600) * 0.3
        END as rank_score
    FROM posts p
    JOIN profiles pr ON p.user_id = pr.id
    LEFT JOIN post_stats ps ON p.id = ps.id
    WHERE p.visibility = 'public'
      AND (p_feed_type != 'following' OR p.user_id IN (SELECT following_id FROM user_following))
      AND p.created_at > now() - interval '7 days'
    ORDER BY rank_score DESC, p.created_at DESC
    LIMIT p_limit
    OFFSET p_offset;
END;
$$;

-- ===============================
-- 3. ADD HELPER FUNCTION TO CHECK IF USER IS ADMIN
-- ===============================
CREATE OR REPLACE FUNCTION is_admin(p_user_id uuid DEFAULT auth.uid())
RETURNS boolean AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM profiles 
        WHERE id = p_user_id AND role = 'admin'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ===============================
-- 4. GRANT PERMISSIONS
-- ===============================
GRANT EXECUTE ON FUNCTION get_personalized_feed TO authenticated;
GRANT EXECUTE ON FUNCTION get_enhanced_feed TO authenticated;
GRANT EXECUTE ON FUNCTION is_admin TO authenticated;

-- ===============================
-- END OF MIGRATION
-- ===============================

