-- Analytics and reporting system tables

-- Daily statistics table
CREATE TABLE daily_stats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  date date NOT NULL UNIQUE,
  dau integer DEFAULT 0,
  wau integer DEFAULT 0,
  mau integer DEFAULT 0,
  new_users integer DEFAULT 0,
  active_sellers integer DEFAULT 0,
  total_orders integer DEFAULT 0,
  total_revenue numeric(10,2) DEFAULT 0,
  total_payments integer DEFAULT 0,
  auction_participation integer DEFAULT 0,
  service_requests integer DEFAULT 0,
  messages_sent integer DEFAULT 0,
  posts_created integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Seller statistics table
CREATE TABLE seller_stats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  date date NOT NULL,
  revenue numeric(10,2) DEFAULT 0,
  orders_count integer DEFAULT 0,
  products_sold integer DEFAULT 0,
  average_order_value numeric(10,2) DEFAULT 0,
  return_rate numeric(5,2) DEFAULT 0,
  conversion_rate numeric(5,2) DEFAULT 0,
  inventory_turnover numeric(5,2) DEFAULT 0,
  post_engagement integer DEFAULT 0,
  auction_wins integer DEFAULT 0,
  service_completions integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(seller_id, date)
);

-- Product statistics table
CREATE TABLE product_stats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE NOT NULL,
  date date NOT NULL,
  views integer DEFAULT 0,
  purchases integer DEFAULT 0,
  revenue numeric(10,2) DEFAULT 0,
  conversion_rate numeric(5,2) DEFAULT 0,
  average_rating numeric(3,2) DEFAULT 0,
  review_count integer DEFAULT 0,
  cart_additions integer DEFAULT 0,
  wishlist_additions integer DEFAULT 0,
  auction_bids integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(product_id, date)
);

-- Category statistics table
CREATE TABLE category_stats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category text NOT NULL,
  date date NOT NULL,
  products_count integer DEFAULT 0,
  orders_count integer DEFAULT 0,
  revenue numeric(10,2) DEFAULT 0,
  average_price numeric(10,2) DEFAULT 0,
  top_product text,
  growth_rate numeric(5,2) DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(category, date)
);

-- Search statistics table
CREATE TABLE search_stats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  query text NOT NULL,
  date date NOT NULL,
  search_count integer DEFAULT 0,
  result_count integer DEFAULT 0,
  click_count integer DEFAULT 0,
  conversion_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(query, date)
);

-- Indexes
CREATE INDEX daily_stats_date_idx ON daily_stats(date);
CREATE INDEX seller_stats_seller_id_date_idx ON seller_stats(seller_id, date);
CREATE INDEX product_stats_product_id_date_idx ON product_stats(product_id, date);
CREATE INDEX category_stats_category_date_idx ON category_stats(category, date);
CREATE INDEX search_stats_query_date_idx ON search_stats(query, date);

-- Enable RLS
ALTER TABLE daily_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE seller_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE category_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE search_stats ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Admins can view all daily stats" ON daily_stats
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Sellers can view their own stats" ON seller_stats
  FOR SELECT USING (seller_id = auth.uid());

CREATE POLICY "Admins can view all seller stats" ON seller_stats
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Anyone can view product stats" ON product_stats
  FOR SELECT USING (true);

CREATE POLICY "Anyone can view category stats" ON category_stats
  FOR SELECT USING (true);

CREATE POLICY "Admins can view search stats" ON search_stats
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Function to update daily stats
CREATE OR REPLACE FUNCTION update_daily_stats(target_date date DEFAULT CURRENT_DATE)
RETURNS void
LANGUAGE plpgsql
AS $$
DECLARE
  dau_count integer := 0;
  new_users_count integer := 0;
  active_sellers_count integer := 0;
  orders_count integer := 0;
  revenue_sum numeric := 0;
  payments_count integer := 0;
  auction_count integer := 0;
  service_count integer := 0;
  messages_count integer := 0;
  posts_count integer := 0;
BEGIN
  -- Simple counts for now - can be enhanced with proper session tracking
  SELECT count(*) INTO new_users_count FROM profiles WHERE DATE(created_at) = target_date;
  SELECT count(DISTINCT seller_id) INTO active_sellers_count FROM products WHERE status = 'active';
  SELECT count(*) INTO orders_count FROM orders WHERE DATE(created_at) = target_date;
  SELECT coalesce(sum(amount), 0) INTO revenue_sum FROM payments WHERE status = 'captured' AND DATE(created_at) = target_date;
  SELECT count(*) INTO payments_count FROM payments WHERE status = 'captured' AND DATE(created_at) = target_date;
  SELECT count(DISTINCT auction_id) INTO auction_count FROM auction_bids WHERE DATE(created_at) = target_date;
  SELECT count(*) INTO service_count FROM service_requests WHERE DATE(created_at) = target_date;
  SELECT count(*) INTO messages_count FROM messages WHERE DATE(created_at) = target_date;
  SELECT count(*) INTO posts_count FROM posts WHERE deleted_at IS NULL AND DATE(created_at) = target_date;

  INSERT INTO daily_stats (
    date, dau, new_users, active_sellers, total_orders, total_revenue,
    total_payments, auction_participation, service_requests, messages_sent, posts_created
  ) VALUES (
    target_date, dau_count, new_users_count, active_sellers_count, orders_count, revenue_sum,
    payments_count, auction_count, service_count, messages_count, posts_count
  )
  ON CONFLICT (date) DO UPDATE SET
    dau = EXCLUDED.dau,
    new_users = EXCLUDED.new_users,
    active_sellers = EXCLUDED.active_sellers,
    total_orders = EXCLUDED.total_orders,
    total_revenue = EXCLUDED.total_revenue,
    total_payments = EXCLUDED.total_payments,
    auction_participation = EXCLUDED.auction_participation,
    service_requests = EXCLUDED.service_requests,
    messages_sent = EXCLUDED.messages_sent,
    posts_created = EXCLUDED.posts_created,
    updated_at = now();
END;
$$;

-- Function to update seller stats
CREATE OR REPLACE FUNCTION update_seller_stats(seller_uuid uuid, target_date date DEFAULT CURRENT_DATE)
RETURNS void
LANGUAGE plpgsql
AS $$
DECLARE
  revenue_sum numeric := 0;
  orders_count integer := 0;
  products_sold integer := 0;
  average_order_value numeric := 0;
  conversion_rate numeric := 0;
  auction_wins integer := 0;
  service_completions integer := 0;
BEGIN
  -- Calculate revenue
  SELECT coalesce(sum(amount), 0) INTO revenue_sum
  FROM payments p JOIN orders o ON p.order_id = o.id
  WHERE o.seller_id = seller_uuid AND p.status = 'captured' AND DATE(p.created_at) = target_date;

  -- Count orders
  SELECT count(*) INTO orders_count
  FROM orders WHERE seller_id = seller_uuid AND DATE(created_at) = target_date;

  -- Count products sold
  SELECT count(*) INTO products_sold
  FROM order_items oi JOIN orders o ON oi.order_id = o.id
  WHERE o.seller_id = seller_uuid AND DATE(o.created_at) = target_date;

  -- Calculate average order value
  IF orders_count > 0 THEN
    average_order_value := revenue_sum / orders_count;
  END IF;

  -- Count auction wins
  SELECT count(*) INTO auction_wins
  FROM auctions WHERE seller_id = seller_uuid AND winner_id IS NOT NULL
  AND DATE(end_time) = target_date;

  -- Count service completions
  SELECT count(*) INTO service_completions
  FROM service_requests sr JOIN service_offers so ON sr.id = so.request_id
  WHERE so.seller_id = seller_uuid AND sr.status = 'completed' AND DATE(sr.created_at) = target_date;

  INSERT INTO seller_stats (
    seller_id, date, revenue, orders_count, products_sold, average_order_value,
    conversion_rate, auction_wins, service_completions
  ) VALUES (
    seller_uuid, target_date, revenue_sum, orders_count, products_sold, average_order_value,
    conversion_rate, auction_wins, service_completions
  )
  ON CONFLICT (seller_id, date) DO UPDATE SET
    revenue = EXCLUDED.revenue,
    orders_count = EXCLUDED.orders_count,
    products_sold = EXCLUDED.products_sold,
    average_order_value = EXCLUDED.average_order_value,
    conversion_rate = EXCLUDED.conversion_rate,
    auction_wins = EXCLUDED.auction_wins,
    service_completions = EXCLUDED.service_completions,
    updated_at = now();
END;
$$;

-- Function to get analytics data
CREATE OR REPLACE FUNCTION get_analytics_data(
  start_date date DEFAULT CURRENT_DATE - INTERVAL '30 days',
  end_date date DEFAULT CURRENT_DATE,
  seller_id_param uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
AS $$
DECLARE
  result jsonb;
  daily_data jsonb;
  seller_data jsonb;
  top_products_data jsonb;
  category_data jsonb;
BEGIN
  -- Check permissions
  IF seller_id_param IS NOT NULL AND seller_id_param != auth.uid() THEN
    IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin') THEN
      RAISE EXCEPTION 'Unauthorized access to seller analytics';
    END IF;
  END IF;

  -- Get daily stats
  SELECT jsonb_agg(
    jsonb_build_object(
      'date', date,
      'dau', dau,
      'revenue', total_revenue,
      'orders', total_orders,
      'new_users', new_users
    )
  ) INTO daily_data
  FROM daily_stats
  WHERE date BETWEEN start_date AND end_date
  ORDER BY date;

  -- Get seller stats if requested
  IF seller_id_param IS NOT NULL THEN
    SELECT jsonb_agg(
      jsonb_build_object(
        'date', date,
        'revenue', revenue,
        'orders', orders_count,
        'conversion_rate', conversion_rate,
        'auction_wins', auction_wins
      )
    ) INTO seller_data
    FROM seller_stats
    WHERE seller_id = seller_id_param AND date BETWEEN start_date AND end_date
    ORDER BY date;
  ELSE
    seller_data := NULL;
  END IF;

  -- Get top products (simplified)
  SELECT jsonb_agg(
    jsonb_build_object(
      'product_id', p.id,
      'title', p.title,
      'revenue', 0,
      'purchases', 0
    )
  ) INTO top_products_data
  FROM products p
  ORDER BY p.created_at DESC
  LIMIT 10;

  -- Get category performance (simplified)
  SELECT jsonb_agg(
    jsonb_build_object(
      'category', 'general',
      'revenue', sum(coalesce(total_revenue, 0)),
      'orders', sum(coalesce(total_orders, 0))
    )
  ) INTO category_data
  FROM daily_stats
  WHERE date BETWEEN start_date AND end_date;

  SELECT jsonb_build_object(
    'daily_stats', daily_data,
    'seller_stats', seller_data,
    'top_products', top_products_data,
    'category_performance', category_data
  ) INTO result;

  RETURN result;
END;
$$;