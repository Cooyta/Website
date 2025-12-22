-- Auctions and bidding system
CREATE TABLE auctions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE NOT NULL,
  seller_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text,
  starting_price numeric(10,2) NOT NULL,
  current_price numeric(10,2) NOT NULL,
  min_increment numeric(10,2) DEFAULT 1.00,
  reserve_price numeric(10,2),
  start_time timestamptz NOT NULL,
  end_time timestamptz NOT NULL,
  status text DEFAULT 'active' CHECK (status IN ('draft', 'active', 'ended', 'cancelled')),
  winner_id uuid REFERENCES profiles(id),
  final_price numeric(10,2),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(product_id)
);

CREATE TABLE auction_bids (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auction_id uuid REFERENCES auctions(id) ON DELETE CASCADE NOT NULL,
  bidder_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  amount numeric(10,2) NOT NULL,
  is_winning boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  UNIQUE(auction_id, bidder_id, amount)
);

-- Indexes
CREATE INDEX auctions_product_id_idx ON auctions(product_id);
CREATE INDEX auctions_seller_id_idx ON auctions(seller_id);
CREATE INDEX auctions_status_idx ON auctions(status);
CREATE INDEX auctions_end_time_idx ON auctions(end_time);
CREATE INDEX auction_bids_auction_id_idx ON auction_bids(auction_id);
CREATE INDEX auction_bids_bidder_id_idx ON auction_bids(bidder_id);

-- RLS
ALTER TABLE auctions ENABLE ROW LEVEL SECURITY;
ALTER TABLE auction_bids ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Anyone can view active auctions" ON auctions
  FOR SELECT USING (status = 'active' OR status = 'ended');

CREATE POLICY "Sellers can manage their auctions" ON auctions
  FOR ALL USING (auth.uid() = seller_id);

CREATE POLICY "Anyone can view auction bids" ON auction_bids
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can place bids" ON auction_bids
  FOR INSERT WITH CHECK (auth.uid() = bidder_id);

-- Function to place a bid
CREATE OR REPLACE FUNCTION place_auction_bid(
  p_auction_id uuid,
  p_bidder_id uuid,
  p_amount numeric
)
RETURNS jsonb
LANGUAGE plpgsql
AS $$
DECLARE
  auction_record auctions%ROWTYPE;
  min_bid numeric;
  result jsonb;
BEGIN
  -- Get auction details
  SELECT * INTO auction_record
  FROM auctions
  WHERE id = p_auction_id AND status = 'active';

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'message', 'Auction not found or not active');
  END IF;

  -- Check if auction has ended
  IF auction_record.end_time < NOW() THEN
    RETURN jsonb_build_object('success', false, 'message', 'Auction has ended');
  END IF;

  -- Calculate minimum bid
  min_bid := auction_record.current_price + auction_record.min_increment;

  -- Validate bid amount
  IF p_amount < min_bid THEN
    RETURN jsonb_build_object('success', false, 'message', 'Bid must be at least ' || min_bid);
  END IF;

  -- Prevent seller from bidding on own auction
  IF p_bidder_id = auction_record.seller_id THEN
    RETURN jsonb_build_object('success', false, 'message', 'Sellers cannot bid on their own auctions');
  END IF;

  -- Insert bid
  INSERT INTO auction_bids (auction_id, bidder_id, amount)
  VALUES (p_auction_id, p_bidder_id, p_amount);

  -- Update auction current price
  UPDATE auctions
  SET current_price = p_amount,
      updated_at = NOW()
  WHERE id = p_auction_id;

  -- Mark previous winning bids as not winning
  UPDATE auction_bids
  SET is_winning = false
  WHERE auction_id = p_auction_id;

  -- Mark this bid as winning
  UPDATE auction_bids
  SET is_winning = true
  WHERE auction_id = p_auction_id AND bidder_id = p_bidder_id AND amount = p_amount;

  RETURN jsonb_build_object('success', true, 'message', 'Bid placed successfully');
END;
$$;

-- Function to end auction
CREATE OR REPLACE FUNCTION end_auction(p_auction_id uuid)
RETURNS void
LANGUAGE plpgsql
AS $$
DECLARE
  winning_bid auction_bids%ROWTYPE;
BEGIN
  -- Get winning bid
  SELECT * INTO winning_bid
  FROM auction_bids
  WHERE auction_id = p_auction_id
  ORDER BY amount DESC, created_at ASC
  LIMIT 1;

  -- Update auction
  UPDATE auctions
  SET status = 'ended',
      winner_id = winning_bid.bidder_id,
      final_price = winning_bid.amount,
      updated_at = NOW()
  WHERE id = p_auction_id;

  -- Mark winning bid
  UPDATE auction_bids
  SET is_winning = true
  WHERE id = winning_bid.id;
END;
$$;