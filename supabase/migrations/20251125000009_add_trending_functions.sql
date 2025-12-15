-- Function to calculate trending scores
CREATE OR REPLACE FUNCTION calculate_trending_score(
  content_type text,
  content_id uuid,
  likes integer DEFAULT 0,
  comments integer DEFAULT 0,
  shares integer DEFAULT 0,
  views integer DEFAULT 0,
  purchases integer DEFAULT 0
)
RETURNS numeric
LANGUAGE plpgsql
AS $$
DECLARE
  base_score numeric;
  time_decay numeric;
  hours_since_creation numeric;
BEGIN
  -- Base score calculation
  base_score := (likes * 1.5) + (comments * 2.0) + (shares * 2.5) + (views * 0.1) + (purchases * 5.0);

  -- Time decay (posts lose relevance over time)
  SELECT EXTRACT(EPOCH FROM (NOW() - created_at)) / 3600 INTO hours_since_creation
  FROM (
    SELECT created_at FROM posts WHERE id = content_id AND content_type = 'post'
    UNION ALL
    SELECT created_at FROM products WHERE id = content_id AND content_type = 'product'
  ) AS content;

  IF hours_since_creation IS NULL THEN
    hours_since_creation := 1;
  END IF;

  -- Exponential decay: score halves every 24 hours
  time_decay := POWER(0.5, hours_since_creation / 24);

  RETURN base_score * time_decay;
END;
$$;

-- Function to update trending scores
CREATE OR REPLACE FUNCTION update_trending_scores()
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  -- Update post scores
  INSERT INTO trending_scores (content_type, content_id, score, likes_count, comments_count, shares_count, views_count, last_calculated)
  SELECT
    'post' as content_type,
    p.id,
    calculate_trending_score('post', p.id, COALESCE(likes.likes_count, 0), COALESCE(comments.comments_count, 0), 0, COALESCE(views.views_count, 0), 0),
    COALESCE(likes.likes_count, 0),
    COALESCE(comments.comments_count, 0),
    0,
    COALESCE(views.views_count, 0),
    NOW()
  FROM posts p
  LEFT JOIN (
    SELECT post_id, COUNT(*) as likes_count
    FROM post_likes
    WHERE created_at > NOW() - INTERVAL '7 days'
    GROUP BY post_id
  ) likes ON p.id = likes.post_id
  LEFT JOIN (
    SELECT post_id, COUNT(*) as comments_count
    FROM post_comments
    WHERE created_at > NOW() - INTERVAL '7 days'
    GROUP BY post_id
  ) comments ON p.id = comments.post_id
  LEFT JOIN (
    SELECT content_id, COUNT(*) as views_count
    FROM user_interactions
    WHERE content_type = 'post' AND interaction_type = 'view' AND created_at > NOW() - INTERVAL '7 days'
    GROUP BY content_id
  ) views ON p.id = views.content_id
  WHERE p.created_at > NOW() - INTERVAL '30 days'
  ON CONFLICT (content_type, content_id)
  DO UPDATE SET
    score = EXCLUDED.score,
    likes_count = EXCLUDED.likes_count,
    comments_count = EXCLUDED.comments_count,
    shares_count = EXCLUDED.shares_count,
    views_count = EXCLUDED.views_count,
    last_calculated = EXCLUDED.last_calculated;

  -- Update product scores
  INSERT INTO trending_scores (content_type, content_id, score, likes_count, comments_count, shares_count, views_count, purchases_count, last_calculated)
  SELECT
    'product' as content_type,
    pr.id,
    calculate_trending_score('product', pr.id, 0, 0, 0, COALESCE(views.views_count, 0), COALESCE(purchases.purchases_count, 0)),
    0,
    0,
    0,
    COALESCE(views.views_count, 0),
    COALESCE(purchases.purchases_count, 0),
    NOW()
  FROM products pr
  LEFT JOIN (
    SELECT content_id, COUNT(*) as views_count
    FROM user_interactions
    WHERE content_type = 'product' AND interaction_type = 'view' AND created_at > NOW() - INTERVAL '7 days'
    GROUP BY content_id
  ) views ON pr.id = views.content_id
  LEFT JOIN (
    SELECT content_id, COUNT(*) as purchases_count
    FROM user_interactions
    WHERE content_type = 'product' AND interaction_type = 'purchase' AND created_at > NOW() - INTERVAL '30 days'
    GROUP BY content_id
  ) purchases ON pr.id = purchases.content_id
  WHERE pr.status = 'active' AND pr.created_at > NOW() - INTERVAL '90 days'
  ON CONFLICT (content_type, content_id)
  DO UPDATE SET
    score = EXCLUDED.score,
    views_count = EXCLUDED.views_count,
    purchases_count = EXCLUDED.purchases_count,
    last_calculated = EXCLUDED.last_calculated;
END;
$$;