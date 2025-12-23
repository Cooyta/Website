-- ===============================
-- CORE RPC FUNCTIONS
-- ===============================
-- This migration adds critical business logic functions

-- ===============================
-- PERSONALIZED FEED ALGORITHM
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
            ) AS calculated_score
        FROM posts p
        JOIN profiles pr ON pr.id = p.user_id
        JOIN post_engagement pe ON pe.id = p.id
        WHERE p.visibility = 'public'
        AND p.created_at > now() - interval '7 days'
        AND (p_user_id IS NULL OR p.user_id != p_user_id) -- Don't show own posts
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
-- AUCTION AUTO-COMPLETION
-- ===============================
CREATE OR REPLACE FUNCTION complete_ended_auctions()
RETURNS integer AS $$
DECLARE
    auction_record RECORD;
    winning_bid RECORD;
    new_order_id uuid;
    completed_count integer := 0;
BEGIN
    FOR auction_record IN 
        SELECT a.*, p.title as product_title
        FROM auctions a
        JOIN products p ON p.id = a.product_id
        WHERE a.status = 'active' 
        AND a.end_time <= now()
    LOOP
        -- Find winning bid
        SELECT ab.* INTO winning_bid
        FROM auction_bids ab
        WHERE ab.auction_id = auction_record.id
        ORDER BY ab.amount DESC
        LIMIT 1;
        
        IF winning_bid IS NOT NULL THEN
            -- Update auction with winner
            UPDATE auctions SET
                status = 'ended',
                winner_id = winning_bid.bidder_id,
                final_price = winning_bid.amount,
                updated_at = now()
            WHERE id = auction_record.id;
            
            -- Mark winning bid
            UPDATE auction_bids SET is_winning = true 
            WHERE id = winning_bid.id;
            
            -- Create order for auction winner
            INSERT INTO orders (
                buyer_id, 
                seller_id, 
                total_amount, 
                status, 
                type, 
                shipping_address, 
                billing_address,
                notes
            )
            VALUES (
                winning_bid.bidder_id,
                auction_record.seller_id,
                winning_bid.amount,
                'pending_payment',
                'auction',
                '{}',
                '{}',
                'Auction win: ' || auction_record.product_title
            )
            RETURNING id INTO new_order_id;
            
            -- Create order item
            INSERT INTO order_items (order_id, product_id, quantity, unit_price)
            VALUES (new_order_id, auction_record.product_id, 1, winning_bid.amount);
            
            -- Notify winner
            PERFORM create_notification(
                winning_bid.bidder_id,
                'auction_won',
                'You won the auction!',
                'You won "' || auction_record.product_title || '" for $' || winning_bid.amount::text || '. Complete payment to claim your item.',
                '/orders/' || new_order_id::text,
                jsonb_build_object('auction_id', auction_record.id, 'order_id', new_order_id),
                'high'
            );
            
            -- Notify seller
            PERFORM create_notification(
                auction_record.seller_id,
                'auction_bid',
                'Your auction has ended',
                'Your auction for "' || auction_record.product_title || '" ended at $' || winning_bid.amount::text,
                '/seller/orders',
                jsonb_build_object('auction_id', auction_record.id),
                'normal'
            );
            
            -- Notify losing bidders
            INSERT INTO notifications (user_id, type, title, description, link, metadata)
            SELECT DISTINCT
                ab.bidder_id,
                'auction_bid',
                'Auction ended',
                'The auction for "' || auction_record.product_title || '" has ended. You did not win this time.',
                '/auctions',
                jsonb_build_object('auction_id', auction_record.id)
            FROM auction_bids ab
            WHERE ab.auction_id = auction_record.id
            AND ab.bidder_id != winning_bid.bidder_id;
            
        ELSE
            -- No bids - mark as ended without winner
            UPDATE auctions SET 
                status = 'ended',
                updated_at = now()
            WHERE id = auction_record.id;
            
            -- Notify seller
            PERFORM create_notification(
                auction_record.seller_id,
                'auction_bid',
                'Auction ended with no bids',
                'Your auction for "' || auction_record.product_title || '" ended with no bids.',
                '/seller/auctions',
                jsonb_build_object('auction_id', auction_record.id),
                'normal'
            );
        END IF;
        
        completed_count := completed_count + 1;
    END LOOP;
    
    RETURN completed_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ===============================
-- AUCTION BID PLACEMENT WITH VALIDATION
-- ===============================
CREATE OR REPLACE FUNCTION place_auction_bid(
    p_auction_id uuid,
    p_bidder_id uuid,
    p_amount numeric
)
RETURNS jsonb AS $$
DECLARE
    auction_record auctions%ROWTYPE;
    current_high_bid numeric;
    result jsonb;
BEGIN
    -- Get auction details
    SELECT * INTO auction_record
    FROM auctions
    WHERE id = p_auction_id
    FOR UPDATE;
    
    -- Validate auction exists
    IF auction_record.id IS NULL THEN
        RETURN jsonb_build_object('success', false, 'error', 'Auction not found');
    END IF;
    
    -- Validate auction is active
    IF auction_record.status != 'active' THEN
        RETURN jsonb_build_object('success', false, 'error', 'Auction is not active');
    END IF;
    
    -- Validate not ended
    IF auction_record.end_time <= now() THEN
        RETURN jsonb_build_object('success', false, 'error', 'Auction has ended');
    END IF;
    
    -- Validate bidder is not seller
    IF auction_record.seller_id = p_bidder_id THEN
        RETURN jsonb_build_object('success', false, 'error', 'Sellers cannot bid on their own auctions');
    END IF;
    
    -- Get current highest bid
    SELECT COALESCE(MAX(amount), auction_record.starting_price - auction_record.min_increment)
    INTO current_high_bid
    FROM auction_bids
    WHERE auction_id = p_auction_id;
    
    -- Validate bid amount
    IF p_amount < current_high_bid + auction_record.min_increment THEN
        RETURN jsonb_build_object(
            'success', false, 
            'error', 'Bid must be at least $' || (current_high_bid + auction_record.min_increment)::text
        );
    END IF;
    
    -- Place the bid
    INSERT INTO auction_bids (auction_id, bidder_id, amount)
    VALUES (p_auction_id, p_bidder_id, p_amount);
    
    -- Update auction current price
    UPDATE auctions SET 
        current_price = p_amount,
        updated_at = now()
    WHERE id = p_auction_id;
    
    -- Extend auction if bid placed in last 2 minutes (anti-sniping)
    IF auction_record.end_time - now() < interval '2 minutes' 
       AND COALESCE(auction_record.extension_count, 0) < COALESCE(auction_record.max_extensions, 3) THEN
        UPDATE auctions SET 
            end_time = end_time + interval '2 minutes',
            extension_count = COALESCE(extension_count, 0) + 1
        WHERE id = p_auction_id;
    END IF;
    
    -- Notify previous high bidder they've been outbid
    INSERT INTO notifications (user_id, type, title, description, link, metadata, priority)
    SELECT DISTINCT
        ab.bidder_id,
        'auction_bid',
        'You''ve been outbid!',
        'Someone placed a higher bid on an auction you were winning.',
        '/auctions/' || p_auction_id::text,
        jsonb_build_object('auction_id', p_auction_id, 'new_amount', p_amount),
        'high'
    FROM auction_bids ab
    WHERE ab.auction_id = p_auction_id
    AND ab.amount = current_high_bid
    AND ab.bidder_id != p_bidder_id;
    
    RETURN jsonb_build_object(
        'success', true, 
        'message', 'Bid placed successfully',
        'new_price', p_amount
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ===============================
-- START UPCOMING AUCTIONS
-- ===============================
CREATE OR REPLACE FUNCTION start_upcoming_auctions()
RETURNS integer AS $$
DECLARE
    started_count integer := 0;
BEGIN
    UPDATE auctions SET 
        status = 'active',
        updated_at = now()
    WHERE status = 'upcoming' 
    AND start_time <= now();
    
    GET DIAGNOSTICS started_count = ROW_COUNT;
    RETURN started_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ===============================
-- TRUST SCORE CALCULATION
-- ===============================
CREATE OR REPLACE FUNCTION calculate_user_trust_score(p_user_id uuid)
RETURNS integer AS $$
DECLARE
    base_score integer := 0;
    order_score integer := 0;
    review_score integer := 0;
    age_score integer := 0;
    verification_score integer := 0;
    total_score integer := 0;
BEGIN
    -- Base score for having a profile
    SELECT 10 INTO base_score
    FROM profiles WHERE id = p_user_id;
    
    -- Order completion score (max 30 points)
    SELECT LEAST(COUNT(*) * 2, 30) INTO order_score
    FROM orders
    WHERE (buyer_id = p_user_id OR seller_id = p_user_id)
    AND status = 'delivered';
    
    -- Positive review score (max 30 points)
    SELECT LEAST(COALESCE(AVG(rating) * 6, 0), 30) INTO review_score
    FROM reviews
    WHERE user_id = p_user_id;
    
    -- Account age score (max 20 points)
    SELECT LEAST(EXTRACT(DAYS FROM (now() - created_at)) / 30, 20) INTO age_score
    FROM profiles WHERE id = p_user_id;
    
    -- Verification score (max 10 points)
    SELECT 
        (CASE WHEN email_verified THEN 5 ELSE 0 END) +
        (CASE WHEN phone_verified THEN 5 ELSE 0 END)
    INTO verification_score
    FROM profiles WHERE id = p_user_id;
    
    total_score := base_score + order_score + review_score + age_score + verification_score;
    
    -- Update the profile
    UPDATE profiles SET 
        trust_score = total_score,
        updated_at = now()
    WHERE id = p_user_id;
    
    RETURN total_score;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ===============================
-- SELLER TIER CALCULATION
-- ===============================
CREATE OR REPLACE FUNCTION calculate_seller_tier(p_seller_id uuid)
RETURNS text AS $$
DECLARE
    total_orders integer;
    total_revenue numeric;
    avg_rating numeric;
    response_rate numeric;
    new_tier text;
BEGIN
    -- Get seller metrics
    SELECT 
        COUNT(*),
        COALESCE(SUM(total_amount), 0),
        COALESCE(AVG(r.rating), 0)
    INTO total_orders, total_revenue, avg_rating
    FROM orders o
    LEFT JOIN reviews r ON r.order_id = o.id
    WHERE o.seller_id = p_seller_id
    AND o.status = 'delivered';
    
    -- Determine tier
    new_tier := CASE
        WHEN total_orders >= 500 AND total_revenue >= 50000 AND avg_rating >= 4.8 THEN 'premium'
        WHEN total_orders >= 100 AND total_revenue >= 10000 AND avg_rating >= 4.5 THEN 'star'
        WHEN total_orders >= 25 AND avg_rating >= 4.0 THEN 'trusted'
        WHEN total_orders >= 5 THEN 'rising'
        ELSE 'new'
    END;
    
    -- Update profile
    UPDATE profiles SET 
        seller_tier = new_tier,
        updated_at = now()
    WHERE id = p_seller_id;
    
    RETURN new_tier;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ===============================
-- ANALYTICS AGGREGATION
-- ===============================
CREATE OR REPLACE FUNCTION aggregate_daily_stats(p_date date DEFAULT CURRENT_DATE - 1)
RETURNS void AS $$
BEGIN
    -- Aggregate user stats
    INSERT INTO daily_stats (date, metric_type, value)
    SELECT 
        p_date,
        'active_users',
        COUNT(DISTINCT user_id)
    FROM user_interactions
    WHERE created_at::date = p_date
    ON CONFLICT (date, metric_type, category_path) DO UPDATE SET value = EXCLUDED.value;
    
    -- Aggregate order stats
    INSERT INTO daily_stats (date, metric_type, value)
    SELECT 
        p_date,
        'total_orders',
        COUNT(*)
    FROM orders
    WHERE created_at::date = p_date
    ON CONFLICT (date, metric_type, category_path) DO UPDATE SET value = EXCLUDED.value;
    
    -- Aggregate revenue
    INSERT INTO daily_stats (date, metric_type, value)
    SELECT 
        p_date,
        'total_revenue',
        COALESCE(SUM(total_amount), 0)
    FROM orders
    WHERE created_at::date = p_date
    AND status IN ('paid', 'delivered')
    ON CONFLICT (date, metric_type, category_path) DO UPDATE SET value = EXCLUDED.value;
    
    -- Aggregate new users
    INSERT INTO daily_stats (date, metric_type, value)
    SELECT 
        p_date,
        'new_users',
        COUNT(*)
    FROM profiles
    WHERE created_at::date = p_date
    ON CONFLICT (date, metric_type, category_path) DO UPDATE SET value = EXCLUDED.value;
    
    -- Aggregate posts
    INSERT INTO daily_stats (date, metric_type, value)
    SELECT 
        p_date,
        'new_posts',
        COUNT(*)
    FROM posts
    WHERE created_at::date = p_date
    ON CONFLICT (date, metric_type, category_path) DO UPDATE SET value = EXCLUDED.value;
    
    -- Aggregate seller stats
    INSERT INTO seller_stats (seller_id, date, revenue, orders_count, products_sold)
    SELECT 
        o.seller_id,
        p_date,
        SUM(o.total_amount),
        COUNT(*),
        SUM(oi.quantity)
    FROM orders o
    JOIN order_items oi ON oi.order_id = o.id
    WHERE o.created_at::date = p_date
    AND o.status IN ('paid', 'delivered')
    GROUP BY o.seller_id
    ON CONFLICT (seller_id, date) DO UPDATE SET 
        revenue = EXCLUDED.revenue,
        orders_count = EXCLUDED.orders_count,
        products_sold = EXCLUDED.products_sold,
        updated_at = now();
    
    -- Aggregate product stats
    INSERT INTO product_stats (product_id, date, views, purchases, revenue)
    SELECT 
        ui.content_id,
        p_date,
        COUNT(*) FILTER (WHERE ui.interaction_type = 'view'),
        COUNT(*) FILTER (WHERE ui.interaction_type = 'purchase'),
        COALESCE(SUM(CASE WHEN ui.interaction_type = 'purchase' THEN p.price ELSE 0 END), 0)
    FROM user_interactions ui
    JOIN products p ON p.id = ui.content_id
    WHERE ui.created_at::date = p_date
    AND ui.content_type = 'product'
    GROUP BY ui.content_id
    ON CONFLICT (product_id, date) DO UPDATE SET 
        views = EXCLUDED.views,
        purchases = EXCLUDED.purchases,
        revenue = EXCLUDED.revenue,
        updated_at = now();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ===============================
-- UPDATE TRENDING SCORES
-- ===============================
CREATE OR REPLACE FUNCTION update_trending_scores()
RETURNS void AS $$
BEGIN
    -- Update product trending scores
    INSERT INTO trending_scores (content_type, content_id, score, views_count, likes_count, purchases_count, last_calculated)
    SELECT 
        'product',
        p.id,
        (
            COALESCE(ps.views, 0) * 1 +
            COALESCE(pl.like_count, 0) * 5 +
            COALESCE(o.purchase_count, 0) * 20
        ) / GREATEST(EXTRACT(DAYS FROM (now() - p.created_at)) + 1, 1),
        COALESCE(ps.views, 0),
        COALESCE(pl.like_count, 0),
        0, -- comments_count not applicable for products
        COALESCE(o.purchase_count, 0),
        now()
    FROM products p
    LEFT JOIN (
        SELECT content_id, COUNT(*) as views
        FROM user_interactions
        WHERE content_type = 'product' AND interaction_type = 'view'
        AND created_at > now() - interval '7 days'
        GROUP BY content_id
    ) ps ON ps.content_id = p.id
    LEFT JOIN (
        SELECT product_id, COUNT(*) as like_count
        FROM user_interactions
        WHERE content_type = 'product' AND interaction_type = 'like'
        AND created_at > now() - interval '7 days'
        GROUP BY product_id
    ) pl ON pl.product_id = p.id
    LEFT JOIN (
        SELECT oi.product_id, COUNT(*) as purchase_count
        FROM orders o
        JOIN order_items oi ON oi.order_id = o.id
        WHERE o.created_at > now() - interval '7 days'
        AND o.status IN ('paid', 'delivered')
        GROUP BY oi.product_id
    ) o ON o.product_id = p.id
    WHERE p.status = 'active'
    ON CONFLICT (content_type, content_id) DO UPDATE SET 
        score = EXCLUDED.score,
        views_count = EXCLUDED.views_count,
        likes_count = EXCLUDED.likes_count,
        purchases_count = EXCLUDED.purchases_count,
        last_calculated = now();
    
    -- Update post trending scores
    INSERT INTO trending_scores (content_type, content_id, score, views_count, likes_count, comments_count, shares_count, last_calculated)
    SELECT 
        'post',
        p.id,
        (
            COALESCE(pl.like_count, 0) * 2 +
            COALESCE(pc.comment_count, 0) * 5 +
            COALESCE(ps.share_count, 0) * 10
        ) / GREATEST(EXTRACT(HOURS FROM (now() - p.created_at)) / 24 + 1, 1),
        0,
        COALESCE(pl.like_count, 0),
        COALESCE(pc.comment_count, 0),
        COALESCE(ps.share_count, 0),
        now()
    FROM posts p
    LEFT JOIN (
        SELECT post_id, COUNT(*) as like_count
        FROM post_likes
        WHERE created_at > now() - interval '7 days'
        GROUP BY post_id
    ) pl ON pl.post_id = p.id
    LEFT JOIN (
        SELECT post_id, COUNT(*) as comment_count
        FROM post_comments
        WHERE created_at > now() - interval '7 days'
        GROUP BY post_id
    ) pc ON pc.post_id = p.id
    LEFT JOIN (
        SELECT post_id, COUNT(*) as share_count
        FROM post_shares
        WHERE created_at > now() - interval '7 days'
        GROUP BY post_id
    ) ps ON ps.post_id = p.id
    WHERE p.visibility = 'public'
    AND p.created_at > now() - interval '7 days'
    ON CONFLICT (content_type, content_id) DO UPDATE SET 
        score = EXCLUDED.score,
        likes_count = EXCLUDED.likes_count,
        comments_count = EXCLUDED.comments_count,
        shares_count = EXCLUDED.shares_count,
        last_calculated = now();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ===============================
-- GET TRENDING CONTENT
-- ===============================
CREATE OR REPLACE FUNCTION get_trending_content(
    p_content_type text,
    p_limit integer DEFAULT 10
)
RETURNS TABLE (
    content_id uuid,
    score numeric,
    views_count integer,
    likes_count integer,
    comments_count integer,
    shares_count integer
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        ts.content_id,
        ts.score,
        ts.views_count,
        ts.likes_count,
        ts.comments_count,
        ts.shares_count
    FROM trending_scores ts
    WHERE ts.content_type = p_content_type
    AND ts.last_calculated > now() - interval '1 day'
    ORDER BY ts.score DESC
    LIMIT p_limit;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ===============================
-- INVENTORY MANAGEMENT
-- ===============================
CREATE OR REPLACE FUNCTION reserve_inventory(
    p_product_id uuid,
    p_variant_id uuid,
    p_quantity integer,
    p_user_id uuid
)
RETURNS jsonb AS $$
DECLARE
    available_stock integer;
    reservation_id uuid;
BEGIN
    -- Check available stock
    IF p_variant_id IS NOT NULL THEN
        SELECT stock_quantity INTO available_stock
        FROM product_variants
        WHERE id = p_variant_id
        FOR UPDATE;
    ELSE
        SELECT stock_quantity INTO available_stock
        FROM products
        WHERE id = p_product_id
        FOR UPDATE;
    END IF;
    
    IF available_stock IS NULL THEN
        RETURN jsonb_build_object('success', false, 'error', 'Product not found');
    END IF;
    
    IF available_stock < p_quantity THEN
        RETURN jsonb_build_object(
            'success', false, 
            'error', 'Insufficient stock. Only ' || available_stock || ' available.'
        );
    END IF;
    
    -- Reserve the inventory
    IF p_variant_id IS NOT NULL THEN
        UPDATE product_variants 
        SET stock_quantity = stock_quantity - p_quantity
        WHERE id = p_variant_id;
    ELSE
        UPDATE products 
        SET stock_quantity = stock_quantity - p_quantity
        WHERE id = p_product_id;
    END IF;
    
    RETURN jsonb_build_object('success', true, 'reserved_quantity', p_quantity);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ===============================
-- RELEASE INVENTORY (for cancelled orders)
-- ===============================
CREATE OR REPLACE FUNCTION release_inventory(
    p_product_id uuid,
    p_variant_id uuid,
    p_quantity integer
)
RETURNS void AS $$
BEGIN
    IF p_variant_id IS NOT NULL THEN
        UPDATE product_variants 
        SET stock_quantity = stock_quantity + p_quantity
        WHERE id = p_variant_id;
    ELSE
        UPDATE products 
        SET stock_quantity = stock_quantity + p_quantity
        WHERE id = p_product_id;
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ===============================
-- GRANT PERMISSIONS
-- ===============================
GRANT EXECUTE ON FUNCTION get_personalized_feed TO authenticated;
GRANT EXECUTE ON FUNCTION complete_ended_auctions TO authenticated;
GRANT EXECUTE ON FUNCTION place_auction_bid TO authenticated;
GRANT EXECUTE ON FUNCTION start_upcoming_auctions TO authenticated;
GRANT EXECUTE ON FUNCTION calculate_user_trust_score TO authenticated;
GRANT EXECUTE ON FUNCTION calculate_seller_tier TO authenticated;
GRANT EXECUTE ON FUNCTION aggregate_daily_stats TO authenticated;
GRANT EXECUTE ON FUNCTION update_trending_scores TO authenticated;
GRANT EXECUTE ON FUNCTION get_trending_content TO authenticated;
GRANT EXECUTE ON FUNCTION reserve_inventory TO authenticated;
GRANT EXECUTE ON FUNCTION release_inventory TO authenticated;
