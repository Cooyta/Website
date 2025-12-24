-- Enhanced Profile System
-- Adds additional fields for complete profile management

-- Add new columns to profiles table
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS cover_image_url text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS country text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS city text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS gender text CHECK (gender IN ('male', 'female', 'non-binary', 'prefer-not-to-say', NULL));
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS birthday date;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS birthday_visibility text DEFAULT 'private' CHECK (birthday_visibility IN ('public', 'friends', 'private'));
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS twitter text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS instagram text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS facebook text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS linkedin text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS youtube text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS tiktok text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS contact_email text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS contact_phone text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS phone_visibility text DEFAULT 'private' CHECK (phone_visibility IN ('public', 'verified', 'private'));
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS email_visibility text DEFAULT 'private' CHECK (email_visibility IN ('public', 'verified', 'private'));
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_seller boolean DEFAULT false;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS store_name text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS store_description text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS store_logo text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS business_type text CHECK (business_type IN ('individual', 'business', 'enterprise', NULL));
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS business_registration_number text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS badges jsonb DEFAULT '[]';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS interests text[];
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS profile_completion_percentage integer DEFAULT 0;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS last_active_at timestamptz DEFAULT now();
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_online boolean DEFAULT false;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS total_sales integer DEFAULT 0;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS total_reviews integer DEFAULT 0;

-- Create unique index on username (case-insensitive)
CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_username_lower ON profiles (LOWER(username));

-- Create index for quick lookup by username
CREATE INDEX IF NOT EXISTS idx_profiles_username ON profiles (username);
CREATE INDEX IF NOT EXISTS idx_profiles_seller ON profiles (is_seller) WHERE is_seller = true;
CREATE INDEX IF NOT EXISTS idx_profiles_last_active ON profiles (last_active_at DESC);

-- Function to validate username format
CREATE OR REPLACE FUNCTION validate_username()
RETURNS trigger AS $$
BEGIN
    -- Username must be 3-30 characters
    IF LENGTH(NEW.username) < 3 OR LENGTH(NEW.username) > 30 THEN
        RAISE EXCEPTION 'Username must be between 3 and 30 characters';
    END IF;
    
    -- Username must be alphanumeric with underscores only
    IF NEW.username !~ '^[a-zA-Z0-9_]+$' THEN
        RAISE EXCEPTION 'Username can only contain letters, numbers, and underscores';
    END IF;
    
    -- Cannot start with underscore or number
    IF NEW.username ~ '^[0-9_]' THEN
        RAISE EXCEPTION 'Username cannot start with a number or underscore';
    END IF;
    
    -- Reserved usernames
    IF LOWER(NEW.username) IN (
        'admin', 'administrator', 'api', 'auth', 'blog', 'cart', 'categories',
        'checkout', 'contact', 'dashboard', 'explore', 'feed', 'help', 'home',
        'login', 'logout', 'messages', 'notifications', 'order', 'orders',
        'privacy', 'profile', 'register', 'search', 'seller', 'settings',
        'shop', 'support', 'terms', 'user', 'users', 'bor', 'static', 'public',
        'assets', 'images', 'css', 'js', 'about', 'careers', 'press', 'security'
    ) THEN
        RAISE EXCEPTION 'This username is reserved';
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop existing trigger if exists
DROP TRIGGER IF EXISTS trg_validate_username ON profiles;

-- Create trigger for username validation
CREATE TRIGGER trg_validate_username
    BEFORE INSERT OR UPDATE OF username ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION validate_username();

-- Function to calculate profile completion
CREATE OR REPLACE FUNCTION calculate_profile_completion(profile_row profiles)
RETURNS integer AS $$
DECLARE
    completion integer := 0;
    max_points integer := 100;
BEGIN
    -- Basic info (50 points total)
    IF profile_row.avatar_url IS NOT NULL THEN completion := completion + 15; END IF;
    IF profile_row.bio IS NOT NULL AND LENGTH(profile_row.bio) > 10 THEN completion := completion + 10; END IF;
    IF profile_row.display_name IS NOT NULL THEN completion := completion + 10; END IF;
    IF profile_row.location IS NOT NULL OR (profile_row.country IS NOT NULL) THEN completion := completion + 10; END IF;
    IF profile_row.cover_image_url IS NOT NULL THEN completion := completion + 5; END IF;
    
    -- Social links (20 points total)
    IF profile_row.website IS NOT NULL THEN completion := completion + 5; END IF;
    IF profile_row.twitter IS NOT NULL OR profile_row.instagram IS NOT NULL OR profile_row.facebook IS NOT NULL THEN 
        completion := completion + 15; 
    END IF;
    
    -- Seller info (30 points - only if seller)
    IF profile_row.is_seller THEN
        IF profile_row.store_name IS NOT NULL THEN completion := completion + 10; END IF;
        IF profile_row.store_description IS NOT NULL THEN completion := completion + 10; END IF;
        IF profile_row.store_logo IS NOT NULL THEN completion := completion + 10; END IF;
    ELSE
        -- Non-sellers get these points automatically
        completion := completion + 30;
    END IF;
    
    RETURN LEAST(completion, max_points);
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Function to auto-generate username from email
CREATE OR REPLACE FUNCTION generate_username_from_email(email text)
RETURNS text AS $$
DECLARE
    base_username text;
    final_username text;
    counter integer := 0;
BEGIN
    -- Extract name part from email
    base_username := LOWER(SPLIT_PART(email, '@', 1));
    
    -- Remove non-alphanumeric characters except underscores
    base_username := REGEXP_REPLACE(base_username, '[^a-z0-9_]', '', 'g');
    
    -- Ensure minimum length
    IF LENGTH(base_username) < 3 THEN
        base_username := base_username || 'user';
    END IF;
    
    -- Ensure doesn't start with number/underscore
    IF base_username ~ '^[0-9_]' THEN
        base_username := 'u' || base_username;
    END IF;
    
    -- Truncate to max length
    base_username := SUBSTRING(base_username, 1, 24);
    
    final_username := base_username;
    
    -- Check for uniqueness and add suffix if needed
    WHILE EXISTS (SELECT 1 FROM profiles WHERE LOWER(username) = LOWER(final_username)) LOOP
        counter := counter + 1;
        final_username := base_username || counter::text;
    END LOOP;
    
    RETURN final_username;
END;
$$ LANGUAGE plpgsql;

-- Update profile completion on changes
CREATE OR REPLACE FUNCTION update_profile_completion()
RETURNS trigger AS $$
BEGIN
    NEW.profile_completion_percentage := calculate_profile_completion(NEW);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_update_profile_completion ON profiles;
CREATE TRIGGER trg_update_profile_completion
    BEFORE INSERT OR UPDATE ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_profile_completion();

-- Add RPC function for checking username availability
CREATE OR REPLACE FUNCTION check_username_available(username_to_check text)
RETURNS jsonb AS $$
DECLARE
    is_valid boolean := true;
    is_available boolean := true;
    error_message text := null;
BEGIN
    -- Validate format
    IF LENGTH(username_to_check) < 3 OR LENGTH(username_to_check) > 30 THEN
        is_valid := false;
        error_message := 'Username must be between 3 and 30 characters';
    ELSIF username_to_check !~ '^[a-zA-Z0-9_]+$' THEN
        is_valid := false;
        error_message := 'Username can only contain letters, numbers, and underscores';
    ELSIF username_to_check ~ '^[0-9_]' THEN
        is_valid := false;
        error_message := 'Username cannot start with a number or underscore';
    ELSIF LOWER(username_to_check) IN (
        'admin', 'administrator', 'api', 'auth', 'blog', 'cart', 'categories',
        'checkout', 'contact', 'dashboard', 'explore', 'feed', 'help', 'home',
        'login', 'logout', 'messages', 'notifications', 'order', 'orders',
        'privacy', 'profile', 'register', 'search', 'seller', 'settings',
        'shop', 'support', 'terms', 'user', 'users', 'bor', 'static', 'public'
    ) THEN
        is_valid := false;
        error_message := 'This username is reserved';
    END IF;
    
    -- Check availability
    IF is_valid THEN
        SELECT NOT EXISTS (
            SELECT 1 FROM profiles WHERE LOWER(username) = LOWER(username_to_check)
        ) INTO is_available;
        
        IF NOT is_available THEN
            error_message := 'Username is already taken';
        END IF;
    END IF;
    
    RETURN jsonb_build_object(
        'valid', is_valid,
        'available', is_available,
        'error', error_message
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

