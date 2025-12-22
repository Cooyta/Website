-- Messaging tables for real-time chat functionality

-- Conversations table
CREATE TABLE conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  is_group boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Conversation participants table
CREATE TABLE conversation_participants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid REFERENCES conversations(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  role text DEFAULT 'member' CHECK (role IN ('admin', 'member')),
  created_at timestamptz DEFAULT now(),
  UNIQUE(conversation_id, user_id)
);

-- Messages table
CREATE TABLE messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid REFERENCES conversations(id) ON DELETE CASCADE NOT NULL,
  sender_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  content text,
  attachments text[] DEFAULT '{}',
  seen_by uuid[] DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- Indexes for performance
CREATE INDEX conversations_created_at_idx ON conversations(created_at DESC);
CREATE INDEX conversation_participants_conversation_id_idx ON conversation_participants(conversation_id);
CREATE INDEX conversation_participants_user_id_idx ON conversation_participants(user_id);
CREATE INDEX messages_conversation_id_idx ON messages(conversation_id);
CREATE INDEX messages_sender_id_idx ON messages(sender_id);
CREATE INDEX messages_created_at_idx ON messages(created_at DESC);

-- Enable Row Level Security
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversation_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies for conversations
CREATE POLICY "Users can view conversations they participate in" ON conversations
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM conversation_participants cp
      WHERE cp.conversation_id = conversations.id
      AND cp.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create conversations" ON conversations
  FOR INSERT WITH CHECK (true);

-- RLS Policies for conversation_participants
CREATE POLICY "Users can view participants of conversations they are in" ON conversation_participants
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM conversation_participants cp2
      WHERE cp2.conversation_id = conversation_participants.conversation_id
      AND cp2.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can add participants to conversations they are in" ON conversation_participants
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM conversation_participants cp2
      WHERE cp2.conversation_id = conversation_participants.conversation_id
      AND cp2.user_id = auth.uid()
    ) OR conversation_participants.user_id = auth.uid()
  );

-- RLS Policies for messages
CREATE POLICY "Users can view messages in conversations they participate in" ON messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM conversation_participants cp
      WHERE cp.conversation_id = messages.conversation_id
      AND cp.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can send messages in conversations they participate in" ON messages
  FOR INSERT WITH CHECK (
    sender_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM conversation_participants cp
      WHERE cp.conversation_id = messages.conversation_id
      AND cp.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update messages in conversations they participate in" ON messages
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM conversation_participants cp
      WHERE cp.conversation_id = messages.conversation_id
      AND cp.user_id = auth.uid()
    )
  );

-- Function to create a new conversation
CREATE OR REPLACE FUNCTION create_conversation(
  participant_ids uuid[],
  is_group_param boolean DEFAULT false
)
RETURNS uuid
LANGUAGE plpgsql
AS $$
DECLARE
  conv_id uuid;
  pid uuid;
BEGIN
  -- Create conversation
  INSERT INTO conversations (is_group) VALUES (is_group_param) RETURNING id INTO conv_id;

  -- Add participants (including the creator)
  FOREACH pid IN ARRAY participant_ids LOOP
    INSERT INTO conversation_participants (conversation_id, user_id) VALUES (conv_id, pid);
  END LOOP;

  RETURN conv_id;
END;
$$;

-- Function to send a message
CREATE OR REPLACE FUNCTION send_message(
  conv_id uuid,
  msg_content text,
  msg_attachments text[] DEFAULT '{}'
)
RETURNS uuid
LANGUAGE plpgsql
AS $$
DECLARE
  msg_id uuid;
BEGIN
  -- Check if sender is participant
  IF NOT EXISTS (
    SELECT 1 FROM conversation_participants
    WHERE conversation_id = conv_id AND user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'User is not a participant in this conversation';
  END IF;

  -- Insert message
  INSERT INTO messages (conversation_id, sender_id, content, attachments)
  VALUES (conv_id, auth.uid(), msg_content, msg_attachments)
  RETURNING id INTO msg_id;

  -- Create notifications for other participants
  INSERT INTO notifications (user_id, type, title, description, link, metadata, priority)
  SELECT
    cp.user_id,
    'message',
    'New message',
    CASE
      WHEN msg_content IS NOT NULL AND length(msg_content) > 0
      THEN LEFT(msg_content, 100) || CASE WHEN length(msg_content) > 100 THEN '...' ELSE '' END
      ELSE 'New message with attachments'
    END,
    '/messages/' || conv_id::text,
    jsonb_build_object('conversation_id', conv_id, 'message_id', msg_id),
    'normal'
  FROM conversation_participants cp
  WHERE cp.conversation_id = conv_id AND cp.user_id != auth.uid();

  RETURN msg_id;
END;
$$;

-- Function to mark messages as read in a conversation
CREATE OR REPLACE FUNCTION mark_messages_read(conv_id uuid)
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE messages
  SET seen_by = array_append(seen_by, auth.uid())
  WHERE conversation_id = conv_id
    AND NOT (auth.uid() = ANY(seen_by))
    AND EXISTS (
      SELECT 1 FROM conversation_participants cp
      WHERE cp.conversation_id = messages.conversation_id
      AND cp.user_id = auth.uid()
    );
END;
$$;