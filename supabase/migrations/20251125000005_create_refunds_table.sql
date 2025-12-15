-- Create refunds table for order refunds
CREATE TABLE refunds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
  amount numeric(10,2) NOT NULL,
  currency text DEFAULT 'USD',
  reason text,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'processed', 'rejected')),
  requested_by uuid REFERENCES profiles(id) NOT NULL,
  processed_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Indexes
CREATE INDEX refunds_order_id_idx ON refunds(order_id);
CREATE INDEX refunds_status_idx ON refunds(status);
CREATE INDEX refunds_requested_by_idx ON refunds(requested_by);

-- RLS
ALTER TABLE refunds ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view their own refunds" ON refunds
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = refunds.order_id
      AND orders.user_id = auth.uid()
    ) OR
    requested_by = auth.uid()
  );

CREATE POLICY "Users can create their own refunds" ON refunds
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = refunds.order_id
      AND orders.user_id = auth.uid()
    ) AND
    requested_by = auth.uid()
  );

CREATE POLICY "Admins can update refunds" ON refunds
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  );