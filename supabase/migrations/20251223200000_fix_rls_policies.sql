-- ===============================
-- FIX RLS POLICIES - Critical Security Fixes
-- ===============================
-- This migration fixes missing and broken RLS policies
-- Run after 20251210000000_rebuilt_complete_schema.sql

-- ===============================
-- PROFILES - Fix missing policies
-- ===============================
DROP POLICY IF EXISTS "Users can view profiles" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;

CREATE POLICY "Anyone can view profiles" ON profiles
    FOR SELECT USING (true);

CREATE POLICY "Users can update own profile" ON profiles
    FOR UPDATE USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

-- ===============================
-- PRODUCTS - Fix seller insert policy
-- ===============================
DROP POLICY IF EXISTS "Sellers can insert products" ON products;
DROP POLICY IF EXISTS "Sellers can manage their products" ON products;

CREATE POLICY "Sellers can insert products" ON products
    FOR INSERT WITH CHECK (
        auth.uid() = seller_id AND
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() 
            AND role IN ('seller', 'admin')
        )
    );

CREATE POLICY "Sellers can update their products" ON products
    FOR UPDATE USING (auth.uid() = seller_id)
    WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Sellers can delete their products" ON products
    FOR DELETE USING (auth.uid() = seller_id);

CREATE POLICY "Anyone can view active products" ON products
    FOR SELECT USING (status = 'active' OR auth.uid() = seller_id);

-- ===============================
-- CARTS - Enable RLS and add policies
-- ===============================
ALTER TABLE carts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their cart" ON carts;
DROP POLICY IF EXISTS "Users can create their cart" ON carts;
DROP POLICY IF EXISTS "Users can update their cart" ON carts;
DROP POLICY IF EXISTS "Users can delete their cart" ON carts;

CREATE POLICY "Users can view their cart" ON carts
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their cart" ON carts
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their cart" ON carts
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their cart" ON carts
    FOR DELETE USING (auth.uid() = user_id);

-- ===============================
-- CART_ITEMS - Enable RLS and add policies
-- ===============================
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage their cart items" ON cart_items;

CREATE POLICY "Users can view their cart items" ON cart_items
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM carts 
            WHERE carts.id = cart_items.cart_id 
            AND carts.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can add cart items" ON cart_items
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM carts 
            WHERE carts.id = cart_items.cart_id 
            AND carts.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update cart items" ON cart_items
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM carts 
            WHERE carts.id = cart_items.cart_id 
            AND carts.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can remove cart items" ON cart_items
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM carts 
            WHERE carts.id = cart_items.cart_id 
            AND carts.user_id = auth.uid()
        )
    );

-- ===============================
-- ORDERS - Fix buyer/seller policies
-- ===============================
DROP POLICY IF EXISTS "Users can view their orders" ON orders;
DROP POLICY IF EXISTS "Buyers can create orders" ON orders;
DROP POLICY IF EXISTS "Buyers can update their pending orders" ON orders;

CREATE POLICY "Users can view their orders" ON orders
    FOR SELECT USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

CREATE POLICY "Buyers can create orders" ON orders
    FOR INSERT WITH CHECK (auth.uid() = buyer_id);

CREATE POLICY "Buyers can update pending orders" ON orders
    FOR UPDATE USING (
        auth.uid() = buyer_id AND status IN ('pending', 'pending_payment')
    );

CREATE POLICY "Sellers can update order status" ON orders
    FOR UPDATE USING (
        auth.uid() = seller_id AND status NOT IN ('cancelled', 'refunded')
    );

-- ===============================
-- ORDER_ITEMS - Enable RLS and add policies
-- ===============================
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their order items" ON order_items
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM orders 
            WHERE orders.id = order_items.order_id 
            AND (orders.buyer_id = auth.uid() OR orders.seller_id = auth.uid())
        )
    );

CREATE POLICY "System can insert order items" ON order_items
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM orders 
            WHERE orders.id = order_items.order_id 
            AND orders.buyer_id = auth.uid()
        )
    );

-- ===============================
-- PAYMENTS - Enable RLS and add policies
-- ===============================
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their payments" ON payments
    FOR SELECT USING (auth.uid() = buyer_id);

CREATE POLICY "System can create payments" ON payments
    FOR INSERT WITH CHECK (auth.uid() = buyer_id);

-- ===============================
-- REFUNDS - Enable RLS and add policies
-- ===============================
ALTER TABLE refunds ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their refunds" ON refunds
    FOR SELECT USING (auth.uid() = buyer_id);

CREATE POLICY "Users can request refunds" ON refunds
    FOR INSERT WITH CHECK (auth.uid() = buyer_id);

-- ===============================
-- SHIPMENTS - Enable RLS and add policies
-- ===============================
ALTER TABLE shipments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view shipments for their orders" ON shipments
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM orders 
            WHERE orders.id = shipments.order_id 
            AND (orders.buyer_id = auth.uid() OR orders.seller_id = auth.uid())
        )
    );

CREATE POLICY "Sellers can create shipments" ON shipments
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM orders 
            WHERE orders.id = shipments.order_id 
            AND orders.seller_id = auth.uid()
        )
    );

CREATE POLICY "Sellers can update shipments" ON shipments
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM orders 
            WHERE orders.id = shipments.order_id 
            AND orders.seller_id = auth.uid()
        )
    );

-- ===============================
-- FOLLOWS - Fix policies
-- ===============================
DROP POLICY IF EXISTS "Users can see follows" ON follows;
DROP POLICY IF EXISTS "Users can follow others" ON follows;
DROP POLICY IF EXISTS "Users can unfollow" ON follows;

ALTER TABLE follows ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can see follows" ON follows
    FOR SELECT USING (true);

CREATE POLICY "Users can follow others" ON follows
    FOR INSERT WITH CHECK (auth.uid() = follower_id);

CREATE POLICY "Users can unfollow" ON follows
    FOR DELETE USING (auth.uid() = follower_id);

-- ===============================
-- POST_LIKES - Enable RLS
-- ===============================
ALTER TABLE post_likes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view likes" ON post_likes;
DROP POLICY IF EXISTS "Users can manage their likes" ON post_likes;

CREATE POLICY "Anyone can view likes" ON post_likes
    FOR SELECT USING (true);

CREATE POLICY "Users can add likes" ON post_likes
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can remove likes" ON post_likes
    FOR DELETE USING (auth.uid() = user_id);

-- ===============================
-- POST_COMMENTS - Enable RLS
-- ===============================
ALTER TABLE post_comments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view comments" ON post_comments;
DROP POLICY IF EXISTS "Users can add comments" ON post_comments;
DROP POLICY IF EXISTS "Users can update own comments" ON post_comments;
DROP POLICY IF EXISTS "Users can delete own comments" ON post_comments;

CREATE POLICY "Anyone can view comments" ON post_comments
    FOR SELECT USING (true);

CREATE POLICY "Users can add comments" ON post_comments
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own comments" ON post_comments
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own comments" ON post_comments
    FOR DELETE USING (auth.uid() = user_id);

-- ===============================
-- POST_SHARES - Enable RLS
-- ===============================
ALTER TABLE post_shares ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view shares" ON post_shares
    FOR SELECT USING (true);

CREATE POLICY "Users can share posts" ON post_shares
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ===============================
-- AUCTIONS - Fix policies
-- ===============================
ALTER TABLE auctions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view active auctions" ON auctions;
DROP POLICY IF EXISTS "Sellers can manage their auctions" ON auctions;

CREATE POLICY "Anyone can view auctions" ON auctions
    FOR SELECT USING (status IN ('upcoming', 'active', 'ended') OR auth.uid() = seller_id);

CREATE POLICY "Sellers can create auctions" ON auctions
    FOR INSERT WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Sellers can update their auctions" ON auctions
    FOR UPDATE USING (auth.uid() = seller_id);

-- ===============================
-- AUCTION_BIDS - Fix policies
-- ===============================
ALTER TABLE auction_bids ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view bids" ON auction_bids;
DROP POLICY IF EXISTS "Users can place bids" ON auction_bids;

CREATE POLICY "Anyone can view bids" ON auction_bids
    FOR SELECT USING (true);

CREATE POLICY "Users can place bids" ON auction_bids
    FOR INSERT WITH CHECK (
        auth.uid() = bidder_id AND
        EXISTS (
            SELECT 1 FROM auctions 
            WHERE auctions.id = auction_bids.auction_id 
            AND auctions.status = 'active'
            AND auctions.seller_id != auth.uid()
        )
    );

-- ===============================
-- SERVICES - Enable RLS
-- ===============================
ALTER TABLE services ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active services" ON services
    FOR SELECT USING (status = 'active' OR auth.uid() = seller_id);

CREATE POLICY "Sellers can create services" ON services
    FOR INSERT WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Sellers can update their services" ON services
    FOR UPDATE USING (auth.uid() = seller_id);

CREATE POLICY "Sellers can delete their services" ON services
    FOR DELETE USING (auth.uid() = seller_id);

-- ===============================
-- CUSTOM_ORDERS - Enable RLS
-- ===============================
ALTER TABLE custom_orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view open custom orders" ON custom_orders
    FOR SELECT USING (status = 'open' OR auth.uid() = buyer_id);

CREATE POLICY "Buyers can create custom orders" ON custom_orders
    FOR INSERT WITH CHECK (auth.uid() = buyer_id);

CREATE POLICY "Buyers can update their custom orders" ON custom_orders
    FOR UPDATE USING (auth.uid() = buyer_id);

-- ===============================
-- SERVICE_OFFERS - Enable RLS
-- ===============================
ALTER TABLE service_offers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Relevant users can view offers" ON service_offers
    FOR SELECT USING (
        auth.uid() = seller_id OR
        EXISTS (
            SELECT 1 FROM custom_orders 
            WHERE custom_orders.id = service_offers.custom_order_id 
            AND custom_orders.buyer_id = auth.uid()
        )
    );

CREATE POLICY "Sellers can create offers" ON service_offers
    FOR INSERT WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Sellers can update their offers" ON service_offers
    FOR UPDATE USING (auth.uid() = seller_id);

-- ===============================
-- DISCOUNT_CODES - Enable RLS
-- ===============================
ALTER TABLE discount_codes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active discount codes" ON discount_codes
    FOR SELECT USING (is_active = true);

CREATE POLICY "Admins can manage discount codes" ON discount_codes
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE profiles.id = auth.uid() 
            AND profiles.role = 'admin'
        )
    );

-- ===============================
-- USER_DISCOUNT_USAGE - Enable RLS
-- ===============================
ALTER TABLE user_discount_usage ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their discount usage" ON user_discount_usage
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "System can track discount usage" ON user_discount_usage
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ===============================
-- PRODUCT_VARIANTS - Enable RLS
-- ===============================
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view product variants" ON product_variants
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM products 
            WHERE products.id = product_variants.product_id 
            AND (products.status = 'active' OR products.seller_id = auth.uid())
        )
    );

CREATE POLICY "Sellers can manage their product variants" ON product_variants
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM products 
            WHERE products.id = product_variants.product_id 
            AND products.seller_id = auth.uid()
        )
    );

-- ===============================
-- PRODUCT_MEDIA - Enable RLS
-- ===============================
ALTER TABLE product_media ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view product media" ON product_media
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM products 
            WHERE products.id = product_media.product_id 
            AND (products.status = 'active' OR products.seller_id = auth.uid())
        )
    );

CREATE POLICY "Sellers can manage their product media" ON product_media
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM products 
            WHERE products.id = product_media.product_id 
            AND products.seller_id = auth.uid()
        )
    );

-- ===============================
-- CATEGORIES - Enable RLS
-- ===============================
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view categories" ON categories
    FOR SELECT USING (is_active = true);

CREATE POLICY "Admins can manage categories" ON categories
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE profiles.id = auth.uid() 
            AND profiles.role = 'admin'
        )
    );

-- ===============================
-- USER_PREFERENCES - Enable RLS
-- ===============================
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their preferences" ON user_preferences
    FOR ALL USING (auth.uid() = user_id);

-- ===============================
-- NOTIFICATION_PREFERENCES - Enable RLS
-- ===============================
ALTER TABLE notification_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their notification preferences" ON notification_preferences
    FOR ALL USING (auth.uid() = user_id);

-- ===============================
-- Grant execute permissions on functions
-- ===============================
GRANT EXECUTE ON FUNCTION create_notification TO authenticated;
GRANT EXECUTE ON FUNCTION update_category_path TO authenticated;
GRANT EXECUTE ON FUNCTION update_updated_at_column TO authenticated;
