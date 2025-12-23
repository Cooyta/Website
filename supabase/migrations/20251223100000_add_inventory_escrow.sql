-- ===============================
-- PHASE 2: INVENTORY RESERVATIONS & ESCROW SYSTEM
-- ===============================

-- Add product slugs for SEO-friendly URLs
ALTER TABLE products ADD COLUMN IF NOT EXISTS slug text UNIQUE;
CREATE INDEX IF NOT EXISTS products_slug_idx ON products(slug);

-- Function to generate slug from title
CREATE OR REPLACE FUNCTION generate_product_slug(title text, product_id uuid)
RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
    base_slug text;
    final_slug text;
    counter integer := 0;
BEGIN
    -- Generate base slug from title
    base_slug := lower(regexp_replace(title, '[^a-zA-Z0-9]+', '-', 'g'));
    base_slug := trim(both '-' from base_slug);
    final_slug := base_slug;
    
    -- Check for uniqueness and add suffix if needed
    WHILE EXISTS (SELECT 1 FROM products WHERE slug = final_slug AND id != product_id) LOOP
        counter := counter + 1;
        final_slug := base_slug || '-' || counter::text;
    END LOOP;
    
    RETURN final_slug;
END;
$$;

-- Trigger to auto-generate slug on insert
CREATE OR REPLACE FUNCTION set_product_slug()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    IF NEW.slug IS NULL OR NEW.slug = '' THEN
        NEW.slug := generate_product_slug(NEW.title, COALESCE(NEW.id, gen_random_uuid()));
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_set_product_slug ON products;
CREATE TRIGGER trigger_set_product_slug
    BEFORE INSERT OR UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION set_product_slug();

-- ===============================
-- INVENTORY RESERVATIONS
-- ===============================

-- Table to hold inventory during checkout
CREATE TABLE IF NOT EXISTS inventory_reservations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id uuid REFERENCES products(id) ON DELETE CASCADE NOT NULL,
    variant_id uuid REFERENCES product_variants(id) ON DELETE CASCADE,
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    quantity integer NOT NULL CHECK (quantity > 0),
    cart_id uuid REFERENCES carts(id) ON DELETE CASCADE,
    expires_at timestamptz NOT NULL DEFAULT (now() + interval '15 minutes'),
    status text CHECK (status IN ('active', 'converted', 'expired', 'released')) DEFAULT 'active',
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- Indexes for reservations
CREATE INDEX IF NOT EXISTS inventory_reservations_product_id_idx ON inventory_reservations(product_id);
CREATE INDEX IF NOT EXISTS inventory_reservations_user_id_idx ON inventory_reservations(user_id);
CREATE INDEX IF NOT EXISTS inventory_reservations_expires_at_idx ON inventory_reservations(expires_at);
CREATE INDEX IF NOT EXISTS inventory_reservations_status_idx ON inventory_reservations(status);

-- Prevent duplicate active reservations
CREATE UNIQUE INDEX IF NOT EXISTS inventory_reservations_unique_active 
    ON inventory_reservations(product_id, variant_id, user_id) 
    WHERE status = 'active';

-- RLS for reservations
ALTER TABLE inventory_reservations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own reservations" ON inventory_reservations 
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own reservations" ON inventory_reservations 
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own reservations" ON inventory_reservations 
    FOR UPDATE USING (auth.uid() = user_id);

-- ===============================
-- ESCROW SYSTEM
-- ===============================

-- Add escrow columns to payments
ALTER TABLE payments ADD COLUMN IF NOT EXISTS escrow_status text 
    CHECK (escrow_status IN ('pending', 'held', 'released', 'refunded', 'disputed')) 
    DEFAULT 'pending';
ALTER TABLE payments ADD COLUMN IF NOT EXISTS escrow_released_at timestamptz;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS escrow_held_at timestamptz;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS release_scheduled_at timestamptz;

-- ===============================
-- FUNCTIONS FOR INVENTORY MANAGEMENT
-- ===============================

-- Function to reserve inventory
CREATE OR REPLACE FUNCTION reserve_inventory(
    p_product_id uuid,
    p_variant_id uuid,
    p_user_id uuid,
    p_quantity integer,
    p_cart_id uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_available_stock integer;
    v_reserved_stock integer;
    v_net_available integer;
    v_reservation_id uuid;
BEGIN
    -- Get current stock
    IF p_variant_id IS NOT NULL THEN
        SELECT stock_quantity INTO v_available_stock
        FROM product_variants
        WHERE id = p_variant_id;
    ELSE
        SELECT stock_quantity INTO v_available_stock
        FROM products
        WHERE id = p_product_id;
    END IF;
    
    -- Get currently reserved stock
    SELECT COALESCE(SUM(quantity), 0) INTO v_reserved_stock
    FROM inventory_reservations
    WHERE product_id = p_product_id
      AND (p_variant_id IS NULL OR variant_id = p_variant_id)
      AND status = 'active'
      AND expires_at > now()
      AND user_id != p_user_id;  -- Don't count user's own reservations
    
    v_net_available := v_available_stock - v_reserved_stock;
    
    -- Check if enough stock available
    IF v_net_available < p_quantity THEN
        RETURN jsonb_build_object(
            'success', false,
            'error', 'Insufficient stock',
            'available', v_net_available,
            'requested', p_quantity
        );
    END IF;
    
    -- Create or update reservation
    INSERT INTO inventory_reservations (product_id, variant_id, user_id, quantity, cart_id)
    VALUES (p_product_id, p_variant_id, p_user_id, p_quantity, p_cart_id)
    ON CONFLICT (product_id, variant_id, user_id) WHERE status = 'active'
    DO UPDATE SET 
        quantity = EXCLUDED.quantity,
        expires_at = now() + interval '15 minutes',
        updated_at = now()
    RETURNING id INTO v_reservation_id;
    
    RETURN jsonb_build_object(
        'success', true,
        'reservation_id', v_reservation_id,
        'quantity', p_quantity,
        'expires_at', now() + interval '15 minutes'
    );
END;
$$;

-- Function to release reservation
CREATE OR REPLACE FUNCTION release_reservation(p_reservation_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    UPDATE inventory_reservations
    SET status = 'released', updated_at = now()
    WHERE id = p_reservation_id
      AND auth.uid() = user_id
      AND status = 'active';
    
    RETURN FOUND;
END;
$$;

-- Function to convert reservation to order (mark as converted)
CREATE OR REPLACE FUNCTION convert_reservation(p_reservation_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_reservation inventory_reservations%ROWTYPE;
BEGIN
    -- Get and lock the reservation
    SELECT * INTO v_reservation
    FROM inventory_reservations
    WHERE id = p_reservation_id
      AND status = 'active'
    FOR UPDATE;
    
    IF NOT FOUND THEN
        RETURN false;
    END IF;
    
    -- Update product/variant stock
    IF v_reservation.variant_id IS NOT NULL THEN
        UPDATE product_variants
        SET stock_quantity = stock_quantity - v_reservation.quantity
        WHERE id = v_reservation.variant_id
          AND stock_quantity >= v_reservation.quantity;
    ELSE
        UPDATE products
        SET stock_quantity = stock_quantity - v_reservation.quantity
        WHERE id = v_reservation.product_id
          AND stock_quantity >= v_reservation.quantity;
    END IF;
    
    IF NOT FOUND THEN
        RETURN false;
    END IF;
    
    -- Mark reservation as converted
    UPDATE inventory_reservations
    SET status = 'converted', updated_at = now()
    WHERE id = p_reservation_id;
    
    RETURN true;
END;
$$;

-- Function to cleanup expired reservations (run via cron)
CREATE OR REPLACE FUNCTION cleanup_expired_reservations()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_count integer;
BEGIN
    UPDATE inventory_reservations
    SET status = 'expired', updated_at = now()
    WHERE status = 'active'
      AND expires_at <= now();
    
    GET DIAGNOSTICS v_count = ROW_COUNT;
    RETURN v_count;
END;
$$;

-- ===============================
-- ESCROW FUNCTIONS
-- ===============================

-- Function to hold payment in escrow
CREATE OR REPLACE FUNCTION hold_payment_escrow(p_payment_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    UPDATE payments
    SET escrow_status = 'held',
        escrow_held_at = now(),
        -- Auto-release after 14 days if not disputed
        release_scheduled_at = now() + interval '14 days',
        updated_at = now()
    WHERE id = p_payment_id
      AND status = 'succeeded'
      AND escrow_status = 'pending';
    
    RETURN FOUND;
END;
$$;

-- Function to release escrow (called when order delivered or auto-release)
CREATE OR REPLACE FUNCTION release_escrow(p_payment_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_payment payments%ROWTYPE;
BEGIN
    SELECT * INTO v_payment
    FROM payments
    WHERE id = p_payment_id
      AND escrow_status = 'held'
    FOR UPDATE;
    
    IF NOT FOUND THEN
        RETURN false;
    END IF;
    
    -- Update payment escrow status
    UPDATE payments
    SET escrow_status = 'released',
        escrow_released_at = now(),
        updated_at = now()
    WHERE id = p_payment_id;
    
    -- Update seller balance
    UPDATE seller_balances
    SET available_balance = available_balance + v_payment.amount,
        pending_balance = pending_balance - v_payment.amount,
        updated_at = now()
    WHERE seller_id = (
        SELECT seller_id FROM orders WHERE id = v_payment.order_id
    );
    
    RETURN true;
END;
$$;

-- ===============================
-- SAVED SEARCHES FOR ALERTS
-- ===============================

CREATE TABLE IF NOT EXISTS saved_searches (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    name text,
    query text NOT NULL,
    filters jsonb DEFAULT '{}',
    category_path ltree,
    notify_on_new boolean DEFAULT true,
    notify_on_price_drop boolean DEFAULT false,
    email_notifications boolean DEFAULT true,
    last_notified_at timestamptz,
    match_count integer DEFAULT 0,
    is_active boolean DEFAULT true,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS saved_searches_user_id_idx ON saved_searches(user_id);
CREATE INDEX IF NOT EXISTS saved_searches_category_path_idx ON saved_searches USING gist(category_path);

ALTER TABLE saved_searches ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their saved searches" ON saved_searches 
    FOR ALL USING (auth.uid() = user_id);

-- ===============================
-- TRIGGER FOR UPDATED_AT
-- ===============================

CREATE TRIGGER update_inventory_reservations_updated_at 
    BEFORE UPDATE ON inventory_reservations 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_saved_searches_updated_at 
    BEFORE UPDATE ON saved_searches 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ===============================
-- SELLER BALANCES TABLE (if not exists)
-- ===============================

CREATE TABLE IF NOT EXISTS seller_balances (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL UNIQUE,
    available_balance numeric(12,2) DEFAULT 0 CHECK (available_balance >= 0),
    pending_balance numeric(12,2) DEFAULT 0 CHECK (pending_balance >= 0),
    total_earned numeric(12,2) DEFAULT 0,
    total_withdrawn numeric(12,2) DEFAULT 0,
    currency text DEFAULT 'USD',
    last_payout_at timestamptz,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS seller_balances_seller_id_idx ON seller_balances(seller_id);

ALTER TABLE seller_balances ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Sellers can view their own balance" ON seller_balances 
    FOR SELECT USING (auth.uid() = seller_id);

CREATE TRIGGER update_seller_balances_updated_at 
    BEFORE UPDATE ON seller_balances 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
