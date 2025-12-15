# 🚀 Google OAuth Setup Guide for Supabase
# ======================================

## Step 1: Create Google OAuth Credentials
# =======================================

### 1.1 Go to Google Cloud Console
- Visit: https://console.cloud.google.com/
- Create a new project or select existing one

### 1.2 Enable Google+ API
- Go to "APIs & Services" → "Library"
- Search for "Google+ API"
- Click "Enable"

### 1.3 Create OAuth 2.0 Client ID
- Go to "APIs & Services" → "Credentials"
- Click "Create Credentials" → "OAuth 2.0 Client ID"
- Choose "Web application"
- Add authorized origins:
  - `https://website-liart-psi.vercel.app`
  - `http://localhost:8080` (for development)
- Add authorized redirect URIs:
  - `https://website-liart-psi.vercel.app/auth/callback`
  - `http://localhost:8080/auth/callback` (for development)
- Save and copy the Client ID

## Step 2: Configure Supabase OAuth
# ================================

### 2.1 Go to Supabase Dashboard
- Visit: https://supabase.com/dashboard
- Select your project

### 2.2 Enable Google OAuth
- Go to "Authentication" → "Providers"
- Find "Google" and click to enable
- Paste your Google Client ID
- Add redirect URL: `https://website-liart-psi.vercel.app/auth/callback`
- Save changes

### 2.3 Update Environment Variables
- In Vercel: Project Settings → Environment Variables
- Make sure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set
- Redeploy the project

## Step 3: Test Google Sign-In
# ============================

### 3.1 Clear browser cache
- Hard refresh: Ctrl+Shift+R (or Cmd+Shift+R on Mac)

### 3.2 Test the flow
- Go to your deployed site
- Click "Sign in with Google"
- Should redirect to Google, then back to your site
- Check browser console for any errors

## Troubleshooting
# ================

### Error: "Access blocked: This app's request is invalid"
- ✅ Check Google Cloud Console authorized origins
- ✅ Verify redirect URIs match exactly
- ✅ Ensure Google+ API is enabled
- ✅ Check that Client ID is correct in Supabase

### Error: "Invalid OAuth state"
- ✅ Clear browser cookies and localStorage
- ✅ Try incognito/private browsing mode

### Error: "Auth callback error"
- ✅ Check that `/auth/callback` route exists
- ✅ Verify Supabase URL and keys are correct
- ✅ Check browser console for detailed errors

## Current Issues to Fix
# ======================

### 1. Search Page Loading Issue
- Added timeout to prevent infinite loading
- Added better error handling
- Check if database has products seeded

### 2. Mobile Errors
- Need to check responsive design
- May need mobile-specific fixes

### 3. Popup Loop
- Likely an error boundary or modal issue
- Need to investigate which popup is looping

## Next Steps
# ===========

1. Set up Google OAuth following this guide
2. Test search functionality with seeded data
3. Fix mobile responsiveness issues
4. Debug popup loop issue