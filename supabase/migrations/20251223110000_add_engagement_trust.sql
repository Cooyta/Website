-- ===============================
-- PHASE 3: ENGAGEMENT SCORING & TRUST BADGES
-- ===============================

-- Add engagement score to posts
ALTER TABLE posts ADD COLUMN IF NOT EXISTS engagement_score numeric(10,4) DEFAULT 0;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS engagement_updated_at timestamptz;

CREATE INDEX IF NOT EXISTS posts_engagement_score_idx ON posts(engagement_score DESC);

-- ===============================
-- STAR SELLER BADGE SYSTEM
-- ===============================

-- Add star seller fields to profiles
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_star_seller boolean DEFAULT false;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS star_seller_since timestamptz;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS star_seller_metrics jsonb DEFAULT '{}';

-- Function to calculate seller star status
-- Criteria: avg_rating >= 4.8, total_orders >= 10, response_rate >= 90%, on_time_delivery >= 95%
CREATE OR REPLACE FUNCTION calculate_star_seller_status(p_seller_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_avg_rating numeric;
    v_total_orders integer;
    v_total_reviews integer;
    v_response_rate numeric;
    v_on_time_delivery numeric;
    v_qualifies boolean;
    v_total_messages integer;
    v_responded_messages integer;
    v_on_time_count integer;
    v_delivered_count integer;
BEGIN
    -- Calculate average rating from reviews
    SELECT AVG(rating), COUNT(*)
    INTO v_avg_rating, v_total_reviews
    FROM reviews r
    JOIN products p ON r.product_id = p.id
    WHERE p.seller_id = p_seller_id
      AND r.created_at > now() - interval '90 days';
    
    v_avg_rating := COALESCE(v_avg_rating, 0);
    
    -- Count total orders in last 90 days
    SELECT COUNT(*)
    INTO v_total_orders
    FROM orders
    WHERE seller_id = p_seller_id
      AND status IN ('delivered', 'completed')
      AND created_at > now() - interval '90 days';
    
    -- Calculate response rate (messages responded within 24h)
    SELECT COUNT(*), 
           SUM(CASE WHEN replied_within_24h THEN 1 ELSE 0 END)
    INTO v_total_messages, v_responded_messages
    FROM (
        SELECT m.id,
               EXISTS (
                   SELECT 1 FROM messages m2 
                   WHERE m2.conversation_id = m.conversation_id 
                     AND m2.sender_id = p_seller_id
                     AND m2.created_at > m.created_at
                     AND m2.created_at < m.created_at + interval '24 hours'
               ) as replied_within_24h
        FROM messages m
        JOIN conversation_participants cp ON m.conversation_id = cp.conversation_id
        WHERE cp.user_id = p_seller_id
          AND m.sender_id != p_seller_id
          AND m.created_at > now() - interval '90 days'
    ) as msg_stats;
    
    v_response_rate := CASE 
        WHEN COALESCE(v_total_messages, 0) = 0 THEN 100
        ELSE (COALESCE(v_responded_messages, 0)::numeric / v_total_messages) * 100
    END;
    
    -- Calculate on-time delivery rate
    SELECT COUNT(*), 
           SUM(CASE WHEN delivered_at <= created_at + interval '7 days' THEN 1 ELSE 0 END)
    INTO v_delivered_count, v_on_time_count
    FROM orders
    WHERE seller_id = p_seller_id
      AND status = 'delivered'
      AND delivered_at IS NOT NULL
      AND created_at > now() - interval '90 days';
    
    v_on_time_delivery := CASE 
        WHEN COALESCE(v_delivered_count, 0) = 0 THEN 100
        ELSE (COALESCE(v_on_time_count, 0)::numeric / v_delivered_count) * 100
    END;
    
    -- Check if qualifies for star seller
    v_qualifies := v_avg_rating >= 4.8 
        AND v_total_orders >= 10 
        AND v_response_rate >= 90 
        AND v_on_time_delivery >= 95;
    
    -- Update profile
    UPDATE profiles
    SET is_star_seller = v_qualifies,
        star_seller_since = CASE 
            WHEN v_qualifies AND NOT COALESCE(is_star_seller, false) THEN now()
            WHEN NOT v_qualifies THEN NULL
            ELSE star_seller_since
        END,
        star_seller_metrics = jsonb_build_object(
            'avg_rating', ROUND(v_avg_rating, 2),
            'total_orders', v_total_orders,
            'total_reviews', v_total_reviews,
            'response_rate', ROUND(v_response_rate, 1),
            'on_time_delivery', ROUND(v_on_time_delivery, 1),
            'qualifies', v_qualifies,
            'calculated_at', now()
        ),
        updated_at = now()
    WHERE id = p_seller_id;
    
    RETURN jsonb_build_object(
        'qualifies', v_qualifies,
        'avg_rating', ROUND(v_avg_rating, 2),
        'total_orders', v_total_orders,
        'response_rate', ROUND(v_response_rate, 1),
        'on_time_delivery', ROUND(v_on_time_delivery, 1),
        'missing', CASE
            WHEN v_avg_rating < 4.8 THEN 'Rating below 4.8'
            WHEN v_total_orders < 10 THEN 'Less than 10 orders'
            WHEN v_response_rate < 90 THEN 'Response rate below 90%'
            WHEN v_on_time_delivery < 95 THEN 'On-time delivery below 95%'
            ELSE NULL
        END
    );
END;
$$;

-- ===============================
-- POST ENGAGEMENT SCORING
-- ===============================

-- Function to calculate post engagement score
-- Score = (likes * 1) + (comments * 3) + (shares * 5) + recency_bonus
CREATE OR REPLACE FUNCTION calculate_post_engagement(p_post_id uuid)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_likes integer;
    v_comments integer;
    v_shares integer;
    v_age_hours numeric;
    v_recency_bonus numeric;
    v_score numeric;
BEGIN
    -- Count likes
    SELECT COUNT(*) INTO v_likes
    FROM post_likes WHERE post_id = p_post_id;
    
    -- Count comments
    SELECT COUNT(*) INTO v_comments
    FROM post_comments WHERE post_id = p_post_id;
    
    -- Count shares
    SELECT COUNT(*) INTO v_shares
    FROM post_shares WHERE post_id = p_post_id;
    
    -- Calculate age in hours
    SELECT EXTRACT(EPOCH FROM (now() - created_at)) / 3600
    INTO v_age_hours
    FROM posts WHERE id = p_post_id;
    
    -- Recency bonus: decay over 48 hours
    v_recency_bonus := GREATEST(0, 100 - (v_age_hours * 2));
    
    -- Calculate score
    v_score := (v_likes * 1) + (v_comments * 3) + (v_shares * 5) + v_recency_bonus;
    
    -- Update post
    UPDATE posts 
    SET engagement_score = v_score,
        engagement_updated_at = now()
    WHERE id = p_post_id;
    
    RETURN v_score;
END;
$$;

-- Function to update all post engagement scores (run via cron)
CREATE OR REPLACE FUNCTION update_all_post_engagement()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_count integer := 0;
    v_post_id uuid;
BEGIN
    FOR v_post_id IN 
        SELECT id FROM posts 
        WHERE created_at > now() - interval '7 days'
        ORDER BY created_at DESC
        LIMIT 1000
    LOOP
        PERFORM calculate_post_engagement(v_post_id);
        v_count := v_count + 1;
    END LOOP;
    
    RETURN v_count;
END;
$$;

-- ===============================
-- FEED RANKING ALGORITHM
-- ===============================

-- Function to get personalized feed
CREATE OR REPLACE FUNCTION get_personalized_feed(
    p_user_id uuid,
    p_limit integer DEFAULT 20,
    p_offset integer DEFAULT 0,
    p_feed_type text DEFAULT 'for_you'  -- 'for_you', 'following', 'trending'
)
RETURNS TABLE (
    post_id uuid,
    user_id uuid,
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
    WITH user_follows AS (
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
        p.user_id,
        p.content,
        p.images,
        p.videos,
        p.type,
        p.visibility,
        p.product_id,
        p.created_at,
        COALESCE(p.engagement_score, 0) as engagement_score,
        EXISTS (SELECT 1 FROM user_follows WHERE following_id = p.user_id) as is_following,
        pr.username as author_username,
        pr.display_name as author_display_name,
        pr.avatar_url as author_avatar_url,
        COALESCE(ps.likes, 0) as likes_count,
        COALESCE(ps.comments, 0) as comments_count,
        -- Rank score calculation
        CASE p_feed_type
            WHEN 'following' THEN
                CASE WHEN EXISTS (SELECT 1 FROM user_follows WHERE following_id = p.user_id) 
                     THEN 1000 ELSE 0 END + COALESCE(p.engagement_score, 0)
            WHEN 'trending' THEN
                COALESCE(p.engagement_score, 0) * 10
            ELSE -- 'for_you'
                -- Blend of engagement + following + recency
                COALESCE(p.engagement_score, 0) * 0.4
                + CASE WHEN EXISTS (SELECT 1 FROM user_follows WHERE following_id = p.user_id) 
                       THEN 200 ELSE 0 END
                + (100 - EXTRACT(EPOCH FROM (now() - p.created_at)) / 3600) * 0.3
        END as rank_score
    FROM posts p
    JOIN profiles pr ON p.user_id = pr.id
    LEFT JOIN post_stats ps ON p.id = ps.id
    WHERE p.visibility = 'public'
      AND (p_feed_type != 'following' OR p.user_id IN (SELECT following_id FROM user_follows))
      AND p.created_at > now() - interval '7 days'
    ORDER BY rank_score DESC, p.created_at DESC
    LIMIT p_limit
    OFFSET p_offset;
END;
$$;

-- ===============================
-- TRIGGERS FOR ENGAGEMENT UPDATES
-- ===============================

-- Update engagement on like
CREATE OR REPLACE FUNCTION trigger_update_engagement_on_like()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        PERFORM calculate_post_engagement(NEW.post_id);
    ELSIF TG_OP = 'DELETE' THEN
        PERFORM calculate_post_engagement(OLD.post_id);
    END IF;
    RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS trigger_engagement_on_like ON post_likes;
CREATE TRIGGER trigger_engagement_on_like
    AFTER INSERT OR DELETE ON post_likes
    FOR EACH ROW EXECUTE FUNCTION trigger_update_engagement_on_like();

-- Update engagement on comment
CREATE OR REPLACE FUNCTION trigger_update_engagement_on_comment()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        PERFORM calculate_post_engagement(NEW.post_id);
    ELSIF TG_OP = 'DELETE' THEN
        PERFORM calculate_post_engagement(OLD.post_id);
    END IF;
    RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS trigger_engagement_on_comment ON post_comments;
CREATE TRIGGER trigger_engagement_on_comment
    AFTER INSERT OR DELETE ON post_comments
    FOR EACH ROW EXECUTE FUNCTION trigger_update_engagement_on_comment();

-- Update engagement on share
CREATE OR REPLACE FUNCTION trigger_update_engagement_on_share()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        PERFORM calculate_post_engagement(NEW.post_id);
    ELSIF TG_OP = 'DELETE' THEN
        PERFORM calculate_post_engagement(OLD.post_id);
    END IF;
    RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS trigger_engagement_on_share ON post_shares;
CREATE TRIGGER trigger_engagement_on_share
    AFTER INSERT OR DELETE ON post_shares
    FOR EACH ROW EXECUTE FUNCTION trigger_update_engagement_on_share();

-- ===============================
-- VERIFIED PURCHASE ENFORCEMENT
-- ===============================

-- Function to check if user can review product
CREATE OR REPLACE FUNCTION can_review_product(p_user_id uuid, p_product_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_has_purchased boolean;
    v_has_reviewed boolean;
    v_order_id uuid;
BEGIN
    -- Check if user has purchased this product
    SELECT EXISTS (
        SELECT 1 FROM order_items oi
        JOIN orders o ON oi.order_id = o.id
        WHERE o.buyer_id = p_user_id
          AND oi.product_id = p_product_id
          AND o.status IN ('delivered', 'completed')
    ) INTO v_has_purchased;
    
    -- Check if user already reviewed
    SELECT EXISTS (
        SELECT 1 FROM reviews
        WHERE user_id = p_user_id AND product_id = p_product_id
    ) INTO v_has_reviewed;
    
    -- Get order ID for the purchase
    SELECT o.id INTO v_order_id
    FROM order_items oi
    JOIN orders o ON oi.order_id = o.id
    WHERE o.buyer_id = p_user_id
      AND oi.product_id = p_product_id
      AND o.status IN ('delivered', 'completed')
    ORDER BY o.created_at DESC
    LIMIT 1;
    
    RETURN jsonb_build_object(
        'can_review', v_has_purchased AND NOT v_has_reviewed,
        'has_purchased', v_has_purchased,
        'has_reviewed', v_has_reviewed,
        'order_id', v_order_id,
        'reason', CASE
            WHEN v_has_reviewed THEN 'Already reviewed'
            WHEN NOT v_has_purchased THEN 'Must purchase to review'
            ELSE NULL
        END
    );
END;
$$;

-- Add constraint to enforce verified purchase on reviews (soft enforcement via trigger)
CREATE OR REPLACE FUNCTION enforce_verified_purchase_review()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
    v_check jsonb;
BEGIN
    -- Skip for service reviews (no product_id)
    IF NEW.product_id IS NULL THEN
        RETURN NEW;
    END IF;
    
    v_check := can_review_product(NEW.user_id, NEW.product_id);
    
    -- Mark as verified if user has purchased
    NEW.verified_purchase := (v_check->>'has_purchased')::boolean;
    
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_enforce_verified_review ON reviews;
CREATE TRIGGER trigger_enforce_verified_review
    BEFORE INSERT ON reviews
    FOR EACH ROW EXECUTE FUNCTION enforce_verified_purchase_review();
