# Database Overview

This document describes the database structure, auth flow, and profile creation logic for the Bor platform.

---

## 📊 Stack Overview

| Component | Technology |
|-----------|------------|
| Database | PostgreSQL (via Supabase) |
| Auth | Supabase Auth |
| ORM | Direct Supabase Client (no Prisma) |
| Extensions | `ltree` (categories), `pg_trgm` (search) |

---

## 🔐 Auth → Profile Relationship

### How It Works

```
auth.users (Supabase managed)
    │
    │ ON INSERT trigger
    ▼
public.profiles (Application data)
```

### The Trigger

When a user signs up, the `on_auth_user_created` trigger fires:

```sql
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();
```

### What `handle_new_user()` Does

1. Generates a username from email or metadata
2. Creates a profile row with:
   - `id` = auth user's UUID (CRITICAL - must match!)
   - `email` synced from auth
   - `username` auto-generated
   - `onboarding_complete` = false
   - `onboarding_step` = 0
3. Handles conflicts with `ON CONFLICT DO UPDATE`
4. Never fails auth even if profile creation fails (logs warning instead)

### Safety Net: `ensure_profile_exists()` RPC

If the trigger fails, the frontend calls this RPC function which:
1. Checks if profile exists
2. Creates it if missing
3. Returns the profile data

---

## 📋 Core Tables

### `profiles` (User Profiles)

| Column | Type | Description |
|--------|------|-------------|
| `id` | uuid | **PRIMARY KEY** - Must match `auth.users.id` |
| `email` | text | Synced from auth.users |
| `username` | text | Unique, auto-generated initially |
| `display_name` | text | User-chosen display name |
| `avatar_url` | text | Profile picture URL |
| `user_type` | text | 'buyer', 'seller', 'admin' |
| `role` | text | 'user', 'seller', 'admin' |
| `profile_type` | text | 'standard', 'professional' |
| `onboarding_complete` | boolean | Whether onboarding finished |
| `onboarding_step` | integer | Last completed step (0-4) |
| `business_name` | text | For professional accounts |
| `business_description` | text | For professional accounts |
| `seller_verified` | boolean | Verified seller status |
| `seller_rating` | numeric | Average rating (0-5) |
| `banned_at` | timestamptz | If user is banned |

### Key Constraints

- `id` is a **foreign key** to `auth.users(id)` with CASCADE delete
- `username` is **unique**
- Profile is created automatically via trigger

---

## 🎯 Onboarding Flow

### Steps

| Step | Field | Required |
|------|-------|----------|
| 1 | Username + Display Name | Yes |
| 2 | Profile Type (standard/professional) | Yes |
| 3 | Business Info (if professional) | Conditional |
| 4 | Terms & Confirmation | Yes |

### How It's Tracked

- `onboarding_step` - Last completed step
- `onboarding_complete` - Final flag

### Resume Logic

When user returns to `/onboarding`:
1. Load profile by `auth.uid()`
2. Check `onboarding_step`
3. Resume from `step + 1`

### Completion Criteria

User can't access main app until:
- `onboarding_complete = true`
- `username` is set (not starting with `user_`)
- `display_name` is set

---

## 🗄️ Other Key Tables

### Social Features

| Table | Purpose |
|-------|---------|
| `posts` | Social feed posts |
| `comments` | Post comments |
| `likes` | Post likes |
| `follows` | User follow relationships |
| `stories` | Ephemeral stories |

### Marketplace

| Table | Purpose |
|-------|---------|
| `products` | Product listings |
| `product_variants` | Product options/variants |
| `orders` | Purchase orders |
| `order_items` | Items in orders |
| `reviews` | Product reviews |

### Messaging

| Table | Purpose |
|-------|---------|
| `conversations` | Chat threads |
| `messages` | Individual messages |
| `conversation_participants` | Thread members |

### Financial

| Table | Purpose |
|-------|---------|
| `bc_wallets` | Bor Coins balances |
| `bc_transactions` | BC transaction history |
| `escrow_accounts` | Payment escrow |
| `payouts` | Seller payouts |

---

## ⚠️ Known Issues & Fixes

### Issue 1: Orphaned Auth Users

**Problem**: User in `auth.users` but no profile exists.

**Cause**: Trigger failed silently or race condition.

**Fix**: Frontend calls `ensure_profile_exists()` RPC on login.

### Issue 2: Ghost Login State

**Problem**: Frontend thinks user is logged in but has no profile.

**Cause**: Supabase session exists but profile query fails.

**Fix**: 
- UserContext has retry logic with exponential backoff
- Maximum 15s timeout before showing error
- User redirected to onboarding if profile missing

### Issue 3: Duplicate Usernames

**Problem**: Username already taken on profile creation.

**Cause**: Race condition or manual insert.

**Fix**: `handle_new_user()` catches `unique_violation` and retries with suffix.

---

## 🛡️ Row Level Security (RLS)

### Profiles Table

| Policy | Action | Rule |
|--------|--------|------|
| Users can view their own profile | SELECT | `auth.uid() = id` |
| Anyone can view profiles | SELECT | `true` (public profiles) |
| Users can update own profile | UPDATE | `auth.uid() = id` |
| Users can insert own profile | INSERT | `auth.uid() = id` |

---

## 🔧 Important RPC Functions

| Function | Purpose |
|----------|---------|
| `ensure_profile_exists()` | Create profile if missing (safety net) |
| `update_onboarding_status()` | Save onboarding progress |
| `check_onboarding_required()` | Check if user needs onboarding |
| `check_username_available()` | Validate username availability |
| `generate_username_from_email()` | Auto-generate usernames |

---

## 🚫 DO NOT MODIFY

These are critical and should not be changed without careful consideration:

1. **`profiles.id` FK relationship** - Breaking this breaks auth completely
2. **`on_auth_user_created` trigger** - This is the core profile creation logic
3. **RLS policies on profiles** - Security boundary
4. **`ensure_profile_exists()` function** - Safety net for profile creation

---

## 📈 Indexes

Key indexes for performance:

```sql
-- Profile lookups
CREATE INDEX idx_profiles_email ON profiles(email);
CREATE INDEX idx_profiles_username ON profiles(username);
CREATE INDEX idx_profiles_onboarding ON profiles(onboarding_complete) WHERE onboarding_complete = false;

-- Category queries (ltree)
CREATE INDEX categories_path_idx ON categories USING gist(path);

-- Product searches
CREATE INDEX products_search_idx ON products USING gin(to_tsvector('english', title || ' ' || description));
```

---

## 🔄 Session/Auth State Sync

### Frontend Flow

```
1. App loads
   └── AuthContext.init()
       └── supabase.auth.getSession()
           ├── Session exists → setUser()
           │   └── ensure_profile_exists() RPC
           │       └── UserContext.loadProfile()
           │           ├── Profile found → Check onboarding
           │           └── Profile missing → Retry with backoff
           └── No session → Redirect to /login
```

### Timeouts

| Context | Timeout | Action on Timeout |
|---------|---------|-------------------|
| AuthContext | 10s | Show error, offer refresh |
| UserContext | 15s | Show error, offer refresh |
| LoadingWithTimeout | 15s | Show retry button |

---

## 🧹 Maintenance Queries

See `scripts/db-diagnostics.sql` for queries to:
- Find orphaned users
- Find duplicate usernames
- Check foreign key integrity
- Identify incomplete onboarding
