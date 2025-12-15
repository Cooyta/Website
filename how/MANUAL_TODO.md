# Manual Todo List - Bor Marketplace Platform
**For Human Setup** - These steps require manual configuration and cannot be automated.

## 🔑 1. Supabase Project Setup

### Create Supabase Project
1. Go to https://supabase.com/dashboard
2. Create a new project
3. Note your project URL and anon key

### Environment Variables
Create `apps/web/.env.local`:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
VITE_APP_URL=http://localhost:8080
VITE_STRIPE_PUBLISHABLE_KEY=your_stripe_key (optional)
VITE_USE_MOCK=false
```

## 🗄️ 2. Database Setup

### Apply Migrations
1. Go to Supabase Dashboard → SQL Editor
2. Run migrations in order from `supabase/migrations/`:
   - Start with `20251125000000_full_schema_rebuild.sql` (if starting fresh)
   - Or apply all migrations sequentially
3. Verify all tables are created

### Seed Categories
1. Run `supabase/migrations/20251125000016_create_category_tree.sql` (if exists)
2. Or manually insert categories using `how/insert_categories.sql`

### Verify Triggers
- Check that `handle_new_user` trigger exists on `auth.users`
- Test by creating a new user and verifying profile is created

## 🪣 3. Supabase Storage Buckets

Create the following buckets in Supabase Dashboard → Storage:

### Public Buckets
1. **`avatars`**
   - Public: Yes
   - File size limit: 5MB
   - Allowed MIME types: image/jpeg, image/png, image/webp

2. **`product-images`**
   - Public: Yes
   - File size limit: 10MB
   - Allowed MIME types: image/jpeg, image/png, image/webp

3. **`post-media`**
   - Public: Yes
   - File size limit: 20MB
   - Allowed MIME types: image/*, video/*

### Private Buckets
4. **`message-attachments`**
   - Public: No
   - File size limit: 25MB
   - Allowed MIME types: */*

### Storage Policies
For each bucket, create RLS policies:
- **Public buckets**: Allow SELECT for authenticated users
- **Private buckets**: Allow SELECT/INSERT only for authenticated users who own the file

Example policy for `avatars`:
```sql
CREATE POLICY "Avatar images are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload their own avatar"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'avatars' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);
```

## 🔐 4. Authentication Setup

### Email/Password Auth
- Already enabled by default in Supabase
- Configure email templates in Supabase Dashboard → Authentication → Email Templates

### Google OAuth
1. Go to Google Cloud Console: https://console.cloud.google.com/
2. Create OAuth 2.0 Client ID
3. Add authorized redirect URIs:
   - `https://your-project.supabase.co/auth/v1/callback`
   - `http://localhost:8080/auth/callback` (for development)
4. Copy Client ID and Client Secret
5. In Supabase Dashboard → Authentication → Providers:
   - Enable Google
   - Paste Client ID and Client Secret
   - Save

### Other OAuth Providers (Optional)
- Facebook, GitHub, Twitter, etc.
- Follow similar process as Google OAuth

## 💳 5. Stripe Payment Setup (If Using Payments)

### Stripe Account
1. Create account at https://stripe.com
2. Get API keys from Dashboard → Developers → API keys
3. Add to environment variables:
   - `VITE_STRIPE_PUBLISHABLE_KEY` (frontend)
   - `STRIPE_SECRET_KEY` (Supabase Edge Functions - see below)

### Stripe Webhook
1. In Stripe Dashboard → Developers → Webhooks
2. Add endpoint: `https://your-project.supabase.co/functions/v1/stripe-webhook`
3. Select events:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `charge.refunded`
4. Copy webhook signing secret

### Supabase Edge Functions
1. Deploy Edge Functions:
```bash
supabase functions deploy create-payment-intent
supabase functions deploy stripe-webhook
```

2. Set Edge Function secrets in Supabase Dashboard:
   - `STRIPE_SECRET_KEY`
   - `STRIPE_WEBHOOK_SECRET`
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`

## 🚀 6. Deployment

### Frontend (Vercel)
1. Connect GitHub repository to Vercel
2. Set root directory to `apps/web`
3. Set build command: `npm run build`
4. Set output directory: `dist`
5. Add environment variables (same as `.env.local`)
6. Deploy

### Frontend (Netlify)
1. Connect GitHub repository to Netlify
2. Set base directory: `apps/web`
3. Set build command: `npm run build`
4. Set publish directory: `dist`
5. Add environment variables
6. Deploy

### Database (Supabase)
- Already hosted on Supabase
- Ensure all migrations are applied
- Verify RLS policies are active

## 📊 7. Monitoring & Analytics (Optional)

### Sentry (Error Tracking)
1. Create account at https://sentry.io
2. Create project (React)
3. Get DSN
4. Add to environment: `VITE_SENTRY_DSN`
5. Install Sentry in frontend (if not already)

### Analytics
- Google Analytics
- Supabase Analytics (built-in)
- Custom analytics dashboard

## ✅ 8. Verification Checklist

### Database
- [ ] All migrations applied
- [ ] All tables exist
- [ ] RLS policies active
- [ ] Triggers working (handle_new_user)
- [ ] RPC functions exist and work

### Storage
- [ ] All buckets created
- [ ] RLS policies on buckets
- [ ] Test file upload works

### Authentication
- [ ] Email/password signup works
- [ ] Email/password login works
- [ ] Google OAuth works (if configured)
- [ ] Password reset works

### Frontend
- [ ] Application builds successfully
- [ ] All pages load
- [ ] Authentication flows work
- [ ] Product browsing works
- [ ] Cart/checkout works (if payments configured)

### Payments (If Using)
- [ ] Stripe keys configured
- [ ] Webhook endpoint working
- [ ] Test payment succeeds
- [ ] Order creation works

## 🔧 9. Development Setup

### Local Supabase (Optional)
```bash
# Install Supabase CLI
npm install -g supabase

# Login
supabase login

# Link to project
supabase link --project-ref your-project-ref

# Start local instance
supabase start
```

### Seed Test Data
```bash
npm run seed:comprehensive
```

## 📝 10. Documentation Updates

Update these files with your specific values:
- `apps/web/README.md` (if exists)
- `README.md` (root)
- Deployment documentation

## 🆘 Troubleshooting

### Database Issues
- Check Supabase Dashboard → Database → Logs
- Verify RLS policies are not blocking queries
- Check trigger functions are working

### Authentication Issues
- Verify OAuth redirect URIs match exactly
- Check Supabase Dashboard → Authentication → Providers
- Clear browser cookies/localStorage

### Storage Issues
- Verify bucket policies allow access
- Check file size limits
- Verify MIME types are allowed

### Build Issues
- Clear `node_modules` and reinstall
- Check Node.js version (18+)
- Verify all environment variables are set

---

**Last Updated**: 2025-01-XX  
**Status**: Ready for Manual Configuration

