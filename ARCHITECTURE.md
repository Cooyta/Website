# Bor Platform - Architecture Documentation

> Last updated: 2026-01-04  
> For non-developers and new team members

---

## 1. What is Bor?

Bor is a **social commerce marketplace** - a combination of:
- A social media platform (like Instagram/Facebook)
- A marketplace (like Etsy/eBay)
- An auction platform
- A services marketplace

Users can:
- Create profiles (personal or business)
- Post content (photos, videos, text)
- Buy and sell products
- Participate in auctions
- Offer/request services
- Message each other
- Follow other users
- Use "Bor Coins" (BC) as internal currency

---

## 2. Technology Stack

### Frontend (What users see)
| Technology | Purpose |
|-----------|---------|
| **React 18** | UI framework (builds the interface) |
| **TypeScript** | Type-safe JavaScript |
| **Vite** | Build tool (compiles and bundles code) |
| **Tailwind CSS** | Styling (how things look) |
| **Radix UI / shadcn/ui** | Pre-built UI components |
| **React Router** | Page navigation |
| **React Query** | Data fetching and caching |
| **i18next** | Multi-language support |

### Backend (Where data lives)
| Technology | Purpose |
|-----------|---------|
| **Supabase** | Backend-as-a-Service |
| **PostgreSQL** | Database (stores all data) |
| **Supabase Auth** | User login/signup (email, Google) |
| **Supabase Storage** | File uploads (images, videos) |
| **Supabase Realtime** | Live updates (chat, notifications) |
| **Supabase Edge Functions** | Server-side logic (optional) |

### Third-Party Services
| Service | Purpose |
|---------|---------|
| **Stripe** | Payment processing |
| **Sentry** | Error tracking |
| **Vercel** | Hosting and deployment |
| **Vercel Analytics** | Usage analytics |

---

## 3. Folder Structure

```
C:\Website\
├── docs/                 # Documentation (you are here)
├── public/               # Static files (favicon, images)
├── scripts/              # Utility scripts (seeding, testing)
├── src/                  # Source code (main app)
│   ├── components/       # Reusable UI components
│   ├── contexts/         # React contexts (global state)
│   ├── hooks/            # Custom React hooks
│   ├── integrations/     # Third-party integrations
│   ├── lib/              # Utility functions
│   ├── pages/            # Page components (routes)
│   ├── i18n/             # Translations
│   ├── styles/           # Global styles
│   ├── types/            # TypeScript type definitions
│   └── App.tsx           # Main router configuration
├── supabase/             # Database setup
│   ├── migrations/       # SQL schema changes
│   ├── functions/        # Edge functions
│   └── config.toml       # Supabase config
├── tests/                # Test files
├── e2e/                  # End-to-end tests (Playwright)
└── package.json          # Dependencies and scripts
```

---

## 4. Database Schema Overview

### Core Tables
| Table | Purpose |
|-------|---------|
| `profiles` | User profiles (extends auth.users) |
| `posts` | Social content (text, images, videos) |
| `products` | Marketplace listings |
| `auctions` | Auction listings |
| `services` | Service offerings |
| `orders` | Purchase records |
| `messages` | Direct messages |
| `conversations` | Chat threads |
| `notifications` | User notifications |

### Supporting Tables
| Table | Purpose |
|-------|---------|
| `follows` | User following relationships |
| `post_likes` | Likes on posts |
| `post_comments` | Comments on posts |
| `product_reviews` | Product reviews |
| `categories` | Product/service categories |
| `wishlist_items` | User wishlists |
| `cart_items` | Shopping cart |
| `addresses` | Shipping addresses |
| `bc_wallets` | Bor Coins balances |
| `bc_transactions` | BC transaction history |

---

## 5. Authentication Flow

```
USER JOURNEY:
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│  1. User visits site                                            │
│     │                                                           │
│     ▼                                                           │
│  2. Not logged in? → Redirect to /login                        │
│     │                                                           │
│     ▼                                                           │
│  3. User signs up (email or Google)                            │
│     │                                                           │
│     ▼                                                           │
│  4. Database trigger creates profile row automatically          │
│     │                                                           │
│     ▼                                                           │
│  5. Profile has onboarding_complete = false?                   │
│     │                                                           │
│     ▼                                                           │
│  6. Redirect to /onboarding                                     │
│     │                                                           │
│     ▼                                                           │
│  7. Complete onboarding wizard:                                 │
│     - Step 1: Username + Display Name                          │
│     - Step 2: Account Type (standard/professional)             │
│     - Step 3: Business Info (if professional)                  │
│     - Step 4: Terms & Finish                                   │
│     │                                                           │
│     ▼                                                           │
│  8. Set onboarding_complete = true                             │
│     │                                                           │
│     ▼                                                           │
│  9. Redirect to Home (/)                                        │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Key Files
- `src/contexts/AuthContext.tsx` - Auth state management
- `src/contexts/UserContext.tsx` - Profile management
- `src/pages/Auth.tsx` - Login/signup page
- `src/pages/Onboarding.tsx` - Profile setup wizard
- `src/components/ProtectedRoute.tsx` - Route guard
- `supabase/migrations/20251227700000_onboarding_system.sql` - DB trigger

### Critical Database Functions
| Function | Purpose |
|----------|---------|
| `handle_new_user()` | Trigger that creates profile on signup |
| `ensure_profile_exists()` | Safety net RPC if trigger fails |
| `update_onboarding_status()` | Saves onboarding progress |
| `check_username_available()` | Validates username uniqueness |

---

## 6. Routing Structure

### Public Routes (no login required)
- `/login`, `/auth`, `/register` - Authentication
- `/explore` - Browse products/posts
- `/product/:slug` - Product detail
- `/seller/:id` - Seller profile
- `/categories` - Browse categories
- `/auctions` - Auction listings
- `/services` - Service listings
- `/about`, `/contact`, `/help` - Info pages

### Protected Routes (login required)
- `/` - Home (redirects to login if not authenticated)
- `/feed` - Social feed
- `/profile` - User's own profile
- `/settings` - Account settings
- `/messages` - Direct messages
- `/cart`, `/checkout` - Shopping
- `/wishlist` - Saved items
- `/orders` - Order history
- `/seller/dashboard` - Seller tools

### Onboarding Route
- `/onboarding` - Profile setup wizard (skips own onboarding check)

### Admin Routes
- `/admin/*` - Admin panel (requires admin role)

---

## 7. Key Contexts (Global State)

| Context | Purpose |
|---------|---------|
| `AuthContext` | Login state, user object, auth methods |
| `UserContext` | Profile data, follow state |
| `CurrencyContext` | Selected currency, BC balance |
| `CartContext` | Shopping cart items |
| `WishlistContext` | Saved items |
| `NotificationsContext` | Notification count and list |
| `ThemeContext` | Dark/light mode |

---

## 8. Bor Coins (BC) System

Bor Coins are the platform's internal currency:
- **1 BC = $0.01 USD** (stored as integers to avoid rounding errors)
- Users earn BC through purchases, referrals, and rewards
- BC can be spent on platform purchases
- Stored in `bc_wallets` table
- Transactions logged in `bc_transactions`

---

## 9. DO NOT Modify Without Reason

These are critical files/systems:

1. **`supabase/migrations/*`** - Never edit existing migrations. Only add new ones.
2. **`handle_new_user()` trigger** - Critical for auth → profile creation
3. **`src/contexts/AuthContext.tsx`** - Core authentication logic
4. **`src/contexts/UserContext.tsx`** - Profile loading and onboarding check
5. **`src/components/ProtectedRoute.tsx`** - Route protection logic
6. **`src/pages/Auth.tsx`** - Login/signup flow
7. **RLS policies in migrations** - Security rules for database access

---

## 10. Known Issues

### Currently Fixed
- ✅ Logged-out users see auth page (not blank)
- ✅ Currency switcher has flags and persistence
- ✅ Language switcher is searchable
- ✅ BC coin system implemented
- ✅ Loading timeouts prevent infinite loading

### To Monitor
- Profile creation race condition (trigger vs. RPC safety net)
- Google OAuth callback configuration
- Supabase connection issues on cold start

---

## 11. Development Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Run tests
npm run test

# Run linter
npm run lint

# Run end-to-end tests
npm run test:e2e
```

---

## 12. Deployment

The app is deployed to **Vercel**:
- Push to `main` branch triggers automatic deploy
- Environment variables are set in Vercel dashboard
- Supabase runs separately (cloud hosted)

### Required Environment Variables
```
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJxxx...
VITE_STRIPE_PUBLISHABLE_KEY=pk_xxx...
VITE_SENTRY_DSN=https://xxx@sentry.io/xxx
```

---

## 13. Getting Help

- Check `DEVELOPER_GUIDE.md` for detailed dev setup
- Check `OPERATIONS_GUIDE.md` for deployment/monitoring
- Check console logs (prefixed with `[ContextName]`)
- All errors are logged to Sentry in production
