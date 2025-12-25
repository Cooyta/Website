-- ===============================
-- STORAGE BUCKETS AND POLICIES
-- ===============================
-- This migration creates storage buckets for file uploads

-- Create avatars bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'avatars',
    'avatars',
    true,
    5242880, -- 5MB limit
    ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
    public = true,
    file_size_limit = 5242880,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

-- Create product-images bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'product-images',
    'product-images',
    true,
    10485760, -- 10MB limit
    ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
    public = true,
    file_size_limit = 10485760,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

-- Create post-images bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'post-images',
    'post-images',
    true,
    10485760, -- 10MB limit
    ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'video/mp4', 'video/webm']
)
ON CONFLICT (id) DO UPDATE SET
    public = true,
    file_size_limit = 10485760;

-- Create message-attachments bucket (private)
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES (
    'message-attachments',
    'message-attachments',
    false,
    20971520 -- 20MB limit
)
ON CONFLICT (id) DO NOTHING;

-- ===============================
-- STORAGE POLICIES FOR AVATARS
-- ===============================
-- Allow public read access to avatars
DROP POLICY IF EXISTS "Avatars are publicly accessible" ON storage.objects;
CREATE POLICY "Avatars are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'avatars');

-- Allow authenticated users to upload their own avatar
DROP POLICY IF EXISTS "Users can upload their own avatar" ON storage.objects;
CREATE POLICY "Users can upload their own avatar"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'avatars' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow users to update their own avatar
DROP POLICY IF EXISTS "Users can update their own avatar" ON storage.objects;
CREATE POLICY "Users can update their own avatar"
ON storage.objects FOR UPDATE
USING (
    bucket_id = 'avatars' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow users to delete their own avatar
DROP POLICY IF EXISTS "Users can delete their own avatar" ON storage.objects;
CREATE POLICY "Users can delete their own avatar"
ON storage.objects FOR DELETE
USING (
    bucket_id = 'avatars' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

-- ===============================
-- STORAGE POLICIES FOR PRODUCT IMAGES
-- ===============================
-- Allow public read access to product images
DROP POLICY IF EXISTS "Product images are publicly accessible" ON storage.objects;
CREATE POLICY "Product images are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'product-images');

-- Allow sellers to upload product images
DROP POLICY IF EXISTS "Sellers can upload product images" ON storage.objects;
CREATE POLICY "Sellers can upload product images"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'product-images' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow sellers to update their product images
DROP POLICY IF EXISTS "Sellers can update their product images" ON storage.objects;
CREATE POLICY "Sellers can update their product images"
ON storage.objects FOR UPDATE
USING (
    bucket_id = 'product-images' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow sellers to delete their product images
DROP POLICY IF EXISTS "Sellers can delete their product images" ON storage.objects;
CREATE POLICY "Sellers can delete their product images"
ON storage.objects FOR DELETE
USING (
    bucket_id = 'product-images' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

-- ===============================
-- STORAGE POLICIES FOR POST IMAGES
-- ===============================
-- Allow public read access to post images
DROP POLICY IF EXISTS "Post images are publicly accessible" ON storage.objects;
CREATE POLICY "Post images are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'post-images');

-- Allow users to upload post images
DROP POLICY IF EXISTS "Users can upload post images" ON storage.objects;
CREATE POLICY "Users can upload post images"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'post-images' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow users to delete their post images
DROP POLICY IF EXISTS "Users can delete their post images" ON storage.objects;
CREATE POLICY "Users can delete their post images"
ON storage.objects FOR DELETE
USING (
    bucket_id = 'post-images' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

-- ===============================
-- STORAGE POLICIES FOR MESSAGE ATTACHMENTS
-- ===============================
-- Allow participants to view message attachments
DROP POLICY IF EXISTS "Conversation participants can view attachments" ON storage.objects;
CREATE POLICY "Conversation participants can view attachments"
ON storage.objects FOR SELECT
USING (
    bucket_id = 'message-attachments'
    AND auth.uid() IS NOT NULL
);

-- Allow users to upload message attachments
DROP POLICY IF EXISTS "Users can upload message attachments" ON storage.objects;
CREATE POLICY "Users can upload message attachments"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'message-attachments' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);
