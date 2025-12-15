-- Services marketplace tables

-- Services table
CREATE TABLE services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  price numeric(10,2) NOT NULL CHECK (price > 0),
  images text[] DEFAULT '{}',
  tags text[] DEFAULT '{}',
  delivery_time_days integer NOT NULL CHECK (delivery_time_days > 0),
  revision_count integer DEFAULT 0 CHECK (revision_count >= 0),
  category_path text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Service requests table
CREATE TABLE service_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  service_id uuid REFERENCES services(id) ON DELETE SET NULL,
  description text NOT NULL,
  budget numeric(10,2) CHECK (budget > 0),
  deadline timestamptz,
  attachments text[] DEFAULT '{}',
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'pending', 'accepted', 'rejected', 'completed')),
  created_at timestamptz DEFAULT now()
);

-- Service offers table
CREATE TABLE service_offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid REFERENCES service_requests(id) ON DELETE CASCADE NOT NULL,
  seller_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  price_offer numeric(10,2) NOT NULL CHECK (price_offer > 0),
  delivery_days integer NOT NULL CHECK (delivery_days > 0),
  message text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(request_id, seller_id) -- One offer per seller per request
);

-- Indexes
CREATE INDEX services_seller_id_idx ON services(seller_id);
CREATE INDEX services_tags_idx ON services USING GIN (tags);
CREATE INDEX services_category_path_idx ON services USING GIN (category_path);
CREATE INDEX services_created_at_idx ON services(created_at DESC);

CREATE INDEX service_requests_buyer_id_idx ON service_requests(buyer_id);
CREATE INDEX service_requests_service_id_idx ON service_requests(service_id);
CREATE INDEX service_requests_status_idx ON service_requests(status);
CREATE INDEX service_requests_created_at_idx ON service_requests(created_at DESC);

CREATE INDEX service_offers_request_id_idx ON service_offers(request_id);
CREATE INDEX service_offers_seller_id_idx ON service_offers(seller_id);
CREATE INDEX service_offers_created_at_idx ON service_offers(created_at DESC);

-- Enable RLS
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_offers ENABLE ROW LEVEL SECURITY;

-- RLS Policies for services
CREATE POLICY "Anyone can view services" ON services
  FOR SELECT USING (true);

CREATE POLICY "Sellers can create services" ON services
  FOR INSERT WITH CHECK (seller_id = auth.uid());

CREATE POLICY "Sellers can update their own services" ON services
  FOR UPDATE USING (seller_id = auth.uid());

CREATE POLICY "Sellers can delete their own services" ON services
  FOR DELETE USING (seller_id = auth.uid());

-- RLS Policies for service_requests
CREATE POLICY "Buyers can view their own requests" ON service_requests
  FOR SELECT USING (buyer_id = auth.uid());

CREATE POLICY "Buyers can create requests" ON service_requests
  FOR INSERT WITH CHECK (buyer_id = auth.uid());

CREATE POLICY "Buyers can update their own requests" ON service_requests
  FOR UPDATE USING (buyer_id = auth.uid());

-- RLS Policies for service_offers
CREATE POLICY "Buyers can view offers on their requests" ON service_offers
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM service_requests sr
      WHERE sr.id = service_offers.request_id
      AND sr.buyer_id = auth.uid()
    )
  );

CREATE POLICY "Sellers can view their own offers" ON service_offers
  FOR SELECT USING (seller_id = auth.uid());

CREATE POLICY "Sellers can create offers" ON service_offers
  FOR INSERT WITH CHECK (seller_id = auth.uid());

CREATE POLICY "Sellers can update their own offers" ON service_offers
  FOR UPDATE USING (seller_id = auth.uid());

-- Function to create a service request
CREATE OR REPLACE FUNCTION create_service_request(
  service_id_param uuid DEFAULT NULL,
  description_param text,
  budget_param numeric DEFAULT NULL,
  deadline_param timestamptz DEFAULT NULL,
  attachments_param text[] DEFAULT '{}'
)
RETURNS uuid
LANGUAGE plpgsql
AS $$
DECLARE
  request_id uuid;
BEGIN
  -- Validate deadline is in future if provided
  IF deadline_param IS NOT NULL AND deadline_param <= now() THEN
    RAISE EXCEPTION 'Deadline must be in the future';
  END IF;

  INSERT INTO service_requests (
    buyer_id, service_id, description, budget, deadline, attachments
  ) VALUES (
    auth.uid(), service_id_param, description_param, budget_param, deadline_param, attachments_param
  ) RETURNING id INTO request_id;

  -- Notify relevant sellers
  IF service_id_param IS NOT NULL THEN
    -- Notify the specific service seller
    PERFORM create_notification(
      (SELECT seller_id FROM services WHERE id = service_id_param),
      'service',
      'New Service Request',
      'Someone requested your service: ' || description_param,
      '/service-requests',
      jsonb_build_object('request_id', request_id, 'service_id', service_id_param)
    );
  ELSE
    -- For general requests, could notify multiple sellers based on tags/categories
    -- For now, just create the request
    NULL;
  END IF;

  RETURN request_id;
END;
$$;

-- Function to submit an offer
CREATE OR REPLACE FUNCTION submit_service_offer(
  request_id_param uuid,
  price_offer_param numeric,
  delivery_days_param integer,
  message_param text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
AS $$
DECLARE
  offer_id uuid;
  buyer_id_var uuid;
BEGIN
  -- Get buyer_id for notification
  SELECT buyer_id INTO buyer_id_var FROM service_requests WHERE id = request_id_param;

  IF buyer_id_var IS NULL THEN
    RAISE EXCEPTION 'Service request not found';
  END IF;

  -- Check if seller already submitted an offer
  IF EXISTS (
    SELECT 1 FROM service_offers
    WHERE request_id = request_id_param AND seller_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'You have already submitted an offer for this request';
  END IF;

  INSERT INTO service_offers (
    request_id, seller_id, price_offer, delivery_days, message
  ) VALUES (
    request_id_param, auth.uid(), price_offer_param, delivery_days_param, message_param
  ) RETURNING id INTO offer_id;

  -- Notify buyer
  PERFORM create_notification(
    buyer_id_var,
    'service',
    'New Service Offer',
    'You received a new offer for your service request',
    '/service-requests/' || request_id_param::text,
    jsonb_build_object('request_id', request_id_param, 'offer_id', offer_id)
  );

  RETURN offer_id;
END;
$$;

-- Function to accept an offer
CREATE OR REPLACE FUNCTION accept_service_offer(offer_id_param uuid)
RETURNS void
LANGUAGE plpgsql
AS $$
DECLARE
  request_record service_requests%ROWTYPE;
  offer_record service_offers%ROWTYPE;
BEGIN
  -- Get offer and request details
  SELECT * INTO offer_record FROM service_offers WHERE id = offer_id_param;
  IF offer_record IS NULL THEN
    RAISE EXCEPTION 'Offer not found';
  END IF;

  SELECT * INTO request_record FROM service_requests WHERE id = offer_record.request_id;
  IF request_record IS NULL THEN
    RAISE EXCEPTION 'Service request not found';
  END IF;

  -- Check if buyer owns the request
  IF request_record.buyer_id != auth.uid() THEN
    RAISE EXCEPTION 'You can only accept offers on your own requests';
  END IF;

  -- Check if request is still open
  IF request_record.status != 'open' THEN
    RAISE EXCEPTION 'This request is no longer accepting offers';
  END IF;

  -- Update request status
  UPDATE service_requests SET status = 'accepted' WHERE id = request_record.id;

  -- Reject other offers
  UPDATE service_offers
  SET message = message || ' (Rejected - another offer was accepted)'
  WHERE request_id = request_record.id AND id != offer_id_param;

  -- Notify seller
  PERFORM create_notification(
    offer_record.seller_id,
    'service',
    'Offer Accepted!',
    'Your offer has been accepted. Please start working on the project.',
    '/service-requests/' || request_record.id::text,
    jsonb_build_object('request_id', request_record.id, 'offer_id', offer_id_param)
  );

  -- Here you would typically create an order record
  -- For now, just update status
END;
$$;

-- Function to mark service as completed
CREATE OR REPLACE FUNCTION complete_service_request(request_id_param uuid)
RETURNS void
LANGUAGE plpgsql
AS $$
DECLARE
  request_record service_requests%ROWTYPE;
BEGIN
  SELECT * INTO request_record FROM service_requests WHERE id = request_id_param;

  IF request_record.buyer_id != auth.uid() THEN
    RAISE EXCEPTION 'You can only complete your own requests';
  END IF;

  IF request_record.status != 'accepted' THEN
    RAISE EXCEPTION 'Request must be accepted before completion';
  END IF;

  UPDATE service_requests SET status = 'completed' WHERE id = request_id_param;

  -- Notify seller
  PERFORM create_notification(
    (SELECT seller_id FROM service_offers WHERE request_id = request_id_param AND id IN (
      SELECT id FROM service_offers WHERE request_id = request_id_param ORDER BY created_at LIMIT 1
    )),
    'service',
    'Service Completed',
    'The buyer has marked the service as completed',
    '/service-requests/' || request_id_param::text,
    jsonb_build_object('request_id', request_id_param)
  );
END;
$$;