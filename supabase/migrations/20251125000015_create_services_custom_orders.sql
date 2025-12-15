-- Services and custom orders system
CREATE TABLE services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  category text,
  starting_price numeric(10,2),
  currency text DEFAULT 'USD',
  delivery_time_days integer,
  revisions_included integer DEFAULT 0,
  features text[],
  images text[],
  status text DEFAULT 'active' CHECK (status IN ('draft', 'active', 'paused', 'inactive')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE custom_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  category text,
  budget_min numeric(10,2),
  budget_max numeric(10,2),
  currency text DEFAULT 'USD',
  deadline date,
  attachments text[],
  status text DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'completed', 'cancelled')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE service_offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  custom_order_id uuid REFERENCES custom_orders(id) ON DELETE CASCADE NOT NULL,
  seller_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  proposed_price numeric(10,2) NOT NULL,
  currency text DEFAULT 'USD',
  delivery_time_days integer NOT NULL,
  description text NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'withdrawn')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Indexes
CREATE INDEX services_seller_id_idx ON services(seller_id);
CREATE INDEX services_category_idx ON services(category);
CREATE INDEX services_status_idx ON services(status);
CREATE INDEX custom_orders_buyer_id_idx ON custom_orders(buyer_id);
CREATE INDEX custom_orders_category_idx ON custom_orders(category);
CREATE INDEX custom_orders_status_idx ON custom_orders(status);
CREATE INDEX service_offers_custom_order_id_idx ON service_offers(custom_order_id);
CREATE INDEX service_offers_seller_id_idx ON service_offers(seller_id);

-- RLS
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE custom_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_offers ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Anyone can view active services" ON services
  FOR SELECT USING (status = 'active');

CREATE POLICY "Sellers can manage their services" ON services
  FOR ALL USING (auth.uid() = seller_id);

CREATE POLICY "Anyone can view custom orders" ON custom_orders
  FOR SELECT USING (true);

CREATE POLICY "Users can manage their custom orders" ON custom_orders
  FOR ALL USING (auth.uid() = buyer_id);

CREATE POLICY "Sellers can view offers on custom orders" ON service_offers
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM custom_orders
      WHERE custom_orders.id = service_offers.custom_order_id
    )
  );

CREATE POLICY "Sellers can create offers" ON service_offers
  FOR INSERT WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Sellers can update their offers" ON service_offers
  FOR UPDATE USING (auth.uid() = seller_id);