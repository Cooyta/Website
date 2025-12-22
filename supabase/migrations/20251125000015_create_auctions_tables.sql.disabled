-- Auctions and bidding system tables

-- Auctions table
CREATE TABLE auctions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE NOT NULL,
  seller_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  start_price numeric(10,2) NOT NULL CHECK (start_price > 0),
  current_price numeric(10,2) NOT NULL CHECK (current_price >= start_price),
  min_increment numeric(10,2) NOT NULL CHECK (min_increment > 0),
  start_time timestamptz NOT NULL,
  end_time timestamptz NOT NULL CHECK (end_time > start_time),
  status text NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'active', 'completed', 'canceled')),
  winner_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- Auction bids table
CREATE TABLE auction_bids (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auction_id uuid REFERENCES auctions(id) ON DELETE CASCADE NOT NULL,
  bidder_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  amount numeric(10,2) NOT NULL CHECK (amount > 0),
  created_at timestamptz DEFAULT now(),
  UNIQUE(auction_id, bidder_id, amount) -- Prevent duplicate bids
);

-- Indexes
CREATE INDEX auctions_product_id_idx ON auctions(product_id);
CREATE INDEX auctions_seller_id_idx ON auctions(seller_id);
CREATE INDEX auctions_status_idx ON auctions(status);
CREATE INDEX auctions_end_time_idx ON auctions(end_time);
CREATE INDEX auctions_winner_id_idx ON auctions(winner_id);
CREATE INDEX auction_bids_auction_id_idx ON auction_bids(auction_id);
CREATE INDEX auction_bids_bidder_id_idx ON auction_bids(bidder_id);
CREATE INDEX auction_bids_created_at_idx ON auction_bids(created_at DESC);

-- Enable RLS
ALTER TABLE auctions ENABLE ROW LEVEL SECURITY;
ALTER TABLE auction_bids ENABLE ROW LEVEL SECURITY;

-- RLS Policies for auctions
CREATE POLICY "Anyone can view auctions" ON auctions
  FOR SELECT USING (true);

CREATE POLICY "Sellers can create auctions for their products" ON auctions
  FOR INSERT WITH CHECK (
    seller_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM products
      WHERE id = product_id AND seller_id = auth.uid()
    )
  );

CREATE POLICY "Sellers can update their own auctions" ON auctions
  FOR UPDATE USING (seller_id = auth.uid());

-- RLS Policies for auction_bids
CREATE POLICY "Users can view bids on auctions" ON auction_bids
  FOR SELECT USING (
    bidder_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM auctions a
      WHERE a.id = auction_bids.auction_id
      AND a.status = 'completed'
    )
  );

CREATE POLICY "Users can place bids on active auctions" ON auction_bids
  FOR INSERT WITH CHECK (
    bidder_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM auctions a
      WHERE a.id = auction_bids.auction_id
      AND a.status = 'active'
      AND a.seller_id != auth.uid() -- Seller cannot bid
      AND a.end_time > now()
    )
  );

-- Function to place a bid
CREATE OR REPLACE FUNCTION place_bid(
  auction_id_param uuid,
  bid_amount numeric
)
RETURNS jsonb
LANGUAGE plpgsql
AS $$
DECLARE
  auction_record auctions%ROWTYPE;
  min_required numeric;
  result jsonb;
BEGIN
  -- Get auction details
  SELECT * INTO auction_record FROM auctions WHERE id = auction_id_param;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'message', 'Auction not found');
  END IF;

  -- Check if auction is active
  IF auction_record.status != 'active' THEN
    RETURN jsonb_build_object('success', false, 'message', 'Auction is not active');
  END IF;

  -- Check if auction has ended
  IF auction_record.end_time <= now() THEN
    RETURN jsonb_build_object('success', false, 'message', 'Auction has ended');
  END IF;

  -- Check if bidder is seller
  IF auction_record.seller_id = auth.uid() THEN
    RETURN jsonb_build_object('success', false, 'message', 'Seller cannot bid on own auction');
  END IF;

  -- Calculate minimum required bid
  min_required := auction_record.current_price + auction_record.min_increment;

  IF bid_amount < min_required THEN
    RETURN jsonb_build_object('success', false, 'message', 'Bid must be at least ' || min_required);
  END IF;

  -- Insert bid
  INSERT INTO auction_bids (auction_id, bidder_id, amount)
  VALUES (auction_id_param, auth.uid(), bid_amount);

  -- Update current price
  UPDATE auctions
  SET current_price = bid_amount
  WHERE id = auction_id_param;

  -- Notify previous highest bidder if exists
  PERFORM create_notification(
    (SELECT bidder_id FROM auction_bids
     WHERE auction_id = auction_id_param AND bidder_id != auth.uid()
     ORDER BY amount DESC, created_at DESC LIMIT 1),
    'auction',
    'Outbid',
    'You have been outbid on ' || (SELECT title FROM products WHERE id = auction_record.product_id),
    '/auctions/' || auction_id_param::text,
    jsonb_build_object('auction_id', auction_id_param)
  );

  RETURN jsonb_build_object('success', true, 'message', 'Bid placed successfully');
END;
$$;

-- Function to complete auction and select winner
CREATE OR REPLACE FUNCTION complete_auction(auction_id_param uuid)
RETURNS void
LANGUAGE plpgsql
AS $$
DECLARE
  auction_record auctions%ROWTYPE;
  winner_bid auction_bids%ROWTYPE;
BEGIN
  -- Get auction
  SELECT * INTO auction_record FROM auctions WHERE id = auction_id_param;
  IF NOT FOUND OR auction_record.status != 'active' THEN
    RETURN;
  END IF;

  -- Get highest bid
  SELECT * INTO winner_bid
  FROM auction_bids
  WHERE auction_id = auction_id_param
  ORDER BY amount DESC, created_at ASC
  LIMIT 1;

  IF FOUND THEN
    -- Update auction
    UPDATE auctions
    SET status = 'completed', winner_id = winner_bid.bidder_id
    WHERE id = auction_id_param;

    -- Create order for winner (assuming order creation logic exists)
    -- This would integrate with the orders system
    -- For now, just notify
    PERFORM create_notification(
      winner_bid.bidder_id,
      'auction',
      'Auction Won!',
      'You won the auction for ' || (SELECT title FROM products WHERE id = auction_record.product_id),
      '/orders', -- Link to orders
      jsonb_build_object('auction_id', auction_id_param, 'order_type', 'auction')
    );

    PERFORM create_notification(
      auction_record.seller_id,
      'auction',
      'Auction Completed',
      'Your auction for ' || (SELECT title FROM products WHERE id = auction_record.product_id) || ' has ended',
      '/seller/dashboard',
      jsonb_build_object('auction_id', auction_id_param)
    );
  ELSE
    -- No bids, mark as completed without winner
    UPDATE auctions SET status = 'completed' WHERE id = auction_id_param;
  END IF;
END;
$$;

-- Function to start auctions when start_time is reached
CREATE OR REPLACE FUNCTION start_auctions()
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE auctions
  SET status = 'active'
  WHERE status = 'upcoming' AND start_time <= now();
END;
$$;

-- Function to complete expired auctions
CREATE OR REPLACE FUNCTION complete_expired_auctions()
RETURNS void
LANGUAGE plpgsql
AS $$
DECLARE
  auction_id uuid;
BEGIN
  FOR auction_id IN
    SELECT id FROM auctions
    WHERE status = 'active' AND end_time <= now()
  LOOP
    PERFORM complete_auction(auction_id);
  END LOOP;
END;
$$;