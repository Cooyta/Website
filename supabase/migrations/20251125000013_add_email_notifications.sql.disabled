-- Email notification preferences
CREATE TABLE notification_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  notification_type text NOT NULL CHECK (notification_type IN ('like', 'comment', 'follow', 'order_update', 'marketing')),
  email_enabled boolean DEFAULT true,
  push_enabled boolean DEFAULT true,
  in_app_enabled boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, notification_type)
);

-- Email notification queue (for future implementation)
CREATE TABLE email_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  notification_id uuid REFERENCES notifications(id) ON DELETE CASCADE,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  email_type text NOT NULL,
  subject text NOT NULL,
  body_html text,
  body_text text,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed')),
  sent_at timestamptz,
  error_message text,
  created_at timestamptz DEFAULT now()
);

-- Indexes
CREATE INDEX notification_preferences_user_id_idx ON notification_preferences(user_id);
CREATE INDEX email_notifications_user_id_idx ON email_notifications(user_id);
CREATE INDEX email_notifications_status_idx ON email_notifications(status);

-- RLS
ALTER TABLE notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_notifications ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can manage their notification preferences" ON notification_preferences
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view their email notifications" ON email_notifications
  FOR SELECT USING (auth.uid() = user_id);

-- Function to queue email notification
CREATE OR REPLACE FUNCTION queue_email_notification(
  p_notification_id uuid,
  p_user_id uuid,
  p_email_type text,
  p_subject text,
  p_body_html text DEFAULT NULL,
  p_body_text text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
AS $$
DECLARE
  email_id uuid;
BEGIN
  -- Check if user has email notifications enabled for this type
  IF NOT EXISTS (
    SELECT 1 FROM notification_preferences
    WHERE user_id = p_user_id
    AND notification_type = p_email_type
    AND email_enabled = true
  ) THEN
    RETURN NULL;
  END IF;

  INSERT INTO email_notifications (
    notification_id,
    user_id,
    email_type,
    subject,
    body_html,
    body_text
  ) VALUES (
    p_notification_id,
    p_user_id,
    p_email_type,
    p_subject,
    p_body_html,
    p_body_text
  )
  RETURNING id INTO email_id;

  RETURN email_id;
END;
$$;