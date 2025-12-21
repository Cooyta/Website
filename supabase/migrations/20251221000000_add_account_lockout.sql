-- Add account lockout table for security
CREATE TABLE account_lockout (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    attempts integer DEFAULT 0,
    last_attempt timestamptz DEFAULT now(),
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    UNIQUE(user_id)
);

-- Add RLS policies
ALTER TABLE account_lockout ENABLE ROW LEVEL SECURITY;

-- Users can read their own lockout status
CREATE POLICY "Users can read their own lockout status" ON account_lockout FOR SELECT USING (auth.uid() = user_id);

-- Only service role can manage lockout records
CREATE POLICY "Service role can manage lockout" ON account_lockout FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- Add updated_at trigger
CREATE TRIGGER update_account_lockout_updated_at BEFORE UPDATE ON account_lockout FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();