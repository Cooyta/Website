-- ============================================
-- BOR PLATFORM - DATABASE DIAGNOSTICS
-- ============================================
-- Run these queries to check database health
-- DO NOT run any DELETE statements - these are READ-ONLY checks
-- ============================================

-- ============================================
-- 1. ORPHANED USERS (Auth user without profile)
-- ============================================
-- These users can login but will be stuck loading
-- Fix: The ensure_profile_exists() RPC should create profiles

SELECT 
    u.id AS auth_user_id,
    u.email,
    u.created_at AS auth_created,
    u.last_sign_in_at,
    'ORPHANED - No profile exists' AS status
FROM auth.users u
LEFT JOIN public.profiles p ON u.id = p.id
WHERE p.id IS NULL
ORDER BY u.created_at DESC;

-- Count of orphaned users
SELECT COUNT(*) AS orphaned_user_count
FROM auth.users u
LEFT JOIN public.profiles p ON u.id = p.id
WHERE p.id IS NULL;


-- ============================================
-- 2. DUPLICATE USERNAMES (Constraint violation)
-- ============================================
-- Should not happen due to UNIQUE constraint, but check anyway

SELECT 
    username,
    COUNT(*) AS count,
    array_agg(id) AS profile_ids
FROM public.profiles
WHERE username IS NOT NULL
GROUP BY username
HAVING COUNT(*) > 1
ORDER BY count DESC;


-- ============================================
-- 3. PROFILES WITHOUT VALID AUTH USER
-- ============================================
-- These are orphaned profiles (user deleted from auth but profile remains)
-- The CASCADE should prevent this, but check anyway

SELECT 
    p.id AS profile_id,
    p.email,
    p.username,
    p.created_at,
    'ORPHANED - Auth user deleted' AS status
FROM public.profiles p
LEFT JOIN auth.users u ON p.id = u.id
WHERE u.id IS NULL;


-- ============================================
-- 4. INCOMPLETE ONBOARDING
-- ============================================
-- Users who started but didn't finish onboarding

SELECT 
    p.id,
    p.email,
    p.username,
    p.display_name,
    p.onboarding_step,
    p.onboarding_complete,
    p.profile_type,
    p.created_at,
    CASE 
        WHEN p.username IS NULL OR p.username LIKE 'user_%' THEN 'Missing username'
        WHEN p.display_name IS NULL THEN 'Missing display name'
        WHEN p.onboarding_step < 4 THEN 'Incomplete steps'
        ELSE 'Unknown'
    END AS issue
FROM public.profiles p
WHERE p.onboarding_complete = false 
   OR p.onboarding_complete IS NULL
ORDER BY p.created_at DESC;

-- Count by onboarding step
SELECT 
    COALESCE(onboarding_step, 0) AS step,
    COUNT(*) AS user_count
FROM public.profiles
WHERE onboarding_complete = false OR onboarding_complete IS NULL
GROUP BY COALESCE(onboarding_step, 0)
ORDER BY step;


-- ============================================
-- 5. USERS WITH GENERATED USERNAMES (user_xxxxx)
-- ============================================
-- These users either didn't complete onboarding or had username generation issues

SELECT 
    id,
    email,
    username,
    display_name,
    onboarding_complete,
    created_at
FROM public.profiles
WHERE username LIKE 'user_%'
ORDER BY created_at DESC;


-- ============================================
-- 6. PROFESSIONAL ACCOUNTS MISSING BUSINESS INFO
-- ============================================

SELECT 
    id,
    email,
    username,
    profile_type,
    business_name,
    onboarding_complete,
    'Professional account missing business_name' AS issue
FROM public.profiles
WHERE profile_type = 'professional' 
  AND (business_name IS NULL OR business_name = '')
  AND onboarding_complete = true;


-- ============================================
-- 7. INVALID FOREIGN KEYS IN PRODUCTS
-- ============================================
-- Products referencing non-existent sellers

SELECT 
    p.id AS product_id,
    p.title,
    p.seller_id,
    'Seller profile not found' AS issue
FROM public.products p
LEFT JOIN public.profiles pr ON p.seller_id = pr.id
WHERE pr.id IS NULL;


-- ============================================
-- 8. INVALID FOREIGN KEYS IN ORDERS
-- ============================================

SELECT 
    o.id AS order_id,
    o.buyer_id,
    o.seller_id,
    CASE 
        WHEN b.id IS NULL THEN 'Buyer not found'
        WHEN s.id IS NULL THEN 'Seller not found'
    END AS issue
FROM public.orders o
LEFT JOIN public.profiles b ON o.buyer_id = b.id
LEFT JOIN public.profiles s ON o.seller_id = s.id
WHERE b.id IS NULL OR s.id IS NULL;


-- ============================================
-- 9. BC WALLET INTEGRITY
-- ============================================
-- Users without BC wallets (should be created on profile creation)

SELECT 
    p.id,
    p.email,
    p.username,
    'Missing BC wallet' AS issue
FROM public.profiles p
LEFT JOIN public.bc_wallets w ON p.id = w.user_id
WHERE w.id IS NULL
  AND p.onboarding_complete = true;


-- ============================================
-- 10. NEGATIVE BALANCES (Should not happen)
-- ============================================

SELECT 
    w.id AS wallet_id,
    w.user_id,
    p.username,
    w.balance,
    'Negative balance' AS issue
FROM public.bc_wallets w
JOIN public.profiles p ON w.user_id = p.id
WHERE w.balance < 0;


-- ============================================
-- 11. SUMMARY STATISTICS
-- ============================================

SELECT 
    'Total auth users' AS metric,
    COUNT(*)::text AS value
FROM auth.users
UNION ALL
SELECT 
    'Total profiles',
    COUNT(*)::text
FROM public.profiles
UNION ALL
SELECT 
    'Completed onboarding',
    COUNT(*)::text
FROM public.profiles WHERE onboarding_complete = true
UNION ALL
SELECT 
    'Incomplete onboarding',
    COUNT(*)::text
FROM public.profiles WHERE onboarding_complete = false OR onboarding_complete IS NULL
UNION ALL
SELECT 
    'Professional accounts',
    COUNT(*)::text
FROM public.profiles WHERE profile_type = 'professional'
UNION ALL
SELECT 
    'Verified sellers',
    COUNT(*)::text
FROM public.profiles WHERE seller_verified = true
UNION ALL
SELECT 
    'Banned users',
    COUNT(*)::text
FROM public.profiles WHERE banned_at IS NOT NULL;


-- ============================================
-- 12. RECENT SIGNUPS (Last 24 hours)
-- ============================================

SELECT 
    u.id,
    u.email,
    u.created_at AS signup_time,
    u.last_sign_in_at,
    p.username,
    p.onboarding_complete,
    p.onboarding_step,
    CASE WHEN p.id IS NULL THEN 'NO PROFILE' ELSE 'OK' END AS profile_status
FROM auth.users u
LEFT JOIN public.profiles p ON u.id = p.id
WHERE u.created_at > NOW() - INTERVAL '24 hours'
ORDER BY u.created_at DESC;


-- ============================================
-- REPAIR QUERIES (ONLY RUN IF NEEDED)
-- ============================================
-- Uncomment and run these only if you need to fix issues

-- -- Create missing profiles for orphaned auth users
-- INSERT INTO public.profiles (id, email, username, profile_type, onboarding_complete, onboarding_step)
-- SELECT 
--     u.id,
--     u.email,
--     'user_' || substr(u.id::text, 1, 8) || '_' || substr(md5(random()::text), 1, 4),
--     'standard',
--     false,
--     0
-- FROM auth.users u
-- LEFT JOIN public.profiles p ON u.id = p.id
-- WHERE p.id IS NULL
-- ON CONFLICT (id) DO NOTHING;

-- -- Mark old incomplete onboardings as needing attention
-- UPDATE public.profiles
-- SET onboarding_step = 0
-- WHERE onboarding_complete = false 
--   AND onboarding_step IS NULL
--   AND created_at < NOW() - INTERVAL '7 days';
