-- User interaction tracking for recommendations
CREATE TABLE user_interactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  content_type text NOT NULL CHECK (content_type IN ('post', 'product', 'user')),
  content_id uuid NOT NULL,
  interaction_type text NOT NULL CHECK (interaction_type IN ('view', 'like', 'comment', 'share', 'purchase', 'cart_add', 'follow')),
  weight integer DEFAULT 1,
  created_at timestamptz DEFAULT now()
);

-- Trending scores cache
CREATE TABLE trending_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content_type text NOT NULL CHECK (content_type IN ('post', 'product')),
  content_id uuid NOT NULL,
  score numeric(10,4) DEFAULT 0,
  likes_count integer DEFAULT 0,
  comments_count integer DEFAULT 0,
  shares_count integer DEFAULT 0,
  views_count integer DEFAULT 0,
  purchases_count integer DEFAULT 0,
  last_calculated timestamptz DEFAULT now(),
  UNIQUE(content_type, content_id)
);

-- User preferences for recommendations
CREATE TABLE user_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  category text,
  preference_type text CHECK (preference_type IN ('liked', 'purchased', 'viewed', 'followed')),
  weight numeric(5,2) DEFAULT 1.0,
  last_updated timestamptz DEFAULT now(),
  UNIQUE(user_id, category, preference_type)
);

-- Indexes
CREATE INDEX user_interactions_user_id_idx ON user_interactions(user_id);
CREATE INDEX user_interactions_content_type_idx ON user_interactions(content_type);
CREATE INDEX user_interactions_created_at_idx ON user_interactions(created_at DESC);
CREATE INDEX trending_scores_content_type_idx ON trending_scores(content_type);
CREATE INDEX trending_scores_score_idx ON trending_scores(score DESC);
CREATE INDEX user_preferences_user_id_idx ON user_preferences(user_id);

-- RLS
ALTER TABLE user_interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE trending_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view their own interactions" ON user_interactions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own interactions" ON user_interactions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Public can view trending scores" ON trending_scores
  FOR SELECT USING (true);

CREATE POLICY "Users can view their own preferences" ON user_preferences
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own preferences" ON user_preferences
  FOR ALL USING (auth.uid() = user_id);