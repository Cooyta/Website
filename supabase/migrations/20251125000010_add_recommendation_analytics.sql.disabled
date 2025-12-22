-- Recommendation analytics table
CREATE TABLE recommendation_analytics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  recommendation_type text NOT NULL CHECK (recommendation_type IN ('for_you', 'product_similar', 'product_category', 'trending', 'seller_discovery')),
  content_type text NOT NULL CHECK (content_type IN ('post', 'product', 'user')),
  content_id uuid NOT NULL,
  position integer,
  was_clicked boolean DEFAULT false,
  was_interacted boolean DEFAULT false,
  interaction_type text CHECK (interaction_type IN ('view', 'like', 'comment', 'share', 'purchase', 'cart_add', 'follow')),
  session_id text,
  created_at timestamptz DEFAULT now()
);

-- Indexes
CREATE INDEX recommendation_analytics_user_id_idx ON recommendation_analytics(user_id);
CREATE INDEX recommendation_analytics_type_idx ON recommendation_analytics(recommendation_type);
CREATE INDEX recommendation_analytics_created_at_idx ON recommendation_analytics(created_at DESC);

-- RLS
ALTER TABLE recommendation_analytics ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view their own analytics" ON recommendation_analytics
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own analytics" ON recommendation_analytics
  FOR INSERT WITH CHECK (auth.uid() = user_id);