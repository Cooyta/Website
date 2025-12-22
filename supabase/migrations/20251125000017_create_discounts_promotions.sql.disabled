-- Discounts and promotions system
CREATE TABLE discount_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  description text,
  discount_type text NOT NULL CHECK (discount_type IN ('percentage', 'fixed_amount')),
  discount_value numeric(10,2) NOT NULL,
  min_purchase_amount numeric(10,2) DEFAULT 0,
  max_discount_amount numeric(10,2),
  usage_limit integer,
  usage_count integer DEFAULT 0,
  valid_from timestamptz,
  valid_until timestamptz,
  is_active boolean DEFAULT true,
  applicable_categories text[],
  applicable_products uuid[],
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE user_discount_usage (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  discount_code_id uuid REFERENCES discount_codes(id) ON DELETE CASCADE NOT NULL,
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE,
  discount_amount numeric(10,2) NOT NULL,
  used_at timestamptz DEFAULT now(),
  UNIQUE(user_id, discount_code_id, order_id)
);

-- Indexes
CREATE INDEX discount_codes_code_idx ON discount_codes(code);
CREATE INDEX discount_codes_is_active_idx ON discount_codes(is_active);
CREATE INDEX discount_codes_valid_until_idx ON discount_codes(valid_until);
CREATE INDEX user_discount_usage_user_id_idx ON user_discount_usage(user_id);
CREATE INDEX user_discount_usage_discount_code_id_idx ON user_discount_usage(discount_code_id);

-- RLS
ALTER TABLE discount_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_discount_usage ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Anyone can view active discount codes" ON discount_codes
  FOR SELECT USING (is_active = true AND (valid_from IS NULL OR valid_from <= NOW()) AND (valid_until IS NULL OR valid_until >= NOW()));

CREATE POLICY "Admins can manage discount codes" ON discount_codes
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  );

CREATE POLICY "Users can view their discount usage" ON user_discount_usage
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "System can insert discount usage" ON user_discount_usage
  FOR INSERT WITH CHECK (true);

-- Function to validate and apply discount
CREATE OR REPLACE FUNCTION validate_discount_code(
  p_code text,
  p_user_id uuid,
  p_subtotal numeric
)
RETURNS jsonb
LANGUAGE plpgsql
AS $$
DECLARE
  discount_record discount_codes%ROWTYPE;
  usage_count integer;
  discount_amount numeric := 0;
BEGIN
  -- Get discount code
  SELECT * INTO discount_record
  FROM discount_codes
  WHERE code = p_code AND is_active = true;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('valid', false, 'message', 'Invalid discount code');
  END IF;

  -- Check validity period
  IF discount_record.valid_from IS NOT NULL AND discount_record.valid_from > NOW() THEN
    RETURN jsonb_build_object('valid', false, 'message', 'Discount code not yet valid');
  END IF;

  IF discount_record.valid_until IS NOT NULL AND discount_record.valid_until < NOW() THEN
    RETURN jsonb_build_object('valid', false, 'message', 'Discount code has expired');
  END IF;

  -- Check minimum purchase
  IF p_subtotal < discount_record.min_purchase_amount THEN
    RETURN jsonb_build_object('valid', false, 'message', 'Minimum purchase amount not met');
  END IF;

  -- Check usage limit
  IF discount_record.usage_limit IS NOT NULL THEN
    SELECT COUNT(*) INTO usage_count
    FROM user_discount_usage
    WHERE discount_code_id = discount_record.id;

    IF usage_count >= discount_record.usage_limit THEN
      RETURN jsonb_build_object('valid', false, 'message', 'Discount code usage limit exceeded');
    END IF;
  END IF;

  -- Calculate discount amount
  IF discount_record.discount_type = 'percentage' THEN
    discount_amount := p_subtotal * (discount_record.discount_value / 100);
  ELSE
    discount_amount := discount_record.discount_value;
  END IF;

  -- Apply max discount limit
  IF discount_record.max_discount_amount IS NOT NULL AND discount_amount > discount_record.max_discount_amount THEN
    discount_amount := discount_record.max_discount_amount;
  END IF;

  RETURN jsonb_build_object(
    'valid', true,
    'discount_id', discount_record.id,
    'discount_amount', discount_amount,
    'discount_type', discount_record.discount_type,
    'discount_value', discount_record.discount_value
  );
END;
$$;

-- Insert sample discount codes
INSERT INTO discount_codes (code, description, discount_type, discount_value, min_purchase_amount, valid_until) VALUES
  ('WELCOME10', 'Welcome discount for new users', 'percentage', 10, 25, NOW() + INTERVAL '30 days'),
  ('SAVE20', 'Save 20% on orders over $50', 'percentage', 20, 50, NOW() + INTERVAL '90 days'),
  ('FLAT15', 'Flat $15 off on orders over $100', 'fixed_amount', 15, 100, NOW() + INTERVAL '60 days');