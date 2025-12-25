-- Content Moderation & Trust/Safety System
-- Automated detection, admin review, appeals, and audit logging

-- ============================================================================
-- MODERATION RULES ENGINE
-- ============================================================================

CREATE TABLE IF NOT EXISTS moderation_rules (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    description text,
    rule_type text NOT NULL, -- 'keyword', 'pattern', 'ml_score', 'behavior'
    target_type text NOT NULL, -- 'product', 'post', 'comment', 'message', 'profile', 'all'
    rule_config jsonb NOT NULL, -- e.g., { "keywords": ["scam", "illegal"], "threshold": 0.8 }
    action text NOT NULL, -- 'flag', 'hide', 'delete', 'ban_user'
    severity text DEFAULT 'medium', -- 'low', 'medium', 'high', 'critical'
    is_active boolean DEFAULT true,
    created_by uuid REFERENCES profiles(id),
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_moderation_rules_type ON moderation_rules(rule_type, is_active);
CREATE INDEX IF NOT EXISTS idx_moderation_rules_target ON moderation_rules(target_type, is_active);

-- ============================================================================
-- FLAGGED CONTENT
-- ============================================================================

CREATE TABLE IF NOT EXISTS flagged_content (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    content_type text NOT NULL, -- 'product', 'auction', 'post', 'comment', 'message', 'profile', 'review', 'service'
    content_id uuid NOT NULL,
    content_owner_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
    content_snapshot jsonb NOT NULL, -- Store copy of content at time of flag
    
    -- Flag details
    flag_reason text NOT NULL, -- 'illegal', 'scam', 'spam', 'hate', 'adult', 'fake', 'misleading', 'user_report'
    flag_source text NOT NULL, -- 'auto', 'user', 'admin'
    reporter_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
    auto_detection_score numeric(5, 4),
    rule_id uuid REFERENCES moderation_rules(id) ON DELETE SET NULL,
    
    -- Status
    status text DEFAULT 'pending', -- 'pending', 'reviewing', 'approved', 'rejected', 'escalated'
    priority integer DEFAULT 0, -- Higher = more urgent
    
    -- Review
    reviewer_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
    reviewed_at timestamptz,
    review_notes text,
    action_taken text, -- 'none', 'warning', 'hide', 'delete', 'ban_temp', 'ban_perm'
    
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_flagged_content_status ON flagged_content(status, priority DESC);
CREATE INDEX IF NOT EXISTS idx_flagged_content_type ON flagged_content(content_type, status);
CREATE INDEX IF NOT EXISTS idx_flagged_content_owner ON flagged_content(content_owner_id);
CREATE INDEX IF NOT EXISTS idx_flagged_content_reviewer ON flagged_content(reviewer_id);
CREATE INDEX IF NOT EXISTS idx_flagged_content_created ON flagged_content(created_at DESC);

-- ============================================================================
-- USER MODERATION HISTORY
-- ============================================================================

CREATE TABLE IF NOT EXISTS user_moderation_history (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    action text NOT NULL, -- 'warning', 'temp_ban', 'perm_ban', 'strike', 'appeal_approved', 'appeal_denied'
    reason text NOT NULL,
    details text,
    flagged_content_id uuid REFERENCES flagged_content(id) ON DELETE SET NULL,
    moderator_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
    expires_at timestamptz, -- For temp bans
    is_active boolean DEFAULT true,
    created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_user_mod_history_user ON user_moderation_history(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_mod_history_active ON user_moderation_history(user_id, is_active);

-- Strike system
CREATE TABLE IF NOT EXISTS user_strikes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    strike_count integer DEFAULT 0,
    last_strike_at timestamptz,
    strike_decay_at timestamptz, -- When strikes start decaying
    permanent_strikes integer DEFAULT 0, -- Never decay
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    UNIQUE(user_id)
);

CREATE INDEX IF NOT EXISTS idx_user_strikes_user ON user_strikes(user_id);

-- ============================================================================
-- APPEALS SYSTEM
-- ============================================================================

CREATE TABLE IF NOT EXISTS moderation_appeals (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    flagged_content_id uuid REFERENCES flagged_content(id) ON DELETE SET NULL,
    moderation_history_id uuid REFERENCES user_moderation_history(id) ON DELETE SET NULL,
    
    appeal_type text NOT NULL, -- 'content_removal', 'warning', 'ban', 'strike'
    appeal_reason text NOT NULL,
    supporting_evidence text,
    
    status text DEFAULT 'pending', -- 'pending', 'reviewing', 'approved', 'denied', 'closed'
    reviewer_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
    review_notes text,
    reviewed_at timestamptz,
    
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_appeals_user ON moderation_appeals(user_id);
CREATE INDEX IF NOT EXISTS idx_appeals_status ON moderation_appeals(status);
CREATE INDEX IF NOT EXISTS idx_appeals_created ON moderation_appeals(created_at DESC);

-- ============================================================================
-- MODERATION AUDIT LOG
-- ============================================================================

CREATE TABLE IF NOT EXISTS moderation_audit_log (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id uuid REFERENCES profiles(id) ON DELETE SET NULL, -- Moderator or system
    actor_type text DEFAULT 'admin', -- 'admin', 'system', 'auto'
    action text NOT NULL, -- 'flag', 'review', 'approve', 'reject', 'ban', 'unban', 'warning', etc.
    target_type text NOT NULL, -- 'content', 'user', 'appeal', 'rule'
    target_id uuid NOT NULL,
    details jsonb DEFAULT '{}',
    ip_address inet,
    user_agent text,
    created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_mod_audit_actor ON moderation_audit_log(actor_id);
CREATE INDEX IF NOT EXISTS idx_mod_audit_target ON moderation_audit_log(target_type, target_id);
CREATE INDEX IF NOT EXISTS idx_mod_audit_action ON moderation_audit_log(action);
CREATE INDEX IF NOT EXISTS idx_mod_audit_created ON moderation_audit_log(created_at DESC);

-- ============================================================================
-- KEYWORD BLACKLIST
-- ============================================================================

CREATE TABLE IF NOT EXISTS blocked_keywords (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    keyword text NOT NULL,
    category text NOT NULL, -- 'illegal', 'scam', 'hate', 'adult', 'spam'
    severity text DEFAULT 'medium', -- 'low', 'medium', 'high', 'critical'
    is_regex boolean DEFAULT false,
    is_active boolean DEFAULT true,
    created_at timestamptz DEFAULT now(),
    UNIQUE(keyword)
);

CREATE INDEX IF NOT EXISTS idx_blocked_keywords_category ON blocked_keywords(category, is_active);
CREATE INDEX IF NOT EXISTS idx_blocked_keywords_active ON blocked_keywords(is_active);

-- ============================================================================
-- USER REPORTS
-- ============================================================================

CREATE TABLE IF NOT EXISTS user_reports (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    reporter_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    reported_user_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
    content_type text, -- 'product', 'post', 'message', 'profile', etc.
    content_id uuid,
    
    reason text NOT NULL, -- 'spam', 'scam', 'harassment', 'hate', 'illegal', 'fake', 'other'
    description text,
    evidence_urls text[],
    
    status text DEFAULT 'pending', -- 'pending', 'reviewing', 'resolved', 'dismissed'
    flagged_content_id uuid REFERENCES flagged_content(id) ON DELETE SET NULL,
    
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_user_reports_reporter ON user_reports(reporter_id);
CREATE INDEX IF NOT EXISTS idx_user_reports_reported ON user_reports(reported_user_id);
CREATE INDEX IF NOT EXISTS idx_user_reports_status ON user_reports(status);
CREATE INDEX IF NOT EXISTS idx_user_reports_created ON user_reports(created_at DESC);

-- ============================================================================
-- HELPER FUNCTIONS
-- ============================================================================

-- Check content against keyword blacklist
CREATE OR REPLACE FUNCTION check_content_for_keywords(p_content text)
RETURNS TABLE (
    matched boolean,
    keyword text,
    category text,
    severity text
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        true as matched,
        bk.keyword,
        bk.category,
        bk.severity
    FROM blocked_keywords bk
    WHERE bk.is_active = true
    AND (
        (bk.is_regex = false AND p_content ILIKE '%' || bk.keyword || '%')
        OR (bk.is_regex = true AND p_content ~ bk.keyword)
    )
    LIMIT 10;
END;
$$ LANGUAGE plpgsql STABLE;

-- Flag content for review
CREATE OR REPLACE FUNCTION flag_content(
    p_content_type text,
    p_content_id uuid,
    p_flag_reason text,
    p_flag_source text,
    p_reporter_id uuid DEFAULT NULL,
    p_detection_score numeric DEFAULT NULL,
    p_rule_id uuid DEFAULT NULL
)
RETURNS uuid AS $$
DECLARE
    v_flag_id uuid;
    v_content_owner uuid;
    v_content_snapshot jsonb;
    v_priority integer;
BEGIN
    -- Get content owner and snapshot based on type
    CASE p_content_type
        WHEN 'product' THEN
            SELECT seller_id, to_jsonb(p.*) INTO v_content_owner, v_content_snapshot
            FROM products p WHERE id = p_content_id;
        WHEN 'post' THEN
            SELECT user_id, to_jsonb(p.*) INTO v_content_owner, v_content_snapshot
            FROM posts p WHERE id = p_content_id;
        WHEN 'profile' THEN
            SELECT id, to_jsonb(p.*) INTO v_content_owner, v_content_snapshot
            FROM profiles p WHERE id = p_content_id;
        WHEN 'comment' THEN
            SELECT user_id, to_jsonb(c.*) INTO v_content_owner, v_content_snapshot
            FROM comments c WHERE id = p_content_id;
        WHEN 'review' THEN
            SELECT user_id, to_jsonb(r.*) INTO v_content_owner, v_content_snapshot
            FROM reviews r WHERE id = p_content_id;
        WHEN 'auction' THEN
            SELECT seller_id, to_jsonb(a.*) INTO v_content_owner, v_content_snapshot
            FROM auctions a WHERE id = p_content_id;
        WHEN 'service' THEN
            SELECT provider_id, to_jsonb(s.*) INTO v_content_owner, v_content_snapshot
            FROM services s WHERE id = p_content_id;
        ELSE
            v_content_snapshot := '{}'::jsonb;
    END CASE;
    
    -- Calculate priority based on reason and source
    v_priority := CASE p_flag_reason
        WHEN 'illegal' THEN 100
        WHEN 'scam' THEN 90
        WHEN 'hate' THEN 80
        WHEN 'adult' THEN 70
        WHEN 'fake' THEN 60
        WHEN 'misleading' THEN 50
        WHEN 'spam' THEN 30
        ELSE 10
    END;
    
    -- Increase priority for user reports
    IF p_flag_source = 'user' THEN
        v_priority := v_priority + 20;
    END IF;
    
    -- Insert flag
    INSERT INTO flagged_content (
        content_type, content_id, content_owner_id, content_snapshot,
        flag_reason, flag_source, reporter_id, auto_detection_score, rule_id, priority
    )
    VALUES (
        p_content_type, p_content_id, v_content_owner, v_content_snapshot,
        p_flag_reason, p_flag_source, p_reporter_id, p_detection_score, p_rule_id, v_priority
    )
    RETURNING id INTO v_flag_id;
    
    -- Log the action
    INSERT INTO moderation_audit_log (actor_id, actor_type, action, target_type, target_id, details)
    VALUES (
        p_reporter_id,
        CASE p_flag_source WHEN 'auto' THEN 'system' WHEN 'admin' THEN 'admin' ELSE 'user' END,
        'flag',
        'content',
        v_flag_id,
        jsonb_build_object(
            'content_type', p_content_type,
            'content_id', p_content_id,
            'reason', p_flag_reason
        )
    );
    
    RETURN v_flag_id;
END;
$$ LANGUAGE plpgsql;

-- Review flagged content
CREATE OR REPLACE FUNCTION review_flagged_content(
    p_flag_id uuid,
    p_reviewer_id uuid,
    p_action text, -- 'approve', 'reject'
    p_action_taken text DEFAULT 'none',
    p_notes text DEFAULT NULL
)
RETURNS jsonb AS $$
DECLARE
    v_flag record;
    v_strike_count integer;
BEGIN
    -- Get flag
    SELECT * INTO v_flag FROM flagged_content WHERE id = p_flag_id;
    
    IF v_flag IS NULL THEN
        RETURN jsonb_build_object('success', false, 'error', 'Flag not found');
    END IF;
    
    -- Update flag
    UPDATE flagged_content
    SET 
        status = CASE p_action WHEN 'approve' THEN 'approved' ELSE 'rejected' END,
        reviewer_id = p_reviewer_id,
        reviewed_at = now(),
        review_notes = p_notes,
        action_taken = p_action_taken,
        updated_at = now()
    WHERE id = p_flag_id;
    
    -- If approved and action required
    IF p_action = 'approve' AND p_action_taken != 'none' THEN
        -- Add to user moderation history
        INSERT INTO user_moderation_history (
            user_id, action, reason, details, flagged_content_id, moderator_id
        )
        VALUES (
            v_flag.content_owner_id,
            p_action_taken,
            v_flag.flag_reason,
            p_notes,
            p_flag_id,
            p_reviewer_id
        );
        
        -- Add strike if warranted
        IF p_action_taken IN ('warning', 'hide', 'delete') THEN
            INSERT INTO user_strikes (user_id, strike_count, last_strike_at)
            VALUES (v_flag.content_owner_id, 1, now())
            ON CONFLICT (user_id) DO UPDATE SET
                strike_count = user_strikes.strike_count + 1,
                last_strike_at = now(),
                updated_at = now()
            RETURNING strike_count INTO v_strike_count;
            
            -- Auto-ban if too many strikes
            IF v_strike_count >= 3 THEN
                UPDATE profiles SET is_suspended = true WHERE id = v_flag.content_owner_id;
                
                INSERT INTO user_moderation_history (
                    user_id, action, reason, moderator_id
                )
                VALUES (
                    v_flag.content_owner_id,
                    'temp_ban',
                    'Automatic suspension due to ' || v_strike_count || ' strikes',
                    p_reviewer_id
                );
            END IF;
        END IF;
        
        -- Take action on content
        CASE v_flag.content_type
            WHEN 'product' THEN
                IF p_action_taken IN ('hide', 'delete') THEN
                    UPDATE products SET status = 'suspended' WHERE id = v_flag.content_id;
                END IF;
            WHEN 'post' THEN
                IF p_action_taken IN ('hide', 'delete') THEN
                    UPDATE posts SET is_public = false WHERE id = v_flag.content_id;
                END IF;
            WHEN 'auction' THEN
                IF p_action_taken IN ('hide', 'delete') THEN
                    UPDATE auctions SET status = 'cancelled' WHERE id = v_flag.content_id;
                END IF;
            ELSE NULL;
        END CASE;
    END IF;
    
    -- Log the review
    INSERT INTO moderation_audit_log (actor_id, actor_type, action, target_type, target_id, details)
    VALUES (
        p_reviewer_id,
        'admin',
        'review_' || p_action,
        'content',
        p_flag_id,
        jsonb_build_object(
            'action_taken', p_action_taken,
            'notes', p_notes
        )
    );
    
    RETURN jsonb_build_object('success', true, 'action', p_action_taken);
END;
$$ LANGUAGE plpgsql;

-- Get moderation queue
CREATE OR REPLACE FUNCTION get_moderation_queue(
    p_status text DEFAULT 'pending',
    p_content_type text DEFAULT NULL,
    p_limit integer DEFAULT 50,
    p_offset integer DEFAULT 0
)
RETURNS TABLE (
    id uuid,
    content_type text,
    content_id uuid,
    content_snapshot jsonb,
    content_owner_id uuid,
    content_owner_username text,
    flag_reason text,
    flag_source text,
    reporter_username text,
    auto_detection_score numeric,
    priority integer,
    status text,
    created_at timestamptz
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        fc.id,
        fc.content_type,
        fc.content_id,
        fc.content_snapshot,
        fc.content_owner_id,
        owner.username as content_owner_username,
        fc.flag_reason,
        fc.flag_source,
        reporter.username as reporter_username,
        fc.auto_detection_score,
        fc.priority,
        fc.status,
        fc.created_at
    FROM flagged_content fc
    LEFT JOIN profiles owner ON owner.id = fc.content_owner_id
    LEFT JOIN profiles reporter ON reporter.id = fc.reporter_id
    WHERE fc.status = p_status
    AND (p_content_type IS NULL OR fc.content_type = p_content_type)
    ORDER BY fc.priority DESC, fc.created_at ASC
    LIMIT p_limit
    OFFSET p_offset;
END;
$$ LANGUAGE plpgsql STABLE;

-- Get user moderation summary
CREATE OR REPLACE FUNCTION get_user_moderation_summary(p_user_id uuid)
RETURNS jsonb AS $$
DECLARE
    v_result jsonb;
BEGIN
    SELECT jsonb_build_object(
        'strikes', COALESCE(s.strike_count, 0),
        'permanent_strikes', COALESCE(s.permanent_strikes, 0),
        'last_strike_at', s.last_strike_at,
        'active_warnings', (
            SELECT COUNT(*) FROM user_moderation_history
            WHERE user_id = p_user_id AND action = 'warning' AND is_active = true
        ),
        'total_flags', (
            SELECT COUNT(*) FROM flagged_content WHERE content_owner_id = p_user_id
        ),
        'pending_appeals', (
            SELECT COUNT(*) FROM moderation_appeals WHERE user_id = p_user_id AND status = 'pending'
        ),
        'is_suspended', (
            SELECT is_suspended FROM profiles WHERE id = p_user_id
        )
    ) INTO v_result
    FROM user_strikes s
    WHERE s.user_id = p_user_id;
    
    RETURN COALESCE(v_result, jsonb_build_object(
        'strikes', 0,
        'permanent_strikes', 0,
        'active_warnings', 0,
        'total_flags', 0,
        'pending_appeals', 0,
        'is_suspended', false
    ));
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================================================
-- CONTENT VALIDATION TRIGGERS
-- ============================================================================

-- Validate product content on insert/update
CREATE OR REPLACE FUNCTION validate_product_content()
RETURNS trigger AS $$
DECLARE
    v_match record;
BEGIN
    -- Check title and description against keywords
    FOR v_match IN SELECT * FROM check_content_for_keywords(NEW.title || ' ' || COALESCE(NEW.description, ''))
    LOOP
        -- Flag if critical or high severity
        IF v_match.severity IN ('critical', 'high') THEN
            PERFORM flag_content(
                'product',
                NEW.id,
                v_match.category,
                'auto',
                NULL,
                0.9,
                NULL
            );
            
            -- Block critical content
            IF v_match.severity = 'critical' THEN
                RAISE EXCEPTION 'Content violates platform policies';
            END IF;
        END IF;
    END LOOP;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_validate_product ON products;
CREATE TRIGGER trg_validate_product
    AFTER INSERT OR UPDATE OF title, description ON products
    FOR EACH ROW
    EXECUTE FUNCTION validate_product_content();

-- Validate post content
CREATE OR REPLACE FUNCTION validate_post_content()
RETURNS trigger AS $$
DECLARE
    v_match record;
BEGIN
    FOR v_match IN SELECT * FROM check_content_for_keywords(COALESCE(NEW.content, ''))
    LOOP
        IF v_match.severity IN ('critical', 'high') THEN
            PERFORM flag_content(
                'post',
                NEW.id,
                v_match.category,
                'auto',
                NULL,
                0.9,
                NULL
            );
            
            IF v_match.severity = 'critical' THEN
                RAISE EXCEPTION 'Content violates platform policies';
            END IF;
        END IF;
    END LOOP;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_validate_post ON posts;
CREATE TRIGGER trg_validate_post
    AFTER INSERT OR UPDATE OF content ON posts
    FOR EACH ROW
    EXECUTE FUNCTION validate_post_content();

-- ============================================================================
-- RLS POLICIES
-- ============================================================================

ALTER TABLE moderation_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE flagged_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_moderation_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_strikes ENABLE ROW LEVEL SECURITY;
ALTER TABLE moderation_appeals ENABLE ROW LEVEL SECURITY;
ALTER TABLE moderation_audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_keywords ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_reports ENABLE ROW LEVEL SECURITY;

-- Only admins can manage moderation rules
CREATE POLICY "Admins can manage moderation rules" ON moderation_rules
    FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Only admins can view/manage flagged content
CREATE POLICY "Admins can manage flagged content" ON flagged_content
    FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Users can see their own moderation history
CREATE POLICY "Users can view own moderation history" ON user_moderation_history
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Admins can manage moderation history" ON user_moderation_history
    FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Users can see their own strikes
CREATE POLICY "Users can view own strikes" ON user_strikes
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Admins can manage strikes" ON user_strikes
    FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Users can manage their own appeals
CREATE POLICY "Users can manage own appeals" ON moderation_appeals
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can create appeals" ON moderation_appeals
    FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can manage all appeals" ON moderation_appeals
    FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Only admins can view audit logs
CREATE POLICY "Admins can view audit logs" ON moderation_audit_log
    FOR SELECT USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Only admins can manage keywords
CREATE POLICY "Admins can manage keywords" ON blocked_keywords
    FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Users can create reports
CREATE POLICY "Users can create reports" ON user_reports
    FOR INSERT WITH CHECK (reporter_id = auth.uid());

CREATE POLICY "Users can view own reports" ON user_reports
    FOR SELECT USING (reporter_id = auth.uid());

CREATE POLICY "Admins can manage reports" ON user_reports
    FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- ============================================================================
-- SEED DATA
-- ============================================================================

-- Insert common blocked keywords (examples)
INSERT INTO blocked_keywords (keyword, category, severity, is_regex)
VALUES 
    ('scam', 'scam', 'high', false),
    ('fraud', 'scam', 'high', false),
    ('fake id', 'illegal', 'critical', false),
    ('counterfeit', 'illegal', 'high', false),
    ('replica', 'fake', 'medium', false),
    ('get rich quick', 'scam', 'medium', false),
    ('free money', 'scam', 'medium', false),
    ('whatsapp', 'spam', 'low', false),
    ('telegram only', 'scam', 'medium', false)
ON CONFLICT (keyword) DO NOTHING;

-- Insert default moderation rules
INSERT INTO moderation_rules (name, rule_type, target_type, rule_config, action, severity)
VALUES 
    ('Keyword Detection', 'keyword', 'all', 
     '{"use_blocklist": true}'::jsonb, 
     'flag', 'medium'),
    ('New Account High Value', 'behavior', 'product',
     '{"min_account_age_days": 0, "max_account_age_days": 7, "min_price": 500}'::jsonb,
     'flag', 'medium'),
    ('Rapid Posting', 'behavior', 'product',
     '{"max_posts_per_hour": 20}'::jsonb,
     'flag', 'low')
ON CONFLICT DO NOTHING;

