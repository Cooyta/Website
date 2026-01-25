-- Migration: Schema alignment and missing tables
-- Description: Creates likes table, adds missing RPC functions, fixes table references
-- Created: 2026-01-25

-- ============================================================================
-- 1. UNIFIED LIKES TABLE
-- Stores all likes (posts, products, comments) in one table
-- LikesContext queries this table
-- ============================================================================
CREATE TABLE IF NOT EXISTS likes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  post_id uuid REFERENCES posts(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  comment_id uuid,
  created_at timestamptz DEFAULT now(),
  CONSTRAINT likes_single_target CHECK (
    (post_id IS NOT NULL AND product_id IS NULL AND comment_id IS NULL) OR
    (post_id IS NULL AND product_id IS NOT NULL AND comment_id IS NULL) OR
    (post_id IS NULL AND product_id IS NULL AND comment_id IS NOT NULL)
  ),
  UNIQUE(user_id, post_id),
  UNIQUE(user_id, product_id),
  UNIQUE(user_id, comment_id)
);

CREATE INDEX IF NOT EXISTS idx_likes_user ON likes(user_id);
CREATE INDEX IF NOT EXISTS idx_likes_post ON likes(post_id) WHERE post_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_likes_product ON likes(product_id) WHERE product_id IS NOT NULL;

ALTER TABLE likes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view all likes" ON likes;
CREATE POLICY "Users can view all likes" ON likes FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can manage own likes" ON likes;
CREATE POLICY "Users can manage own likes" ON likes 
  FOR ALL USING (auth.uid() = user_id);

-- ============================================================================
-- 2. EVENTS TABLE (standalone, not group_events)
-- For platform-wide events like sales, auctions, community events
-- ============================================================================
CREATE TABLE IF NOT EXISTS events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  event_type text DEFAULT 'general' CHECK (event_type IN ('sale', 'auction', 'community', 'livestream', 'webinar', 'general')),
  start_date timestamptz NOT NULL,
  end_date timestamptz,
  location text,
  is_virtual boolean DEFAULT false,
  virtual_url text,
  cover_image text,
  organizer_id uuid REFERENCES profiles(id),
  max_attendees int,
  is_public boolean DEFAULT true,
  status text DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'ongoing', 'completed', 'cancelled')),
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_events_date ON events(start_date);
CREATE INDEX IF NOT EXISTS idx_events_status ON events(status);
CREATE INDEX IF NOT EXISTS idx_events_organizer ON events(organizer_id);

ALTER TABLE events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public events are viewable" ON events;
CREATE POLICY "Public events are viewable" ON events 
  FOR SELECT USING (is_public = true OR auth.uid() = organizer_id);

DROP POLICY IF EXISTS "Organizers can manage events" ON events;
CREATE POLICY "Organizers can manage events" ON events 
  FOR ALL USING (auth.uid() = organizer_id);

-- Event attendees
CREATE TABLE IF NOT EXISTS event_rsvps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid REFERENCES events(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  status text DEFAULT 'going' CHECK (status IN ('going', 'interested', 'not_going')),
  created_at timestamptz DEFAULT now(),
  UNIQUE(event_id, user_id)
);

ALTER TABLE event_rsvps ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view event RSVPs" ON event_rsvps;
CREATE POLICY "Users can view event RSVPs" ON event_rsvps FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can manage own RSVPs" ON event_rsvps;
CREATE POLICY "Users can manage own RSVPs" ON event_rsvps 
  FOR ALL USING (auth.uid() = user_id);

-- ============================================================================
-- 3. ENSURE_PROFILE_EXISTS RPC FUNCTION
-- Called by AuthContext and UserContext to create profile if missing
-- ============================================================================
CREATE OR REPLACE FUNCTION ensure_profile_exists()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_user_id uuid;
  v_email text;
  v_profile profiles%ROWTYPE;
  v_username text;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Not authenticated');
  END IF;
  
  -- Check if profile exists
  SELECT * INTO v_profile FROM profiles WHERE id = v_user_id;
  
  IF v_profile.id IS NOT NULL THEN
    RETURN jsonb_build_object('success', true, 'profile', row_to_json(v_profile));
  END IF;
  
  -- Get email from auth.users
  SELECT email INTO v_email FROM auth.users WHERE id = v_user_id;
  
  -- Generate username from email or uuid
  v_username := COALESCE(
    split_part(v_email, '@', 1),
    'user_' || substr(v_user_id::text, 1, 8)
  );
  
  -- Ensure username is unique
  WHILE EXISTS (SELECT 1 FROM profiles WHERE username = v_username) LOOP
    v_username := v_username || '_' || substr(gen_random_uuid()::text, 1, 4);
  END LOOP;
  
  -- Create profile
  INSERT INTO profiles (id, username, email, display_name, created_at, updated_at)
  VALUES (v_user_id, v_username, v_email, v_username, now(), now())
  ON CONFLICT (id) DO NOTHING
  RETURNING * INTO v_profile;
  
  IF v_profile.id IS NULL THEN
    SELECT * INTO v_profile FROM profiles WHERE id = v_user_id;
  END IF;
  
  RETURN jsonb_build_object('success', true, 'profile', row_to_json(v_profile));
END;
$$;

-- ============================================================================
-- 4. GET_TRENDING_CONTENT RPC FUNCTION
-- Returns trending products, posts, and sellers
-- ============================================================================
CREATE OR REPLACE FUNCTION get_trending_content(content_type text, limit_count int DEFAULT 10)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  result jsonb;
BEGIN
  CASE content_type
    WHEN 'products' THEN
      SELECT jsonb_agg(row_to_json(p))
      INTO result
      FROM (
        SELECT p.*, 
               COALESCE(pa.views_today, 0) as views_today,
               COALESCE(pa.purchases_total, 0) as total_purchases
        FROM products p
        LEFT JOIN product_analytics pa ON pa.product_id = p.id
        WHERE p.status = 'active'
        ORDER BY COALESCE(pa.views_today, 0) + COALESCE(pa.purchases_total, 0) * 10 DESC
        LIMIT limit_count
      ) p;
      
    WHEN 'posts' THEN
      SELECT jsonb_agg(row_to_json(p))
      INTO result
      FROM (
        SELECT p.*,
               (SELECT COUNT(*) FROM post_likes WHERE post_id = p.id) as like_count,
               (SELECT COUNT(*) FROM post_comments WHERE post_id = p.id) as comment_count
        FROM posts p
        WHERE p.visibility = 'public'
        ORDER BY p.created_at DESC
        LIMIT limit_count
      ) p;
      
    WHEN 'sellers' THEN
      SELECT jsonb_agg(row_to_json(s))
      INTO result
      FROM (
        SELECT pr.*,
               (SELECT COUNT(*) FROM products WHERE seller_id = pr.id AND status = 'active') as product_count,
               COALESCE(pr.seller_rating, 0) as rating
        FROM profiles pr
        WHERE pr.seller_verified = true
        ORDER BY COALESCE(pr.seller_rating, 0) DESC, 
                 (SELECT COUNT(*) FROM products WHERE seller_id = pr.id) DESC
        LIMIT limit_count
      ) s;
      
    ELSE
      result := '[]'::jsonb;
  END CASE;
  
  RETURN COALESCE(result, '[]'::jsonb);
END;
$$;

-- ============================================================================
-- 5. GET_PERSONALIZED_FEED RPC FUNCTION
-- Returns personalized content based on user interactions
-- ============================================================================
CREATE OR REPLACE FUNCTION get_personalized_feed(p_user_id uuid, p_limit int DEFAULT 20)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  result jsonb;
BEGIN
  SELECT jsonb_agg(row_to_json(p))
  INTO result
  FROM (
    SELECT p.*,
           pr.username, pr.display_name, pr.avatar_url,
           (SELECT COUNT(*) FROM post_likes WHERE post_id = p.id) as like_count,
           (SELECT COUNT(*) FROM post_comments WHERE post_id = p.id) as comment_count,
           EXISTS (SELECT 1 FROM follows WHERE follower_id = p_user_id AND following_id = p.user_id) as is_following
    FROM posts p
    JOIN profiles pr ON pr.id = p.user_id
    WHERE p.visibility = 'public'
      OR (p.visibility = 'followers' AND EXISTS (
        SELECT 1 FROM follows WHERE follower_id = p_user_id AND following_id = p.user_id
      ))
      OR p.user_id = p_user_id
    ORDER BY 
      CASE WHEN EXISTS (SELECT 1 FROM follows WHERE follower_id = p_user_id AND following_id = p.user_id) 
           THEN 1 ELSE 0 END DESC,
      p.created_at DESC
    LIMIT p_limit
  ) p;
  
  RETURN COALESCE(result, '[]'::jsonb);
END;
$$;

-- ============================================================================
-- 6. PLACE_AUCTION_BID RPC FUNCTION
-- Safely places a bid on an auction with validation
-- ============================================================================
CREATE OR REPLACE FUNCTION place_auction_bid(
  p_auction_id uuid,
  p_amount numeric
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_user_id uuid;
  v_auction auctions%ROWTYPE;
  v_current_high numeric;
  v_min_bid numeric;
  v_bid_id uuid;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Not authenticated');
  END IF;
  
  -- Get auction
  SELECT * INTO v_auction FROM auctions WHERE id = p_auction_id;
  
  IF v_auction.id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Auction not found');
  END IF;
  
  IF v_auction.status != 'active' THEN
    RETURN jsonb_build_object('success', false, 'error', 'Auction is not active');
  END IF;
  
  IF v_auction.end_time < now() THEN
    RETURN jsonb_build_object('success', false, 'error', 'Auction has ended');
  END IF;
  
  IF v_auction.seller_id = v_user_id THEN
    RETURN jsonb_build_object('success', false, 'error', 'Cannot bid on your own auction');
  END IF;
  
  -- Get current high bid
  SELECT COALESCE(MAX(amount), v_auction.starting_price) INTO v_current_high
  FROM auction_bids WHERE auction_id = p_auction_id;
  
  v_min_bid := v_current_high + COALESCE(v_auction.min_bid_increment, 1);
  
  IF p_amount < v_min_bid THEN
    RETURN jsonb_build_object('success', false, 'error', 'Bid must be at least ' || v_min_bid);
  END IF;
  
  -- Place bid
  INSERT INTO auction_bids (auction_id, bidder_id, amount)
  VALUES (p_auction_id, v_user_id, p_amount)
  RETURNING id INTO v_bid_id;
  
  -- Update auction current_price
  UPDATE auctions SET current_price = p_amount, updated_at = now()
  WHERE id = p_auction_id;
  
  RETURN jsonb_build_object('success', true, 'bid_id', v_bid_id, 'amount', p_amount);
END;
$$;

-- ============================================================================
-- 7. RELEASE_ESCROW RPC FUNCTION
-- Releases escrow payment to seller after order completion
-- ============================================================================
CREATE OR REPLACE FUNCTION release_escrow(p_order_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_order orders%ROWTYPE;
  v_payment payments%ROWTYPE;
BEGIN
  -- Get order
  SELECT * INTO v_order FROM orders WHERE id = p_order_id;
  
  IF v_order.id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Order not found');
  END IF;
  
  IF v_order.status != 'delivered' THEN
    RETURN jsonb_build_object('success', false, 'error', 'Order must be delivered to release escrow');
  END IF;
  
  -- Get payment
  SELECT * INTO v_payment FROM payments WHERE order_id = p_order_id AND status = 'held';
  
  IF v_payment.id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'No escrow payment found');
  END IF;
  
  -- Release payment
  UPDATE payments SET status = 'released', updated_at = now()
  WHERE id = v_payment.id;
  
  -- Update order
  UPDATE orders SET escrow_status = 'released', updated_at = now()
  WHERE id = p_order_id;
  
  -- Credit seller balance
  INSERT INTO seller_balances (seller_id, available_balance, pending_balance)
  VALUES (v_order.seller_id, v_payment.amount, 0)
  ON CONFLICT (seller_id) DO UPDATE
  SET available_balance = seller_balances.available_balance + v_payment.amount,
      updated_at = now();
  
  RETURN jsonb_build_object('success', true, 'amount_released', v_payment.amount);
END;
$$;

-- ============================================================================
-- 8. SEARCH_ALL RPC FUNCTION
-- Unified search across products, sellers, and posts
-- ============================================================================
CREATE OR REPLACE FUNCTION search_all(
  p_query text,
  p_type text DEFAULT 'all',
  p_limit int DEFAULT 20
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_products jsonb;
  v_sellers jsonb;
  v_posts jsonb;
BEGIN
  -- Search products
  IF p_type IN ('all', 'products') THEN
    SELECT jsonb_agg(row_to_json(p))
    INTO v_products
    FROM (
      SELECT id, title, description, price, images, status
      FROM products
      WHERE status = 'active'
        AND (title ILIKE '%' || p_query || '%' OR description ILIKE '%' || p_query || '%')
      LIMIT p_limit
    ) p;
  END IF;
  
  -- Search sellers
  IF p_type IN ('all', 'sellers') THEN
    SELECT jsonb_agg(row_to_json(s))
    INTO v_sellers
    FROM (
      SELECT id, username, display_name, avatar_url, bio, seller_verified
      FROM profiles
      WHERE seller_verified = true
        AND (username ILIKE '%' || p_query || '%' OR display_name ILIKE '%' || p_query || '%')
      LIMIT p_limit
    ) s;
  END IF;
  
  -- Search posts
  IF p_type IN ('all', 'posts') THEN
    SELECT jsonb_agg(row_to_json(po))
    INTO v_posts
    FROM (
      SELECT id, content, created_at, user_id
      FROM posts
      WHERE visibility = 'public'
        AND content ILIKE '%' || p_query || '%'
      LIMIT p_limit
    ) po;
  END IF;
  
  RETURN jsonb_build_object(
    'products', COALESCE(v_products, '[]'::jsonb),
    'sellers', COALESCE(v_sellers, '[]'::jsonb),
    'posts', COALESCE(v_posts, '[]'::jsonb)
  );
END;
$$;

-- ============================================================================
-- 9. GET_CONVERSATIONS_FOR_USER RPC FUNCTION
-- Returns user's conversations with latest message
-- ============================================================================
DROP FUNCTION IF EXISTS get_conversations_for_user(uuid);
CREATE OR REPLACE FUNCTION get_conversations_for_user(p_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  result jsonb;
BEGIN
  SELECT jsonb_agg(row_to_json(c))
  INTO result
  FROM (
    SELECT 
      c.id,
      c.is_group,
      c.created_at,
      (
        SELECT jsonb_agg(jsonb_build_object(
          'user_id', cp2.user_id,
          'username', pr.username,
          'display_name', pr.display_name,
          'avatar_url', pr.avatar_url
        ))
        FROM conversation_participants cp2
        JOIN profiles pr ON pr.id = cp2.user_id
        WHERE cp2.conversation_id = c.id AND cp2.user_id != p_user_id
      ) as participants,
      (
        SELECT jsonb_build_object(
          'content', m.content,
          'created_at', m.created_at,
          'sender_id', m.sender_id
        )
        FROM messages m
        WHERE m.conversation_id = c.id
        ORDER BY m.created_at DESC
        LIMIT 1
      ) as last_message,
      (
        SELECT COUNT(*)
        FROM messages m
        WHERE m.conversation_id = c.id
          AND m.sender_id != p_user_id
          AND NOT EXISTS (
            SELECT 1 FROM message_read_receipts mr 
            WHERE mr.message_id = m.id AND mr.user_id = p_user_id
          )
      ) as unread_count
    FROM conversations c
    JOIN conversation_participants cp ON cp.conversation_id = c.id
    WHERE cp.user_id = p_user_id
    ORDER BY c.updated_at DESC
  ) c;
  
  RETURN COALESCE(result, '[]'::jsonb);
END;
$$;

-- ============================================================================
-- 10. MARK_MESSAGES_READ RPC FUNCTION
-- Marks messages as read for a user
-- ============================================================================
CREATE OR REPLACE FUNCTION mark_messages_read(p_conversation_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_user_id uuid;
  v_count int;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Not authenticated');
  END IF;
  
  -- Insert read receipts for unread messages
  WITH unread_messages AS (
    SELECT m.id
    FROM messages m
    WHERE m.conversation_id = p_conversation_id
      AND m.sender_id != v_user_id
      AND NOT EXISTS (
        SELECT 1 FROM message_read_receipts mr 
        WHERE mr.message_id = m.id AND mr.user_id = v_user_id
      )
  )
  INSERT INTO message_read_receipts (message_id, user_id, read_at)
  SELECT id, v_user_id, now()
  FROM unread_messages
  ON CONFLICT DO NOTHING;
  
  GET DIAGNOSTICS v_count = ROW_COUNT;
  
  RETURN jsonb_build_object('success', true, 'marked_count', v_count);
END;
$$;

-- Create message_read_receipts table if not exists
CREATE TABLE IF NOT EXISTS message_read_receipts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id uuid REFERENCES messages(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  read_at timestamptz DEFAULT now(),
  UNIQUE(message_id, user_id)
);

ALTER TABLE message_read_receipts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own read receipts" ON message_read_receipts;
CREATE POLICY "Users can view own read receipts" ON message_read_receipts 
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own read receipts" ON message_read_receipts;
CREATE POLICY "Users can insert own read receipts" ON message_read_receipts 
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- 11. ENABLE REALTIME FOR REQUIRED TABLES
-- ============================================================================
DO $$
BEGIN
  -- Enable realtime for tables that need it
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'likes') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE likes;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'events') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE events;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'event_rsvps') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE event_rsvps;
  END IF;
EXCEPTION
  WHEN undefined_object THEN
    -- Publication doesn't exist, skip
    NULL;
END;
$$;

-- ============================================================================
-- 12. ADD ESCROW_STATUS COLUMN TO ORDERS IF MISSING
-- ============================================================================
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name = 'orders' AND column_name = 'escrow_status') THEN
    ALTER TABLE orders ADD COLUMN escrow_status text DEFAULT 'pending' 
      CHECK (escrow_status IN ('pending', 'held', 'released', 'refunded', 'disputed'));
  END IF;
END;
$$;

-- ============================================================================
-- 13. ADD MIN_BID_INCREMENT TO AUCTIONS IF MISSING
-- ============================================================================
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_name = 'auctions' AND column_name = 'min_bid_increment') THEN
    ALTER TABLE auctions ADD COLUMN min_bid_increment numeric(10,2) DEFAULT 1.00;
  END IF;
END;
$$;
