-- ===============================
-- BOR COINS (BC) INTERNAL CURRENCY SYSTEM
-- ===============================
-- BC (Bor Coins) is the internal platform currency
-- 1 BC = $0.01 USD (stored as INTEGER to avoid floating point errors)
-- Users can earn, spend, and transfer BC within the platform

-- ===============================
-- BC WALLET TABLE
-- ===============================
-- Store user BC balances as integers (1 BC = 1 unit, $0.01 USD)
CREATE TABLE IF NOT EXISTS bc_wallets (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    balance_cents bigint NOT NULL DEFAULT 0 CHECK (balance_cents >= 0),
    lifetime_earned_cents bigint NOT NULL DEFAULT 0,
    lifetime_spent_cents bigint NOT NULL DEFAULT 0,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    CONSTRAINT unique_user_wallet UNIQUE (user_id)
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_bc_wallets_user_id ON bc_wallets(user_id);
CREATE INDEX IF NOT EXISTS idx_bc_wallets_balance ON bc_wallets(balance_cents);

-- Enable RLS
ALTER TABLE bc_wallets ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own wallet" ON bc_wallets
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "System can manage wallets" ON bc_wallets
    FOR ALL USING (true);

-- ===============================
-- BC TRANSACTIONS TABLE  
-- ===============================
-- Record all BC movements for audit trail
CREATE TABLE IF NOT EXISTS bc_transactions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    wallet_id uuid NOT NULL REFERENCES bc_wallets(id) ON DELETE CASCADE,
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    type text NOT NULL CHECK (type IN (
        'earn_purchase',      -- Earned from making a purchase
        'earn_sale',          -- Earned from selling
        'earn_referral',      -- Earned from referral
        'earn_reward',        -- Earned from platform rewards
        'earn_bonus',         -- Promotional bonus
        'spend_purchase',     -- Spent on purchase
        'spend_fee',          -- Platform fees
        'transfer_in',        -- Received from another user
        'transfer_out',       -- Sent to another user
        'admin_credit',       -- Admin credited
        'admin_debit',        -- Admin debited
        'refund'              -- Refund
    )),
    amount_cents bigint NOT NULL,
    balance_before_cents bigint NOT NULL,
    balance_after_cents bigint NOT NULL,
    reference_type text,     -- 'order', 'product', 'referral', etc.
    reference_id uuid,       -- ID of related entity
    description text,
    metadata jsonb DEFAULT '{}',
    created_at timestamptz DEFAULT now()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_bc_transactions_wallet ON bc_transactions(wallet_id);
CREATE INDEX IF NOT EXISTS idx_bc_transactions_user ON bc_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_bc_transactions_type ON bc_transactions(type);
CREATE INDEX IF NOT EXISTS idx_bc_transactions_created ON bc_transactions(created_at DESC);

-- Enable RLS
ALTER TABLE bc_transactions ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own transactions" ON bc_transactions
    FOR SELECT USING (auth.uid() = user_id);

-- ===============================
-- BC RATES TABLE
-- ===============================
-- Store conversion rates (BC to various currencies)
CREATE TABLE IF NOT EXISTS bc_exchange_rates (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    currency_code text NOT NULL UNIQUE,
    rate_per_bc numeric(20, 10) NOT NULL, -- How much 1 BC is worth in this currency
    last_updated timestamptz DEFAULT now()
);

-- Insert base rate (1 BC = $0.01 USD)
INSERT INTO bc_exchange_rates (currency_code, rate_per_bc) VALUES 
    ('USD', 0.01),
    ('EUR', 0.0092),
    ('GBP', 0.0079),
    ('JPY', 1.49),
    ('CNY', 0.072),
    ('INR', 0.83)
ON CONFLICT (currency_code) DO NOTHING;

-- ===============================
-- FUNCTIONS
-- ===============================

-- Ensure user has a BC wallet (create if not exists)
CREATE OR REPLACE FUNCTION ensure_bc_wallet()
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    current_user_id uuid;
    wallet_id uuid;
BEGIN
    current_user_id := auth.uid();
    
    IF current_user_id IS NULL THEN
        RAISE EXCEPTION 'Not authenticated';
    END IF;
    
    -- Try to get existing wallet
    SELECT id INTO wallet_id FROM bc_wallets WHERE user_id = current_user_id;
    
    -- Create if not exists
    IF wallet_id IS NULL THEN
        INSERT INTO bc_wallets (user_id, balance_cents)
        VALUES (current_user_id, 0)
        RETURNING id INTO wallet_id;
    END IF;
    
    RETURN wallet_id;
END;
$$;

-- Get user's BC balance
CREATE OR REPLACE FUNCTION get_bc_balance()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    current_user_id uuid;
    wallet bc_wallets%ROWTYPE;
BEGIN
    current_user_id := auth.uid();
    
    IF current_user_id IS NULL THEN
        RETURN jsonb_build_object('error', 'Not authenticated');
    END IF;
    
    -- Ensure wallet exists
    PERFORM ensure_bc_wallet();
    
    SELECT * INTO wallet FROM bc_wallets WHERE user_id = current_user_id;
    
    RETURN jsonb_build_object(
        'success', true,
        'balance_cents', wallet.balance_cents,
        'balance_bc', wallet.balance_cents,  -- 1 BC = 1 cent equivalent
        'balance_usd', wallet.balance_cents::numeric / 100,
        'lifetime_earned_cents', wallet.lifetime_earned_cents,
        'lifetime_spent_cents', wallet.lifetime_spent_cents
    );
END;
$$;

-- Credit BC to user wallet
CREATE OR REPLACE FUNCTION credit_bc(
    p_user_id uuid,
    p_amount_cents bigint,
    p_type text,
    p_reference_type text DEFAULT NULL,
    p_reference_id uuid DEFAULT NULL,
    p_description text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    wallet bc_wallets%ROWTYPE;
    new_balance bigint;
    tx_id uuid;
BEGIN
    IF p_amount_cents <= 0 THEN
        RETURN jsonb_build_object('error', 'Amount must be positive');
    END IF;
    
    -- Get or create wallet
    INSERT INTO bc_wallets (user_id, balance_cents)
    VALUES (p_user_id, 0)
    ON CONFLICT (user_id) DO NOTHING;
    
    SELECT * INTO wallet FROM bc_wallets WHERE user_id = p_user_id FOR UPDATE;
    
    new_balance := wallet.balance_cents + p_amount_cents;
    
    -- Update wallet
    UPDATE bc_wallets
    SET 
        balance_cents = new_balance,
        lifetime_earned_cents = lifetime_earned_cents + p_amount_cents,
        updated_at = now()
    WHERE id = wallet.id;
    
    -- Record transaction
    INSERT INTO bc_transactions (
        wallet_id, user_id, type, amount_cents,
        balance_before_cents, balance_after_cents,
        reference_type, reference_id, description
    ) VALUES (
        wallet.id, p_user_id, p_type, p_amount_cents,
        wallet.balance_cents, new_balance,
        p_reference_type, p_reference_id, p_description
    ) RETURNING id INTO tx_id;
    
    RETURN jsonb_build_object(
        'success', true,
        'transaction_id', tx_id,
        'new_balance_cents', new_balance
    );
END;
$$;

-- Debit BC from user wallet
CREATE OR REPLACE FUNCTION debit_bc(
    p_user_id uuid,
    p_amount_cents bigint,
    p_type text,
    p_reference_type text DEFAULT NULL,
    p_reference_id uuid DEFAULT NULL,
    p_description text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    wallet bc_wallets%ROWTYPE;
    new_balance bigint;
    tx_id uuid;
BEGIN
    IF p_amount_cents <= 0 THEN
        RETURN jsonb_build_object('error', 'Amount must be positive');
    END IF;
    
    SELECT * INTO wallet FROM bc_wallets WHERE user_id = p_user_id FOR UPDATE;
    
    IF wallet IS NULL THEN
        RETURN jsonb_build_object('error', 'Wallet not found');
    END IF;
    
    IF wallet.balance_cents < p_amount_cents THEN
        RETURN jsonb_build_object('error', 'Insufficient balance');
    END IF;
    
    new_balance := wallet.balance_cents - p_amount_cents;
    
    -- Update wallet
    UPDATE bc_wallets
    SET 
        balance_cents = new_balance,
        lifetime_spent_cents = lifetime_spent_cents + p_amount_cents,
        updated_at = now()
    WHERE id = wallet.id;
    
    -- Record transaction
    INSERT INTO bc_transactions (
        wallet_id, user_id, type, amount_cents,
        balance_before_cents, balance_after_cents,
        reference_type, reference_id, description
    ) VALUES (
        wallet.id, p_user_id, p_type, -p_amount_cents,
        wallet.balance_cents, new_balance,
        p_reference_type, p_reference_id, p_description
    ) RETURNING id INTO tx_id;
    
    RETURN jsonb_build_object(
        'success', true,
        'transaction_id', tx_id,
        'new_balance_cents', new_balance
    );
END;
$$;

-- Get user's BC transaction history
CREATE OR REPLACE FUNCTION get_bc_transactions(
    p_limit integer DEFAULT 50,
    p_offset integer DEFAULT 0
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    current_user_id uuid;
    transactions jsonb;
    total_count bigint;
BEGIN
    current_user_id := auth.uid();
    
    IF current_user_id IS NULL THEN
        RETURN jsonb_build_object('error', 'Not authenticated');
    END IF;
    
    SELECT COUNT(*) INTO total_count 
    FROM bc_transactions 
    WHERE user_id = current_user_id;
    
    SELECT jsonb_agg(row_to_json(t)) INTO transactions
    FROM (
        SELECT 
            id, type, amount_cents, 
            balance_before_cents, balance_after_cents,
            reference_type, reference_id, description,
            created_at
        FROM bc_transactions
        WHERE user_id = current_user_id
        ORDER BY created_at DESC
        LIMIT p_limit
        OFFSET p_offset
    ) t;
    
    RETURN jsonb_build_object(
        'success', true,
        'transactions', COALESCE(transactions, '[]'::jsonb),
        'total', total_count,
        'limit', p_limit,
        'offset', p_offset
    );
END;
$$;

-- Convert BC to USD display value
CREATE OR REPLACE FUNCTION bc_to_usd(p_bc_cents bigint)
RETURNS numeric
LANGUAGE sql
IMMUTABLE
AS $$
    SELECT p_bc_cents::numeric / 100;
$$;

-- Convert USD to BC
CREATE OR REPLACE FUNCTION usd_to_bc(p_usd numeric)
RETURNS bigint
LANGUAGE sql
IMMUTABLE
AS $$
    SELECT (p_usd * 100)::bigint;
$$;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION ensure_bc_wallet() TO authenticated;
GRANT EXECUTE ON FUNCTION get_bc_balance() TO authenticated;
GRANT EXECUTE ON FUNCTION get_bc_transactions(integer, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION bc_to_usd(bigint) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION usd_to_bc(numeric) TO authenticated, anon;

-- ===============================
-- TRIGGER: Auto-create wallet on profile creation
-- ===============================
CREATE OR REPLACE FUNCTION create_bc_wallet_on_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    INSERT INTO bc_wallets (user_id, balance_cents)
    VALUES (NEW.id, 0)
    ON CONFLICT (user_id) DO NOTHING;
    
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_profile_created_create_wallet ON profiles;
CREATE TRIGGER on_profile_created_create_wallet
    AFTER INSERT ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION create_bc_wallet_on_profile();

-- ===============================
-- GRANT BONUS BC TO NEW USERS (Welcome bonus)
-- ===============================
CREATE OR REPLACE FUNCTION grant_welcome_bonus()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Grant 100 BC ($1.00 USD) welcome bonus
    PERFORM credit_bc(
        NEW.user_id,
        100,  -- 100 BC = $1.00
        'earn_bonus',
        'signup',
        NEW.user_id,
        'Welcome bonus for joining Bor!'
    );
    
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_wallet_created_welcome_bonus ON bc_wallets;
CREATE TRIGGER on_wallet_created_welcome_bonus
    AFTER INSERT ON bc_wallets
    FOR EACH ROW
    EXECUTE FUNCTION grant_welcome_bonus();
