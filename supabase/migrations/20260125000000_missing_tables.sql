-- Migration: Create missing tables
-- Description: Creates viewed_items, gift_cards, product_comparisons, saved_posts, and activity_log tables
-- Created: 2026-01-25

-- ============================================================================
-- 1. VIEWED ITEMS TABLE
-- Tracks products that users have viewed for recommendations and history
-- ============================================================================
CREATE TABLE IF NOT EXISTS viewed_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  product_id uuid REFERENCES products(id) ON DELETE CASCADE NOT NULL,
  viewed_at timestamptz DEFAULT now(),
  UNIQUE(user_id, product_id)
);

CREATE INDEX idx_viewed_items_user ON viewed_items(user_id, viewed_at DESC);

ALTER TABLE viewed_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own viewed items" ON viewed_items 
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert viewed items" ON viewed_items 
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own viewed items" ON viewed_items 
  FOR DELETE USING (auth.uid() = user_id);

-- ============================================================================
-- 2. GIFT CARDS TABLE
-- Manages gift card purchases, redemptions, and balances
-- ============================================================================
CREATE TABLE IF NOT EXISTS gift_cards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  initial_balance numeric(10,2) NOT NULL,
  current_balance numeric(10,2) NOT NULL,
  currency text DEFAULT 'USD',
  purchaser_id uuid REFERENCES profiles(id),
  recipient_email text,
  recipient_id uuid REFERENCES profiles(id),
  message text,
  is_redeemed boolean DEFAULT false,
  redeemed_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX idx_gift_cards_code ON gift_cards(code);
CREATE INDEX idx_gift_cards_recipient ON gift_cards(recipient_id);

ALTER TABLE gift_cards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own gift cards" ON gift_cards 
  FOR SELECT USING (auth.uid() = purchaser_id OR auth.uid() = recipient_id);

CREATE POLICY "Authenticated users can purchase gift cards" ON gift_cards 
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- ============================================================================
-- 3. PRODUCT COMPARISONS TABLE
-- Allows users to save product comparison lists
-- ============================================================================
CREATE TABLE IF NOT EXISTS product_comparisons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  product_ids uuid[] NOT NULL,
  name text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX idx_product_comparisons_user ON product_comparisons(user_id);

ALTER TABLE product_comparisons ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own comparisons" ON product_comparisons 
  FOR ALL USING (auth.uid() = user_id);

-- ============================================================================
-- 4. SAVED POSTS TABLE
-- Allows users to bookmark/save posts for later viewing
-- ============================================================================
CREATE TABLE IF NOT EXISTS saved_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  post_id uuid REFERENCES posts(id) ON DELETE CASCADE NOT NULL,
  saved_at timestamptz DEFAULT now(),
  UNIQUE(user_id, post_id)
);

CREATE INDEX idx_saved_posts_user ON saved_posts(user_id, saved_at DESC);

ALTER TABLE saved_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage saved posts" ON saved_posts 
  FOR ALL USING (auth.uid() = user_id);

-- ============================================================================
-- 5. ACTIVITY LOG TABLE
-- Tracks user activities for feeds and analytics
-- ============================================================================
CREATE TABLE IF NOT EXISTS activity_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  activity_type text NOT NULL CHECK (activity_type IN ('post', 'comment', 'like', 'follow', 'purchase', 'review', 'share', 'bid', 'message')),
  target_type text,
  target_id uuid,
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

CREATE INDEX idx_activity_log_user ON activity_log(user_id, created_at DESC);

ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own activity" ON activity_log 
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "System can insert activity" ON activity_log 
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
