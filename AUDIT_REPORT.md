# BOR PLATFORM - COMPREHENSIVE AUDIT & RESTRUCTURING PLAN

**Date:** 2025-12-25  
**Auditor Role:** Principal Software Architect / CTO / Product Strategist / Senior Commerce Engineer  
**Scope:** Full platform analysis, benchmarking, and restructuring

---

## IMPLEMENTATION PROGRESS - SESSION 2 (2025-12-25)

### ✅ NEWLY COMPLETED

#### 1. SHIPPING SYSTEM (Complete)
**Database:**
- Created `20251230000000_shipping_system.sql` (already existed)
  - shipping_profiles, shipping_methods, shipping_carriers, shipments, tracking_events, shipping_disputes
  - RPC: calculate_shipping_rate, create_shipment, update_shipment_tracking

**Hooks (`src/hooks/useShipping.ts`):**
- useShippingProfiles, useCreateShippingProfile, useUpdateShippingProfile
- useShippingMethods, useSellerShippingMethods, useCalculateShippingRates
- useSellerShipments, useBuyerShipments, useShipment, useCreateShipment
- useTrackingEvents, useTrackByNumber
- useShippingDisputes, useCreateDispute, useResolveDispute
- MockCarrierService (abstraction for future real carrier APIs)

**Components:**
- `ShippingProfileManager.tsx` - Seller shipping origin management
- `TrackingTimeline.tsx` - Visual tracking timeline with status badges
- `ShippingDisputeForm.tsx` - Buyer dispute submission form

#### 2. SELLER DASHBOARD (Business-Grade)
**Database:**
- Created `20251230100000_seller_dashboard.sql` (already existed)
  - get_seller_dashboard_stats, get_seller_sales_analytics
  - get_seller_top_products, get_low_stock_products
  - bulk_update_stock, get_seller_orders_detailed

**Hooks (`src/hooks/useSellerDashboard.ts`):**
- useSellerDashboardStats - Overview metrics
- useSellerSalesAnalytics - Sales charts by period
- useSellerTopProducts - Best performers
- useLowStockProducts - Inventory alerts
- useSellerProducts, useBulkUpdateStock
- useSellerOrders, useUpdateOrderStatus, useProcessRefund
- useSellerEarnings, usePayoutHistory, useExportEarnings
- useSellerPromotions, useCreatePromotion
- useSellerReviewsAnalytics, useSellerReviews, useRespondToReview
- useSellerAuditLog

**Components:**
- `SellerDashboardOverview.tsx` - Stats cards, sales chart, alerts, quick actions

#### 3. RECOMMENDATION ENGINE (Hybrid)
**Hook (`src/hooks/useRecommendationEngine.ts`):**
- usePersonalizedProductRecommendations - For logged-in users
- useTrendingProducts - For anonymous users
- usePopularCategories
- useTopRatedSellers
- useFollowSuggestions
- useRelatedProducts - Product detail page
- useBecauseYouViewed - "Because you viewed X"
- useRecommendations - Combined hook

**Algorithm:**
- Content-based: Similar category, browsing history
- Collaborative: Purchase patterns, category preferences
- Trending: View counts, engagement metrics
- Explainability: Shows reason for each recommendation

#### 4. AUCTION FRAUD PROTECTION
**Hook (`src/hooks/useAuctionProtection.ts`):**
- useBidValidation - Pre-bid checks
  - Self-bidding prevention (shill bidding)
  - New account verification requirements
  - Rapid bid cooldown
  - Trust score checks
- getUserTrustProfile - Calculate user trust (0-100)
- useAntiSnipingExtension - Auto-extend auctions
- useAuctionPaymentEnforcement - Winner payment deadlines
- useReportSuspiciousActivity
- useAuctionAuditLog - Pattern analysis for admins

**Database (`20251225200000_platform_systems.sql`):**
- auction_reports table for fraud reporting
- Suspicious pattern detection algorithm

#### 5. PWA & PUSH NOTIFICATIONS
**Service Worker (`public/sw.js`):**
- Updated to v3 with improved caching strategy
- Network-first for HTML, cache-first for static assets
- Push notification handler with actions
- Notification click handling
- Background sync support
- Version messaging

**Hook (`src/hooks/usePushNotifications.ts`):**
- usePushNotifications - Subscribe/unsubscribe
- useNotificationPreferences - Per-category settings
- Local notification testing

**Database:**
- push_subscriptions table

#### 6. ADDITIONAL SYSTEMS
**Database (`20251225200000_platform_systems.sql`):**
- seller_promotions - Discount codes, flash sales, bundles
- seller_audit_log - Full audit trail with triggers
- payouts - Payout tracking for sellers
- get_seller_earnings_breakdown RPC
- get_seller_reviews_analytics RPC

**Storage (`20251224000001_storage_buckets.sql`):**
- avatars, product-images, post-images, message-attachments buckets
- Proper RLS policies for each

---

## IMPLEMENTATION PROGRESS - SESSION 1 (2025-12-23)

### ✅ COMPLETED IN PREVIOUS SESSION

1. **TypeScript Strict Mode** - Enabled in `tsconfig.app.json`
   - `strict: true`
   - `noImplicitAny: true`
   - `strictNullChecks: true`

2. **RLS Policy Fixes** - Created `20251223200000_fix_rls_policies.sql`
   - Fixed profiles, products, carts, cart_items, orders
   - Added missing policies for follows, likes, comments
   - Fixed auction and service policies

3. **Core RPC Functions** - Created `20251223200001_core_rpc_functions.sql`
   - `get_personalized_feed()` - Feed algorithm with engagement scoring
   - `complete_ended_auctions()` - Auto-complete auctions with notifications
   - `place_auction_bid()` - Validated bid placement with anti-sniping
   - `start_upcoming_auctions()` - Activate scheduled auctions
   - `calculate_user_trust_score()` - User reputation system
   - `calculate_seller_tier()` - Seller tier progression
   - `aggregate_daily_stats()` - Analytics aggregation
   - `update_trending_scores()` - Trending content algorithm
   - `get_trending_content()` - Fetch trending items
   - `reserve_inventory()` / `release_inventory()` - Stock management

4. **New Feature Tables** - Created `20251223200002_new_feature_tables.sql`
   - Product Q&A system (product_questions, product_answers)
   - Saved addresses (user_addresses)
   - Saved payment methods (user_payment_methods)
   - Profile enhancements (trust_score, seller_tier)
   - Auction extensions (extension_count, max_extensions)

5. **Improved Edge Functions**
   - Updated `auction-end/index.ts` - Fixed order creation with order_items
   - Existing `create-payment-intent` and `stripe-webhook` verified

6. **Updated React Hooks**
   - `usePersonalizedFeed.ts` - Fixed to use new RPC signature
   - `useRecommendations.ts` - Updated with proper types and RPC calls
   - Created `useAuctionBid.ts` - New hook for real-time auction bidding

7. **Fixed Checkout Flow**
   - Updated to use buyer_id/seller_id instead of user_id
   - Added seller grouping logic
   - Enhanced CartContext with product details

### ⏳ REMAINING TASKS

| Priority | Task | Estimated Time |
|----------|------|----------------|
| 🔴 HIGH | Run migrations on Supabase | 10 min |
| 🔴 HIGH | Delete server/ directory manually | 2 min |
| 🔴 HIGH | Delete disabled migration files | 5 min |
| 🔴 HIGH | Fix TypeScript errors from strict mode | 2-4 hours |
| 🟡 MED | Create create-checkout-session Edge Function | 30 min |
| 🟡 MED | Set up Stripe webhook endpoint | 30 min |
| 🟡 MED | Test payment flow end-to-end | 1 hour |
| 🟢 LOW | Context consolidation (optional) | 2 hours |
| 🟢 LOW | Add E2E tests for critical flows | 4 hours |

---

## PHASE 1: INTERNAL AUDIT & ANALYSIS

### 1.1 ARCHITECTURE ASSESSMENT

#### Frontend (React + Vite)
| Aspect | Status | Notes |
|--------|--------|-------|
| Component Structure | ✅ Good | 54 pages, 47 components - reasonable organization |
| State Management | ⚠️ Mixed | 11 contexts + React Query - potential conflicts |
| Routing | ✅ Good | React Router v6 |
| Styling | ✅ Good | Tailwind + shadcn/ui |
| Build | ✅ Good | Vite 7 with proper config |
| TypeScript | ⚠️ Weak | `noImplicitAny: false`, `strictNullChecks: false` - risky |

#### Backend (Supabase + Express)
| Aspect | Status | Notes |
|--------|--------|-------|
| Database | ✅ Solid | PostgreSQL with good schema |
| Auth | ✅ Good | Supabase Auth |
| RLS | ⚠️ Partial | Many policies but gaps exist |
| Edge Functions | ❌ Missing | Claimed but not implemented |
| Express API | ❌ Minimal | Only 3 endpoints, mostly unused |
| Real-time | ⚠️ Partial | Subscriptions exist but fragmented |

#### Database Schema
| Aspect | Status | Notes |
|--------|--------|-------|
| Core Tables | ✅ Good | 50+ tables with proper relations |
| Category System | ✅ Excellent | ltree for hierarchical paths |
| Indexes | ✅ Good | Proper GIN/GIST indexes |
| RPC Functions | ⚠️ Limited | Only 3-4 real RPCs, rest are triggers |
| Analytics Tables | ⚠️ Empty | Tables exist but no population logic |

---

### 1.2 FEATURE AUDIT - TRUTH VS CLAIMS

| Claimed Feature | Actual Status | Evidence |
|-----------------|---------------|----------|
| "60+ RPC Functions" | ❌ FALSE | Only 3-4 custom functions in schema |
| "Real-time Messaging" | ⚠️ Partial | Basic structure exists, no voice/file sharing |
| "Payments & Finance" | ⚠️ Partial | Stripe setup exists, no actual processing |
| "Admin Dashboard" | ✅ Mostly True | Good but missing bulk operations |
| "Analytics & Reporting" | ⚠️ Skeleton | Tables exist, no data aggregation |
| "Enhanced Auctions" | ⚠️ Partial | Basic flow, missing auto-completion |
| "19 Migration Files" | ⚠️ Misleading | Most are disabled, 1 main + 12 active |

---

### 1.3 CRITICAL PROBLEMS IDENTIFIED

#### 🔴 CRITICAL ISSUES

1. **TypeScript Strictness Disabled**
   - `noImplicitAny: false` allows runtime errors
   - `strictNullChecks: false` causes null reference bugs
   
2. **Express Server Abandoned**
   - Only 3 endpoints
   - No middleware, no validation
   - Bypasses Supabase RLS entirely

3. **RLS Policy Gaps**
   - Products: No `INSERT` policy for sellers
   - Orders: Can't be created by buyers
   - Payments: No user self-service policies

4. **No Payment Processing**
   - Stripe dependencies exist
   - No actual Stripe integration
   - No webhook handlers
   - No order completion flow

5. **Empty Analytics Pipeline**
   - `daily_stats`, `seller_stats`, `product_stats` tables exist
   - No cron jobs, no triggers, no population logic
   - Dashboard shows mock/empty data

6. **Missing Core E-Commerce Primitives**
   - No inventory reservation system
   - No tax calculation
   - No shipping rate integration
   - No refund automation

#### 🟡 HIGH PRIORITY ISSUES

1. **Context Explosion**
   - 11 React contexts = spaghetti state
   - AuthContext, CartContext, UserContext overlap
   - No clear data flow

2. **Feed Algorithm Missing**
   - `usePersonalizedFeed` hook exists
   - No actual ML/scoring logic
   - Falls back to chronological

3. **Search is Broken**
   - No full-text search indexes used
   - Client-side filtering only
   - No relevance ranking

4. **Auction Lifecycle Incomplete**
   - No automatic status transitions
   - Winner notification missing
   - Payment link generation missing

5. **Service Marketplace Hollow**
   - Tables exist
   - No UI for service delivery
   - No milestone tracking
   - No escrow system

#### 🟢 MEDIUM ISSUES

1. **i18n Half-Implemented**
   - i18next configured
   - Only 2-3 strings translated
   
2. **Tests Minimal**
   - 3 test files exist
   - <5% coverage
   
3. **No Error Boundaries**
   - ErrorBoundary component exists
   - Not wrapped around routes

4. **PWA Broken**
   - usePWAInstall hook exists
   - No service worker
   - No manifest

---

### 1.4 DISPOSITION MATRIX

#### ❌ REMOVE

| Item | Reason |
|------|--------|
| `server/index.ts` | Abandoned, bypasses RLS, creates confusion |
| Disabled migrations (20 files) | Clutter, already consolidated |
| `Promise.resolve()` file | Artifact, serves no purpose |
| `bor.md` | Duplicate documentation |
| `text.txt` | Outdated, superseded by project.txt |
| Duplicate seed migrations | `20251225000000_seed_categories.sql` vs `20251225100000_seed_categories.sql` |

#### 🔧 REFACTOR

| Item | Current State | Target State |
|------|---------------|--------------|
| TypeScript config | Loose | Strict mode enabled |
| React Contexts | 11 separate | 4 consolidated (Auth, App, Cart, UI) |
| RLS Policies | Incomplete | Full CRUD coverage |
| Search | Client-side | PostgreSQL full-text with ts_rank |
| Analytics | Empty tables | Trigger-based aggregation |
| Checkout | Mock | Stripe Elements integration |

#### 🧱 RESTRUCTURE

| System | Problem | New Architecture |
|--------|---------|------------------|
| Feed | No algorithm | Score-based ranking with decay |
| Payments | No flow | Stripe Checkout Sessions + Webhooks |
| Auctions | Manual lifecycle | Cron-based auto-completion |
| Services | No escrow | Milestone-based fund release |
| Notifications | Basic | Priority queue with delivery channels |

#### ✅ KEEP AS-IS

| Item | Reason |
|------|--------|
| Category ltree system | Well-designed hierarchical taxonomy |
| Database schema structure | Solid normalized design |
| shadcn/ui components | Good DX, accessible |
| Authentication flow | Supabase Auth works well |
| Basic CRUD for posts/products | Functional |

---

## PHASE 2: EXTERNAL BENCHMARKING

### 2.1 E-COMMERCE PLATFORM ANALYSIS

#### Amazon - Key Lessons
| Feature | Implementation Insight | Apply to Bor? |
|---------|----------------------|---------------|
| Buy Box | Single seller per product wins | No - multi-seller marketplace |
| 1-Click Purchase | Saved payment + address | ✅ Yes - implement saved methods |
| Customer Q&A | Pre-purchase questions | ✅ Yes - add to product pages |
| Returns Window | 30-day easy returns | ✅ Yes - standardize policy |
| Seller Rating | Hidden until threshold | ✅ Yes - 10+ sales to show rating |

#### eBay - Key Lessons
| Feature | Implementation Insight | Apply to Bor? |
|---------|----------------------|---------------|
| Auction Sniping Protection | 2-min extension on late bids | ✅ Yes - implement |
| Buy It Now | Hybrid fixed/auction | ✅ Yes - already supported |
| Seller Fees | Tiered by category | ✅ Yes - commission system exists |
| Best Offer | Price negotiation | ⚠️ Later - nice to have |

#### Etsy - Key Lessons
| Feature | Implementation Insight | Apply to Bor? |
|---------|----------------------|---------------|
| Handmade Focus | Category enforcement | ✅ Yes - leverage existing categories |
| Shop Story | Seller brand pages | ✅ Yes - SellerProfile exists |
| Favorites | Public wishlists | ⚠️ Later - wishlist is private |
| Star Seller Badge | Multi-criteria badge | ✅ Yes - add seller tiers |

#### Shopify - Key Lessons
| Feature | Implementation Insight | Apply to Bor? |
|---------|----------------------|---------------|
| Checkout UX | Single-page streamlined | ✅ Yes - improve Checkout.tsx |
| Abandoned Cart | Email recovery | ✅ Yes - add email integration |
| Analytics | Conversion funnel | ✅ Yes - build real analytics |

#### Key E-Commerce Patterns to Adopt

1. **Trust Signals**
   - Verified purchase badges on reviews
   - Seller response rate/time
   - Money-back guarantee badge
   - Secure payment icons

2. **Conversion Optimization**
   - Stock scarcity indicators ("Only 3 left!")
   - Recently viewed section
   - "Others also bought" recommendations
   - Estimated delivery date upfront

3. **Fraud Prevention**
   - New buyer limits
   - Seller verification for high-value items
   - Address verification
   - Velocity checks on payments

---

### 2.2 SOCIAL NETWORK ANALYSIS

#### Instagram - Key Lessons
| Feature | Implementation Insight | Apply to Bor? |
|---------|----------------------|---------------|
| Stories | 24hr ephemeral content | ✅ Already implemented |
| Shopping Tags | Product links in posts | ✅ Already implemented (post_product_tags) |
| Explore Algorithm | Engagement + relevance | ✅ Yes - need scoring |
| Reels | Short video | ⚠️ Later - MVP without |
| Saved Collections | Organize bookmarks | ⚠️ Later |

#### TikTok - Key Lessons
| Feature | Implementation Insight | Apply to Bor? |
|---------|----------------------|---------------|
| For You Page | Interest graph + behavior | ✅ Yes - build recommendation engine |
| Creator Fund | Revenue share | ⚠️ Later - seller earnings first |
| Live Shopping | Real-time purchase | ⚠️ Later - complex |
| Duets/Stitches | Collaborative content | ❌ No - not core |

#### Reddit - Key Lessons
| Feature | Implementation Insight | Apply to Bor? |
|---------|----------------------|---------------|
| Subreddits | Interest communities | ✅ Yes - Groups exist |
| Upvote/Downvote | Content quality signal | ⚠️ Modified - likes only, no downvotes |
| Karma | Reputation system | ✅ Yes - trust score |
| Moderation Tools | Community self-governance | ✅ Yes - group_moderators exists |

#### Discord - Key Lessons
| Feature | Implementation Insight | Apply to Bor? |
|---------|----------------------|---------------|
| Channels | Organized conversations | ⚠️ Later - basic groups first |
| Roles | Permission hierarchy | ✅ Yes - expand role system |
| Webhooks | External integrations | ⚠️ Later |
| Nitro | Premium features | ✅ Yes - seller subscriptions |

#### Key Social Patterns to Adopt

1. **Engagement Hooks**
   - Notification batching (digest mode)
   - "X liked your post" social proof
   - Streak rewards for daily activity
   - Milestone celebrations

2. **Feed Algorithm Requirements**
   - Recency decay (newer = higher score)
   - Engagement velocity (rapid likes = boost)
   - Following priority
   - Content type diversity
   - Anti-spam penalties

3. **Community Health**
   - Report → Review → Action pipeline
   - Shadow banning for toxic users
   - Rate limiting on posts/messages
   - Content warning system

---

## PHASE 3: SYNTHESIS - BEST IDEAS INTEGRATION

### 3.1 SELECTED IMPROVEMENTS

| Source | Feature | Why Adopt | Where Integrates |
|--------|---------|-----------|------------------|
| Amazon | Customer Q&A | Pre-purchase confidence | New `product_questions` table |
| Amazon | 1-Click Buy | Conversion rate | `user_payment_methods` table |
| eBay | Auction Extension | Fairness | `auctions` end_time extension logic |
| Etsy | Star Seller | Trust hierarchy | `profiles.seller_tier` + criteria |
| Instagram | Explore Score | Personalization | `trending_scores` enhancement |
| Reddit | Karma/Trust | Reputation | `profiles.trust_score` calculation |
| Discord | Role Permissions | Flexibility | Expand `user_roles` table |

### 3.2 REJECTED IDEAS

| Feature | Source | Why Reject |
|---------|--------|------------|
| Live Shopping | TikTok | Too complex for MVP, WebRTC overhead |
| Duets/Stitches | TikTok | Not relevant to commerce |
| Buy Box | Amazon | Bor is multi-seller by design |
| Downvotes | Reddit | Creates negativity, not needed |
| Channels | Discord | Groups are sufficient |
| Reels/Short Video | Instagram | Storage/CDN costs, not core |

### 3.3 INTEGRATION PLAN

#### New Tables Required

```sql
-- Customer Q&A for products
CREATE TABLE product_questions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id uuid REFERENCES products(id) ON DELETE CASCADE NOT NULL,
    asker_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    question text NOT NULL,
    created_at timestamptz DEFAULT now()
);

CREATE TABLE product_answers (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    question_id uuid REFERENCES product_questions(id) ON DELETE CASCADE NOT NULL,
    answerer_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    answer text NOT NULL,
    is_seller_answer boolean DEFAULT false,
    helpful_votes integer DEFAULT 0,
    created_at timestamptz DEFAULT now()
);

-- Saved payment methods for 1-click
CREATE TABLE user_payment_methods (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    stripe_payment_method_id text NOT NULL,
    card_last4 text,
    card_brand text,
    is_default boolean DEFAULT false,
    created_at timestamptz DEFAULT now()
);

-- Saved addresses
CREATE TABLE user_addresses (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
    label text DEFAULT 'Home',
    address_line1 text NOT NULL,
    address_line2 text,
    city text NOT NULL,
    state text NOT NULL,
    postal_code text NOT NULL,
    country text DEFAULT 'US',
    is_default boolean DEFAULT false,
    created_at timestamptz DEFAULT now()
);
```

#### Schema Modifications

```sql
-- Add trust score and seller tier to profiles
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS trust_score integer DEFAULT 0;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS seller_tier text CHECK (seller_tier IN ('new', 'rising', 'trusted', 'star', 'premium')) DEFAULT 'new';

-- Add auction extension tracking
ALTER TABLE auctions ADD COLUMN IF NOT EXISTS extension_count integer DEFAULT 0;
ALTER TABLE auctions ADD COLUMN IF NOT EXISTS max_extensions integer DEFAULT 3;
```

---

## PHASE 4: SYSTEM RESTRUCTURING

### 4.1 STATE MANAGEMENT CONSOLIDATION

**Current:** 11 Contexts
**Target:** 4 Contexts + React Query

```
AuthContext (Keep)
├── user
├── session
├── isAuthenticated
└── signIn/signOut

AppContext (NEW - Merge UserContext + ViewedItemsContext + LikesContext)
├── profile
├── preferences
├── viewedItems
└── likedItems

CartContext (Keep - Add checkout state)
├── items
├── totals
├── checkoutState
└── discounts

UIContext (NEW - Merge ThemeContext + NotificationsContext)
├── theme
├── notifications[]
├── modals
└── sidebarState

REMOVE:
- UserContext (→ AppContext)
- ViewedItemsContext (→ AppContext)
- LikesContext (→ AppContext)
- ResolutionContext (→ React Query)
- SubscriptionContext (→ React Query)
- WishlistContext (→ React Query)
- CurrencyContext (→ AppContext.preferences)
```

### 4.2 PAYMENT SYSTEM REDESIGN

**Current Flow (Broken):**
```
Cart → Checkout → ??? → Order Created → ???
```

**Target Flow:**
```
Cart
  ↓
Checkout Page
  ↓
Create Order (status: 'pending_payment')
  ↓
Stripe Checkout Session (redirect)
  ↓
Stripe Webhook: checkout.session.completed
  ↓
Update Order (status: 'paid')
  ↓
Create Payment record
  ↓
Send confirmation email
  ↓
Notify seller
  ↓
Update inventory
```

**Implementation:**

1. **Supabase Edge Function: create-checkout-session**
```typescript
// supabase/functions/create-checkout-session/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import Stripe from 'https://esm.sh/stripe@13.0.0'

serve(async (req) => {
  const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!)
  const { orderId, items, returnUrl } = await req.json()
  
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    line_items: items.map(item => ({
      price_data: {
        currency: 'usd',
        product_data: { name: item.title },
        unit_amount: Math.round(item.price * 100),
      },
      quantity: item.quantity,
    })),
    success_url: `${returnUrl}/order-confirmation?order=${orderId}`,
    cancel_url: `${returnUrl}/checkout?cancelled=true`,
    metadata: { orderId },
  })
  
  return new Response(JSON.stringify({ url: session.url }))
})
```

2. **Webhook Handler: stripe-webhook**
```typescript
// supabase/functions/stripe-webhook/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import Stripe from 'https://esm.sh/stripe@13.0.0'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

serve(async (req) => {
  const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!)
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )
  
  const sig = req.headers.get('stripe-signature')!
  const body = await req.text()
  const event = stripe.webhooks.constructEvent(body, sig, Deno.env.get('STRIPE_WEBHOOK_SECRET')!)
  
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object
    const orderId = session.metadata.orderId
    
    // Update order status
    await supabase.from('orders')
      .update({ status: 'paid', payment_intent_id: session.payment_intent })
      .eq('id', orderId)
    
    // Create payment record
    const { data: order } = await supabase.from('orders').select('*').eq('id', orderId).single()
    await supabase.from('payments').insert({
      order_id: orderId,
      buyer_id: order.buyer_id,
      amount: order.total_amount,
      provider: 'stripe',
      provider_intent_id: session.payment_intent,
      status: 'succeeded',
      processed_at: new Date().toISOString()
    })
    
    // TODO: Deduct inventory, send notifications
  }
  
  return new Response(JSON.stringify({ received: true }))
})
```

### 4.3 FEED ALGORITHM IMPLEMENTATION

**Scoring Formula:**
```
score = (engagement_score * 0.4) + (recency_score * 0.3) + (affinity_score * 0.2) + (diversity_bonus * 0.1)

engagement_score = log(likes + comments*2 + shares*3 + 1) * 10
recency_score = 100 / (1 + hours_since_post)
affinity_score = following_bonus(20) + same_category_bonus(10)
diversity_bonus = penalty if same author in last 5 posts
```

**SQL Function:**
```sql
CREATE OR REPLACE FUNCTION get_personalized_feed(
    p_user_id uuid,
    p_limit integer DEFAULT 20,
    p_offset integer DEFAULT 0
)
RETURNS TABLE (
    post_id uuid,
    score numeric
) AS $$
BEGIN
    RETURN QUERY
    WITH user_following AS (
        SELECT following_id FROM follows WHERE follower_id = p_user_id
    ),
    post_scores AS (
        SELECT 
            p.id,
            (
                -- Engagement score
                (LN(COALESCE((SELECT COUNT(*) FROM post_likes WHERE post_id = p.id), 0) + 
                    COALESCE((SELECT COUNT(*) FROM post_comments WHERE post_id = p.id), 0) * 2 + 1) * 10)
                * 0.4
                +
                -- Recency score  
                (100.0 / (1 + EXTRACT(EPOCH FROM (now() - p.created_at)) / 3600)) * 0.3
                +
                -- Affinity score
                (CASE WHEN p.user_id IN (SELECT following_id FROM user_following) THEN 20 ELSE 0 END) * 0.2
            ) AS score
        FROM posts p
        WHERE p.visibility = 'public'
        AND p.created_at > now() - interval '7 days'
    )
    SELECT ps.id, ps.score
    FROM post_scores ps
    ORDER BY ps.score DESC
    LIMIT p_limit
    OFFSET p_offset;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### 4.4 AUCTION AUTO-COMPLETION

**Cron Job (Supabase Scheduled Function):**
```sql
-- Run every minute
SELECT cron.schedule(
    'complete-ended-auctions',
    '* * * * *',
    $$
    SELECT complete_ended_auctions();
    $$
);

CREATE OR REPLACE FUNCTION complete_ended_auctions()
RETURNS void AS $$
DECLARE
    auction_record RECORD;
    winning_bid RECORD;
BEGIN
    FOR auction_record IN 
        SELECT * FROM auctions 
        WHERE status = 'active' 
        AND end_time <= now()
    LOOP
        -- Find winning bid
        SELECT * INTO winning_bid
        FROM auction_bids
        WHERE auction_id = auction_record.id
        ORDER BY amount DESC
        LIMIT 1;
        
        IF winning_bid IS NOT NULL THEN
            -- Update auction
            UPDATE auctions SET
                status = 'ended',
                winner_id = winning_bid.bidder_id,
                final_price = winning_bid.amount
            WHERE id = auction_record.id;
            
            -- Create order
            INSERT INTO orders (buyer_id, seller_id, total_amount, status, type, shipping_address, billing_address)
            VALUES (
                winning_bid.bidder_id,
                auction_record.seller_id,
                winning_bid.amount,
                'pending',
                'auction',
                '{}',
                '{}'
            );
            
            -- Notify winner
            PERFORM create_notification(
                winning_bid.bidder_id,
                'auction_won',
                'You won the auction!',
                'Complete payment to claim your item',
                '/orders'
            );
            
            -- Notify seller
            PERFORM create_notification(
                auction_record.seller_id,
                'auction_bid',
                'Your auction ended',
                'A buyer won your auction',
                '/seller/orders'
            );
        ELSE
            -- No bids - mark as ended without winner
            UPDATE auctions SET status = 'ended' WHERE id = auction_record.id;
        END IF;
    END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### 4.5 RLS POLICY FIXES

```sql
-- FIX: Allow sellers to create products
CREATE POLICY "Sellers can insert products" ON products
FOR INSERT WITH CHECK (
    auth.uid() = seller_id AND
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('seller', 'admin'))
);

-- FIX: Allow buyers to create orders
CREATE POLICY "Buyers can create orders" ON orders
FOR INSERT WITH CHECK (
    auth.uid() = buyer_id
);

-- FIX: Allow users to update their own orders (for address, etc.)
CREATE POLICY "Buyers can update their pending orders" ON orders
FOR UPDATE USING (
    auth.uid() = buyer_id AND status = 'pending'
);

-- FIX: Cart item policies
CREATE POLICY "Users can manage their cart items" ON cart_items
FOR ALL USING (
    EXISTS (SELECT 1 FROM carts WHERE carts.id = cart_items.cart_id AND carts.user_id = auth.uid())
);

-- FIX: Carts table policies
CREATE POLICY "Users can view their cart" ON carts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their cart" ON carts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their cart" ON carts FOR UPDATE USING (auth.uid() = user_id);

-- FIX: Follows policies
CREATE POLICY "Users can see follows" ON follows FOR SELECT USING (true);
CREATE POLICY "Users can follow others" ON follows FOR INSERT WITH CHECK (auth.uid() = follower_id);
CREATE POLICY "Users can unfollow" ON follows FOR DELETE USING (auth.uid() = follower_id);

-- FIX: Profile update policy
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can view profiles" ON profiles FOR SELECT USING (true);
```

---

## PHASE 5: IMPLEMENTATION ROADMAP

### PHASE 0: CLEANUP (Week 0 - 2 days)

**Goal:** Remove dead code and establish clean baseline

| Task | Action | Time |
|------|--------|------|
| Delete `server/` directory | Remove abandoned Express API | 5 min |
| Delete disabled migrations | Remove 20 `.disabled` files | 5 min |
| Delete duplicate files | `bor.md`, `Promise.resolve()` | 5 min |
| Enable TypeScript strict mode | Update `tsconfig.json` | 30 min |
| Fix resulting TypeScript errors | Address ~50-100 errors | 4 hrs |
| Run and fix linter | `npm run lint -- --fix` | 1 hr |

**Owned by:** Developer

---

### PHASE 1: FOUNDATION FIXES (Week 1)

**Goal:** Core systems actually work

#### Day 1-2: RLS Policies
| Task | Priority |
|------|----------|
| Apply all RLS fixes from Section 4.5 | CRITICAL |
| Test each policy with Supabase dashboard | CRITICAL |
| Add missing table RLS (carts, cart_items) | CRITICAL |

#### Day 3-4: Payment Integration
| Task | Priority |
|------|----------|
| Create Stripe account and get keys | CRITICAL |
| Implement `create-checkout-session` Edge Function | CRITICAL |
| Implement `stripe-webhook` Edge Function | CRITICAL |
| Update Checkout.tsx to use Stripe redirect | CRITICAL |
| Test full purchase flow | CRITICAL |

#### Day 5: State Consolidation
| Task | Priority |
|------|----------|
| Create AppContext (merge 4 contexts) | HIGH |
| Create UIContext (merge 2 contexts) | HIGH |
| Update all imports | HIGH |
| Test all affected flows | HIGH |

**Risk:** Breaking changes to auth flow  
**Mitigation:** Feature flag for new contexts

---

### PHASE 2: CORE FEATURES (Week 2-3)

**Goal:** Marketplace is production-ready

#### Week 2: E-Commerce Core
| Task | Days |
|------|------|
| Implement inventory reservation on cart add | 1 |
| Build order status state machine | 1 |
| Add shipping tracking UI | 0.5 |
| Implement refund request flow | 1 |
| Build seller order management | 1.5 |

#### Week 3: Auctions & Services
| Task | Days |
|------|------|
| Implement auction auto-completion function | 0.5 |
| Add auction extension on late bids | 0.5 |
| Build auction winner checkout flow | 1 |
| Implement service milestone system | 2 |
| Add escrow fund release on milestone | 1 |

---

### PHASE 3: SOCIAL FEATURES (Week 4)

**Goal:** Feed algorithm and engagement working

| Task | Days |
|------|------|
| Implement `get_personalized_feed` function | 1 |
| Build feed scoring cron job | 0.5 |
| Add "following" tab to feed | 0.5 |
| Implement notification batching | 1 |
| Add engagement tracking analytics | 1 |
| Build "Explore" page with trending | 1 |

---

### PHASE 4: TRUST & SAFETY (Week 5)

**Goal:** Platform is safe for real transactions

| Task | Days |
|------|------|
| Implement trust score calculation | 1 |
| Add seller tier system | 0.5 |
| Build content moderation queue | 1 |
| Implement rate limiting on actions | 0.5 |
| Add fraud detection triggers | 1 |
| Build dispute resolution UI | 1 |

---

### PHASE 5: ANALYTICS & ADMIN (Week 6)

**Goal:** Operators can run the platform

| Task | Days |
|------|------|
| Build analytics aggregation triggers | 1 |
| Implement real analytics dashboard | 1 |
| Add admin bulk operations | 0.5 |
| Build seller analytics page | 1 |
| Implement automated reports | 1.5 |

---

### PHASE 6: POLISH & TESTING (Week 7)

**Goal:** Production-ready quality

| Task | Days |
|------|------|
| Add comprehensive error boundaries | 0.5 |
| Implement loading skeletons everywhere | 1 |
| Write E2E tests for critical flows | 2 |
| Performance optimization pass | 1 |
| Accessibility audit and fixes | 0.5 |

---

### POST-MVP: DO LATER

| Feature | Why Later |
|---------|-----------|
| Live shopping | Complex WebRTC, low ROI |
| Voice messages | Storage costs, niche use |
| Advanced ML recommendations | Need user data first |
| Mobile apps | Web works on mobile |
| Multi-currency live conversion | Start with USD only |
| Affiliate system | Need established sellers first |

### DO NOT BUILD

| Feature | Reason |
|---------|--------|
| Blockchain/NFTs | Hype, no value for marketplace |
| AI-generated product descriptions | Quality concerns, legal risk |
| Social login with TikTok | Low ROI, API instability |
| Cryptocurrency payments | Regulatory complexity |

---

## PHASE 6: FINAL VALIDATION

### 6.1 LOGICAL CONSISTENCY CHECK

| Check | Status |
|-------|--------|
| Orders → Payments flow | ✅ Designed |
| Auction → Order conversion | ✅ Designed |
| Service → Escrow release | ✅ Designed |
| Cart → Inventory reservation | ✅ Designed |
| User → Seller transition | ⚠️ Needs role migration logic |
| RLS covers all tables | ⚠️ Need to verify carts, cart_items |

### 6.2 SECURITY AUDIT

| Risk | Mitigation |
|------|------------|
| SQL injection | Parameterized queries (Supabase handles) |
| XSS | React auto-escapes, shadcn/ui safe |
| CSRF | Supabase auth handles |
| IDOR | RLS policies enforce ownership |
| Rate limiting | Needs implementation (Phase 4) |
| Payment fraud | Stripe's fraud detection |

### 6.3 SCALABILITY CHECK

| Concern | Mitigation |
|---------|------------|
| Feed query performance | Indexed, LIMIT enforced |
| Image storage | Supabase Storage + CDN |
| Real-time connections | Supabase scales channels |
| Search performance | PostgreSQL GIN indexes |
| Analytics write load | Async aggregation triggers |

---

### FINAL CHECKLISTS

#### Pre-Production
- [ ] TypeScript strict mode enabled and passing
- [ ] All RLS policies applied and tested
- [ ] Stripe integration working end-to-end
- [ ] Auction auto-completion cron running
- [ ] Feed algorithm deployed
- [ ] Error boundaries wrapped around all routes
- [ ] Loading states for all async operations
- [ ] Mobile responsive on all pages

#### Production Deploy
- [ ] Environment variables set in production
- [ ] Stripe webhook endpoint registered
- [ ] Database indexes verified
- [ ] RLS policies enabled on all tables
- [ ] Monitoring/Sentry configured
- [ ] Backup strategy confirmed
- [ ] SSL/HTTPS enforced

#### Post-Launch
- [ ] Monitor error rates first 24 hours
- [ ] Check payment success rate
- [ ] Review first user disputes
- [ ] Analyze feed engagement metrics
- [ ] Gather seller onboarding feedback
- [ ] Plan Phase 2 features based on data

---

## SUMMARY

**Current State:** 35% complete, many claimed features are shells  
**Target State:** 90% core complete after 7 weeks  
**Critical Path:** Payments → RLS → Auctions → Feed  

**Developer Must Do:**
1. Delete dead code (Phase 0)
2. Enable strict TypeScript
3. Apply RLS fixes
4. Implement Stripe Edge Functions
5. Build auction cron job
6. Implement feed algorithm
7. Add trust/safety features

**This Audit Provides:**
- Complete problem diagnosis
- External benchmark learnings
- Specific SQL and code solutions
- Week-by-week implementation plan
- Risk mitigations for each phase

Execute Phase 0 immediately to establish clean baseline.
