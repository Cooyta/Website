-- ===============================
-- SCHEMA ALIGNMENT MIGRATION
-- ===============================
-- Created: 2025-12-26
-- Purpose: Fix schema inconsistencies and add missing tables/columns
-- This migration aligns the database with project.txt vision

-- ===============================
-- 1. ADD MISSING COLUMNS TO POSTS
-- ===============================
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'posts' AND column_name = 'engagement_score'
    ) THEN
        ALTER TABLE posts ADD COLUMN engagement_score numeric(10,4) DEFAULT 0;
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS posts_engagement_score_idx ON posts(engagement_score DESC);

-- ===============================
-- 2. ADD SELLER BALANCES TABLE
-- ===============================
CREATE TABLE IF NOT EXISTS seller_balances (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    available_balance numeric(12,2) DEFAULT 0 CHECK (available_balance >= 0),
    pending_balance numeric(12,2) DEFAULT 0 CHECK (pending_balance >= 0),
    total_earnings numeric(12,2) DEFAULT 0,
    currency text DEFAULT 'USD',
    last_payout_at timestamptz,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    UNIQUE(seller_id)
);

CREATE INDEX IF NOT EXISTS seller_balances_seller_id_idx ON seller_balances(seller_id);

ALTER TABLE seller_balances ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'seller_balances' AND policyname = 'Sellers can view their own balance'
    ) THEN
        CREATE POLICY "Sellers can view their own balance" ON seller_balances
            FOR SELECT USING (auth.uid() = seller_id);
    END IF;
END $$;

-- ===============================
-- 3. ADD PAYOUT SCHEDULES TABLE
-- ===============================
CREATE TABLE IF NOT EXISTS payout_schedules (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    amount numeric(12,2) NOT NULL CHECK (amount > 0),
    currency text DEFAULT 'USD',
    status text CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'cancelled')) DEFAULT 'pending',
    scheduled_for timestamptz NOT NULL,
    processed_at timestamptz,
    stripe_transfer_id text,
    payout_method text CHECK (payout_method IN ('bank_transfer', 'paypal', 'stripe')) DEFAULT 'stripe',
    notes text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS payout_schedules_seller_id_idx ON payout_schedules(seller_id);
CREATE INDEX IF NOT EXISTS payout_schedules_status_idx ON payout_schedules(status);
CREATE INDEX IF NOT EXISTS payout_schedules_scheduled_for_idx ON payout_schedules(scheduled_for);

ALTER TABLE payout_schedules ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'payout_schedules' AND policyname = 'Sellers can view their own payouts'
    ) THEN
        CREATE POLICY "Sellers can view their own payouts" ON payout_schedules
            FOR SELECT USING (auth.uid() = seller_id);
    END IF;
END $$;

-- ===============================
-- 4. ADD UPDATED_AT TRIGGERS
-- ===============================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_seller_balances_updated_at ON seller_balances;
CREATE TRIGGER update_seller_balances_updated_at
    BEFORE UPDATE ON seller_balances
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_payout_schedules_updated_at ON payout_schedules;
CREATE TRIGGER update_payout_schedules_updated_at
    BEFORE UPDATE ON payout_schedules
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ===============================
-- 5. FIX ENGAGEMENT SCORE CALCULATION
-- ===============================
CREATE OR REPLACE FUNCTION calculate_post_engagement(p_post_id uuid)
RETURNS numeric AS $$
DECLARE
    likes_count integer;
    comments_count integer;
    shares_count integer;
    age_hours numeric;
    score numeric;
BEGIN
    SELECT COUNT(*) INTO likes_count FROM post_likes WHERE post_id = p_post_id;
    SELECT COUNT(*) INTO comments_count FROM post_comments WHERE post_id = p_post_id;
    SELECT COUNT(*) INTO shares_count FROM post_shares WHERE post_id = p_post_id;
    
    SELECT EXTRACT(EPOCH FROM (now() - created_at)) / 3600 INTO age_hours
    FROM posts WHERE id = p_post_id;
    
    -- Engagement formula: weighted interactions / time decay
    score := (likes_count * 1 + comments_count * 3 + shares_count * 5) / 
             GREATEST(1, LOG(age_hours + 1));
    
    UPDATE posts SET engagement_score = score WHERE id = p_post_id;
    
    RETURN score;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ===============================
-- 6. UPDATE SELLER BALANCE ON ORDER COMPLETION
-- ===============================
CREATE OR REPLACE FUNCTION update_seller_balance_on_order()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
    commission_rate numeric := 0.05; -- 5% default commission
    commission_amount numeric;
    seller_amount numeric;
BEGIN
    -- Only process when order status changes to 'delivered'
    IF NEW.status = 'delivered' AND (OLD.status IS NULL OR OLD.status != 'delivered') THEN
        -- Calculate commission
        commission_amount := NEW.total_amount * commission_rate;
        seller_amount := NEW.total_amount - commission_amount;
        
        -- Upsert seller balance
        INSERT INTO seller_balances (seller_id, pending_balance, total_earnings)
        VALUES (NEW.seller_id, seller_amount, seller_amount)
        ON CONFLICT (seller_id) DO UPDATE SET
            pending_balance = seller_balances.pending_balance + seller_amount,
            total_earnings = seller_balances.total_earnings + seller_amount,
            updated_at = now();
    END IF;
    
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_update_seller_balance ON orders;
CREATE TRIGGER trigger_update_seller_balance
    AFTER UPDATE ON orders
    FOR EACH ROW
    EXECUTE FUNCTION update_seller_balance_on_order();

-- ===============================
-- 7. ADD AUDIT LOG TABLE (per project.txt)
-- ===============================
CREATE TABLE IF NOT EXISTS audit_logs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
    action text NOT NULL,
    entity_type text NOT NULL,
    entity_id uuid,
    old_values jsonb,
    new_values jsonb,
    ip_address inet,
    user_agent text,
    created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS audit_logs_user_id_idx ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS audit_logs_entity_type_idx ON audit_logs(entity_type);
CREATE INDEX IF NOT EXISTS audit_logs_created_at_idx ON audit_logs(created_at DESC);

ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'audit_logs' AND policyname = 'Admins can view audit logs'
    ) THEN
        CREATE POLICY "Admins can view audit logs" ON audit_logs
            FOR SELECT USING (
                EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
            );
    END IF;
END $$;

-- ===============================
-- 8. GRANT EXECUTE PERMISSIONS
-- ===============================
GRANT EXECUTE ON FUNCTION calculate_post_engagement TO authenticated;
GRANT EXECUTE ON FUNCTION update_seller_balance_on_order TO authenticated;

-- ===============================
-- END OF MIGRATION
-- ===============================

