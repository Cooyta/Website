-- Admin audit logging and role management

-- Audit logs table
CREATE TABLE audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id uuid,
  previous_value jsonb,
  new_value jsonb,
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- Add admin role to profiles if not exists
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS role text DEFAULT 'user' CHECK (role IN ('user', 'seller', 'admin'));

-- Indexes
CREATE INDEX audit_logs_admin_id_idx ON audit_logs(admin_id);
CREATE INDEX audit_logs_entity_type_idx ON audit_logs(entity_type);
CREATE INDEX audit_logs_entity_id_idx ON audit_logs(entity_id);
CREATE INDEX audit_logs_created_at_idx ON audit_logs(created_at DESC);

-- Enable RLS
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for audit_logs
CREATE POLICY "Admins can view all audit logs" ON audit_logs
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "System can create audit logs" ON audit_logs
  FOR INSERT WITH CHECK (true);

-- Function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin(user_id uuid DEFAULT auth.uid())
RETURNS boolean
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles
    WHERE id = user_id AND role = 'admin'
  );
END;
$$;

-- Function to log admin action
CREATE OR REPLACE FUNCTION log_admin_action(
  action_param text,
  entity_type_param text,
  entity_id_param uuid DEFAULT NULL,
  previous_value_param jsonb DEFAULT NULL,
  new_value_param jsonb DEFAULT NULL,
  metadata_param jsonb DEFAULT '{}'
)
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: Admin access required';
  END IF;

  INSERT INTO audit_logs (
    admin_id, action, entity_type, entity_id, previous_value, new_value, metadata
  ) VALUES (
    auth.uid(), action_param, entity_type_param, entity_id_param,
    previous_value_param, new_value_param, metadata_param
  );
END;
$$;

-- Function to ban/unban user
CREATE OR REPLACE FUNCTION admin_ban_user(
  target_user_id uuid,
  ban_reason text DEFAULT NULL,
  is_banning boolean DEFAULT true
)
RETURNS void
LANGUAGE plpgsql
AS $$
DECLARE
  old_status text;
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: Admin access required';
  END IF;

  -- Get current status
  SELECT CASE WHEN banned_at IS NOT NULL THEN 'banned' ELSE 'active' END INTO old_status
  FROM profiles WHERE id = target_user_id;

  -- Update user
  IF is_banning THEN
    UPDATE profiles SET banned_at = now(), ban_reason = ban_reason WHERE id = target_user_id;
  ELSE
    UPDATE profiles SET banned_at = NULL, ban_reason = NULL WHERE id = target_user_id;
  END IF;

  -- Log action
  PERFORM log_admin_action(
    CASE WHEN is_banning THEN 'ban_user' ELSE 'unban_user' END,
    'user',
    target_user_id,
    jsonb_build_object('status', old_status),
    jsonb_build_object('status', CASE WHEN is_banning THEN 'banned' ELSE 'active' END),
    jsonb_build_object('reason', ban_reason)
  );
END;
$$;

-- Function to remove post
CREATE OR REPLACE FUNCTION admin_remove_post(
  post_id_param uuid,
  removal_reason text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
AS $$
DECLARE
  post_record record;
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: Admin access required';
  END IF;

  -- Get post data
  SELECT * INTO post_record FROM posts WHERE id = post_id_param;

  -- Soft delete post
  UPDATE posts SET deleted_at = now(), deleted_reason = removal_reason WHERE id = post_id_param;

  -- Log action
  PERFORM log_admin_action(
    'remove_post',
    'post',
    post_id_param,
    jsonb_build_object('content', post_record.content, 'deleted_at', post_record.deleted_at),
    jsonb_build_object('deleted_at', now(), 'reason', removal_reason),
    jsonb_build_object('reason', removal_reason)
  );
END;
$$;

-- Function to remove product
CREATE OR REPLACE FUNCTION admin_remove_product(
  product_id_param uuid,
  removal_reason text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
AS $$
DECLARE
  product_record record;
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: Admin access required';
  END IF;

  -- Get product data
  SELECT * INTO product_record FROM products WHERE id = product_id_param;

  -- Remove product
  UPDATE products SET status = 'removed', removed_at = now(), removal_reason = removal_reason WHERE id = product_id_param;

  -- Log action
  PERFORM log_admin_action(
    'remove_product',
    'product',
    product_id_param,
    jsonb_build_object('status', product_record.status),
    jsonb_build_object('status', 'removed', 'reason', removal_reason),
    jsonb_build_object('reason', removal_reason)
  );
END;
$$;

-- Function to get admin stats
CREATE OR REPLACE FUNCTION get_admin_stats()
RETURNS jsonb
LANGUAGE plpgsql
AS $$
DECLARE
  stats jsonb;
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: Admin access required';
  END IF;

  SELECT jsonb_build_object(
    'total_users', (SELECT count(*) FROM profiles),
    'active_users', (SELECT count(*) FROM profiles WHERE banned_at IS NULL),
    'banned_users', (SELECT count(*) FROM profiles WHERE banned_at IS NOT NULL),
    'total_posts', (SELECT count(*) FROM posts WHERE deleted_at IS NULL),
    'total_products', (SELECT count(*) FROM products WHERE status = 'active'),
    'total_orders', (SELECT count(*) FROM orders),
    'total_payments', (SELECT count(*) FROM payments WHERE status = 'captured'),
    'total_revenue', (SELECT coalesce(sum(amount), 0) FROM payments WHERE status = 'captured')
  ) INTO stats;

  RETURN stats;
END;
$$;