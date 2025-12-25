-- Chat & Notifications Reliability System
-- Real-time messaging, delivery confirmation, and reliable notifications

-- ============================================================================
-- MESSAGE DELIVERY STATUS
-- ============================================================================

-- Add delivery status to messages
ALTER TABLE messages ADD COLUMN IF NOT EXISTS delivery_status text DEFAULT 'sent'; -- 'pending', 'sent', 'delivered', 'read', 'failed'
ALTER TABLE messages ADD COLUMN IF NOT EXISTS delivered_at timestamptz;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS read_at timestamptz;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS retry_count integer DEFAULT 0;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS client_id text; -- For deduplication

CREATE INDEX IF NOT EXISTS idx_messages_delivery_status ON messages(delivery_status);
CREATE INDEX IF NOT EXISTS idx_messages_client_id ON messages(client_id);

-- Message attachments
CREATE TABLE IF NOT EXISTS message_attachments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    message_id uuid NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
    file_type text NOT NULL, -- 'image', 'file', 'voice'
    file_url text NOT NULL,
    file_name text,
    file_size integer,
    mime_type text,
    thumbnail_url text,
    metadata jsonb DEFAULT '{}',
    created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_message_attachments_message ON message_attachments(message_id);

-- ============================================================================
-- TYPING INDICATORS
-- ============================================================================

CREATE TABLE IF NOT EXISTS typing_indicators (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id uuid NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    started_at timestamptz DEFAULT now(),
    expires_at timestamptz DEFAULT now() + interval '5 seconds',
    UNIQUE(conversation_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_typing_conversation ON typing_indicators(conversation_id);
CREATE INDEX IF NOT EXISTS idx_typing_expires ON typing_indicators(expires_at);

-- Auto-cleanup expired typing indicators
CREATE OR REPLACE FUNCTION cleanup_typing_indicators()
RETURNS void AS $$
BEGIN
    DELETE FROM typing_indicators WHERE expires_at < now();
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- MESSAGE QUEUING FOR OFFLINE SUPPORT
-- ============================================================================

CREATE TABLE IF NOT EXISTS message_queue (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    conversation_id uuid NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    message_id uuid REFERENCES messages(id) ON DELETE CASCADE,
    action text NOT NULL, -- 'new_message', 'read_receipt', 'typing'
    payload jsonb NOT NULL,
    priority integer DEFAULT 0, -- Higher = more urgent
    status text DEFAULT 'pending', -- 'pending', 'processing', 'delivered', 'failed'
    retry_count integer DEFAULT 0,
    max_retries integer DEFAULT 3,
    created_at timestamptz DEFAULT now(),
    processed_at timestamptz
);

CREATE INDEX IF NOT EXISTS idx_message_queue_user ON message_queue(user_id, status);
CREATE INDEX IF NOT EXISTS idx_message_queue_status ON message_queue(status, priority DESC);

-- ============================================================================
-- NOTIFICATIONS ENHANCEMENTS
-- ============================================================================

-- Ensure notifications table has required columns
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS category text DEFAULT 'general'; -- 'purchase', 'bid', 'follow', 'mention', 'system', 'moderation'
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS priority text DEFAULT 'normal'; -- 'low', 'normal', 'high', 'urgent'
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS grouped_count integer DEFAULT 1; -- For grouped notifications
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS group_key text; -- For grouping similar notifications
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS expires_at timestamptz;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS action_url text;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS action_type text; -- 'link', 'modal', 'none'
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS image_url text;

CREATE INDEX IF NOT EXISTS idx_notifications_category ON notifications(category);
CREATE INDEX IF NOT EXISTS idx_notifications_group ON notifications(group_key);
CREATE INDEX IF NOT EXISTS idx_notifications_expires ON notifications(expires_at);
CREATE INDEX IF NOT EXISTS idx_notifications_unread ON notifications(user_id, is_read, created_at DESC);

-- Notification preferences
CREATE TABLE IF NOT EXISTS notification_preferences (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    category text NOT NULL,
    email_enabled boolean DEFAULT true,
    push_enabled boolean DEFAULT true,
    in_app_enabled boolean DEFAULT true,
    frequency text DEFAULT 'instant', -- 'instant', 'hourly', 'daily', 'weekly', 'never'
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    UNIQUE(user_id, category)
);

CREATE INDEX IF NOT EXISTS idx_notification_prefs_user ON notification_preferences(user_id);

-- Push notification tokens
CREATE TABLE IF NOT EXISTS push_tokens (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    token text NOT NULL,
    platform text NOT NULL, -- 'web', 'ios', 'android'
    device_info jsonb DEFAULT '{}',
    is_active boolean DEFAULT true,
    last_used_at timestamptz DEFAULT now(),
    created_at timestamptz DEFAULT now(),
    UNIQUE(token)
);

CREATE INDEX IF NOT EXISTS idx_push_tokens_user ON push_tokens(user_id, is_active);

-- ============================================================================
-- ANTI-SPAM FOR CHAT
-- ============================================================================

CREATE TABLE IF NOT EXISTS chat_rate_limits (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    conversation_id uuid REFERENCES conversations(id) ON DELETE CASCADE,
    message_count integer DEFAULT 1,
    window_start timestamptz DEFAULT now(),
    UNIQUE(user_id, conversation_id)
);

CREATE INDEX IF NOT EXISTS idx_chat_rate_limits_user ON chat_rate_limits(user_id);

-- Check chat rate limit
CREATE OR REPLACE FUNCTION check_chat_rate_limit(
    p_user_id uuid,
    p_conversation_id uuid,
    p_max_messages integer DEFAULT 30,
    p_window_seconds integer DEFAULT 60
)
RETURNS boolean AS $$
DECLARE
    v_count integer;
    v_window_start timestamptz;
BEGIN
    SELECT message_count, window_start INTO v_count, v_window_start
    FROM chat_rate_limits
    WHERE user_id = p_user_id AND conversation_id = p_conversation_id;
    
    IF v_window_start IS NULL OR v_window_start < now() - (p_window_seconds || ' seconds')::interval THEN
        -- Reset window
        INSERT INTO chat_rate_limits (user_id, conversation_id, message_count, window_start)
        VALUES (p_user_id, p_conversation_id, 1, now())
        ON CONFLICT (user_id, conversation_id) 
        DO UPDATE SET message_count = 1, window_start = now();
        RETURN true;
    END IF;
    
    IF v_count >= p_max_messages THEN
        RETURN false; -- Rate limited
    END IF;
    
    -- Increment count
    UPDATE chat_rate_limits
    SET message_count = message_count + 1
    WHERE user_id = p_user_id AND conversation_id = p_conversation_id;
    
    RETURN true;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- HELPER FUNCTIONS
-- ============================================================================

-- Send notification with grouping
CREATE OR REPLACE FUNCTION send_notification(
    p_user_id uuid,
    p_type text,
    p_title text,
    p_message text,
    p_category text DEFAULT 'general',
    p_data jsonb DEFAULT '{}',
    p_action_url text DEFAULT NULL,
    p_image_url text DEFAULT NULL,
    p_group_key text DEFAULT NULL
)
RETURNS uuid AS $$
DECLARE
    v_notification_id uuid;
    v_existing_group uuid;
    v_prefs record;
BEGIN
    -- Check notification preferences
    SELECT * INTO v_prefs
    FROM notification_preferences
    WHERE user_id = p_user_id AND category = p_category;
    
    -- If in-app disabled, skip
    IF v_prefs IS NOT NULL AND v_prefs.in_app_enabled = false THEN
        RETURN NULL;
    END IF;
    
    -- Check for existing group
    IF p_group_key IS NOT NULL THEN
        SELECT id INTO v_existing_group
        FROM notifications
        WHERE user_id = p_user_id
        AND group_key = p_group_key
        AND is_read = false
        AND created_at > now() - interval '24 hours';
        
        IF v_existing_group IS NOT NULL THEN
            -- Update existing grouped notification
            UPDATE notifications
            SET 
                grouped_count = grouped_count + 1,
                message = p_message,
                data = p_data,
                updated_at = now()
            WHERE id = v_existing_group;
            RETURN v_existing_group;
        END IF;
    END IF;
    
    -- Create new notification
    INSERT INTO notifications (
        user_id, type, title, message, category, data, action_url, image_url, group_key
    )
    VALUES (
        p_user_id, p_type, p_title, p_message, p_category, p_data, p_action_url, p_image_url, p_group_key
    )
    RETURNING id INTO v_notification_id;
    
    RETURN v_notification_id;
END;
$$ LANGUAGE plpgsql;

-- Mark notifications as read (bulk)
CREATE OR REPLACE FUNCTION mark_notifications_read(
    p_user_id uuid,
    p_notification_ids uuid[] DEFAULT NULL,
    p_category text DEFAULT NULL
)
RETURNS integer AS $$
DECLARE
    v_updated integer;
BEGIN
    IF p_notification_ids IS NOT NULL THEN
        UPDATE notifications
        SET is_read = true, read_at = now()
        WHERE user_id = p_user_id
        AND id = ANY(p_notification_ids)
        AND is_read = false;
    ELSIF p_category IS NOT NULL THEN
        UPDATE notifications
        SET is_read = true, read_at = now()
        WHERE user_id = p_user_id
        AND category = p_category
        AND is_read = false;
    ELSE
        UPDATE notifications
        SET is_read = true, read_at = now()
        WHERE user_id = p_user_id
        AND is_read = false;
    END IF;
    
    GET DIAGNOSTICS v_updated = ROW_COUNT;
    RETURN v_updated;
END;
$$ LANGUAGE plpgsql;

-- Get unread notification count by category
CREATE OR REPLACE FUNCTION get_notification_counts(p_user_id uuid)
RETURNS jsonb AS $$
BEGIN
    RETURN (
        SELECT jsonb_object_agg(category, count)
        FROM (
            SELECT category, COUNT(*) as count
            FROM notifications
            WHERE user_id = p_user_id
            AND is_read = false
            AND (expires_at IS NULL OR expires_at > now())
            GROUP BY category
        ) counts
    );
END;
$$ LANGUAGE plpgsql STABLE;

-- Update message read status
CREATE OR REPLACE FUNCTION mark_messages_read(
    p_user_id uuid,
    p_conversation_id uuid
)
RETURNS integer AS $$
DECLARE
    v_updated integer;
BEGIN
    UPDATE messages
    SET 
        delivery_status = 'read',
        read_at = now()
    WHERE conversation_id = p_conversation_id
    AND sender_id != p_user_id
    AND delivery_status != 'read';
    
    GET DIAGNOSTICS v_updated = ROW_COUNT;
    
    -- Update conversation's unread count
    UPDATE conversation_participants
    SET unread_count = 0, last_read_at = now()
    WHERE conversation_id = p_conversation_id
    AND user_id = p_user_id;
    
    RETURN v_updated;
END;
$$ LANGUAGE plpgsql;

-- Get conversation with last message and unread count
CREATE OR REPLACE FUNCTION get_conversations_for_user(p_user_id uuid)
RETURNS TABLE (
    conversation_id uuid,
    other_user_id uuid,
    other_user_name text,
    other_user_avatar text,
    last_message text,
    last_message_time timestamptz,
    unread_count bigint,
    is_online boolean
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        c.id as conversation_id,
        other_p.id as other_user_id,
        COALESCE(other_p.display_name, other_p.username) as other_user_name,
        other_p.avatar_url as other_user_avatar,
        m.content as last_message,
        m.created_at as last_message_time,
        COALESCE(cp.unread_count, 0) as unread_count,
        other_p.is_online
    FROM conversations c
    JOIN conversation_participants cp ON cp.conversation_id = c.id AND cp.user_id = p_user_id
    JOIN conversation_participants other_cp ON other_cp.conversation_id = c.id AND other_cp.user_id != p_user_id
    JOIN profiles other_p ON other_p.id = other_cp.user_id
    LEFT JOIN LATERAL (
        SELECT content, created_at
        FROM messages
        WHERE conversation_id = c.id
        ORDER BY created_at DESC
        LIMIT 1
    ) m ON true
    ORDER BY COALESCE(m.created_at, c.created_at) DESC;
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================================================
-- REAL-TIME TRIGGERS
-- ============================================================================

-- Trigger to update delivery status when message is read
CREATE OR REPLACE FUNCTION notify_message_read()
RETURNS trigger AS $$
BEGIN
    IF NEW.delivery_status = 'read' AND OLD.delivery_status != 'read' THEN
        -- Notify sender about read receipt
        PERFORM pg_notify(
            'message_read',
            jsonb_build_object(
                'message_id', NEW.id,
                'conversation_id', NEW.conversation_id,
                'sender_id', NEW.sender_id,
                'read_at', NEW.read_at
            )::text
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_notify_message_read ON messages;
CREATE TRIGGER trg_notify_message_read
    AFTER UPDATE ON messages
    FOR EACH ROW
    WHEN (NEW.delivery_status = 'read' AND OLD.delivery_status != 'read')
    EXECUTE FUNCTION notify_message_read();

-- Trigger to notify on new message
CREATE OR REPLACE FUNCTION notify_new_message()
RETURNS trigger AS $$
BEGIN
    -- Notify all participants except sender
    PERFORM pg_notify(
        'new_message',
        jsonb_build_object(
            'message_id', NEW.id,
            'conversation_id', NEW.conversation_id,
            'sender_id', NEW.sender_id,
            'preview', LEFT(NEW.content, 100)
        )::text
    );
    
    -- Increment unread count for other participants
    UPDATE conversation_participants
    SET unread_count = COALESCE(unread_count, 0) + 1
    WHERE conversation_id = NEW.conversation_id
    AND user_id != NEW.sender_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_notify_new_message ON messages;
CREATE TRIGGER trg_notify_new_message
    AFTER INSERT ON messages
    FOR EACH ROW
    EXECUTE FUNCTION notify_new_message();

-- ============================================================================
-- RLS POLICIES
-- ============================================================================

ALTER TABLE message_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE typing_indicators ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE push_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_rate_limits ENABLE ROW LEVEL SECURITY;

-- Message attachments follow message permissions
CREATE POLICY "Users can view attachments in their conversations"
    ON message_attachments FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM messages m
        JOIN conversation_participants cp ON cp.conversation_id = m.conversation_id
        WHERE m.id = message_attachments.message_id
        AND cp.user_id = auth.uid()
    ));

CREATE POLICY "Users can add attachments to their messages"
    ON message_attachments FOR INSERT
    WITH CHECK (EXISTS (
        SELECT 1 FROM messages m
        WHERE m.id = message_attachments.message_id
        AND m.sender_id = auth.uid()
    ));

-- Typing indicators
CREATE POLICY "Users can see typing in their conversations"
    ON typing_indicators FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM conversation_participants
        WHERE conversation_id = typing_indicators.conversation_id
        AND user_id = auth.uid()
    ));

CREATE POLICY "Users can update their typing status"
    ON typing_indicators FOR ALL
    USING (user_id = auth.uid());

-- Notification preferences
CREATE POLICY "Users can manage their notification preferences"
    ON notification_preferences FOR ALL
    USING (user_id = auth.uid());

-- Push tokens
CREATE POLICY "Users can manage their push tokens"
    ON push_tokens FOR ALL
    USING (user_id = auth.uid());

-- Chat rate limits (internal use)
CREATE POLICY "System manages rate limits"
    ON chat_rate_limits FOR ALL
    USING (user_id = auth.uid());

-- ============================================================================
-- SEED DEFAULT NOTIFICATION PREFERENCES
-- ============================================================================

-- Function to create default preferences for new users
CREATE OR REPLACE FUNCTION create_default_notification_preferences()
RETURNS trigger AS $$
BEGIN
    INSERT INTO notification_preferences (user_id, category, email_enabled, push_enabled, in_app_enabled, frequency)
    VALUES 
        (NEW.id, 'purchase', true, true, true, 'instant'),
        (NEW.id, 'bid', true, true, true, 'instant'),
        (NEW.id, 'follow', true, true, true, 'instant'),
        (NEW.id, 'mention', true, true, true, 'instant'),
        (NEW.id, 'system', true, false, true, 'instant'),
        (NEW.id, 'moderation', true, true, true, 'instant'),
        (NEW.id, 'marketing', false, false, true, 'weekly')
    ON CONFLICT (user_id, category) DO NOTHING;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_create_notification_prefs ON profiles;
CREATE TRIGGER trg_create_notification_prefs
    AFTER INSERT ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION create_default_notification_preferences();

