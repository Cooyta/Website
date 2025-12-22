-- ===============================
-- AUTH TRIGGERS
-- ===============================

-- Function to handle new user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, username, display_name, full_name, avatar_url, user_type, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', NEW.raw_user_meta_data->>'preferred_username', 'user_' || substr(NEW.id::text, 1, 8)),
    COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.raw_user_meta_data->>'name', NEW.raw_user_meta_data->>'full_name', NEW.email),
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', NEW.raw_user_meta_data->>'display_name'),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', NEW.raw_user_meta_data->>'picture'),
    COALESCE(NEW.raw_user_meta_data->>'user_type', 'buyer'),
    'user'
  );
  RETURN NEW;
END;
$$;

-- Trigger to create profile on auth user creation
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ===============================
-- RPC FUNCTIONS FOR PERFORMANCE
-- ===============================

-- Search products with filters
CREATE OR REPLACE FUNCTION search_products(
  search_query text DEFAULT '',
  category_path_filter ltree DEFAULT NULL,
  min_price numeric DEFAULT NULL,
  max_price numeric DEFAULT NULL,
  condition_filter text DEFAULT NULL,
  type_filter text DEFAULT NULL,
  limit_count integer DEFAULT 50,
  offset_count integer DEFAULT 0
)
RETURNS TABLE (
  id uuid,
  seller_id uuid,
  title text,
  description text,
  price numeric,
  category_path ltree,
  status text,
  images text[],
  created_at timestamptz,
  seller_verified boolean,
  seller_rating numeric
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.seller_id,
    p.title,
    p.description,
    p.price,
    p.category_path,
    p.status,
    p.images,
    p.created_at,
    pr.seller_verified,
    pr.seller_rating
  FROM products p
  JOIN profiles pr ON p.seller_id = pr.id
  WHERE 
    p.status = 'active'
    AND (search_query = '' OR p.title ILIKE '%' || search_query || '%' OR p.description ILIKE '%' || search_query || '%')
    AND (category_path_filter IS NULL OR p.category_path <@ category_path_filter)
    AND (min_price IS NULL OR p.price >= min_price)
    AND (max_price IS NULL OR p.price <= max_price)
    AND (condition_filter IS NULL OR p.condition = condition_filter)
    AND (type_filter IS NULL OR p.type = type_filter)
  ORDER BY p.created_at DESC
  LIMIT limit_count
  OFFSET offset_count;
END;
$$;

-- Get personalized feed for user
CREATE OR REPLACE FUNCTION get_feed(
  user_id_param uuid,
  limit_count integer DEFAULT 20,
  offset_count integer DEFAULT 0
)
RETURNS TABLE (
  id uuid,
  user_id uuid,
  content text,
  images text[],
  type text,
  visibility text,
  created_at timestamptz,
  username text,
  display_name text,
  avatar_url text,
  likes_count bigint,
  comments_count bigint
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.user_id,
    p.content,
    p.images,
    p.type,
    p.visibility,
    p.created_at,
    pr.username,
    pr.display_name,
    pr.avatar_url,
    (SELECT COUNT(*) FROM post_likes pl WHERE pl.post_id = p.id) as likes_count,
    (SELECT COUNT(*) FROM post_comments pc WHERE pc.post_id = p.id) as comments_count
  FROM posts p
  JOIN profiles pr ON p.user_id = pr.id
  WHERE 
    p.visibility = 'public'
    OR p.user_id = user_id_param
    OR EXISTS (
      SELECT 1 FROM follows f 
      WHERE f.follower_id = user_id_param 
      AND f.following_id = p.user_id
    )
  ORDER BY p.created_at DESC
  LIMIT limit_count
  OFFSET offset_count;
END;
$$;

-- Get trending products/posts
CREATE OR REPLACE FUNCTION get_trending(
  content_type_param text DEFAULT 'product',
  limit_count integer DEFAULT 20
)
RETURNS TABLE (
  content_id uuid,
  content_type text,
  score numeric,
  views_count integer,
  likes_count integer,
  comments_count integer,
  shares_count integer,
  purchases_count integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ts.content_id,
    ts.content_type,
    ts.score,
    ts.views_count,
    ts.likes_count,
    ts.comments_count,
    ts.shares_count,
    ts.purchases_count
  FROM trending_scores ts
  WHERE ts.content_type = content_type_param
  ORDER BY ts.score DESC, ts.last_calculated DESC
  LIMIT limit_count;
END;
$$;

-- Get seller dashboard stats
CREATE OR REPLACE FUNCTION get_seller_dashboard_stats(
  seller_id_param uuid,
  start_date date DEFAULT CURRENT_DATE - INTERVAL '30 days',
  end_date date DEFAULT CURRENT_DATE
)
RETURNS TABLE (
  total_revenue numeric,
  orders_count bigint,
  products_sold bigint,
  average_order_value numeric,
  conversion_rate numeric,
  return_rate numeric,
  customer_satisfaction numeric
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COALESCE(SUM(ss.revenue), 0) as total_revenue,
    COALESCE(SUM(ss.orders_count), 0)::bigint as orders_count,
    COALESCE(SUM(ss.products_sold), 0)::bigint as products_sold,
    COALESCE(AVG(ss.average_order_value), 0) as average_order_value,
    COALESCE(AVG(ss.conversion_rate), 0) as conversion_rate,
    COALESCE(AVG(ss.return_rate), 0) as return_rate,
    COALESCE(AVG(ss.customer_satisfaction), 0) as customer_satisfaction
  FROM seller_stats ss
  WHERE 
    ss.seller_id = seller_id_param
    AND ss.date BETWEEN start_date AND end_date;
END;
$$;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION search_products TO authenticated;
GRANT EXECUTE ON FUNCTION get_feed TO authenticated;
GRANT EXECUTE ON FUNCTION get_trending TO anon, authenticated;
GRANT EXECUTE ON FUNCTION get_seller_dashboard_stats TO authenticated;

