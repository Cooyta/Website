-- Payments and financial system tables

-- Payments table
CREATE TABLE payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
  buyer_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  amount numeric(10,2) NOT NULL CHECK (amount > 0),
  currency text NOT NULL DEFAULT 'USD',
  provider text NOT NULL DEFAULT 'stripe' CHECK (provider IN ('stripe', 'paypal', 'cod', 'crypto')),
  provider_intent_id text,
  provider_payment_id text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'authorized', 'captured', 'failed', 'refunded', 'cancelled')),
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Refunds table
CREATE TABLE refunds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id uuid REFERENCES payments(id) ON DELETE CASCADE NOT NULL,
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
  buyer_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  amount numeric(10,2) NOT NULL CHECK (amount > 0),
  reason text,
  provider_refund_id text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processed', 'failed')),
  processed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Seller balances table (for tracking earnings)
CREATE TABLE seller_balances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  balance numeric(10,2) NOT NULL DEFAULT 0,
  pending_balance numeric(10,2) NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'USD',
  updated_at timestamptz DEFAULT now(),
  UNIQUE(seller_id, currency)
);

-- Payout schedules table
CREATE TABLE payout_schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  amount numeric(10,2) NOT NULL CHECK (amount > 0),
  currency text NOT NULL DEFAULT 'USD',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  scheduled_date date NOT NULL,
  processed_date timestamptz,
  provider_payout_id text,
  created_at timestamptz DEFAULT now()
);

-- Indexes
CREATE INDEX payments_order_id_idx ON payments(order_id);
CREATE INDEX payments_buyer_id_idx ON payments(buyer_id);
CREATE INDEX payments_status_idx ON payments(status);
CREATE INDEX payments_provider_intent_id_idx ON payments(provider_intent_id);

CREATE INDEX refunds_payment_id_idx ON refunds(payment_id);
CREATE INDEX refunds_order_id_idx ON refunds(order_id);
CREATE INDEX refunds_buyer_id_idx ON refunds(buyer_id);
CREATE INDEX refunds_status_idx ON refunds(status);

CREATE INDEX seller_balances_seller_id_idx ON seller_balances(seller_id);

CREATE INDEX payout_schedules_seller_id_idx ON payout_schedules(seller_id);
CREATE INDEX payout_schedules_status_idx ON payout_schedules(status);
CREATE INDEX payout_schedules_scheduled_date_idx ON payout_schedules(scheduled_date);

-- Enable RLS
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE refunds ENABLE ROW LEVEL SECURITY;
ALTER TABLE seller_balances ENABLE ROW LEVEL SECURITY;
ALTER TABLE payout_schedules ENABLE ROW LEVEL SECURITY;

-- RLS Policies for payments
CREATE POLICY "Buyers can view their own payments" ON payments
  FOR SELECT USING (buyer_id = auth.uid());

CREATE POLICY "System can create payments" ON payments
  FOR INSERT WITH CHECK (true);

CREATE POLICY "System can update payments" ON payments
  FOR UPDATE USING (true);

-- RLS Policies for refunds
CREATE POLICY "Buyers can view their own refunds" ON refunds
  FOR SELECT USING (buyer_id = auth.uid());

CREATE POLICY "Sellers can view refunds on their orders" ON refunds
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM orders o
      WHERE o.id = refunds.order_id AND o.seller_id = auth.uid()
    )
  );

CREATE POLICY "System can create refunds" ON refunds
  FOR INSERT WITH CHECK (true);

CREATE POLICY "System can update refunds" ON refunds
  FOR UPDATE USING (true);

-- RLS Policies for seller_balances
CREATE POLICY "Sellers can view their own balances" ON seller_balances
  FOR SELECT USING (seller_id = auth.uid());

CREATE POLICY "System can manage seller balances" ON seller_balances
  FOR ALL USING (true);

-- RLS Policies for payout_schedules
CREATE POLICY "Sellers can view their own payout schedules" ON payout_schedules
  FOR SELECT USING (seller_id = auth.uid());

CREATE POLICY "System can manage payout schedules" ON payout_schedules
  FOR ALL USING (true);

-- Function to create payment intent
CREATE OR REPLACE FUNCTION create_payment_intent(
  order_id_param uuid,
  amount_param numeric,
  currency_param text DEFAULT 'USD',
  provider_param text DEFAULT 'stripe'
)
RETURNS jsonb
LANGUAGE plpgsql
AS $$
DECLARE
  payment_record payments%ROWTYPE;
  order_record orders%ROWTYPE;
BEGIN
  -- Get order details
  SELECT * INTO order_record FROM orders WHERE id = order_id_param;
  IF order_record IS NULL THEN
    RETURN jsonb_build_object('success', false, 'message', 'Order not found');
  END IF;

  -- Validate order belongs to user
  IF order_record.buyer_id != auth.uid() THEN
    RETURN jsonb_build_object('success', false, 'message', 'Unauthorized');
  END IF;

  -- Check if payment already exists
  IF EXISTS (SELECT 1 FROM payments WHERE order_id = order_id_param AND status IN ('authorized', 'captured')) THEN
    RETURN jsonb_build_object('success', false, 'message', 'Payment already exists for this order');
  END IF;

  -- Recalculate order total (security check)
  -- This would validate cart items haven't changed

  -- Create payment record
  INSERT INTO payments (
    order_id, buyer_id, amount, currency, provider, status
  ) VALUES (
    order_id_param, auth.uid(), amount_param, currency_param, provider_param, 'pending'
  ) RETURNING * INTO payment_record;

  RETURN jsonb_build_object(
    'success', true,
    'payment_id', payment_record.id,
    'amount', payment_record.amount,
    'currency', payment_record.currency
  );
END;
$$;

-- Function to update payment status
CREATE OR REPLACE FUNCTION update_payment_status(
  payment_id_param uuid,
  new_status text,
  provider_intent_id_param text DEFAULT NULL,
  provider_payment_id_param text DEFAULT NULL,
  metadata_param jsonb DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
AS $$
DECLARE
  payment_record payments%ROWTYPE;
  order_record orders%ROWTYPE;
BEGIN
  -- Get payment
  SELECT * INTO payment_record FROM payments WHERE id = payment_id_param;
  IF payment_record IS NULL THEN
    RAISE EXCEPTION 'Payment not found';
  END IF;

  -- Update payment
  UPDATE payments
  SET
    status = new_status,
    provider_intent_id = COALESCE(provider_intent_id_param, provider_intent_id),
    provider_payment_id = COALESCE(provider_payment_id_param, provider_payment_id),
    metadata = COALESCE(metadata_param, metadata),
    updated_at = now()
  WHERE id = payment_id_param;

  -- If payment captured, update order and decrement stock
  IF new_status = 'captured' THEN
    -- Get order
    SELECT * INTO order_record FROM orders WHERE id = payment_record.order_id;

    -- Update order status
    UPDATE orders SET status = 'paid', updated_at = now() WHERE id = payment_record.order_id;

    -- Decrement stock (assuming stock management exists)
    -- This would call the stock decrement function

    -- Update seller balance
    INSERT INTO seller_balances (seller_id, balance, currency)
    VALUES (order_record.seller_id, payment_record.amount, payment_record.currency)
    ON CONFLICT (seller_id, currency)
    DO UPDATE SET
      balance = seller_balances.balance + payment_record.amount,
      updated_at = now();

    -- Notify seller
    PERFORM create_notification(
      order_record.seller_id,
      'order_update',
      'Payment Received',
      'Payment has been received for order #' || order_record.id::text,
      '/seller/orders',
      jsonb_build_object('order_id', order_record.id)
    );
  END IF;
END;
$$;

-- Function to process refund
CREATE OR REPLACE FUNCTION process_refund(
  payment_id_param uuid,
  amount_param numeric,
  reason_param text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
AS $$
DECLARE
  payment_record payments%ROWTYPE;
  refund_record refunds%ROWTYPE;
BEGIN
  -- Get payment
  SELECT * INTO payment_record FROM payments WHERE id = payment_id_param;
  IF payment_record IS NULL THEN
    RETURN jsonb_build_object('success', false, 'message', 'Payment not found');
  END IF;

  -- Validate refund amount
  IF amount_param > payment_record.amount THEN
    RETURN jsonb_build_object('success', false, 'message', 'Refund amount exceeds payment amount');
  END IF;

  -- Check if already refunded
  IF payment_record.status = 'refunded' THEN
    RETURN jsonb_build_object('success', false, 'message', 'Payment already refunded');
  END IF;

  -- Create refund record
  INSERT INTO refunds (
    payment_id, order_id, buyer_id, amount, reason, status
  ) VALUES (
    payment_id_param, payment_record.order_id, payment_record.buyer_id,
    amount_param, reason_param, 'pending'
  ) RETURNING * INTO refund_record;

  -- Update payment status if full refund
  IF amount_param >= payment_record.amount THEN
    UPDATE payments SET status = 'refunded', updated_at = now() WHERE id = payment_id_param;
  END IF;

  -- Update seller balance (subtract refunded amount)
  UPDATE seller_balances
  SET balance = balance - amount_param, updated_at = now()
  WHERE seller_id = (SELECT seller_id FROM orders WHERE id = payment_record.order_id)
    AND currency = payment_record.currency;

  -- Notify buyer
  PERFORM create_notification(
    payment_record.buyer_id,
    'order_update',
    'Refund Processed',
    'Your refund of $' || amount_param || ' has been processed',
    '/orders',
    jsonb_build_object('refund_id', refund_record.id)
  );

  RETURN jsonb_build_object(
    'success', true,
    'refund_id', refund_record.id,
    'amount', refund_record.amount
  );
END;
$$;

-- Function to schedule payouts
CREATE OR REPLACE FUNCTION schedule_payout(
  seller_id_param uuid,
  amount_param numeric,
  currency_param text DEFAULT 'USD',
  scheduled_date_param date DEFAULT CURRENT_DATE + INTERVAL '7 days'
)
RETURNS uuid
LANGUAGE plpgsql
AS $$
DECLARE
  payout_id uuid;
BEGIN
  INSERT INTO payout_schedules (
    seller_id, amount, currency, scheduled_date
  ) VALUES (
    seller_id_param, amount_param, currency_param, scheduled_date_param
  ) RETURNING id INTO payout_id;

  -- Deduct from pending balance
  UPDATE seller_balances
  SET pending_balance = pending_balance - amount_param, updated_at = now()
  WHERE seller_id = seller_id_param AND currency = currency_param;

  RETURN payout_id;
END;
$$;