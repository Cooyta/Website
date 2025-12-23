-- ===============================
-- NEW FEATURE TABLES
-- ===============================
-- This migration adds new tables for enhanced e-commerce and social features

-- ===============================
-- PRODUCT Q&A SYSTEM
-- ===============================
CREATE TABLE IF NOT EXISTS product_questions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id uuid REFERENCES products(id) ON DELETE CASCADE NOT NULL,
    asker_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    question text NOT NULL,
    is_answered boolean DEFAULT false,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS product_answers (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    question_id uuid REFERENCES product_questions(id) ON DELETE CASCADE NOT NULL,
    answerer_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    answer text NOT NULL,
    is_seller_answer boolean DEFAULT false,
    helpful_votes integer DEFAULT 0,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- RLS for product questions
ALTER TABLE product_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_answers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view product questions" ON product_questions
    FOR SELECT USING (true);

CREATE POLICY "Authenticated users can ask questions" ON product_questions
    FOR INSERT WITH CHECK (auth.uid() = asker_id);

CREATE POLICY "Askers can update their questions" ON product_questions
    FOR UPDATE USING (auth.uid() = asker_id);

CREATE POLICY "Askers can delete their questions" ON product_questions
    FOR DELETE USING (auth.uid() = asker_id);

CREATE POLICY "Anyone can view answers" ON product_answers
    FOR SELECT USING (true);

CREATE POLICY "Authenticated users can answer" ON product_answers
    FOR INSERT WITH CHECK (auth.uid() = answerer_id);

CREATE POLICY "Answerers can update their answers" ON product_answers
    FOR UPDATE USING (auth.uid() = answerer_id);

-- ===============================
-- SAVED ADDRESSES
-- ===============================
CREATE TABLE IF NOT EXISTS user_addresses (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    label text DEFAULT 'Home',
    first_name text NOT NULL,
    last_name text NOT NULL,
    phone text,
    address_line1 text NOT NULL,
    address_line2 text,
    city text NOT NULL,
    state text NOT NULL,
    postal_code text NOT NULL,
    country text DEFAULT 'US',
    is_default boolean DEFAULT false,
    is_billing_default boolean DEFAULT false,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

ALTER TABLE user_addresses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their addresses" ON user_addresses
    FOR ALL USING (auth.uid() = user_id);

-- ===============================
-- SAVED PAYMENT METHODS
-- ===============================
CREATE TABLE IF NOT EXISTS user_payment_methods (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    stripe_payment_method_id text NOT NULL,
    card_last4 text,
    card_brand text,
    card_exp_month integer,
    card_exp_year integer,
    is_default boolean DEFAULT false,
    created_at timestamptz DEFAULT now()
);

ALTER TABLE user_payment_methods ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their payment methods" ON user_payment_methods
    FOR ALL USING (auth.uid() = user_id);

-- ===============================
-- PROFILE ENHANCEMENTS
-- ===============================
-- Add trust score and seller tier if not exists
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'profiles' AND column_name = 'trust_score') THEN
        ALTER TABLE profiles ADD COLUMN trust_score integer DEFAULT 0;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'profiles' AND column_name = 'seller_tier') THEN
        ALTER TABLE profiles ADD COLUMN seller_tier text 
            CHECK (seller_tier IN ('new', 'rising', 'trusted', 'star', 'premium')) 
            DEFAULT 'new';
    END IF;
END $$;

-- ===============================
-- AUCTION ENHANCEMENTS
-- ===============================
-- Add extension tracking
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'auctions' AND column_name = 'extension_count') THEN
        ALTER TABLE auctions ADD COLUMN extension_count integer DEFAULT 0;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'auctions' AND column_name = 'max_extensions') THEN
        ALTER TABLE auctions ADD COLUMN max_extensions integer DEFAULT 3;
    END IF;
END $$;

-- ===============================
-- ORDER STATUS ENHANCEMENTS
-- ===============================
-- Add pending_payment status if not in check constraint
DO $$
BEGIN
    ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_status_check;
    ALTER TABLE orders ADD CONSTRAINT orders_status_check 
        CHECK (status IN ('pending', 'pending_payment', 'confirmed', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'));
EXCEPTION
    WHEN others THEN NULL;
END $$;

-- ===============================
-- INDEXES
-- ===============================
CREATE INDEX IF NOT EXISTS product_questions_product_id_idx ON product_questions(product_id);
CREATE INDEX IF NOT EXISTS product_questions_asker_id_idx ON product_questions(asker_id);
CREATE INDEX IF NOT EXISTS product_answers_question_id_idx ON product_answers(question_id);
CREATE INDEX IF NOT EXISTS user_addresses_user_id_idx ON user_addresses(user_id);
CREATE INDEX IF NOT EXISTS user_payment_methods_user_id_idx ON user_payment_methods(user_id);
CREATE INDEX IF NOT EXISTS profiles_trust_score_idx ON profiles(trust_score DESC);
CREATE INDEX IF NOT EXISTS profiles_seller_tier_idx ON profiles(seller_tier);

-- ===============================
-- UPDATED_AT TRIGGERS
-- ===============================
CREATE TRIGGER update_product_questions_updated_at 
    BEFORE UPDATE ON product_questions 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_product_answers_updated_at 
    BEFORE UPDATE ON product_answers 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_addresses_updated_at 
    BEFORE UPDATE ON user_addresses 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ===============================
-- MARK SELLER ANSWERS
-- ===============================
CREATE OR REPLACE FUNCTION mark_seller_answer()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
    product_seller_id uuid;
BEGIN
    -- Get the seller of the product
    SELECT p.seller_id INTO product_seller_id
    FROM product_questions pq
    JOIN products p ON p.id = pq.product_id
    WHERE pq.id = NEW.question_id;
    
    -- Mark if answerer is the seller
    IF NEW.answerer_id = product_seller_id THEN
        NEW.is_seller_answer := true;
        
        -- Mark question as answered
        UPDATE product_questions 
        SET is_answered = true, updated_at = now()
        WHERE id = NEW.question_id;
    END IF;
    
    RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_mark_seller_answer
    BEFORE INSERT ON product_answers
    FOR EACH ROW EXECUTE FUNCTION mark_seller_answer();

-- ===============================
-- SET DEFAULT ADDRESS
-- ===============================
CREATE OR REPLACE FUNCTION set_default_address()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    IF NEW.is_default THEN
        UPDATE user_addresses 
        SET is_default = false 
        WHERE user_id = NEW.user_id 
        AND id != NEW.id;
    END IF;
    
    IF NEW.is_billing_default THEN
        UPDATE user_addresses 
        SET is_billing_default = false 
        WHERE user_id = NEW.user_id 
        AND id != NEW.id;
    END IF;
    
    RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_set_default_address
    BEFORE INSERT OR UPDATE ON user_addresses
    FOR EACH ROW EXECUTE FUNCTION set_default_address();

-- ===============================
-- SET DEFAULT PAYMENT METHOD
-- ===============================
CREATE OR REPLACE FUNCTION set_default_payment_method()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    IF NEW.is_default THEN
        UPDATE user_payment_methods 
        SET is_default = false 
        WHERE user_id = NEW.user_id 
        AND id != NEW.id;
    END IF;
    
    RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_set_default_payment_method
    BEFORE INSERT OR UPDATE ON user_payment_methods
    FOR EACH ROW EXECUTE FUNCTION set_default_payment_method();
