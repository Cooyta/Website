# Vercel Deployment Guide

This document explains how to deploy the Bor platform safely and predictably.

---

## 📋 Overview

| Item | Value |
|------|-------|
| **Platform** | Vercel |
| **Framework** | Vite (React) |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |
| **Install Command** | `npm install` |
| **Node Version** | 18.x or 20.x |

---

## 🌿 Branch Strategy

### Production Deployment
- **Branch**: `main` (or your default branch)
- **Trigger**: Push to main
- **URL**: Your primary domain (e.g., `bor.vercel.app`)

### Preview Deployments
- **Trigger**: Pull requests against main
- **URL**: Auto-generated preview URLs
- **Purpose**: Test changes before merging

### Recommended Setup in Vercel Dashboard:
1. Go to Project Settings → Git
2. Set "Production Branch" to `main`
3. Enable "Preview deployments" for pull requests
4. Disable auto-deploy for other branches (optional)

---

## 🔐 Required Environment Variables

These must be set in Vercel Dashboard → Settings → Environment Variables:

### Critical (App Won't Work Without These)

| Variable | Description | Where to Get |
|----------|-------------|--------------|
| `VITE_SUPABASE_URL` | Supabase project URL | Supabase Dashboard → Settings → API |
| `VITE_SUPABASE_ANON_KEY` | Supabase anonymous key | Supabase Dashboard → Settings → API |

### Authentication (Required for Google Login)

| Variable | Description | Where to Get |
|----------|-------------|--------------|
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth client ID | Google Cloud Console |

### Payments (Required for Stripe)

| Variable | Description | Where to Get |
|----------|-------------|--------------|
| `VITE_STRIPE_PUBLISHABLE_KEY` | Stripe public key | Stripe Dashboard → API Keys |

### Monitoring (Optional but Recommended)

| Variable | Description | Where to Get |
|----------|-------------|--------------|
| `VITE_SENTRY_DSN` | Sentry error tracking | Sentry Dashboard → Project Settings |

### Backend/Server-Side Only (NOT in Vite build)

| Variable | Description | Notes |
|----------|-------------|-------|
| `SUPABASE_SERVICE_ROLE_KEY` | Admin access to Supabase | **Never expose in frontend** |
| `STRIPE_SECRET_KEY` | Stripe secret key | Server-side only |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook validation | Server-side only |

---

## ⚠️ What Breaks If Missing

| Missing Variable | Result |
|-----------------|--------|
| `VITE_SUPABASE_URL` | App shows "Backend not configured" error |
| `VITE_SUPABASE_ANON_KEY` | Auth fails, data doesn't load |
| `VITE_GOOGLE_CLIENT_ID` | Google sign-in button fails |
| `VITE_STRIPE_PUBLISHABLE_KEY` | Payment forms don't load |

The app is designed to **fail gracefully** - it will show error messages rather than crash.

---

## 🏗️ Build Output

The build produces:
```
dist/
├── index.html          # Main entry point
├── assets/
│   ├── index-*.js      # Main JavaScript bundle
│   ├── index-*.css     # Main CSS bundle
│   └── vendor-*.js     # Vendor chunks (React, etc.)
├── manifest.json       # PWA manifest
├── sw.js               # Service worker
├── favicon.ico
└── icon-*.png          # PWA icons
```

### Vercel Headers (from vercel.json)
- `/assets/*` - Cached for 1 year (immutable)
- `/index.html` - No cache (always fresh)
- `/manifest.json` - Cached for 1 hour
- `/sw.js` - Cached for 1 hour

### Rewrites
All routes (except `/api/`, `/assets/`, static files) rewrite to `/index.html` for SPA routing.

---

## 🔄 Rollback Procedure

### Option 1: Vercel Dashboard (Recommended)
1. Go to Vercel Dashboard → Your Project → Deployments
2. Find the last working deployment
3. Click the three dots (⋮) → "Promote to Production"
4. Confirm the promotion

### Option 2: Git Revert
```bash
# Find the commit to revert to
git log --oneline -10

# Revert the problematic commit
git revert <commit-hash>

# Push to trigger redeploy
git push origin main
```

### Option 3: Instant Rollback (CLI)
```bash
# List deployments
vercel ls

# Promote a specific deployment
vercel promote <deployment-url>
```

---

## ✅ Pre-Deployment Checklist

Before deploying to production:

- [ ] **Build locally**: Run `npm run build` - must complete without errors
- [ ] **Lint passes**: Run `npm run lint` - no errors
- [ ] **Tests pass**: Run `npm run test` - all tests green
- [ ] **Environment variables**: Verify all required vars are set in Vercel
- [ ] **Preview deployment**: Test the preview URL thoroughly
- [ ] **Check console**: No JavaScript errors in browser console
- [ ] **Test auth flow**: Login/logout works
- [ ] **Test core features**: Feed loads, products display

---

## 🚀 How to Deploy

### Safe Deployment Flow

1. **Create a branch**
   ```bash
   git checkout -b feature/my-changes
   ```

2. **Make changes and commit**
   ```bash
   git add .
   git commit -m "feat: description of changes"
   ```

3. **Push and create PR**
   ```bash
   git push origin feature/my-changes
   # Create PR on GitHub
   ```

4. **Wait for preview deployment**
   - Vercel automatically deploys PR
   - Test the preview URL

5. **Merge PR**
   - After approval, merge to main
   - Vercel automatically deploys to production

### Direct Deployment (Not Recommended)
```bash
# Only for emergencies
git push origin main
```

---

## 🛡️ Avoiding Accidental Deployments

### Branch Protection Rules (GitHub)
1. Go to Repository Settings → Branches
2. Add rule for `main` branch
3. Enable:
   - Require pull request before merging
   - Require status checks to pass
   - Require review from at least 1 person

### Vercel Settings
1. Go to Project Settings → Git
2. Consider enabling "Ignored Build Step" for specific paths
3. Set up deployment protection (Team/Pro plans)

---

## 🔍 Debugging Deployment Issues

### Build Fails
1. Check Vercel deployment logs
2. Run `npm run build` locally to reproduce
3. Common issues:
   - Missing dependencies
   - TypeScript errors
   - Import path errors

### Runtime Errors
1. Check browser console (F12)
2. Check Vercel Function logs (if using serverless)
3. Check Sentry for error reports

### Environment Variable Issues
1. Go to Vercel → Settings → Environment Variables
2. Verify all required variables exist
3. Check if variables are set for the right environment (Production/Preview/Development)
4. Remember: Changes require redeploy to take effect

---

## 📱 Promoting Preview to Production

If a preview deployment is stable and you want to skip merging:

1. **Vercel Dashboard**
   - Go to Deployments
   - Find the preview deployment
   - Click ⋮ → "Promote to Production"

2. **CLI**
   ```bash
   vercel promote <preview-url>
   ```

**Warning**: This bypasses git history. Only use for hotfixes.

---

## 🧹 Post-Deployment Verification

After every production deployment:

1. [ ] Visit production URL
2. [ ] Check home page loads
3. [ ] Check authentication works
4. [ ] Check main features work
5. [ ] Monitor Sentry for new errors
6. [ ] Check Vercel analytics for anomalies

---

## 📞 Emergency Contacts

If deployment breaks production:

1. **Immediate**: Rollback via Vercel Dashboard
2. **Investigate**: Check deployment logs
3. **Fix**: Create hotfix branch, test in preview, then deploy

---

## 🔧 Vercel CLI Commands Reference

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Link to project
vercel link

# Deploy preview
vercel

# Deploy production
vercel --prod

# List deployments
vercel ls

# View logs
vercel logs <deployment-url>

# Rollback/Promote
vercel promote <deployment-url>

# Environment variables
vercel env ls
vercel env add VARIABLE_NAME
vercel env rm VARIABLE_NAME
```
