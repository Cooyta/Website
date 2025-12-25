-- 20251226000000_moderation_messaging_system.sql
-- Complete moderation and messaging system tables

-- ============================================================================
-- MODERATION SYSTEM
-- ============================================================================

-- User reports table
CREATE TABLE IF NOT EXISTS user_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  reported_user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  content_type TEXT, -- 'product', 'post', 'message', 'profile', 'auction', 'review', 'comment'
  content_id UUID,
  reason TEXT NOT NULL, -- 'spam', 'scam', 'harassment', 'hate', 'illegal', 'fake', 'other'
  description TEXT,
  evidence_urls TEXT[],
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'reviewing', 'resolved', 'dismissed'
  reviewed_by UUID REFERENCES profiles(id),
  reviewed_at TIMESTAMPTZ,
  resolution TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Flagged content table (for automated + manual flagging)
CREATE TABLE IF NOT EXISTS flagged_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content_type TEXT NOT NULL,
  content_id UUID NOT NULL,
  content_snapshot JSONB, -- Snapshot of content at flag time
  content_owner_id UUID REFERENCES profiles(id),
  content_owner_username TEXT,
  flag_reason TEXT NOT NULL,
  flag_source TEXT NOT NULL DEFAULT 'user', -- 'auto', 'user', 'admin'
  reporter_id UUID REFERENCES profiles(id),
  reporter_username TEXT,
  auto_detection_score NUMERIC(5,2),
  priority INTEGER NOT NULL DEFAULT 5, -- 1 = highest, 10 = lowest
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'reviewing', 'approved', 'rejected', 'escalated'
  reviewer_id UUID REFERENCES profiles(id),
  action_taken TEXT, -- 'none', 'warning', 'hide', 'delete', 'ban_temp', 'ban_perm'
  review_notes TEXT,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- User moderation history
CREATE TABLE IF NOT EXISTS user_moderation_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  action TEXT NOT NULL, -- 'warning', 'mute', 'temp_ban', 'perm_ban', 'strike', 'content_delete'
  reason TEXT NOT NULL,
  details TEXT,
  moderator_id UUID REFERENCES profiles(id),
  related_content_id UUID,
  related_content_type TEXT,
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- User strikes tracking
CREATE TABLE IF NOT EXISTS user_strikes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
  strike_count INTEGER NOT NULL DEFAULT 0,
  permanent_strikes INTEGER NOT NULL DEFAULT 0,
  last_strike_at TIMESTAMPTZ,
  strike_decay_at TIMESTAMPTZ, -- When strikes should decay
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Moderation appeals
CREATE TABLE IF NOT EXISTS moderation_appeals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  appeal_type TEXT NOT NULL, -- 'content_removal', 'warning', 'ban', 'strike'
  flagged_content_id UUID REFERENCES flagged_content(id),
  moderation_history_id UUID REFERENCES user_moderation_history(id),
  appeal_reason TEXT NOT NULL,
  supporting_evidence TEXT,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'reviewing', 'approved', 'denied', 'closed'
  reviewer_id UUID REFERENCES profiles(id),
  review_notes TEXT,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Blocked keywords for auto-detection
CREATE TABLE IF NOT EXISTS blocked_keywords (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  keyword TEXT NOT NULL,
  category TEXT NOT NULL, -- 'illegal', 'scam', 'spam', 'fake', 'hate', 'adult'
  severity TEXT NOT NULL DEFAULT 'medium', -- 'low', 'medium', 'high', 'critical'
  is_regex BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Moderation audit log
CREATE TABLE IF NOT EXISTS moderation_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES profiles(id),
  actor_type TEXT NOT NULL DEFAULT 'admin', -- 'admin', 'system', 'user'
  action TEXT NOT NULL,
  target_type TEXT NOT NULL, -- 'user', 'content', 'appeal', 'keyword'
  target_id UUID,
  details JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- MESSAGING SYSTEM ENHANCEMENTS
-- ============================================================================

-- Message attachments
CREATE TABLE IF NOT EXISTS message_attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id UUID NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  file_type TEXT NOT NULL, -- 'image', 'file', 'voice'
  file_url TEXT NOT NULL,
  file_name TEXT,
  file_size INTEGER,
  thumbnail_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Message reactions
CREATE TABLE IF NOT EXISTS message_reactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id UUID NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  reaction TEXT NOT NULL, -- emoji
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(message_id, user_id, reaction)
);

-- Typing indicators (ephemeral, cleaned up regularly)
CREATE TABLE IF NOT EXISTS typing_indicators (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '5 seconds'),
  UNIQUE(conversation_id, user_id)
);

-- Message reports
CREATE TABLE IF NOT EXISTS message_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id UUID NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  reporter_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- INDEXES
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_user_reports_status ON user_reports(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_reports_reporter ON user_reports(reporter_id);
CREATE INDEX IF NOT EXISTS idx_flagged_content_status ON flagged_content(status, priority, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_flagged_content_owner ON flagged_content(content_owner_id);
CREATE INDEX IF NOT EXISTS idx_user_moderation_history_user ON user_moderation_history(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_moderation_history_active ON user_moderation_history(user_id, is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_moderation_appeals_user ON moderation_appeals(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_moderation_appeals_status ON moderation_appeals(status, created_at);
CREATE INDEX IF NOT EXISTS idx_moderation_audit_log_actor ON moderation_audit_log(actor_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_moderation_audit_log_target ON moderation_audit_log(target_type, target_id);
CREATE INDEX IF NOT EXISTS idx_message_attachments_message ON message_attachments(message_id);
CREATE INDEX IF NOT EXISTS idx_message_reactions_message ON message_reactions(message_id);
CREATE INDEX IF NOT EXISTS idx_typing_indicators_conv ON typing_indicators(conversation_id);
CREATE INDEX IF NOT EXISTS idx_typing_indicators_expires ON typing_indicators(expires_at);

-- ============================================================================
-- RLS POLICIES
-- ============================================================================

ALTER TABLE user_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE flagged_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_moderation_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_strikes ENABLE ROW LEVEL SECURITY;
ALTER TABLE moderation_appeals ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_keywords ENABLE ROW LEVEL SECURITY;
ALTER TABLE moderation_audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE typing_indicators ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_reports ENABLE ROW LEVEL SECURITY;

-- User reports: users can create, admins can manage
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_policy p
    WHERE p.polname = 'Users can create reports' AND p.polrelid = 'public.user_reports'::regclass
  ) THEN
    EXECUTE $policy$
    CREATE POLICY "Users can create reports" ON user_reports
      FOR INSERT TO authenticated
      WITH CHECK (auth.uid() = reporter_id);
    $policy$;
  END IF;
END
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_policy p
    WHERE p.polname = 'Users can view own reports' AND p.polrelid = 'public.user_reports'::regclass
  ) THEN
    EXECUTE $policy$
    CREATE POLICY "Users can view own reports" ON user_reports
      FOR SELECT TO authenticated
      USING (auth.uid() = reporter_id OR EXISTS (
        SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
      ));
    $policy$;
  END IF;
END
$$;

-- Flagged content: admins only
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_policy p
    WHERE p.polname = 'Admins manage flagged content' AND p.polrelid = 'public.flagged_content'::regclass
  ) THEN
    EXECUTE $policy$
    CREATE POLICY "Admins manage flagged content" ON flagged_content
      FOR ALL TO authenticated
      USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
    $policy$;
  END IF;
END
$$;

-- Moderation history: user can see own, admins can see all
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_policy p
    WHERE p.polname = 'Users view own moderation history' AND p.polrelid = 'public.user_moderation_history'::regclass
  ) THEN
    EXECUTE $policy$
    CREATE POLICY "Users view own moderation history" ON user_moderation_history
      FOR SELECT TO authenticated
      USING (auth.uid() = user_id OR EXISTS (
        SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
      ));
    $policy$;
  END IF;
END
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_policy p
    WHERE p.polname = 'Admins create moderation history' AND p.polrelid = 'public.user_moderation_history'::regclass
  ) THEN
    EXECUTE $policy$
    CREATE POLICY "Admins create moderation history" ON user_moderation_history
      FOR INSERT TO authenticated
      WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
    $policy$;
  END IF;
END
$$;

-- User strikes: user can see own
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_policy p
    WHERE p.polname = 'Users view own strikes' AND p.polrelid = 'public.user_strikes'::regclass
  ) THEN
    EXECUTE $policy$
    CREATE POLICY "Users view own strikes" ON user_strikes
      FOR SELECT TO authenticated
      USING (auth.uid() = user_id);
    $policy$;
  END IF;
END
$$;

-- Appeals: users manage own
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_policy p
    WHERE p.polname = 'Users manage own appeals' AND p.polrelid = 'public.moderation_appeals'::regclass
  ) THEN
    EXECUTE $policy$
    CREATE POLICY "Users manage own appeals" ON moderation_appeals
      FOR ALL TO authenticated
      USING (auth.uid() = user_id OR EXISTS (
        SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
      ));
    $policy$;
  END IF;
END
$$;

-- Blocked keywords: admins only
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_policy p
    WHERE p.polname = 'Admins manage blocked keywords' AND p.polrelid = 'public.blocked_keywords'::regclass
  ) THEN
    EXECUTE $policy$
    CREATE POLICY "Admins manage blocked keywords" ON blocked_keywords
      FOR ALL TO authenticated
      USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
    $policy$;
  END IF;
END
$$;

-- Audit log: admins only
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_policy p
    WHERE p.polname = 'Admins view audit log' AND p.polrelid = 'public.moderation_audit_log'::regclass
  ) THEN
    EXECUTE $policy$
    CREATE POLICY "Admins view audit log" ON moderation_audit_log
      FOR SELECT TO authenticated
      USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
    $policy$;
  END IF;
END
$$;

-- Message attachments: conversation participants
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_policy p
    WHERE p.polname = 'Participants view attachments' AND p.polrelid = 'public.message_attachments'::regclass
  ) THEN
    EXECUTE $policy$
    CREATE POLICY "Participants view attachments" ON message_attachments
      FOR SELECT TO authenticated
      USING (EXISTS (
        SELECT 1 FROM messages m
        JOIN conversation_participants cp ON cp.conversation_id = m.conversation_id
        WHERE m.id = message_attachments.message_id AND cp.user_id = auth.uid()
      ));
    $policy$;
  END IF;
END
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_policy p
    WHERE p.polname = 'Participants create attachments' AND p.polrelid = 'public.message_attachments'::regclass
  ) THEN
    EXECUTE $policy$
    CREATE POLICY "Participants create attachments" ON message_attachments
      FOR INSERT TO authenticated
      WITH CHECK (EXISTS (
        SELECT 1 FROM messages m WHERE m.id = message_id AND m.sender_id = auth.uid()
      ));
    $policy$;
  END IF;
END
$$;

-- Message reactions: conversation participants
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_policy p
    WHERE p.polname = 'Participants manage reactions' AND p.polrelid = 'public.message_reactions'::regclass
  ) THEN
    EXECUTE $policy$
    CREATE POLICY "Participants manage reactions" ON message_reactions
      FOR ALL TO authenticated
      USING (EXISTS (
        SELECT 1 FROM messages m
        JOIN conversation_participants cp ON cp.conversation_id = m.conversation_id
        WHERE m.id = message_reactions.message_id AND cp.user_id = auth.uid()
      ));
    $policy$;
  END IF;
END
$$;

-- Typing indicators: participants
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_policy p
    WHERE p.polname = 'Participants manage typing' AND p.polrelid = 'public.typing_indicators'::regclass
  ) THEN
    EXECUTE $policy$
    CREATE POLICY "Participants manage typing" ON typing_indicators
      FOR ALL TO authenticated
      USING (EXISTS (
        SELECT 1 FROM conversation_participants WHERE conversation_id = typing_indicators.conversation_id AND user_id = auth.uid()
      ));
    $policy$;
  END IF;
END
$$;

-- Message reports: users can create
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_policy p
    WHERE p.polname = 'Users create message reports' AND p.polrelid = 'public.message_reports'::regclass
  ) THEN
    EXECUTE $policy$
    CREATE POLICY "Users create message reports" ON message_reports
      FOR INSERT TO authenticated
      WITH CHECK (auth.uid() = reporter_id);
    $policy$;
  END IF;
END
$$;

-- ============================================================================
-- FUNCTIONS
-- ============================================================================

-- Flag content function
CREATE OR REPLACE FUNCTION flag_content(
  p_content_type TEXT,
  p_content_id UUID,
  p_flag_reason TEXT,
  p_flag_source TEXT DEFAULT 'user',
  p_reporter_id UUID DEFAULT NULL,
  p_auto_score NUMERIC DEFAULT NULL
) RETURNS UUID AS $$
DECLARE
  v_flag_id UUID;
  v_content_snapshot JSONB;
  v_owner_id UUID;
  v_owner_username TEXT;
  v_reporter_username TEXT;
  v_priority INTEGER;
BEGIN
  -- Get content snapshot based on type
  IF p_content_type = 'product' THEN
    SELECT jsonb_build_object('title', title, 'description', description, 'price', price),
           seller_id
    INTO v_content_snapshot, v_owner_id
    FROM products WHERE id = p_content_id;
  ELSIF p_content_type = 'post' THEN
    SELECT jsonb_build_object('content', content),
           user_id
    INTO v_content_snapshot, v_owner_id
    FROM posts WHERE id = p_content_id;
  END IF;

  -- Get owner username
  SELECT username INTO v_owner_username FROM profiles WHERE id = v_owner_id;
  
  -- Get reporter username
  IF p_reporter_id IS NOT NULL THEN
    SELECT username INTO v_reporter_username FROM profiles WHERE id = p_reporter_id;
  END IF;

  -- Calculate priority based on reason and auto score
  v_priority := CASE p_flag_reason
    WHEN 'illegal' THEN 1
    WHEN 'scam' THEN 2
    WHEN 'hate' THEN 2
    WHEN 'harassment' THEN 3
    WHEN 'spam' THEN 5
    ELSE 5
  END;

  -- Adjust priority based on auto score
  IF p_auto_score IS NOT NULL AND p_auto_score > 80 THEN
    v_priority := v_priority - 1;
  END IF;

  -- Insert flag
  INSERT INTO flagged_content (
    content_type, content_id, content_snapshot, content_owner_id, content_owner_username,
    flag_reason, flag_source, reporter_id, reporter_username, auto_detection_score, priority
  ) VALUES (
    p_content_type, p_content_id, v_content_snapshot, v_owner_id, v_owner_username,
    p_flag_reason, p_flag_source, p_reporter_id, v_reporter_username, p_auto_score, v_priority
  )
  ON CONFLICT DO NOTHING
  RETURNING id INTO v_flag_id;

  RETURN v_flag_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Get moderation queue
-- If function exists with a different return type, drop it first to avoid
-- "cannot change return type of existing function" errors during migrations.
DROP FUNCTION IF EXISTS get_moderation_queue(TEXT, TEXT, INTEGER, INTEGER);

CREATE OR REPLACE FUNCTION get_moderation_queue(
  p_status TEXT DEFAULT 'pending',
  p_content_type TEXT DEFAULT NULL,
  p_limit INTEGER DEFAULT 50,
  p_offset INTEGER DEFAULT 0
) RETURNS SETOF flagged_content AS $$
BEGIN
  RETURN QUERY
  SELECT *
  FROM flagged_content
  WHERE status = p_status
    AND (p_content_type IS NULL OR content_type = p_content_type)
  ORDER BY priority ASC, created_at ASC
  LIMIT p_limit OFFSET p_offset;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Review flagged content
CREATE OR REPLACE FUNCTION review_flagged_content(
  p_flag_id UUID,
  p_reviewer_id UUID,
  p_action TEXT, -- 'approve' or 'reject'
  p_action_taken TEXT DEFAULT 'none',
  p_notes TEXT DEFAULT NULL
) RETURNS JSONB AS $$
DECLARE
  v_flag RECORD;
BEGIN
  -- Get flag
  SELECT * INTO v_flag FROM flagged_content WHERE id = p_flag_id;
  
  IF v_flag IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Flag not found');
  END IF;

  -- Update flag
  UPDATE flagged_content SET
    status = CASE WHEN p_action = 'approve' THEN 'approved' ELSE 'rejected' END,
    reviewer_id = p_reviewer_id,
    action_taken = p_action_taken,
    review_notes = p_notes,
    reviewed_at = NOW(),
    updated_at = NOW()
  WHERE id = p_flag_id;

  -- If rejected, apply action
  IF p_action = 'reject' AND v_flag.content_owner_id IS NOT NULL THEN
    -- Add to moderation history
    INSERT INTO user_moderation_history (user_id, action, reason, moderator_id, related_content_id, related_content_type)
    VALUES (v_flag.content_owner_id, p_action_taken, v_flag.flag_reason, p_reviewer_id, v_flag.content_id, v_flag.content_type);

    -- Add strike if needed
    IF p_action_taken IN ('warning', 'strike', 'delete') THEN
      INSERT INTO user_strikes (user_id, strike_count, last_strike_at)
      VALUES (v_flag.content_owner_id, 1, NOW())
      ON CONFLICT (user_id) DO UPDATE SET
        strike_count = user_strikes.strike_count + 1,
        last_strike_at = NOW(),
        updated_at = NOW();
    END IF;

    -- Ban if permanent
    IF p_action_taken = 'ban_perm' THEN
      UPDATE profiles SET is_suspended = true WHERE id = v_flag.content_owner_id;
    END IF;
  END IF;

  -- Log action
  INSERT INTO moderation_audit_log (actor_id, actor_type, action, target_type, target_id, details)
  VALUES (p_reviewer_id, 'admin', 'review_content', 'flagged_content', p_flag_id, 
    jsonb_build_object('decision', p_action, 'action_taken', p_action_taken));

  RETURN jsonb_build_object('success', true);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Get user moderation summary
CREATE OR REPLACE FUNCTION get_user_moderation_summary(p_user_id UUID)
RETURNS JSONB AS $$
DECLARE
  v_result JSONB;
BEGIN
  SELECT jsonb_build_object(
    'strikes', COALESCE((SELECT strike_count FROM user_strikes WHERE user_id = p_user_id), 0),
    'permanent_strikes', COALESCE((SELECT permanent_strikes FROM user_strikes WHERE user_id = p_user_id), 0),
    'last_strike_at', (SELECT last_strike_at FROM user_strikes WHERE user_id = p_user_id),
    'active_warnings', (SELECT COUNT(*) FROM user_moderation_history WHERE user_id = p_user_id AND action = 'warning' AND is_active = true),
    'total_flags', (SELECT COUNT(*) FROM flagged_content WHERE content_owner_id = p_user_id),
    'pending_appeals', (SELECT COUNT(*) FROM moderation_appeals WHERE user_id = p_user_id AND status = 'pending'),
    'is_suspended', (SELECT is_suspended FROM profiles WHERE id = p_user_id)
  ) INTO v_result;
  
  RETURN v_result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Check chat rate limit
CREATE OR REPLACE FUNCTION check_chat_rate_limit(
  p_user_id UUID,
  p_conversation_id UUID,
  p_max_messages INTEGER DEFAULT 30,
  p_window_seconds INTEGER DEFAULT 60
) RETURNS BOOLEAN AS $$
DECLARE
  v_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_count
  FROM messages
  WHERE sender_id = p_user_id
    AND conversation_id = p_conversation_id
    AND created_at > NOW() - (p_window_seconds || ' seconds')::INTERVAL;
  
  RETURN v_count < p_max_messages;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Mark messages as read
CREATE OR REPLACE FUNCTION mark_messages_read(
  p_user_id UUID,
  p_conversation_id UUID
) RETURNS INTEGER AS $$
DECLARE
  v_count INTEGER;
BEGIN
  -- Update messages
  UPDATE messages SET
    delivery_status = 'read',
    read_at = NOW()
  WHERE conversation_id = p_conversation_id
    AND sender_id != p_user_id
    AND delivery_status != 'read';
  
  GET DIAGNOSTICS v_count = ROW_COUNT;

  -- Reset unread count
  UPDATE conversation_participants SET
    unread_count = 0,
    last_read_at = NOW()
  WHERE conversation_id = p_conversation_id
    AND user_id = p_user_id;

  RETURN v_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Get conversations for user (formatted for UI)
DROP FUNCTION IF EXISTS get_conversations_for_user(UUID);
CREATE OR REPLACE FUNCTION get_conversations_for_user(p_user_id UUID)
RETURNS TABLE (
  conversation_id UUID,
  other_user_id UUID,
  other_user_name TEXT,
  other_user_avatar TEXT,
  last_message TEXT,
  last_message_time TIMESTAMPTZ,
  unread_count INTEGER,
  is_online BOOLEAN
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    c.id as conversation_id,
    other_p.id as other_user_id,
    COALESCE(other_profile.display_name, other_profile.username) as other_user_name,
    other_profile.avatar_url as other_user_avatar,
    (SELECT content FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message,
    (SELECT created_at FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message_time,
    COALESCE(my_p.unread_count, 0)::INTEGER as unread_count,
    COALESCE(other_profile.is_online, false) as is_online
  FROM conversations c
  JOIN conversation_participants my_p ON my_p.conversation_id = c.id AND my_p.user_id = p_user_id
  JOIN conversation_participants other_p ON other_p.conversation_id = c.id AND other_p.user_id != p_user_id
  JOIN profiles other_profile ON other_profile.id = other_p.user_id
  ORDER BY last_message_time DESC NULLS LAST;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Cleanup expired typing indicators (run via cron)
DROP FUNCTION IF EXISTS cleanup_typing_indicators();
CREATE OR REPLACE FUNCTION cleanup_typing_indicators()
RETURNS INTEGER AS $$
DECLARE
  v_count INTEGER;
BEGIN
  DELETE FROM typing_indicators WHERE expires_at < NOW();
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
