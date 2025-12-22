-- Notification creation functions for different events

-- Function to create notification when post is liked
CREATE OR REPLACE FUNCTION notify_post_like()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  post_owner_id uuid;
  liker_name text;
  notification_id uuid;
BEGIN
  -- Get post owner
  SELECT user_id INTO post_owner_id
  FROM posts WHERE id = NEW.post_id;

  -- Get liker name
  SELECT COALESCE(display_name, username) INTO liker_name
  FROM profiles WHERE id = NEW.user_id;

  -- Create notification if not liking own post
  IF post_owner_id != NEW.user_id THEN
    SELECT create_notification(
      post_owner_id,
      'like',
      'Someone liked your post',
      liker_name || ' liked your post',
      '/post/' || NEW.post_id,
      jsonb_build_object('liker_id', NEW.user_id, 'post_id', NEW.post_id),
      'normal'
    ) INTO notification_id;

    -- Queue email notification
    PERFORM queue_email_notification(
      notification_id,
      post_owner_id,
      'like',
      'Someone liked your post',
      '<p>' || liker_name || ' liked your post. <a href="' || '/post/' || NEW.post_id || '">View post</a></p>',
      liker_name || ' liked your post. View at: ' || '/post/' || NEW.post_id
    );
  END IF;

  RETURN NEW;
END;
$$;

-- Function to create notification when post is commented
CREATE OR REPLACE FUNCTION notify_post_comment()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  post_owner_id uuid;
  commenter_name text;
BEGIN
  -- Get post owner
  SELECT user_id INTO post_owner_id
  FROM posts WHERE id = NEW.post_id;

  -- Get commenter name
  SELECT COALESCE(display_name, username) INTO commenter_name
  FROM profiles WHERE id = NEW.user_id;

  -- Create notification if not commenting on own post
  IF post_owner_id != NEW.user_id THEN
    PERFORM create_notification(
      post_owner_id,
      'comment',
      'New comment on your post',
      commenter_name || ' commented on your post',
      '/post/' || NEW.post_id,
      jsonb_build_object('commenter_id', NEW.user_id, 'post_id', NEW.post_id, 'comment_id', NEW.id),
      'normal'
    );
  END IF;

  RETURN NEW;
END;
$$;

-- Function to create notification when user is followed
CREATE OR REPLACE FUNCTION notify_user_follow()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  follower_name text;
BEGIN
  -- Get follower name
  SELECT COALESCE(display_name, username) INTO follower_name
  FROM profiles WHERE id = NEW.follower_id;

  -- Create notification
  PERFORM create_notification(
    NEW.following_id,
    'follow',
    'New follower',
    follower_name || ' started following you',
    '/' || (SELECT username FROM profiles WHERE id = NEW.follower_id),
    jsonb_build_object('follower_id', NEW.follower_id),
    'normal'
  );

  RETURN NEW;
END;
$$;

-- Function to create notification for order updates
CREATE OR REPLACE FUNCTION notify_order_update()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  order_title text;
  status_message text;
BEGIN
  -- Only notify on status changes
  IF OLD.status = NEW.status THEN
    RETURN NEW;
  END IF;

  -- Get order title (first product name)
  SELECT title INTO order_title
  FROM order_items
  JOIN products ON order_items.product_id = products.id
  WHERE order_items.order_id = NEW.id
  LIMIT 1;

  -- Set status message
  CASE NEW.status
    WHEN 'paid' THEN status_message := 'Your order has been paid and is being processed';
    WHEN 'processing' THEN status_message := 'Your order is now being processed';
    WHEN 'shipped' THEN status_message := 'Your order has been shipped';
    WHEN 'delivered' THEN status_message := 'Your order has been delivered';
    WHEN 'canceled' THEN status_message := 'Your order has been canceled';
    ELSE status_message := 'Your order status has been updated';
  END CASE;

  -- Create notification
  PERFORM create_notification(
    NEW.user_id,
    'order_update',
    'Order Update',
    status_message,
    '/order-tracking/' || NEW.id,
    jsonb_build_object('order_id', NEW.id, 'old_status', OLD.status, 'new_status', NEW.status),
    CASE WHEN NEW.status IN ('delivered', 'canceled') THEN 'high' ELSE 'normal' END
  );

  RETURN NEW;
END;
$$;

-- Create triggers
CREATE TRIGGER notify_post_like_trigger
  AFTER INSERT ON post_likes
  FOR EACH ROW EXECUTE FUNCTION notify_post_like();

CREATE TRIGGER notify_post_comment_trigger
  AFTER INSERT ON post_comments
  FOR EACH ROW EXECUTE FUNCTION notify_post_comment();

CREATE TRIGGER notify_user_follow_trigger
  AFTER INSERT ON follows
  FOR EACH ROW EXECUTE FUNCTION notify_user_follow();

CREATE TRIGGER notify_order_update_trigger
  AFTER UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION notify_order_update();