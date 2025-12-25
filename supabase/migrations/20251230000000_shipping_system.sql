-- Shipping System Migration
-- Supports shipping profiles, carriers, tracking, and disputes

-- ============================================================================
-- SHIPPING PROFILES (Seller-defined)
-- ============================================================================

CREATE TABLE IF NOT EXISTS shipping_profiles (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    name text NOT NULL,
    is_default boolean DEFAULT false,
    -- Origin address
    origin_address_line1 text,
    origin_address_line2 text,
    origin_city text,
    origin_state text,
    origin_postal_code text,
    origin_country text DEFAULT 'US',
    -- Handling
    handling_time_days integer DEFAULT 1,
    default_carrier text,
    -- Package presets
    package_presets jsonb DEFAULT '[]',
    -- Default rules
    default_rules jsonb DEFAULT '{}',
    -- Status
    is_active boolean DEFAULT true,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_shipping_profiles_seller ON shipping_profiles(seller_id);

-- ============================================================================
-- SHIPPING METHODS
-- ============================================================================

CREATE TABLE IF NOT EXISTS shipping_methods (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id uuid REFERENCES shipping_profiles(id) ON DELETE CASCADE,
    seller_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
    -- Method type
    method_type text NOT NULL CHECK (method_type IN ('standard', 'express', 'overnight', 'free', 'pickup', 'seller_delivery')),
    name text NOT NULL,
    description text,
    -- Pricing
    price_type text CHECK (price_type IN ('flat', 'calculated', 'free', 'per_item', 'weight_based')) DEFAULT 'flat',
    base_price numeric(10,2) DEFAULT 0,
    price_per_kg numeric(10,2),
    price_per_item numeric(10,2),
    free_above numeric(10,2), -- Free shipping if order above this
    -- Delivery estimates
    min_days integer DEFAULT 3,
    max_days integer DEFAULT 7,
    -- Restrictions
    max_weight_kg numeric(10,2),
    max_dimensions jsonb, -- {length, width, height}
    allowed_countries text[] DEFAULT '{}',
    excluded_countries text[] DEFAULT '{}',
    excluded_regions text[] DEFAULT '{}',
    -- Surcharges
    surcharges jsonb DEFAULT '[]', -- [{name, amount, condition}]
    -- Status
    is_active boolean DEFAULT true,
    display_order integer DEFAULT 0,
    created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_shipping_methods_profile ON shipping_methods(profile_id);
CREATE INDEX IF NOT EXISTS idx_shipping_methods_seller ON shipping_methods(seller_id);

-- ============================================================================
-- CARRIERS (Abstract layer for multiple carriers)
-- ============================================================================

CREATE TABLE IF NOT EXISTS shipping_carriers (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code text NOT NULL UNIQUE, -- 'usps', 'fedex', 'ups', 'dhl', 'mock'
    name text NOT NULL,
    logo_url text,
    website_url text,
    tracking_url_template text, -- e.g., 'https://track.carrier.com/{tracking_number}'
    -- API configuration (encrypted in production)
    api_endpoint text,
    api_credentials jsonb DEFAULT '{}',
    -- Capabilities
    supports_labels boolean DEFAULT true,
    supports_live_rates boolean DEFAULT true,
    supports_tracking boolean DEFAULT true,
    supports_pickup boolean DEFAULT false,
    supports_international boolean DEFAULT true,
    -- Status
    is_active boolean DEFAULT true,
    created_at timestamptz DEFAULT now()
);

-- Insert mock carriers
INSERT INTO shipping_carriers (code, name, tracking_url_template, supports_labels, supports_live_rates, supports_tracking)
VALUES 
    ('mock_standard', 'Mock Standard Shipping', 'https://track.example.com/{tracking_number}', true, true, true),
    ('mock_express', 'Mock Express Shipping', 'https://track.example.com/{tracking_number}', true, true, true),
    ('usps', 'USPS', 'https://tools.usps.com/go/TrackConfirmAction?tLabels={tracking_number}', true, true, true),
    ('fedex', 'FedEx', 'https://www.fedex.com/fedextrack/?trknbr={tracking_number}', true, true, true),
    ('ups', 'UPS', 'https://www.ups.com/track?tracknum={tracking_number}', true, true, true),
    ('dhl', 'DHL', 'https://www.dhl.com/en/express/tracking.html?AWB={tracking_number}', true, true, true)
ON CONFLICT (code) DO NOTHING;

-- ============================================================================
-- SHIPMENTS
-- ============================================================================

CREATE TABLE IF NOT EXISTS shipments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id uuid NOT NULL,
    seller_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
    buyer_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
    -- Carrier & tracking
    carrier_code text,
    tracking_number text,
    label_url text,
    -- Shipping method used
    shipping_method_id uuid,
    shipping_method_name text,
    -- Addresses
    origin_address jsonb DEFAULT '{}',
    destination_address jsonb DEFAULT '{}',
    -- Package details
    package_weight_kg numeric(10,3),
    package_dimensions jsonb, -- {length, width, height, unit}
    declared_value numeric(10,2),
    -- Costs
    shipping_cost numeric(10,2) DEFAULT 0,
    insurance_cost numeric(10,2) DEFAULT 0,
    total_cost numeric(10,2) DEFAULT 0,
    -- Status
    status text DEFAULT 'pending' CHECK (status IN (
        'pending', 'label_created', 'picked_up', 'in_transit', 
        'out_for_delivery', 'delivered', 'delayed', 'failed_attempt',
        'returned', 'cancelled', 'exception'
    )),
    -- Timestamps
    estimated_delivery_date date,
    actual_delivery_date timestamptz,
    shipped_at timestamptz,
    delivered_at timestamptz,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- Create indexes only if the columns exist (handles existing tables)
DO $$
BEGIN
    -- Basic indexes
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_shipments_order') THEN
        CREATE INDEX idx_shipments_order ON shipments(order_id);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_shipments_status') THEN
        CREATE INDEX idx_shipments_status ON shipments(status);
    END IF;
    
    -- Conditional indexes for seller/buyer
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'shipments' AND column_name = 'seller_id') THEN
        IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_shipments_seller') THEN
            CREATE INDEX idx_shipments_seller ON shipments(seller_id, created_at DESC);
        END IF;
    END IF;
    
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'shipments' AND column_name = 'buyer_id') THEN
        IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_shipments_buyer') THEN
            CREATE INDEX idx_shipments_buyer ON shipments(buyer_id, created_at DESC);
        END IF;
    END IF;
    
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'shipments' AND column_name = 'tracking_number') THEN
        IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_shipments_tracking') THEN
            CREATE INDEX idx_shipments_tracking ON shipments(tracking_number) WHERE tracking_number IS NOT NULL;
        END IF;
    END IF;
END $$;

-- ============================================================================
-- TRACKING EVENTS
-- ============================================================================

CREATE TABLE IF NOT EXISTS tracking_events (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    shipment_id uuid REFERENCES shipments(id) ON DELETE CASCADE NOT NULL,
    -- Event details
    status text NOT NULL,
    description text,
    location text,
    location_details jsonb, -- {city, state, country, postal_code}
    -- Source
    source text DEFAULT 'carrier' CHECK (source IN ('carrier', 'seller', 'system')),
    raw_event jsonb,
    -- Timestamps
    event_time timestamptz NOT NULL DEFAULT now(),
    created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_tracking_events_shipment ON tracking_events(shipment_id, event_time DESC);

-- ============================================================================
-- SHIPPING DISPUTES
-- ============================================================================

CREATE TABLE IF NOT EXISTS shipping_disputes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    shipment_id uuid REFERENCES shipments(id) ON DELETE CASCADE NOT NULL,
    order_id uuid NOT NULL,
    buyer_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    seller_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    -- Dispute type
    dispute_type text NOT NULL CHECK (dispute_type IN (
        'not_received', 'damaged', 'wrong_address', 'lost',
        'partial_delivery', 'wrong_item', 'delayed', 'other'
    )),
    -- Details
    description text NOT NULL,
    evidence_urls text[] DEFAULT '{}',
    buyer_photos text[] DEFAULT '{}',
    -- Status & resolution
    status text DEFAULT 'open' CHECK (status IN ('open', 'pending_proof', 'under_review', 'resolved', 'escalated', 'closed')),
    resolution_type text CHECK (resolution_type IN ('refund_full', 'refund_partial', 'reship', 'no_action', 'escalated')),
    resolution_amount numeric(10,2),
    resolution_notes text,
    resolved_by uuid REFERENCES profiles(id),
    resolved_at timestamptz,
    -- Communication
    messages jsonb DEFAULT '[]',
    -- Timestamps
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_shipping_disputes_buyer ON shipping_disputes(buyer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_shipping_disputes_seller ON shipping_disputes(seller_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_shipping_disputes_status ON shipping_disputes(status);

-- ============================================================================
-- SHIPPING RATE CALCULATION FUNCTION
-- ============================================================================

CREATE OR REPLACE FUNCTION calculate_shipping_rate(
    p_seller_id uuid,
    p_destination_country text,
    p_destination_postal_code text,
    p_weight_kg numeric,
    p_order_total numeric
)
RETURNS TABLE (
    method_id uuid,
    method_name text,
    method_type text,
    price numeric,
    min_days integer,
    max_days integer,
    carrier_code text
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        sm.id AS method_id,
        sm.name AS method_name,
        sm.method_type,
        CASE 
            WHEN sm.price_type = 'free' THEN 0::numeric
            WHEN sm.price_type = 'flat' THEN sm.base_price
            WHEN sm.price_type = 'weight_based' THEN sm.base_price + (COALESCE(p_weight_kg, 0) * COALESCE(sm.price_per_kg, 0))
            WHEN sm.method_type = 'free' AND sm.free_above IS NOT NULL AND p_order_total >= sm.free_above THEN 0::numeric
            ELSE sm.base_price
        END AS price,
        sm.min_days,
        sm.max_days,
        sp.default_carrier AS carrier_code
    FROM shipping_methods sm
    JOIN shipping_profiles sp ON sm.profile_id = sp.id
    WHERE 
        sm.seller_id = p_seller_id
        AND sm.is_active = true
        AND (sm.max_weight_kg IS NULL OR COALESCE(p_weight_kg, 0) <= sm.max_weight_kg)
        AND (
            sm.allowed_countries = '{}' 
            OR p_destination_country = ANY(sm.allowed_countries)
        )
        AND NOT (p_destination_country = ANY(sm.excluded_countries))
    ORDER BY price ASC, sm.min_days ASC;
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================================================
-- CREATE SHIPMENT FUNCTION
-- ============================================================================

CREATE OR REPLACE FUNCTION create_shipment(
    p_order_id uuid,
    p_seller_id uuid,
    p_buyer_id uuid,
    p_shipping_method_id uuid,
    p_origin_address jsonb,
    p_destination_address jsonb,
    p_package_weight_kg numeric,
    p_package_dimensions jsonb,
    p_shipping_cost numeric
)
RETURNS jsonb AS $$
DECLARE
    v_shipment shipments%ROWTYPE;
    v_tracking_number text;
    v_method shipping_methods%ROWTYPE;
BEGIN
    -- Get shipping method
    SELECT * INTO v_method FROM shipping_methods WHERE id = p_shipping_method_id;
    
    -- Generate mock tracking number
    v_tracking_number := 'TRK' || UPPER(SUBSTRING(gen_random_uuid()::text, 1, 12));
    
    -- Create shipment
    INSERT INTO shipments (
        order_id, seller_id, buyer_id, shipping_method_id, shipping_method_name,
        carrier_code, tracking_number, origin_address, destination_address,
        package_weight_kg, package_dimensions, shipping_cost, total_cost,
        status, estimated_delivery_date
    ) VALUES (
        p_order_id, p_seller_id, p_buyer_id, p_shipping_method_id, v_method.name,
        'mock_standard', v_tracking_number, p_origin_address, p_destination_address,
        p_package_weight_kg, p_package_dimensions, p_shipping_cost, p_shipping_cost,
        'label_created', CURRENT_DATE + v_method.max_days
    ) RETURNING * INTO v_shipment;
    
    -- Create initial tracking event
    INSERT INTO tracking_events (shipment_id, status, description, source)
    VALUES (v_shipment.id, 'label_created', 'Shipping label created', 'system');
    
    RETURN jsonb_build_object(
        'success', true,
        'shipment_id', v_shipment.id,
        'tracking_number', v_tracking_number
    );
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- UPDATE TRACKING FUNCTION
-- ============================================================================

CREATE OR REPLACE FUNCTION update_shipment_tracking(
    p_shipment_id uuid,
    p_status text,
    p_description text,
    p_location text DEFAULT NULL
)
RETURNS jsonb AS $$
DECLARE
    v_shipment shipments%ROWTYPE;
BEGIN
    -- Update shipment status
    UPDATE shipments SET 
        status = p_status,
        updated_at = now(),
        shipped_at = CASE WHEN p_status = 'picked_up' AND shipped_at IS NULL THEN now() ELSE shipped_at END,
        delivered_at = CASE WHEN p_status = 'delivered' THEN now() ELSE delivered_at END,
        actual_delivery_date = CASE WHEN p_status = 'delivered' THEN now() ELSE actual_delivery_date END
    WHERE id = p_shipment_id
    RETURNING * INTO v_shipment;
    
    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Shipment not found');
    END IF;
    
    -- Create tracking event
    INSERT INTO tracking_events (shipment_id, status, description, location, source)
    VALUES (p_shipment_id, p_status, p_description, p_location, 'system');
    
    -- Create notification for major status changes
    IF p_status IN ('picked_up', 'out_for_delivery', 'delivered', 'delayed', 'exception') THEN
        INSERT INTO notifications (user_id, type, title, message, category, action_url)
        VALUES (
            v_shipment.buyer_id,
            'shipping_update',
            'Shipment Update',
            p_description,
            'purchase',
            '/orders/' || v_shipment.order_id::text
        );
    END IF;
    
    RETURN jsonb_build_object('success', true);
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- RLS POLICIES
-- ============================================================================

ALTER TABLE shipping_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE shipping_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE shipments ENABLE ROW LEVEL SECURITY;
ALTER TABLE tracking_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE shipping_disputes ENABLE ROW LEVEL SECURITY;

-- Shipping profiles
DROP POLICY IF EXISTS "Sellers can manage their shipping profiles" ON shipping_profiles;
CREATE POLICY "Sellers can manage their shipping profiles" ON shipping_profiles
    FOR ALL USING (seller_id = auth.uid());

-- Shipping methods
DROP POLICY IF EXISTS "Sellers can manage their shipping methods" ON shipping_methods;
CREATE POLICY "Sellers can manage their shipping methods" ON shipping_methods
    FOR ALL USING (seller_id = auth.uid());

DROP POLICY IF EXISTS "Anyone can view active shipping methods" ON shipping_methods;
CREATE POLICY "Anyone can view active shipping methods" ON shipping_methods
    FOR SELECT USING (is_active = true);

-- Shipments
DROP POLICY IF EXISTS "Users can view their shipments" ON shipments;
CREATE POLICY "Users can view their shipments" ON shipments
    FOR SELECT USING (seller_id = auth.uid() OR buyer_id = auth.uid());

DROP POLICY IF EXISTS "Sellers can manage their shipments" ON shipments;
CREATE POLICY "Sellers can manage their shipments" ON shipments
    FOR ALL USING (seller_id = auth.uid());

-- Tracking events
DROP POLICY IF EXISTS "Users can view tracking for their shipments" ON tracking_events;
CREATE POLICY "Users can view tracking for their shipments" ON tracking_events
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM shipments WHERE id = tracking_events.shipment_id AND (seller_id = auth.uid() OR buyer_id = auth.uid()))
    );

-- Shipping disputes
DROP POLICY IF EXISTS "Users can view their disputes" ON shipping_disputes;
CREATE POLICY "Users can view their disputes" ON shipping_disputes
    FOR SELECT USING (buyer_id = auth.uid() OR seller_id = auth.uid());

DROP POLICY IF EXISTS "Buyers can create disputes" ON shipping_disputes;
CREATE POLICY "Buyers can create disputes" ON shipping_disputes
    FOR INSERT WITH CHECK (buyer_id = auth.uid());

