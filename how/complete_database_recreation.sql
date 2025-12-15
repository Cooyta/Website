-- ===============================
-- COMPLETE DATABASE RECREATION SCRIPT
-- ===============================
-- This script drops all existing tables and recreates the complete Bor marketplace database from scratch
-- Execute this in Supabase SQL Editor

-- ===============================
-- STEP 1: DROP ALL EXISTING TABLES
-- ===============================
DROP VIEW IF EXISTS users_profile CASCADE;
DROP TABLE IF EXISTS story_replies CASCADE;
DROP TABLE IF EXISTS story_likes CASCADE;
DROP TABLE IF EXISTS story_views CASCADE;
DROP TABLE IF EXISTS stories CASCADE;
DROP TABLE IF EXISTS event_attendees CASCADE;
DROP TABLE IF EXISTS group_events CASCADE;
DROP TABLE IF EXISTS group_members CASCADE;
DROP TABLE IF EXISTS groups CASCADE;
DROP TABLE IF EXISTS disputes CASCADE;
DROP TABLE IF EXISTS refunds CASCADE;
DROP TABLE IF EXISTS shipments CASCADE;
DROP TABLE IF EXISTS payments CASCADE;
DROP TABLE IF EXISTS order_items CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS service_offers CASCADE;
DROP TABLE IF EXISTS custom_orders CASCADE;
DROP TABLE IF EXISTS services CASCADE;
DROP TABLE IF EXISTS auction_bids CASCADE;
DROP TABLE IF EXISTS auctions CASCADE;
DROP TABLE IF EXISTS user_discount_usage CASCADE;
DROP TABLE IF EXISTS discount_codes CASCADE;
DROP TABLE IF EXISTS review_votes CASCADE;
DROP TABLE IF EXISTS review_responses CASCADE;
DROP TABLE IF EXISTS reviews CASCADE;
DROP TABLE IF EXISTS messages CASCADE;
DROP TABLE IF EXISTS conversation_participants CASCADE;
DROP TABLE IF EXISTS conversations CASCADE;
DROP TABLE IF EXISTS post_shares CASCADE;
DROP TABLE IF EXISTS post_likes CASCADE;
DROP TABLE IF EXISTS post_comments CASCADE;
DROP TABLE IF EXISTS post_product_tags CASCADE;
DROP TABLE IF EXISTS posts CASCADE;
DROP TABLE IF EXISTS follows CASCADE;
DROP TABLE IF EXISTS likes CASCADE;
DROP TABLE IF EXISTS wishlist CASCADE;
DROP TABLE IF EXISTS cart_items CASCADE;
DROP TABLE IF EXISTS carts CASCADE;
DROP TABLE IF EXISTS product_media CASCADE;
DROP TABLE IF EXISTS product_variants CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS categories CASCADE;
DROP TABLE IF EXISTS notification_preferences CASCADE;
DROP TABLE IF EXISTS user_preferences CASCADE;
DROP TABLE IF EXISTS content_reports CASCADE;
DROP TABLE IF EXISTS admin_actions CASCADE;
DROP TABLE IF EXISTS user_2fa CASCADE;
DROP TABLE IF EXISTS product_stats CASCADE;
DROP TABLE IF EXISTS seller_stats CASCADE;
DROP TABLE IF EXISTS daily_stats CASCADE;
DROP TABLE IF EXISTS trending_scores CASCADE;
DROP TABLE IF EXISTS search_queries CASCADE;
DROP TABLE IF EXISTS recommendations CASCADE;
DROP TABLE IF EXISTS user_interactions CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;
DROP TABLE IF EXISTS accounts CASCADE;
DROP TABLE IF EXISTS avatars CASCADE;
DROP TABLE IF EXISTS activity_log CASCADE;

-- ===============================
-- STEP 2: ENABLE EXTENSIONS
-- ===============================
CREATE EXTENSION IF NOT EXISTS ltree;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- ===============================
-- STEP 3: CORE USER & PROFILE MANAGEMENT
-- ===============================
CREATE TABLE profiles (
    id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    username text UNIQUE,
    display_name text,
    bio text,
    location text,
    website text,
    avatar_url text,
    user_type text CHECK (user_type IN ('buyer', 'seller', 'admin')) DEFAULT 'buyer',
    role text CHECK (role IN ('user', 'seller', 'admin')) DEFAULT 'user',
    seller_verified boolean DEFAULT false,
    seller_rating numeric(3,2) DEFAULT 0 CHECK (seller_rating >= 0 AND seller_rating <= 5),
    seller_level integer DEFAULT 1,
    banned_at timestamptz,
    ban_reason text,
    email_verified boolean DEFAULT false,
    phone_verified boolean DEFAULT false,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE TABLE user_preferences (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    category_path ltree,
    preference_type text CHECK (preference_type IN ('liked', 'purchased', 'viewed', 'followed')) NOT NULL,
    weight numeric(5,2) DEFAULT 1.0,
    last_updated timestamptz DEFAULT now(),
    UNIQUE(user_id, category_path, preference_type)
);

CREATE TABLE notification_preferences (
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
    notification_type text CHECK (notification_type IN ('like', 'comment', 'follow', 'order_update', 'marketing', 'auction', 'message')) NOT NULL,
    email_enabled boolean DEFAULT true,
    push_enabled boolean DEFAULT true,
    in_app_enabled boolean DEFAULT true,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    PRIMARY KEY (user_id, notification_type)
);

-- ===============================
-- STEP 4: 4-LAYER CATEGORIZATION SYSTEM
-- ===============================
CREATE TABLE categories (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    slug text UNIQUE NOT NULL,
    description text,
    path ltree NOT NULL,
    level integer NOT NULL CHECK (level >= 1 AND level <= 4),
    parent_id uuid REFERENCES categories(id),
    sort_order integer DEFAULT 0,
    icon_url text,
    is_active boolean DEFAULT true,
    metadata jsonb DEFAULT '{}',
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE INDEX categories_path_idx ON categories USING gist (path);
CREATE INDEX categories_parent_id_idx ON categories(parent_id);
CREATE INDEX categories_level_idx ON categories(level);
CREATE UNIQUE INDEX categories_path_unique ON categories(path);

CREATE OR REPLACE FUNCTION update_category_path()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    IF NEW.parent_id IS NULL THEN
        NEW.path := ltree(NEW.slug);
        NEW.level := 1;
    ELSE
        SELECT path || NEW.slug, level + 1
        INTO NEW.path, NEW.level
        FROM categories
        WHERE id = NEW.parent_id;
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_update_category_path
    BEFORE INSERT OR UPDATE ON categories
    FOR EACH ROW EXECUTE FUNCTION update_category_path();

-- ===============================
-- STEP 5: ADVANCED PRODUCT MANAGEMENT
-- ===============================
CREATE TABLE products (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    title text NOT NULL,
    description text NOT NULL,
    price numeric(10,2) NOT NULL CHECK (price >= 0),
    currency text DEFAULT 'USD',
    category_path ltree NOT NULL,
    stock_quantity integer DEFAULT 0 CHECK (stock_quantity >= 0),
    is_available boolean DEFAULT true,
    type text CHECK (type IN ('physical', 'digital', 'service')) DEFAULT 'physical',
    condition text CHECK (condition IN ('new', 'used', 'refurbished', 'handmade')) DEFAULT 'new',
    material text,
    weight numeric(8,2),
    dimensions jsonb,
    images text[] DEFAULT '{}',
    videos text[] DEFAULT '{}',
    attributes jsonb DEFAULT '{}',
    seo_title text,
    seo_description text,
    tags text[] DEFAULT '{}',
    featured_until timestamptz,
    status text CHECK (status IN ('draft', 'active', 'paused', 'archived')) DEFAULT 'draft',
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE TABLE product_variants (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id uuid REFERENCES products(id) ON DELETE CASCADE NOT NULL,
    sku text UNIQUE,
    name text NOT NULL,
    price_modifier numeric(10,2) DEFAULT 0,
    stock_quantity integer DEFAULT 0 CHECK (stock_quantity >= 0),
    attributes jsonb NOT NULL,
    sort_order integer DEFAULT 0,
    created_at timestamptz DEFAULT now()
);

CREATE TABLE product_media (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id uuid REFERENCES products(id) ON DELETE CASCADE NOT NULL,
    type text CHECK (type IN ('image', 'video', '360', 'audio')) NOT NULL,
    url text NOT NULL,
    alt_text text,
    sort_order integer DEFAULT 0,
    metadata jsonb DEFAULT '{}',
    created_at timestamptz DEFAULT now()
);

-- ===============================
-- STEP 6: E-COMMERCE CORE
-- ===============================
CREATE TABLE carts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE TABLE cart_items (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    cart_id uuid REFERENCES carts(id) ON DELETE CASCADE NOT NULL,
    product_id uuid REFERENCES products(id) ON DELETE CASCADE NOT NULL,
    variant_id uuid REFERENCES product_variants(id) ON DELETE SET NULL,
    quantity integer CHECK (quantity > 0) NOT NULL,
    unit_price numeric(10,2) NOT NULL,
    currency text DEFAULT 'USD',
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    UNIQUE(cart_id, product_id, variant_id)
);

CREATE TABLE orders (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    buyer_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    seller_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    status text CHECK (status IN ('pending', 'confirmed', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded')) DEFAULT 'pending',
    total_amount numeric(10,2) NOT NULL CHECK (total_amount >= 0),
    currency text DEFAULT 'USD',
    shipping_amount numeric(10,2) DEFAULT 0,
    tax_amount numeric(10,2) DEFAULT 0,
    discount_amount numeric(10,2) DEFAULT 0,
    shipping_address jsonb NOT NULL,
    billing_address jsonb NOT NULL,
    payment_method text,
    payment_intent_id text,
    notes text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE TABLE order_items (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id uuid REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
    product_id uuid REFERENCES products(id) ON DELETE CASCADE NOT NULL,
    variant_id uuid REFERENCES product_variants(id) ON DELETE SET NULL,
    quantity integer CHECK (quantity > 0) NOT NULL,
    unit_price numeric(10,2) NOT NULL,
    currency text DEFAULT 'USD',
    item_status text CHECK (item_status IN ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled', 'returned')) DEFAULT 'pending',
    created_at timestamptz DEFAULT now()
);

CREATE TABLE payments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id uuid REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
    buyer_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    amount numeric(10,2) NOT NULL,
    currency text DEFAULT 'USD',
    provider text CHECK (provider IN ('stripe', 'paypal', 'apple_pay', 'google_pay', 'crypto')) DEFAULT 'stripe',
    provider_intent_id text,
    payment_id text,
    status text CHECK (status IN ('pending', 'processing', 'succeeded', 'failed', 'cancelled', 'refunded')) DEFAULT 'pending',
    metadata jsonb DEFAULT '{}',
    processed_at timestamptz,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE TABLE refunds (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    payment_id uuid REFERENCES payments(id) ON DELETE CASCADE NOT NULL,
    order_id uuid REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
    buyer_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    amount numeric(10,2) NOT NULL CHECK (amount > 0),
    reason text CHECK (reason IN ('customer_request', 'defective', 'wrong_item', 'not_as_described', 'late_delivery', 'duplicate', 'other')),
    provider_refund_id text,
    status text CHECK (status IN ('pending', 'processing', 'succeeded', 'failed')) DEFAULT 'pending',
    processed_at timestamptz,
    notes text,
    created_at timestamptz DEFAULT now()
);

CREATE TABLE shipments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id uuid REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
    tracking_number text,
    carrier text,
    status text CHECK (status IN ('pending', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered', 'failed', 'returned')) DEFAULT 'pending',
    shipping_address jsonb NOT NULL,
    estimated_delivery timestamptz,
    actual_delivery timestamptz,
    weight numeric(8,2),
    dimensions jsonb,
    notes text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- ===============================
-- STEP 7: MARKETPLACE FEATURES
-- ===============================
CREATE TABLE auctions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id uuid REFERENCES products(id) ON DELETE CASCADE NOT NULL,
    seller_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    title text NOT NULL,
    description text,
    starting_price numeric(10,2) NOT NULL CHECK (starting_price > 0),
    current_price numeric(10,2) NOT NULL CHECK (current_price >= starting_price),
    reserve_price numeric(10,2),
    min_increment numeric(10,2) DEFAULT 1.00 CHECK (min_increment > 0),
    start_time timestamptz NOT NULL,
    end_time timestamptz NOT NULL CHECK (end_time > start_time),
    status text CHECK (status IN ('upcoming', 'active', 'ended', 'cancelled')) DEFAULT 'upcoming',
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
    amount numeric(10,2) NOT NULL CHECK (amount > 0),
    is_winning boolean DEFAULT false,
    created_at timestamptz DEFAULT now(),
    UNIQUE(auction_id, bidder_id, amount)
);

CREATE TABLE services (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    title text NOT NULL,
    description text NOT NULL,
    category_path ltree NOT NULL,
    starting_price numeric(10,2) NOT NULL CHECK (starting_price >= 0),
    currency text DEFAULT 'USD',
    delivery_days integer CHECK (delivery_days > 0),
    revisions_included integer DEFAULT 0,
    features text[] DEFAULT '{}',
    requirements text[] DEFAULT '{}',
    images text[] DEFAULT '{}',
    status text CHECK (status IN ('draft', 'active', 'paused', 'inactive')) DEFAULT 'draft',
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE TABLE custom_orders (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    buyer_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    title text NOT NULL,
    description text NOT NULL,
    category_path ltree NOT NULL,
    budget_min numeric(10,2),
    budget_max numeric(10,2),
    currency text DEFAULT 'USD',
    deadline date,
    attachments text[] DEFAULT '{}',
    requirements jsonb DEFAULT '{}',
    status text CHECK (status IN ('open', 'in_progress', 'completed', 'cancelled')) DEFAULT 'open',
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE TABLE service_offers (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    custom_order_id uuid REFERENCES custom_orders(id) ON DELETE CASCADE NOT NULL,
    seller_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    proposed_price numeric(10,2) NOT NULL,
    currency text DEFAULT 'USD',
    delivery_days integer CHECK (delivery_days > 0),
    description text,
    portfolio_links text[] DEFAULT '{}',
    status text CHECK (status IN ('pending', 'accepted', 'rejected', 'withdrawn')) DEFAULT 'pending',
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE TABLE discount_codes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code text UNIQUE NOT NULL,
    description text,
    discount_type text CHECK (discount_type IN ('percentage', 'fixed_amount')) NOT NULL,
    discount_value numeric(10,2) NOT NULL CHECK (discount_value > 0),
    min_purchase_amount numeric(10,2) DEFAULT 0,
    max_discount_amount numeric(10,2),
    usage_limit integer,
    usage_count integer DEFAULT 0,
    valid_from timestamptz,
    valid_until timestamptz,
    applicable_categories ltree[] DEFAULT '{}',
    applicable_products uuid[] DEFAULT '{}',
    applicable_sellers uuid[] DEFAULT '{}',
    first_time_buyers_only boolean DEFAULT false,
    is_active boolean DEFAULT true,
    created_by uuid REFERENCES profiles(id),
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE TABLE user_discount_usage (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    discount_code_id uuid REFERENCES discount_codes(id) ON DELETE CASCADE NOT NULL,
    order_id uuid REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
    discount_amount numeric(10,2) NOT NULL,
    used_at timestamptz DEFAULT now(),
    UNIQUE(user_id, discount_code_id, order_id)
);

-- ===============================
-- STEP 8: SOCIAL COMMERCE FEATURES
-- ===============================
CREATE TABLE posts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    content text,
    images text[] DEFAULT '{}',
    videos text[] DEFAULT '{}',
    type text CHECK (type IN ('post', 'review', 'promotion', 'announcement')) DEFAULT 'post',
    visibility text CHECK (visibility IN ('public', 'followers', 'private')) DEFAULT 'public',
    product_id uuid REFERENCES products(id) ON DELETE SET NULL,
    location text,
    tags text[] DEFAULT '{}',
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE TABLE post_comments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id uuid REFERENCES posts(id) ON DELETE CASCADE NOT NULL,
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    parent_id uuid REFERENCES post_comments(id) ON DELETE CASCADE,
    content text NOT NULL,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE TABLE post_likes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id uuid REFERENCES posts(id) ON DELETE CASCADE NOT NULL,
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    type text CHECK (type IN ('like', 'love', 'laugh', 'wow', 'sad', 'angry')) DEFAULT 'like',
    created_at timestamptz DEFAULT now(),
    UNIQUE(post_id, user_id)
);

CREATE TABLE post_shares (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id uuid REFERENCES posts(id) ON DELETE CASCADE NOT NULL,
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    created_at timestamptz DEFAULT now()
);

CREATE TABLE follows (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    follower_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    following_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    created_at timestamptz DEFAULT now(),
    UNIQUE(follower_id, following_id),
    CHECK (follower_id != following_id)
);

CREATE TABLE conversations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    is_group boolean DEFAULT false,
    title text,
    created_at timestamptz DEFAULT now()
);

CREATE TABLE conversation_participants (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id uuid REFERENCES conversations(id) ON DELETE CASCADE NOT NULL,
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    role text CHECK (role IN ('admin', 'member')) DEFAULT 'member',
    joined_at timestamptz DEFAULT now(),
    last_read_at timestamptz DEFAULT now(),
    UNIQUE(conversation_id, user_id)
);

CREATE TABLE messages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id uuid REFERENCES conversations(id) ON DELETE CASCADE NOT NULL,
    sender_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    content text,
    attachments text[] DEFAULT '{}',
    message_type text CHECK (message_type IN ('text', 'image', 'video', 'file', 'product', 'order')) DEFAULT 'text',
    reply_to_id uuid REFERENCES messages(id) ON DELETE SET NULL,
    seen_by uuid[] DEFAULT '{}',
    created_at timestamptz DEFAULT now()
);

-- ===============================
-- STEP 9: REVIEWS & RATINGS
-- ===============================
CREATE TABLE reviews (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    product_id uuid REFERENCES products(id) ON DELETE CASCADE,
    order_id uuid REFERENCES orders(id) ON DELETE CASCADE,
    service_id uuid REFERENCES services(id) ON DELETE CASCADE,
    rating integer CHECK (rating >= 1 AND rating <= 5) NOT NULL,
    title text,
    content text NOT NULL,
    pros text[] DEFAULT '{}',
    cons text[] DEFAULT '{}',
    verified_purchase boolean DEFAULT false,
    helpful_votes integer DEFAULT 0,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    CHECK (
        (product_id IS NOT NULL AND order_id IS NOT NULL) OR
        (service_id IS NOT NULL AND order_id IS NULL) OR
        (product_id IS NULL AND service_id IS NULL AND order_id IS NULL)
    )
);

CREATE TABLE review_responses (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    review_id uuid REFERENCES reviews(id) ON DELETE CASCADE NOT NULL,
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    content text NOT NULL,
    created_at timestamptz DEFAULT now()
);

CREATE TABLE review_votes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    review_id uuid REFERENCES reviews(id) ON DELETE CASCADE NOT NULL,
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    vote_type text CHECK (vote_type IN ('helpful', 'not_helpful')) NOT NULL,
    created_at timestamptz DEFAULT now(),
    UNIQUE(review_id, user_id)
);

-- ===============================
-- STEP 10: AI & ANALYTICS
-- ===============================
CREATE TABLE user_interactions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    content_type text CHECK (content_type IN ('product', 'post', 'user', 'category', 'search')) NOT NULL,
    content_id uuid NOT NULL,
    interaction_type text CHECK (interaction_type IN ('view', 'like', 'share', 'purchase', 'cart_add', 'follow', 'comment', 'save')) NOT NULL,
    weight integer DEFAULT 1,
    session_id text,
    user_agent text,
    ip_address inet,
    location jsonb,
    created_at timestamptz DEFAULT now()
);

CREATE TABLE recommendations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    recommendation_type text CHECK (recommendation_type IN ('for_you', 'similar_products', 'trending', 'category_popular', 'seller_recommendations', 'recently_viewed')) NOT NULL,
    content_type text CHECK (content_type IN ('product', 'post', 'user')) NOT NULL,
    content_id uuid NOT NULL,
    algorithm_version text,
    score numeric(5,4),
    position integer,
    was_clicked boolean DEFAULT false,
    was_purchased boolean DEFAULT false,
    session_id text,
    created_at timestamptz DEFAULT now()
);

CREATE TABLE search_queries (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
    query text NOT NULL,
    filters jsonb DEFAULT '{}',
    results_count integer DEFAULT 0,
    search_type text CHECK (search_type IN ('products', 'posts', 'users', 'services')) DEFAULT 'products',
    session_id text,
    user_agent text,
    ip_address inet,
    created_at timestamptz DEFAULT now()
);

CREATE TABLE trending_scores (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    content_type text CHECK (content_type IN ('product', 'post', 'user', 'category')) NOT NULL,
    content_id uuid NOT NULL,
    score numeric(10,4) DEFAULT 0,
    views_count integer DEFAULT 0,
    likes_count integer DEFAULT 0,
    comments_count integer DEFAULT 0,
    shares_count integer DEFAULT 0,
    purchases_count integer DEFAULT 0,
    last_calculated timestamptz DEFAULT now(),
    UNIQUE(content_type, content_id)
);

-- ===============================
-- STEP 11: NOTIFICATIONS
-- ===============================
CREATE TABLE notifications (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    type text CHECK (type IN ('like', 'comment', 'follow', 'message', 'order_update', 'auction_bid', 'auction_won', 'review', 'promotion', 'system')) NOT NULL,
    title text NOT NULL,
    description text,
    link text,
    metadata jsonb DEFAULT '{}',
    is_read boolean DEFAULT false,
    priority text CHECK (priority IN ('low', 'normal', 'high', 'urgent')) DEFAULT 'normal',
    expires_at timestamptz,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- ===============================
-- STEP 12: ANALYTICS TABLES
-- ===============================
CREATE TABLE daily_stats (
    date date PRIMARY KEY,
    metric_type text NOT NULL,
    value numeric,
    category_path ltree,
    created_at timestamptz DEFAULT now(),
    UNIQUE(date, metric_type, category_path)
);

CREATE TABLE seller_stats (
    seller_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
    date date,
    revenue numeric(12,2) DEFAULT 0,
    orders_count integer DEFAULT 0,
    products_sold integer DEFAULT 0,
    average_order_value numeric(10,2) DEFAULT 0,
    conversion_rate numeric(5,2) DEFAULT 0,
    return_rate numeric(5,2) DEFAULT 0,
    customer_satisfaction numeric(3,2) DEFAULT 0,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    PRIMARY KEY (seller_id, date)
);

CREATE TABLE product_stats (
    product_id uuid REFERENCES products(id) ON DELETE CASCADE,
    date date,
    views integer DEFAULT 0,
    purchases integer DEFAULT 0,
    revenue numeric(12,2) DEFAULT 0,
    conversion_rate numeric(5,2) DEFAULT 0,
    average_rating numeric(3,2) DEFAULT 0,
    review_count integer DEFAULT 0,
    cart_additions integer DEFAULT 0,
    wishlist_additions integer DEFAULT 0,
    shares integer DEFAULT 0,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    PRIMARY KEY (product_id, date)
);

-- ===============================
-- STEP 13: SECURITY & AUTHENTICATION
-- ===============================
CREATE TABLE user_2fa (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    secret text NOT NULL,
    backup_codes text[] DEFAULT '{}',
    enabled boolean DEFAULT false,
    verified_at timestamptz,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    UNIQUE(user_id)
);

-- ===============================
-- STEP 14: ADMIN & MODERATION
-- ===============================
CREATE TABLE admin_actions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    action_type text CHECK (action_type IN ('ban_user', 'unban_user', 'delete_post', 'delete_product', 'approve_seller', 'reject_seller', 'feature_product', 'unfeature_product')) NOT NULL,
    entity_type text CHECK (entity_type IN ('user', 'post', 'product', 'review', 'order')) NOT NULL,
    entity_id uuid NOT NULL,
    reason text,
    details jsonb DEFAULT '{}',
    created_at timestamptz DEFAULT now()
);

CREATE TABLE content_reports (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    reporter_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    content_type text CHECK (content_type IN ('post', 'comment', 'product', 'review', 'user')) NOT NULL,
    content_id uuid NOT NULL,
    reason text CHECK (reason IN ('spam', 'harassment', 'inappropriate', 'copyright', 'fake', 'off_topic', 'other')) NOT NULL,
    description text,
    status text CHECK (status IN ('pending', 'investigating', 'resolved', 'dismissed')) DEFAULT 'pending',
    reviewed_by uuid REFERENCES profiles(id),
    reviewed_at timestamptz,
    created_at timestamptz DEFAULT now()
);

-- ===============================
-- STEP 15: ADDITIONAL TABLES FROM CODE
-- ===============================
-- Create post_product_tags table
CREATE TABLE post_product_tags (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id uuid REFERENCES posts(id) ON DELETE CASCADE NOT NULL,
    product_id uuid REFERENCES products(id) ON DELETE CASCADE NOT NULL,
    x_position numeric(5,2),
    y_position numeric(5,2),
    created_at timestamptz DEFAULT now()
);

-- Create stories table first (referenced by story_likes and story_replies)
CREATE TABLE stories (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    content text,
    media_type text CHECK (media_type IN ('image', 'video')) DEFAULT 'image',
    media_url text NOT NULL,
    thumbnail_url text,
    expires_at timestamptz DEFAULT (now() + interval '24 hours'),
    is_active boolean DEFAULT true,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- Create story_likes table
CREATE TABLE story_likes (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    story_id uuid NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
    user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    created_at timestamp with time zone DEFAULT now(),
    UNIQUE(story_id, user_id)
);

-- Create story_replies table
CREATE TABLE story_replies (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    story_id uuid NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
    user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    content text NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);

-- Enable RLS for new tables
ALTER TABLE post_product_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_replies ENABLE ROW LEVEL SECURITY;

-- RLS Policies for post_product_tags
CREATE POLICY "Users can view product tags on posts they can see" ON post_product_tags FOR SELECT USING (
    EXISTS (SELECT 1 FROM posts WHERE posts.id = post_product_tags.post_id AND (posts.visibility = 'public' OR posts.user_id = auth.uid()))
);
CREATE POLICY "Post owners can add product tags" ON post_product_tags FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM posts WHERE posts.id = post_product_tags.post_id AND posts.user_id = auth.uid())
);
CREATE POLICY "Post owners can update product tags" ON post_product_tags FOR UPDATE USING (
    EXISTS (SELECT 1 FROM posts WHERE posts.id = post_product_tags.post_id AND posts.user_id = auth.uid())
);
CREATE POLICY "Post owners can delete product tags" ON post_product_tags FOR DELETE USING (
    EXISTS (SELECT 1 FROM posts WHERE posts.id = post_product_tags.post_id AND posts.user_id = auth.uid())
);

-- RLS Policies for story_likes
CREATE POLICY "Users can view likes on stories they can see" ON story_likes
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM stories WHERE stories.id = story_likes.story_id AND stories.is_active = true)
  );
CREATE POLICY "Users can manage their own likes" ON story_likes
  FOR ALL USING (auth.uid() = user_id);

-- RLS Policies for story_replies
CREATE POLICY "Users can view replies on stories they can see" ON story_replies
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM stories WHERE stories.id = story_replies.story_id AND stories.is_active = true)
  );
CREATE POLICY "Users can manage their own replies" ON story_replies
  FOR ALL USING (auth.uid() = user_id);

-- Indexes for new tables
CREATE INDEX post_product_tags_post_id_idx ON post_product_tags(post_id);
CREATE INDEX post_product_tags_product_id_idx ON post_product_tags(product_id);
CREATE INDEX story_likes_story_id_idx ON story_likes(story_id);
CREATE INDEX story_likes_user_id_idx ON story_likes(user_id);
CREATE INDEX story_replies_story_id_idx ON story_replies(story_id);
CREATE INDEX story_replies_user_id_idx ON story_replies(user_id);

-- Triggers for new tables
CREATE TRIGGER update_story_likes_updated_at BEFORE UPDATE ON story_likes FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_story_replies_updated_at BEFORE UPDATE ON story_replies FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TABLE wishlist (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    product_id uuid REFERENCES products(id) ON DELETE CASCADE NOT NULL,
    created_at timestamptz DEFAULT now(),
    UNIQUE(user_id, product_id)
);

CREATE TABLE likes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    account_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    product_id uuid REFERENCES products(id) ON DELETE SET NULL,
    post_id uuid REFERENCES posts(id) ON DELETE CASCADE,
    created_at timestamptz DEFAULT now(),
    UNIQUE(account_id, product_id),
    UNIQUE(account_id, post_id)
);

CREATE TABLE story_views (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    story_id uuid REFERENCES stories(id) ON DELETE CASCADE NOT NULL,
    viewer_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    viewed_at timestamptz DEFAULT now(),
    UNIQUE(story_id, viewer_id)
);

CREATE TABLE groups (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    description text,
    category text,
    avatar_url text,
    banner_url text,
    is_private boolean DEFAULT false,
    member_count integer DEFAULT 0,
    created_by uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE TABLE group_members (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id uuid REFERENCES groups(id) ON DELETE CASCADE NOT NULL,
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    role text CHECK (role IN ('admin', 'moderator', 'member')) DEFAULT 'member',
    joined_at timestamptz DEFAULT now(),
    UNIQUE(group_id, user_id)
);

CREATE TABLE group_events (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id uuid REFERENCES groups(id) ON DELETE CASCADE NOT NULL,
    title text NOT NULL,
    description text,
    event_date timestamptz NOT NULL,
    location text,
    max_attendees integer,
    created_by uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE TABLE event_attendees (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id uuid REFERENCES group_events(id) ON DELETE CASCADE NOT NULL,
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    status text CHECK (status IN ('attending', 'maybe', 'declined')) DEFAULT 'attending',
    registered_at timestamptz DEFAULT now(),
    UNIQUE(event_id, user_id)
);

CREATE TABLE disputes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id uuid REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
    initiator_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    respondent_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    type text CHECK (type IN ('product_quality', 'shipping_delay', 'wrong_item', 'refund_request', 'other')) NOT NULL,
    title text NOT NULL,
    description text NOT NULL,
    status text CHECK (status IN ('open', 'under_review', 'resolved', 'closed')) DEFAULT 'open',
    resolution text,
    resolved_by uuid REFERENCES profiles(id),
    resolved_at timestamptz,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- ===============================
-- STEP 16: INDEXES FOR PERFORMANCE
-- ===============================
CREATE INDEX products_seller_id_idx ON products(seller_id);
CREATE INDEX products_category_path_idx ON products USING gist (category_path);
CREATE INDEX products_status_idx ON products(status);
CREATE INDEX products_created_at_idx ON products(created_at DESC);
CREATE INDEX orders_buyer_id_idx ON orders(buyer_id);
CREATE INDEX orders_seller_id_idx ON orders(seller_id);
CREATE INDEX orders_status_idx ON orders(status);
CREATE INDEX posts_user_id_idx ON posts(user_id);
CREATE INDEX posts_type_idx ON posts(type);
CREATE INDEX follows_follower_id_idx ON follows(follower_id);
CREATE INDEX follows_following_id_idx ON follows(following_id);
CREATE INDEX messages_conversation_id_idx ON messages(conversation_id);
CREATE INDEX notifications_user_id_idx ON notifications(user_id);
CREATE INDEX user_interactions_user_content_idx ON user_interactions(user_id, content_type, created_at DESC);
CREATE INDEX recommendations_user_type_idx ON recommendations(user_id, recommendation_type, created_at DESC);
CREATE INDEX search_queries_query_idx ON search_queries USING gin (to_tsvector('english', query));
CREATE INDEX trending_scores_type_score_idx ON trending_scores(content_type, score DESC);
CREATE INDEX stories_user_id_idx ON stories(user_id);
CREATE INDEX stories_expires_at_idx ON stories(expires_at);
CREATE INDEX stories_is_active_idx ON stories(is_active);
CREATE INDEX story_views_story_id_idx ON story_views(story_id);
CREATE INDEX story_views_viewer_id_idx ON story_views(viewer_id);

-- ===============================
-- STEP 17: RLS POLICIES
-- ===============================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlist ENABLE ROW LEVEL SECURITY;
ALTER TABLE likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE stories ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_attendees ENABLE ROW LEVEL SECURITY;
ALTER TABLE disputes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view active products" ON products FOR SELECT USING (status = 'active');
CREATE POLICY "Sellers can manage their products" ON products FOR ALL USING (auth.uid() = seller_id);
CREATE POLICY "Users can view their orders" ON orders FOR SELECT USING (auth.uid() = buyer_id OR auth.uid() = seller_id);
CREATE POLICY "Users can view public posts" ON posts FOR SELECT USING (visibility = 'public' OR user_id = auth.uid());
CREATE POLICY "Users can view their notifications" ON notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can view own wishlist" ON wishlist FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own wishlist items" ON wishlist FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own wishlist items" ON wishlist FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "Users can view all likes" ON likes FOR SELECT USING (true);
CREATE POLICY "Users can insert own likes" ON likes FOR INSERT WITH CHECK (auth.uid() = account_id);
CREATE POLICY "Users can delete own likes" ON likes FOR DELETE USING (auth.uid() = account_id);
CREATE POLICY "Users can view active stories" ON stories FOR SELECT USING (is_active = true AND expires_at > now());
CREATE POLICY "Users can create their own stories" ON stories FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own stories" ON stories FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own stories" ON stories FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "Users can view story views for their stories" ON story_views FOR SELECT USING (
    EXISTS (SELECT 1 FROM stories WHERE stories.id = story_views.story_id AND stories.user_id = auth.uid())
);
CREATE POLICY "Users can insert views for stories they can see" ON story_views FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM stories WHERE stories.id = story_views.story_id AND stories.is_active = true AND stories.expires_at > now())
);

-- ===============================
-- STEP 18: FUNCTIONS AND TRIGGERS
-- ===============================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_posts_updated_at BEFORE UPDATE ON posts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_stories_updated_at BEFORE UPDATE ON stories FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE OR REPLACE FUNCTION create_notification(
    p_user_id uuid,
    p_type text,
    p_title text,
    p_description text DEFAULT NULL,
    p_link text DEFAULT NULL,
    p_metadata jsonb DEFAULT '{}',
    p_priority text DEFAULT 'normal'
)
RETURNS uuid
LANGUAGE plpgsql
AS $$
DECLARE
    notification_id uuid;
BEGIN
    INSERT INTO notifications (user_id, type, title, description, link, metadata, priority)
    VALUES (p_user_id, p_type, p_title, p_description, p_link, p_metadata, p_priority)
    RETURNING id INTO notification_id;
    RETURN notification_id;
END;
$$;

-- ===============================
-- STEP 19: POPULATE INITIAL CATEGORIES
-- ===============================
INSERT INTO categories (name, slug, description, sort_order) VALUES
('Art & Crafts', 'art_crafts', 'Handmade art, paintings, sculptures, and craft supplies', 1),
('Jewelry & Accessories', 'jewelry_accessories', 'Handmade jewelry, watches, bags, and fashion accessories', 2),
('Clothing & Shoes', 'clothing_shoes', 'Custom clothing, handmade garments, and footwear', 3),
('Home & Living', 'home_living', 'Home decor, furniture, textiles, and living essentials', 4),
('Electronics & Gadgets', 'electronics_gadgets', 'Custom electronics, gadgets, and tech accessories', 5),
('Tools & Hardware', 'tools_hardware', 'Professional tools, hardware, and equipment', 6),
('Sports & Outdoors', 'sports_outdoors', 'Sports equipment, outdoor gear, and recreational products', 7),
('Beauty & Personal Care', 'beauty_personal_care', 'Natural beauty products, skincare, and personal care items', 8),
('Books & Media', 'books_media', 'Books, prints, digital media, and educational materials', 9),
('Toys & Games', 'toys_games', 'Handmade toys, games, and children''s products', 10),
('Automotive', 'automotive', 'Auto parts, accessories, and customization', 11),
('Pet Supplies', 'pet_supplies', 'Pet products, accessories, and handmade pet items', 12),
('Garden & Outdoor', 'garden_outdoor', 'Garden tools, outdoor decor, and landscaping products', 13),
('Food & Beverages', 'food_beverages', 'Artisanal foods, beverages, and culinary products', 14),
('Services & Digital', 'services_digital', 'Professional services, digital products, and consulting', 15);

-- ===============================
-- STEP 20: CREATE USERS_PROFILE VIEW
-- ===============================
CREATE OR REPLACE VIEW users_profile AS SELECT * FROM profiles;

-- Create accounts view (legacy name used in some code)
CREATE OR REPLACE VIEW accounts AS SELECT * FROM profiles;