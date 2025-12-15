-- Marketplace analytics views and functions

-- Top selling products view
CREATE VIEW top_selling_products AS
SELECT
  p.id,
  p.title,
  p.price,
  p.images,
  p.user_id,
  pr.display_name as seller_name,
  COUNT(oi.id) as total_sold,
  SUM(oi.unit_price * oi.quantity) as total_revenue
FROM products p
JOIN profiles pr ON p.user_id = pr.id
LEFT JOIN order_items oi ON p.id = oi.product_id
LEFT JOIN orders o ON oi.order_id = o.id AND o.status IN ('paid', 'shipped', 'delivered', 'completed')
WHERE p.status = 'active'
GROUP BY p.id, p.title, p.price, p.images, p.user_id, pr.display_name
ORDER BY total_sold DESC, total_revenue DESC;

-- Category performance view
CREATE VIEW category_performance AS
SELECT
  c.name as category_name,
  c.slug,
  COUNT(DISTINCT p.id) as total_products,
  COUNT(DISTINCT o.id) as total_orders,
  COALESCE(SUM(o.total_amount), 0) as total_revenue,
  AVG(p.price) as avg_product_price
FROM categories c
LEFT JOIN products p ON c.id::text = ANY(p.category_path)
LEFT JOIN order_items oi ON p.id = oi.product_id
LEFT JOIN orders o ON oi.order_id = o.id AND o.status IN ('paid', 'shipped', 'delivered', 'completed')
WHERE c.is_active = true
GROUP BY c.id, c.name, c.slug
ORDER BY total_revenue DESC;

-- Seller performance view
CREATE VIEW seller_performance AS
SELECT
  pr.id,
  pr.username,
  pr.display_name,
  COUNT(DISTINCT p.id) as total_products,
  COUNT(DISTINCT o.id) as total_orders,
  COALESCE(SUM(o.total_amount), 0) as total_revenue,
  AVG(o.total_amount) as avg_order_value,
  MAX(o.created_at) as last_sale_date
FROM profiles pr
LEFT JOIN products p ON pr.id = p.user_id AND p.status = 'active'
LEFT JOIN order_items oi ON p.id = oi.product_id
LEFT JOIN orders o ON oi.order_id = o.id AND o.status IN ('paid', 'shipped', 'delivered', 'completed')
GROUP BY pr.id, pr.username, pr.display_name
ORDER BY total_revenue DESC;

-- Daily sales summary function
CREATE OR REPLACE FUNCTION get_daily_sales_summary(days_back integer DEFAULT 30)
RETURNS TABLE (
  date date,
  total_orders bigint,
  total_revenue numeric,
  total_products_sold bigint
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    DATE(o.created_at) as date,
    COUNT(DISTINCT o.id) as total_orders,
    COALESCE(SUM(o.total_amount), 0) as total_revenue,
    COALESCE(SUM(oi.quantity), 0) as total_products_sold
  FROM orders o
  LEFT JOIN order_items oi ON o.id = oi.order_id
  WHERE o.status IN ('paid', 'shipped', 'delivered', 'completed')
    AND o.created_at >= CURRENT_DATE - INTERVAL '1 day' * days_back
  GROUP BY DATE(o.created_at)
  ORDER BY date DESC;
END;
$$;

-- Product performance by time period
CREATE OR REPLACE FUNCTION get_product_performance(
  product_id uuid,
  days_back integer DEFAULT 30
)
RETURNS TABLE (
  total_sold bigint,
  total_revenue numeric,
  avg_rating numeric,
  view_count bigint,
  cart_add_count bigint,
  purchase_count bigint
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    COALESCE(SUM(oi.quantity), 0) as total_sold,
    COALESCE(SUM(oi.unit_price * oi.quantity), 0) as total_revenue,
    4.5 as avg_rating, -- Placeholder for ratings system
    COALESCE(COUNT(DISTINCT CASE WHEN i.interaction_type = 'view' THEN i.id END), 0) as view_count,
    COALESCE(COUNT(DISTINCT CASE WHEN i.interaction_type = 'cart_add' THEN i.id END), 0) as cart_add_count,
    COALESCE(COUNT(DISTINCT CASE WHEN i.interaction_type = 'purchase' THEN i.id END), 0) as purchase_count
  FROM products p
  LEFT JOIN order_items oi ON p.id = oi.product_id
  LEFT JOIN orders o ON oi.order_id = o.id AND o.status IN ('paid', 'shipped', 'delivered', 'completed')
    AND o.created_at >= CURRENT_DATE - INTERVAL '1 day' * days_back
  LEFT JOIN user_interactions i ON p.id = i.content_id AND i.content_type = 'product'
    AND i.created_at >= CURRENT_DATE - INTERVAL '1 day' * days_back
  WHERE p.id = product_id;
END;
$$;