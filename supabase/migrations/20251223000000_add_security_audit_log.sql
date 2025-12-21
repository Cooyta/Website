-- Add security audit log table for comprehensive security monitoring
CREATE TABLE security_audit_log (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type text NOT NULL,
    user_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
    ip_address inet,
    user_agent text,
    metadata jsonb DEFAULT '{}',
    severity text NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    source text NOT NULL CHECK (source IN ('frontend', 'backend', 'api')),
    timestamp timestamptz DEFAULT now(),
    created_at timestamptz DEFAULT now()
);

-- Add indexes for performance
CREATE INDEX idx_security_audit_log_user_id ON security_audit_log(user_id);
CREATE INDEX idx_security_audit_log_event_type ON security_audit_log(event_type);
CREATE INDEX idx_security_audit_log_timestamp ON security_audit_log(timestamp DESC);
CREATE INDEX idx_security_audit_log_severity ON security_audit_log(severity);
CREATE INDEX idx_security_audit_log_ip_address ON security_audit_log(ip_address);

-- Add RLS policies
ALTER TABLE security_audit_log ENABLE ROW LEVEL SECURITY;

-- Only service role can insert audit logs
CREATE POLICY "Service role can insert audit logs" ON security_audit_log FOR INSERT WITH CHECK (auth.jwt() ->> 'role' = 'service_role');

-- Admins can read all audit logs
CREATE POLICY "Admins can read audit logs" ON security_audit_log FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid()
        AND profiles.role = 'admin'
    )
);

-- Users can read their own audit logs
CREATE POLICY "Users can read their own audit logs" ON security_audit_log FOR SELECT USING (auth.uid() = user_id);