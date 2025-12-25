-- Fix existing shipments table - add missing columns
-- Run this to fix tables that were created without seller_id

-- Add seller_id to shipments if missing
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'shipments' AND column_name = 'seller_id'
    ) THEN
        ALTER TABLE shipments ADD COLUMN seller_id uuid REFERENCES profiles(id) ON DELETE CASCADE;
    END IF;
END $$;

-- Add buyer_id to shipments if missing
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'shipments' AND column_name = 'buyer_id'
    ) THEN
        ALTER TABLE shipments ADD COLUMN buyer_id uuid REFERENCES profiles(id) ON DELETE SET NULL;
    END IF;
END $$;

-- Add carrier_code if missing
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'shipments' AND column_name = 'carrier_code'
    ) THEN
        ALTER TABLE shipments ADD COLUMN carrier_code text;
    END IF;
END $$;

-- Add shipping_method_id if missing
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'shipments' AND column_name = 'shipping_method_id'
    ) THEN
        ALTER TABLE shipments ADD COLUMN shipping_method_id uuid;
    END IF;
END $$;

-- Add shipping_method_name if missing
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'shipments' AND column_name = 'shipping_method_name'
    ) THEN
        ALTER TABLE shipments ADD COLUMN shipping_method_name text;
    END IF;
END $$;

-- Add origin_address if missing
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'shipments' AND column_name = 'origin_address'
    ) THEN
        ALTER TABLE shipments ADD COLUMN origin_address jsonb DEFAULT '{}';
    END IF;
END $$;

-- Add destination_address if missing
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'shipments' AND column_name = 'destination_address'
    ) THEN
        ALTER TABLE shipments ADD COLUMN destination_address jsonb DEFAULT '{}';
    END IF;
END $$;

-- Add package_weight_kg if missing
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'shipments' AND column_name = 'package_weight_kg'
    ) THEN
        ALTER TABLE shipments ADD COLUMN package_weight_kg numeric(10,3);
    END IF;
END $$;

-- Add package_dimensions if missing
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'shipments' AND column_name = 'package_dimensions'
    ) THEN
        ALTER TABLE shipments ADD COLUMN package_dimensions jsonb;
    END IF;
END $$;

-- Add declared_value if missing
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'shipments' AND column_name = 'declared_value'
    ) THEN
        ALTER TABLE shipments ADD COLUMN declared_value numeric(10,2);
    END IF;
END $$;

-- Add shipping_cost if missing
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'shipments' AND column_name = 'shipping_cost'
    ) THEN
        ALTER TABLE shipments ADD COLUMN shipping_cost numeric(10,2) DEFAULT 0;
    END IF;
END $$;

-- Add insurance_cost if missing
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'shipments' AND column_name = 'insurance_cost'
    ) THEN
        ALTER TABLE shipments ADD COLUMN insurance_cost numeric(10,2) DEFAULT 0;
    END IF;
END $$;

-- Add total_cost if missing
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'shipments' AND column_name = 'total_cost'
    ) THEN
        ALTER TABLE shipments ADD COLUMN total_cost numeric(10,2) DEFAULT 0;
    END IF;
END $$;

-- Add estimated_delivery_date if missing
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'shipments' AND column_name = 'estimated_delivery_date'
    ) THEN
        ALTER TABLE shipments ADD COLUMN estimated_delivery_date date;
    END IF;
END $$;

-- Add actual_delivery_date if missing
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'shipments' AND column_name = 'actual_delivery_date'
    ) THEN
        ALTER TABLE shipments ADD COLUMN actual_delivery_date timestamptz;
    END IF;
END $$;

-- Add shipped_at if missing
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'shipments' AND column_name = 'shipped_at'
    ) THEN
        ALTER TABLE shipments ADD COLUMN shipped_at timestamptz;
    END IF;
END $$;

-- Add delivered_at if missing
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'shipments' AND column_name = 'delivered_at'
    ) THEN
        ALTER TABLE shipments ADD COLUMN delivered_at timestamptz;
    END IF;
END $$;

-- Add updated_at if missing
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'shipments' AND column_name = 'updated_at'
    ) THEN
        ALTER TABLE shipments ADD COLUMN updated_at timestamptz DEFAULT now();
    END IF;
END $$;

-- Now create indexes (these will skip if they exist)
CREATE INDEX IF NOT EXISTS idx_shipments_order ON shipments(order_id);
CREATE INDEX IF NOT EXISTS idx_shipments_tracking ON shipments(tracking_number) WHERE tracking_number IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_shipments_status ON shipments(status);

-- Create seller/buyer indexes only if columns exist
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'shipments' AND column_name = 'seller_id'
    ) THEN
        CREATE INDEX IF NOT EXISTS idx_shipments_seller ON shipments(seller_id, created_at DESC);
    END IF;
    
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'shipments' AND column_name = 'buyer_id'
    ) THEN
        CREATE INDEX IF NOT EXISTS idx_shipments_buyer ON shipments(buyer_id, created_at DESC);
    END IF;
END $$;
