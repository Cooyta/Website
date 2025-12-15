# Repository Audit Report
**Generated:** 2025-01-XX  
**Status:** Pre-Restructure Assessment

## Executive Summary

This repository contains a **partially complete** social-commerce marketplace platform (Bor/Findora) with:
- ✅ **Frontend exists**: Full React/TypeScript/Vite application in `/src`
- ✅ **Database schema**: Complete PostgreSQL schema with 30+ tables
- ⚠️ **Structure issues**: Not organized as monorepo, junk files in root
- ⚠️ **Backend minimal**: Express server only has `/api/time` route (likely unnecessary)
- ⚠️ **Testing incomplete**: Some test files exist but coverage is minimal
- ⚠️ **Build artifacts**: `/dist` folder exists (should not be in repo)

## What Exists

### Frontend (`/src`)
- **Complete React app** with 80+ components
- **48 pages** covering all major features
- **9 contexts** for state management
- **12 hooks** for data fetching
- **Supabase integration** (`integrations/supabase/`)
- **UI components** (shadcn/ui) in `components/ui/`
- **Routing** via React Router
- **TanStack Query** for data fetching
- **TypeScript** throughout (relaxed strictness)

### Database (`/supabase`)
- **25 migrations** in `supabase/migrations/`
- **Complete schema** in `how/complete_database_recreation.sql`
- **30+ tables** covering:
  - Core: profiles, products, categories (4-layer LTREE)
  - E-commerce: carts, orders, payments, shipments, refunds
  - Social: posts, comments, likes, follows, messages
  - Marketplace: auctions, services, custom_orders
  - Analytics: user_interactions, recommendations, trending_scores
  - Admin: admin_actions, content_reports

### Backend (`/backend`)
- **Minimal Express server** (`index.js`)
- **Single route**: `/api/time` (test endpoint)
- **PostgreSQL connection** via `db.js`
- **Likely unnecessary** if using Supabase exclusively

### Documentation (`/how`)
- **Comprehensive docs** in `/how/Cursor/`
- **Project summaries** and implementation reports
- **OAuth setup guide**
- **Production checklists**

## What's Missing

### Structure
- ❌ **No monorepo structure** (should be `apps/web/`, `apps/api/`)
- ❌ **No root package.json** workspace configuration
- ❌ **No proper CI/CD** (GitHub Actions workflow)
- ❌ **No Playwright config** for E2E tests
- ❌ **No Vitest config** (though vitest is in dependencies)

### Testing
- ❌ **Minimal unit tests** (only a few test files)
- ❌ **No E2E tests** configured
- ❌ **No test coverage** reporting
- ❌ **No integration tests** for Supabase queries

### Quality Gates
- ❌ **No typecheck script** in package.json
- ❌ **No format script** (Prettier)
- ❌ **No CI pipeline** to enforce quality
- ⚠️ **TypeScript strictness disabled** (noImplicitAny: false)

### Features (Based on Schema)
- ⚠️ **RLS policies incomplete** (some tables may lack proper policies)
- ⚠️ **Auth trigger missing** (handle_new_user function for profiles)
- ⚠️ **RPC functions missing** (search_products, get_feed, get_trending)
- ⚠️ **Storage buckets** not configured
- ⚠️ **Edge Functions** may be incomplete

### Production Readiness
- ❌ **No error tracking** (Sentry)
- ❌ **No monitoring** setup
- ❌ **No rate limiting**
- ❌ **No security headers** config
- ⚠️ **Environment variables** not documented in `.env.example`

## Risk Areas

### High Risk
1. **Database migrations**: Multiple migrations may conflict or be out of order
2. **RLS policies**: Incomplete policies could expose sensitive data
3. **Type safety**: Relaxed TypeScript settings may hide bugs
4. **Testing**: Lack of tests means regressions likely

### Medium Risk
1. **Backend redundancy**: Express server may not be needed
2. **File organization**: Junk files in root need cleanup
3. **Build artifacts**: `/dist` should not be in repo
4. **Dependencies**: Need to verify all are used

### Low Risk
1. **Documentation**: Comprehensive but scattered
2. **Code style**: Inconsistent (no Prettier enforced)
3. **Performance**: No optimization checks

## Immediate Fixes Required

### 1. Repository Cleanup
- [ ] Create `/junk` folder
- [ ] Move `/dist` to `/junk/dist-build-artifact`
- [ ] Move `/logs` to `/junk/logs`
- [ ] Move generated JSON files to `/junk/generated-data`
- [ ] Move debug scripts to `/junk/one-offs`
- [ ] Move duplicate docs to `/junk/docs-duplicates`
- [ ] Update `.gitignore` to exclude junk

### 2. Monorepo Restructure
- [ ] Create root `package.json` with workspaces
- [ ] Move frontend to `apps/web/`
- [ ] Move backend to `apps/api/` (or `/junk` if unused)
- [ ] Create shared `packages/` if needed
- [ ] Update all import paths

### 3. Database Consolidation
- [ ] Review all migrations for conflicts
- [ ] Create canonical initial migration from `complete_database_recreation.sql`
- [ ] Ensure RLS policies are complete
- [ ] Add missing triggers (handle_new_user)
- [ ] Create RPC functions for performance

### 4. Testing Setup
- [ ] Add Vitest config
- [ ] Add Playwright config
- [ ] Create test utilities
- [ ] Add MSW for API mocking
- [ ] Write critical path tests

### 5. Quality Gates
- [ ] Add typecheck script
- [ ] Add format script (Prettier)
- [ ] Add lint script (already exists)
- [ ] Create CI workflow (GitHub Actions)
- [ ] Add pre-commit hooks (optional)

## Implementation Order (Phases)

### Phase 0: Foundation (Current)
1. ✅ Create audit document
2. ⏳ Cleanup repository
3. ⏳ Restructure as monorepo
4. ⏳ Setup quality gates

### Phase 1: Auth + Profiles
1. Email/password auth
2. Google OAuth
3. Profile management
4. Avatar uploads
5. Settings page

### Phase 2: Categories
1. 4-layer category browser
2. Category picker component
3. Breadcrumb navigation

### Phase 3: Products
1. Product CRUD
2. Media uploads
3. Variants management
4. Product detail page
5. Search + filters

### Phase 4: Social Feed
1. Post creation
2. Like/comment/share
3. Feed page
4. Notifications

### Phase 5: Messaging
1. Conversations
2. Real-time messages
3. Attachments

### Phase 6: Cart/Checkout/Orders
1. Cart management
2. Checkout flow
3. Order creation
4. Order tracking

### Phase 7: Reviews
1. Review creation
2. Review display
3. Rating aggregation

### Phase 8-12: Advanced Features
- Auctions
- Services
- Recommendations
- Admin tools
- Production hardening

## Files to Move to `/junk`

### Build Artifacts
- `/dist` → `/junk/dist-build-artifact`

### Generated Data
- `generated_posts.json`
- `generated_posts_with_reviews.json`
- `generated_accounts.json`
- `generated_reviews.json` (in `/dist` and `/public`)

### Debug Scripts
- `check_posts.js`
- `debug-supabase.js`
- `test_db.js`
- `update_posts2.js`
- `update_posts3.js`

### SQL Fixes (One-offs)
- `fix_user_signup_trigger.sql`
- `missing_tables_migration.sql`

### Logs
- `/logs` → `/junk/logs`

### Duplicate Docs
- `DEPLOYMENT_GUIDE.md` + `.txt` (keep one)
- Any other duplicates

## Next Steps

1. **Execute cleanup** → Move files to `/junk`
2. **Restructure** → Create monorepo
3. **Fix database** → Consolidate migrations, add missing pieces
4. **Add tests** → Setup Vitest + Playwright
5. **Implement features** → Follow phase order
6. **Production ready** → CI/CD, monitoring, security

---

**Status**: Ready to begin cleanup and restructuring.

