-- ===============================
-- ONBOARDING SYSTEM MIGRATION
-- ===============================
-- This migration adds proper profile creation trigger and onboarding fields

-- ===============================
-- ADD MISSING COLUMNS TO PROFILES
-- ===============================

-- Add email column to profiles (sync from auth.users)
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS email text;

-- Add onboarding tracking fields
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS onboarding_complete boolean DEFAULT false;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS onboarding_step integer DEFAULT 0;

-- Add profile type for standard vs professional
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS profile_type text DEFAULT 'standard' 
    CHECK (profile_type IN ('standard', 'professional'));

-- Professional profile fields
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS business_name text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS business_description text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS business_website text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS business_social_links jsonb DEFAULT '{}';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS business_country text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS tax_id text;

-- Create index for email lookups
CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles (email);
CREATE INDEX IF NOT EXISTS idx_profiles_onboarding ON profiles (onboarding_complete) WHERE onboarding_complete = false;

-- ===============================
-- IMPROVED HANDLE NEW USER FUNCTION
-- ===============================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    generated_username text;
BEGIN
    -- Generate a unique username from email or metadata
    generated_username := COALESCE(
        NEW.raw_user_meta_data->>'username',
        NEW.raw_user_meta_data->>'preferred_username',
        NULL
    );
    
    -- If no username provided, generate from email
    IF generated_username IS NULL AND NEW.email IS NOT NULL THEN
        generated_username := generate_username_from_email(NEW.email);
    END IF;
    
    -- Fallback to user_ + id prefix
    IF generated_username IS NULL THEN
        generated_username := 'user_' || substr(NEW.id::text, 1, 8);
    END IF;

    -- Insert new profile with all required fields
    INSERT INTO public.profiles (
        id,
        email,
        username,
        display_name,
        full_name,
        avatar_url,
        user_type,
        role,
        profile_type,
        onboarding_complete,
        onboarding_step
    )
    VALUES (
        NEW.id,
        NEW.email,
        generated_username,
        COALESCE(
            NEW.raw_user_meta_data->>'display_name',
            NEW.raw_user_meta_data->>'name',
            NEW.raw_user_meta_data->>'full_name',
            NULL
        ),
        COALESCE(
            NEW.raw_user_meta_data->>'full_name',
            NEW.raw_user_meta_data->>'name',
            NEW.raw_user_meta_data->>'display_name',
            NULL
        ),
        COALESCE(
            NEW.raw_user_meta_data->>'avatar_url',
            NEW.raw_user_meta_data->>'picture',
            NULL
        ),
        COALESCE(NEW.raw_user_meta_data->>'user_type', 'buyer'),
        'user',
        'standard',
        false,
        0
    )
    ON CONFLICT (id) DO UPDATE SET
        email = EXCLUDED.email,
        avatar_url = COALESCE(profiles.avatar_url, EXCLUDED.avatar_url),
        display_name = COALESCE(profiles.display_name, EXCLUDED.display_name),
        full_name = COALESCE(profiles.full_name, EXCLUDED.full_name),
        updated_at = now();
    
    RETURN NEW;
EXCEPTION
    WHEN unique_violation THEN
        -- If username conflict, try with a random suffix
        generated_username := generated_username || '_' || substr(md5(random()::text), 1, 4);
        
        INSERT INTO public.profiles (
            id, email, username, display_name, full_name, avatar_url, 
            user_type, role, profile_type, onboarding_complete, onboarding_step
        )
        VALUES (
            NEW.id,
            NEW.email,
            generated_username,
            COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.raw_user_meta_data->>'name', NULL),
            COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', NULL),
            COALESCE(NEW.raw_user_meta_data->>'avatar_url', NEW.raw_user_meta_data->>'picture', NULL),
            'buyer',
            'user',
            'standard',
            false,
            0
        )
        ON CONFLICT (id) DO NOTHING;
        
        RETURN NEW;
    WHEN OTHERS THEN
        -- Log error but don't fail auth
        RAISE WARNING 'Failed to create profile for user %: %', NEW.id, SQLERRM;
        RETURN NEW;
END;
$$;

-- ===============================
-- CREATE TRIGGER ON AUTH.USERS
-- ===============================
-- Drop existing trigger if exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Create the trigger that fires AFTER INSERT on auth.users
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- ===============================
-- FUNCTION TO ENSURE PROFILE EXISTS
-- ===============================
-- This RPC function can be called from frontend as a safety net
CREATE OR REPLACE FUNCTION public.ensure_profile_exists()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    current_user_id uuid;
    current_email text;
    profile_exists boolean;
    result_profile profiles%ROWTYPE;
BEGIN
    -- Get current authenticated user
    current_user_id := auth.uid();
    
    IF current_user_id IS NULL THEN
        RETURN jsonb_build_object('error', 'Not authenticated', 'success', false);
    END IF;
    
    -- Get user email from auth.users
    SELECT email INTO current_email FROM auth.users WHERE id = current_user_id;
    
    -- Check if profile exists
    SELECT EXISTS(SELECT 1 FROM profiles WHERE id = current_user_id) INTO profile_exists;
    
    IF NOT profile_exists THEN
        -- Create profile
        INSERT INTO profiles (id, email, username, profile_type, onboarding_complete, onboarding_step)
        VALUES (
            current_user_id,
            current_email,
            'user_' || substr(current_user_id::text, 1, 8) || '_' || substr(md5(random()::text), 1, 4),
            'standard',
            false,
            0
        )
        ON CONFLICT (id) DO NOTHING;
    END IF;
    
    -- Fetch and return the profile
    SELECT * INTO result_profile FROM profiles WHERE id = current_user_id;
    
    IF result_profile IS NULL THEN
        RETURN jsonb_build_object('error', 'Failed to create profile', 'success', false);
    END IF;
    
    RETURN jsonb_build_object(
        'success', true,
        'profile', row_to_json(result_profile)
    );
END;
$$;

-- Grant execute to authenticated users
GRANT EXECUTE ON FUNCTION public.ensure_profile_exists() TO authenticated;

-- ===============================
-- FUNCTION TO UPDATE ONBOARDING STATUS
-- ===============================
CREATE OR REPLACE FUNCTION public.update_onboarding_status(
    p_step integer DEFAULT NULL,
    p_complete boolean DEFAULT NULL,
    p_username text DEFAULT NULL,
    p_display_name text DEFAULT NULL,
    p_profile_type text DEFAULT NULL,
    p_business_name text DEFAULT NULL,
    p_business_description text DEFAULT NULL,
    p_business_website text DEFAULT NULL,
    p_business_country text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    current_user_id uuid;
    updated_profile profiles%ROWTYPE;
BEGIN
    current_user_id := auth.uid();
    
    IF current_user_id IS NULL THEN
        RETURN jsonb_build_object('error', 'Not authenticated', 'success', false);
    END IF;
    
    UPDATE profiles
    SET
        onboarding_step = COALESCE(p_step, onboarding_step),
        onboarding_complete = COALESCE(p_complete, onboarding_complete),
        username = COALESCE(p_username, username),
        display_name = COALESCE(p_display_name, display_name),
        profile_type = COALESCE(p_profile_type, profile_type),
        business_name = COALESCE(p_business_name, business_name),
        business_description = COALESCE(p_business_description, business_description),
        business_website = COALESCE(p_business_website, business_website),
        business_country = COALESCE(p_business_country, business_country),
        updated_at = now()
    WHERE id = current_user_id
    RETURNING * INTO updated_profile;
    
    IF updated_profile IS NULL THEN
        RETURN jsonb_build_object('error', 'Profile not found', 'success', false);
    END IF;
    
    RETURN jsonb_build_object(
        'success', true,
        'profile', row_to_json(updated_profile)
    );
END;
$$;

GRANT EXECUTE ON FUNCTION public.update_onboarding_status TO authenticated;

-- ===============================
-- CHECK ONBOARDING STATUS FUNCTION
-- ===============================
CREATE OR REPLACE FUNCTION public.check_onboarding_required()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    current_user_id uuid;
    user_profile profiles%ROWTYPE;
    needs_onboarding boolean := false;
    missing_fields text[] := '{}';
BEGIN
    current_user_id := auth.uid();
    
    IF current_user_id IS NULL THEN
        RETURN jsonb_build_object('error', 'Not authenticated', 'authenticated', false);
    END IF;
    
    SELECT * INTO user_profile FROM profiles WHERE id = current_user_id;
    
    -- If no profile exists, they definitely need onboarding
    IF user_profile IS NULL THEN
        RETURN jsonb_build_object(
            'authenticated', true,
            'profile_exists', false,
            'onboarding_required', true,
            'missing_fields', ARRAY['profile']
        );
    END IF;
    
    -- Check if already completed
    IF user_profile.onboarding_complete = true THEN
        RETURN jsonb_build_object(
            'authenticated', true,
            'profile_exists', true,
            'onboarding_required', false,
            'onboarding_complete', true
        );
    END IF;
    
    -- Check required fields
    IF user_profile.username IS NULL OR user_profile.username = '' THEN
        needs_onboarding := true;
        missing_fields := array_append(missing_fields, 'username');
    END IF;
    
    IF user_profile.display_name IS NULL OR user_profile.display_name = '' THEN
        needs_onboarding := true;
        missing_fields := array_append(missing_fields, 'display_name');
    END IF;
    
    IF user_profile.profile_type IS NULL THEN
        needs_onboarding := true;
        missing_fields := array_append(missing_fields, 'profile_type');
    END IF;
    
    -- Professional users need additional fields
    IF user_profile.profile_type = 'professional' THEN
        IF user_profile.business_name IS NULL OR user_profile.business_name = '' THEN
            needs_onboarding := true;
            missing_fields := array_append(missing_fields, 'business_name');
        END IF;
    END IF;
    
    RETURN jsonb_build_object(
        'authenticated', true,
        'profile_exists', true,
        'onboarding_required', needs_onboarding OR NOT COALESCE(user_profile.onboarding_complete, false),
        'onboarding_complete', COALESCE(user_profile.onboarding_complete, false),
        'onboarding_step', COALESCE(user_profile.onboarding_step, 0),
        'missing_fields', missing_fields,
        'profile_type', user_profile.profile_type
    );
END;
$$;

GRANT EXECUTE ON FUNCTION public.check_onboarding_required() TO authenticated;

-- ===============================
-- UPDATE EXISTING USERS
-- ===============================
-- Sync email from auth.users to profiles for existing users
UPDATE profiles p
SET email = u.email
FROM auth.users u
WHERE p.id = u.id AND p.email IS NULL;

-- Set default values for existing users without onboarding fields
UPDATE profiles
SET 
    onboarding_complete = true,  -- Mark existing users as already onboarded
    onboarding_step = 4,
    profile_type = COALESCE(profile_type, 'standard')
WHERE onboarding_complete IS NULL;

-- ===============================
-- RLS POLICIES (ENSURE CORRECT)
-- ===============================
-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (to recreate correctly)
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Anyone can view profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can manage all profiles" ON public.profiles;

-- Allow users to read their own profile
CREATE POLICY "Users can view their own profile"
ON public.profiles
FOR SELECT
USING (auth.uid() = id);

-- Allow users to update only their own profile  
CREATE POLICY "Users can update own profile"
ON public.profiles
FOR UPDATE
USING (auth.uid() = id);

-- Allow public profile viewing (for vanity URLs like /username)
CREATE POLICY "Anyone can view profiles"
ON public.profiles
FOR SELECT
USING (true);

-- Allow users to insert their own profile (for safety net)
CREATE POLICY "Users can insert own profile"
ON public.profiles
FOR INSERT
WITH CHECK (auth.uid() = id);

-- Add unique constraint to prevent duplicate profiles
ALTER TABLE public.profiles
DROP CONSTRAINT IF EXISTS unique_profile_per_user;

ALTER TABLE public.profiles
ADD CONSTRAINT unique_profile_per_user UNIQUE (id);
