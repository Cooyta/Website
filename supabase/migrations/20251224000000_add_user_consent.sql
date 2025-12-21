-- Add user consent table for GDPR compliance
CREATE TABLE user_consent (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    marketing_consent boolean DEFAULT false,
    analytics_consent boolean DEFAULT false,
    consent_version text DEFAULT '1.0',
    ip_address inet,
    user_agent text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    UNIQUE(user_id)
);

-- Add RLS policies
ALTER TABLE user_consent ENABLE ROW LEVEL SECURITY;

-- Users can manage their own consent
CREATE POLICY "Users can manage their own consent" ON user_consent FOR ALL USING (auth.uid() = user_id);

-- Add updated_at trigger
CREATE TRIGGER update_user_consent_updated_at BEFORE UPDATE ON user_consent FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();