# Platform Systems Documentation

This document covers the implementation of core platform systems including Analytics, Monetization, Chat, Notifications, and Content Moderation.

## Table of Contents

1. [Analytics & Event Tracking](#analytics--event-tracking)
2. [Monetization System](#monetization-system)
3. [Chat System](#chat-system)
4. [Notifications System](#notifications-system)
5. [Content Moderation](#content-moderation)

---

## Analytics & Event Tracking

### Overview

Privacy-safe, structured analytics layer that tracks user behavior while respecting privacy regulations (GDPR compliant).

### Files

- `src/lib/analytics.ts` - Core analytics utilities
- `src/hooks/useAnalytics.ts` - React hooks for analytics
- `supabase/migrations/20251225000000_analytics_system.sql` - Database schema
- `src/pages/admin/Analytics.tsx` - Admin dashboard

### Event Categories

| Namespace | Events |
|-----------|--------|
| `auth` | `user_login`, `user_logout`, `user_signup`, `session_timeout` |
| `marketplace` | `view_product`, `add_to_cart`, `purchase_initiated`, `purchase_completed`, `wishlist_add`, `product_share` |
| `category` | `category_view`, `subcategory_view`, `tree_category_expand` |
| `search` | `search_performed`, `search_result_click`, `voice_search_start` |
| `auction` | `view_auction`, `place_bid`, `bid_failed`, `auction_won` |
| `content` | `video_view`, `post_like`, `post_comment`, `follow_creator` |
| `chat` | `open_chat_popup`, `send_message`, `unread_seen` |
| `navigation` | `page_view`, `scroll_depth`, `cta_click` |

### Usage

```typescript
import { analytics } from '@/lib/analytics'

// Track product view
analytics.trackProductView({
  product_id: 'abc123',
  price: 29.99,
  currency: 'USD',
  category_path: 'electronics/phones',
})

// Track purchase
analytics.trackPurchaseCompleted({
  order_id: 'order123',
  total: 99.99,
  currency: 'USD',
  item_count: 3,
  payment_method: 'card',
})
```

### React Hooks

```typescript
import { useAnalyticsInit, useProductViewTracking } from '@/hooks/useAnalytics'

// Initialize in App.tsx
useAnalyticsInit()

// Auto-track product views
useProductViewTracking(product.id)
```

### Privacy Features

- User IDs are anonymized (one-way hash)
- No raw emails or sensitive data stored
- Offline event queue with retry
- 90-day automatic cleanup

---

## Monetization System

### Overview

Complete monetization infrastructure including wallet, subscriptions, featured listings, and advertising.

### Files

- `src/hooks/useMonetization.ts` - React hooks
- `supabase/migrations/20251225100000_monetization_system.sql` - Database schema

### Components

#### 1. Wallet System

```typescript
import { useWallet, useWalletTransaction } from '@/hooks/useMonetization'

const { data: wallet } = useWallet()
console.log(wallet?.balance) // Current balance

const { mutate: transact } = useWalletTransaction()
transact({
  type: 'credit',
  amount: 50.00,
  description: 'Refund from order #123',
})
```

#### 2. Subscriptions

Plans:
- **Free**: 5 listings, basic analytics
- **Pro Seller**: $19.99/mo - Unlimited listings, lower fees, verified badge
- **Business**: $49.99/mo - API access, multi-user, zero auction fees

```typescript
import { useSubscriptionPlans, useSubscribe } from '@/hooks/useMonetization'

const { data: plans } = useSubscriptionPlans()
const { mutate: subscribe } = useSubscribe()

subscribe({ planId: 'pro-seller', billingPeriod: 'monthly' })
```

#### 3. Featured Listings

Packages:
- Basic Boost (3 days, $2.99)
- Standard Boost (7 days, $5.99)
- Premium Boost (14 days, $9.99)
- Ultimate Boost (30 days, $19.99)

```typescript
import { useCreateFeaturedListing } from '@/hooks/useMonetization'

const { mutate: featureListing } = useCreateFeaturedListing()
featureListing({
  productId: 'product123',
  packageId: 'standard-boost',
  placementType: 'search',
})
```

#### 4. Payouts

```typescript
import { usePayoutMethods, useRequestPayout } from '@/hooks/useMonetization'

const { data: methods } = usePayoutMethods()
const { mutate: requestPayout } = useRequestPayout()

requestPayout({ amount: 100.00, payoutMethodId: 'method123' })
```

---

## Chat System

### Overview

Real-time messaging with delivery confirmation, typing indicators, offline support, and anti-spam protection.

### Files

- `src/hooks/useChat.ts` - React hooks
- `supabase/migrations/20251225200000_chat_notifications_reliability.sql` - Database schema

### Features

- ✅ Message delivery confirmation (sent, delivered, read)
- ✅ Real-time updates via Supabase subscriptions
- ✅ Typing indicators
- ✅ Offline message queue
- ✅ Rate limiting (30 messages/minute)
- ✅ File attachments support

### Usage

```typescript
import { 
  useConversations, 
  useMessages, 
  useSendMessage,
  useTypingIndicator 
} from '@/hooks/useChat'

// Get all conversations
const { data: conversations } = useConversations()

// Get messages for a conversation
const { data: messages } = useMessages(conversationId)

// Send a message
const { mutate: sendMessage } = useSendMessage()
sendMessage({ conversationId, content: 'Hello!' })

// Typing indicator
const { typingUsers, handleTyping } = useTypingIndicator(conversationId)
```

### Online Status

```typescript
import { useOnlineStatus } from '@/hooks/useChat'

// Automatically tracks user's online status
useOnlineStatus()
```

---

## Notifications System

### Overview

Comprehensive notification system with real-time updates, grouping, preferences, and push notification support.

### Files

- `src/hooks/useNotifications.ts` - React hooks
- `src/components/NotificationDropdown.tsx` - Header dropdown component
- `src/pages/Notifications.tsx` - Full notifications page

### Categories

| Category | Description |
|----------|-------------|
| `purchase` | Order confirmations, shipping updates |
| `bid` | Auction bids, outbid notifications |
| `follow` | New followers, follow requests |
| `mention` | Comments, mentions in posts |
| `system` | Platform updates, maintenance |
| `moderation` | Content warnings, account status |

### Usage

```typescript
import { 
  useRecentNotifications,
  useNotificationCounts,
  useMarkAsRead 
} from '@/hooks/useNotifications'

// Get recent notifications (for dropdown)
const { data: notifications } = useRecentNotifications(10)

// Get unread counts
const { data: counts } = useNotificationCounts()
// counts = { total: 5, purchase: 2, bid: 1, ... }

// Mark as read
const { mutate: markAsRead } = useMarkAsRead()
markAsRead({ notificationIds: ['id1', 'id2'] })
markAsRead({ category: 'purchase' }) // Mark all in category
markAsRead({ all: true }) // Mark all
```

### Preferences

```typescript
import { 
  useNotificationPreferences,
  useUpdateNotificationPreference 
} from '@/hooks/useNotifications'

const { data: preferences } = useNotificationPreferences()
const { mutate: updatePref } = useUpdateNotificationPreference()

updatePref({
  category: 'marketing',
  emailEnabled: false,
  frequency: 'weekly',
})
```

### Push Notifications

```typescript
import { usePushNotificationPermission } from '@/hooks/useNotifications'

const { permission, requestPermission } = usePushNotificationPermission()

await requestPermission() // Shows browser permission dialog
```

---

## Content Moderation

### Overview

Comprehensive trust & safety system with automated detection, admin review queue, appeals, and audit logging.

### Files

- `src/hooks/useModeration.ts` - React hooks
- `src/components/ReportDialog.tsx` - Report content dialog
- `src/pages/admin/Moderation.tsx` - Admin moderation dashboard
- `supabase/migrations/20251225300000_content_moderation.sql` - Database schema

### Features

- ✅ Automated keyword detection
- ✅ User reports
- ✅ Admin review queue with priority
- ✅ Strike system (auto-ban after 3 strikes)
- ✅ Appeals process
- ✅ Full audit logging

### User Reporting

```tsx
import { ReportDialog } from '@/components/ReportDialog'

<ReportDialog
  contentType="product"
  contentId={product.id}
  contentOwnerId={product.seller_id}
/>
```

### Report Reasons

- `spam` - Repetitive or promotional content
- `scam` - Fraud attempts
- `harassment` - Bullying or threats
- `hate` - Hate speech
- `illegal` - Prohibited items/services
- `fake` - Counterfeit products
- `other` - Other violations

### Admin Tools

```typescript
import { 
  useModerationQueue,
  useReviewContent,
  useBanUser 
} from '@/hooks/useModeration'

// Get review queue
const { data: queue } = useModerationQueue('pending', 'product')

// Review content
const { mutate: review } = useReviewContent()
review({
  flagId: 'flag123',
  action: 'approve',
  actionTaken: 'warning',
  notes: 'First offense, issued warning',
})

// Ban user
const { mutate: ban } = useBanUser()
ban({
  userId: 'user123',
  reason: 'Multiple scam attempts',
  permanent: false,
  durationDays: 7,
})
```

### Moderation Actions

| Action | Description |
|--------|-------------|
| `none` | No action taken |
| `warning` | Issue warning to user |
| `hide` | Hide content from public |
| `delete` | Remove content |
| `ban_temp` | Temporary account ban |
| `ban_perm` | Permanent account ban |

### Strike System

- Each violation adds 1 strike
- 3 strikes = automatic temporary suspension
- Strikes decay after 90 days
- Appeals can reduce strike count

---

## Database Tables

### Analytics

- `analytics_events` - Raw event storage
- `analytics_daily_metrics` - Aggregated daily metrics
- `product_analytics` - Per-product engagement stats
- `search_analytics` - Search query analytics
- `conversion_events` - Funnel tracking

### Monetization

- `wallets` - User wallet balances
- `wallet_transactions` - Transaction history
- `subscription_plans` - Available plans
- `user_subscriptions` - User subscription status
- `featured_listings` - Active featured listings
- `featured_listing_packages` - Boost packages
- `ad_campaigns` - Advertising campaigns
- `payouts` - Payout requests

### Chat & Notifications

- `messages` - Chat messages with delivery status
- `message_attachments` - File attachments
- `typing_indicators` - Real-time typing status
- `notifications` - User notifications
- `notification_preferences` - Per-category settings
- `push_tokens` - Push notification tokens

### Moderation

- `moderation_rules` - Auto-detection rules
- `flagged_content` - Flagged content queue
- `user_moderation_history` - User action history
- `user_strikes` - Strike tracking
- `moderation_appeals` - User appeals
- `moderation_audit_log` - Admin action log
- `blocked_keywords` - Keyword blocklist
- `user_reports` - User-submitted reports

---

## Security Considerations

1. **Privacy**: User IDs anonymized in analytics, no PII stored
2. **Rate Limiting**: Applied to chat, search, and API endpoints
3. **RLS Policies**: All tables have appropriate Row Level Security
4. **Audit Logging**: All moderation actions logged
5. **Input Validation**: All user input sanitized
6. **Content Filtering**: Automated keyword detection

---

## Testing Scenarios

### Analytics
- [ ] Events tracked correctly in development console
- [ ] Offline events queued and sent on reconnect
- [ ] Dashboard shows accurate metrics

### Monetization
- [ ] Wallet balance updates correctly
- [ ] Subscription activation works
- [ ] Featured listing appears in search results
- [ ] Payout requests created successfully

### Chat
- [ ] Messages delivered in real-time
- [ ] Read receipts shown
- [ ] Typing indicator visible
- [ ] Offline messages queued

### Notifications
- [ ] Real-time updates in dropdown
- [ ] Unread count accurate
- [ ] Mark as read works
- [ ] Preferences respected

### Moderation
- [ ] Report dialog submits successfully
- [ ] Queue shows flagged content
- [ ] Review actions applied correctly
- [ ] Appeals process works

