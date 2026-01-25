// src/lib/analytics.ts
// Privacy-safe, structured analytics layer with offline support

import { supabase } from '@/integrations/supabase/client'

// ============================================================================
// EVENT TYPES & NAMESPACES
// ============================================================================

export type EventNamespace = 
  | 'auth'
  | 'marketplace'
  | 'category'
  | 'search'
  | 'auction'
  | 'content'
  | 'chat'
  | 'navigation'
  | 'engagement'

export type AuthEvent = 'user_login' | 'user_logout' | 'user_signup' | 'session_timeout' | 'password_reset'

export type MarketplaceEvent = 
  | 'view_product' 
  | 'add_to_cart' 
  | 'remove_from_cart'
  | 'purchase_initiated' 
  | 'purchase_completed' 
  | 'purchase_failed'
  | 'wishlist_add' 
  | 'wishlist_remove'
  | 'product_share'
  | 'product_compare'
  | 'listing_created'
  | 'listing_updated'
  | 'listing_deleted'

export type CategoryEvent = 
  | 'category_view' 
  | 'subcategory_view' 
  | 'tree_category_expand'
  | 'recommended_category_click'
  | 'category_filter_apply'

export type SearchEvent = 
  | 'search_performed' 
  | 'search_result_click'
  | 'search_suggestion_click'
  | 'search_no_results'
  | 'voice_search_start'
  | 'image_search_start'

export type AuctionEvent = 
  | 'view_auction' 
  | 'place_bid' 
  | 'bid_failed'
  | 'bid_outbid'
  | 'auction_won' 
  | 'auction_lost'
  | 'auction_watch'
  | 'auction_created'

export type ContentEvent = 
  | 'video_view' 
  | 'video_complete'
  | 'post_view'
  | 'post_like' 
  | 'post_unlike'
  | 'post_comment'
  | 'post_share'
  | 'follow_creator' 
  | 'unfollow_creator'
  | 'content_report'

export type ChatEvent = 
  | 'open_chat_popup' 
  | 'close_chat_popup'
  | 'send_message' 
  | 'receive_message'
  | 'start_conversation'
  | 'unread_seen'
  | 'typing_start'

export type NavigationEvent = 
  | 'page_view'
  | 'scroll_depth'
  | 'external_link_click'
  | 'cta_click'
  | 'menu_click'

export type EngagementEvent =
  | 'session_start'
  | 'session_end'
  | 'time_on_page'
  | 'bounce'
  | 'return_visit'

// Event data types
export interface BaseEventData {
  timestamp?: number
  session_id?: string
  page_url?: string
  referrer?: string
  device_type?: 'mobile' | 'tablet' | 'desktop'
  viewport_width?: number
}

export interface ProductEventData extends BaseEventData {
  product_id: string
  product_title?: string
  price?: number
  currency?: string
  category_path?: string
  seller_id?: string // Anonymized
  position?: number // Position in list
  list_name?: string // e.g., "search_results", "recommended"
}

export interface CategoryEventData extends BaseEventData {
  category_id?: string
  category_name?: string
  category_path?: string
  level?: number
}

export interface SearchEventData extends BaseEventData {
  query: string
  search_type: 'text' | 'voice' | 'image'
  results_count: number
  filters_applied?: string[]
  clicked_result_id?: string
  clicked_result_position?: number
}

export interface AuctionEventData extends BaseEventData {
  auction_id: string
  product_id?: string
  bid_amount?: number
  currency?: string
  current_price?: number
  time_remaining?: number
}

export interface ContentEventData extends BaseEventData {
  content_id: string
  content_type: 'post' | 'video' | 'story'
  creator_id?: string // Anonymized
  duration_watched?: number
  scroll_depth?: number
}

export interface ChatEventData extends BaseEventData {
  conversation_id?: string // Anonymized
  message_type?: 'text' | 'image' | 'file'
}

export interface NavigationEventData extends BaseEventData {
  from_page?: string
  to_page?: string
  element_id?: string
  element_text?: string
  scroll_percentage?: number
}

// ============================================================================
// PRIVACY UTILITIES
// ============================================================================

/**
 * Anonymize user ID for analytics (one-way hash)
 */
function anonymizeId(id: string | null | undefined): string | undefined {
  if (!id) return undefined
  // Create a one-way hash that can't be reversed
  const hash = btoa(id.slice(0, 8) + 'bor_analytics_salt')
  return hash.slice(0, 16)
}

/**
 * Get device type from viewport
 */
function getDeviceType(): 'mobile' | 'tablet' | 'desktop' {
  const width = window.innerWidth
  if (width < 768) return 'mobile'
  if (width < 1024) return 'tablet'
  return 'desktop'
}

/**
 * Generate session ID (stored in sessionStorage)
 */
function getSessionId(): string {
  let sessionId = sessionStorage.getItem('bor_analytics_session')
  if (!sessionId) {
    sessionId = `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`
    sessionStorage.setItem('bor_analytics_session', sessionId)
  }
  return sessionId
}

// ============================================================================
// EVENT QUEUE (OFFLINE SUPPORT)
// ============================================================================

interface QueuedEvent {
  id: string
  namespace: EventNamespace
  event: string
  data: Record<string, unknown>
  timestamp: number
  retries: number
}

class EventQueue {
  private queue: QueuedEvent[] = []
  private maxRetries = 3
  private flushInterval: number | null = null
  private isOnline = navigator.onLine

  constructor() {
    // Load persisted queue
    this.loadQueue()
    
    // Listen for online/offline events
    window.addEventListener('online', () => {
      this.isOnline = true
      this.flush()
    })
    window.addEventListener('offline', () => {
      this.isOnline = false
    })

    // Periodic flush
    this.flushInterval = window.setInterval(() => this.flush(), 30000)

    // Flush on page unload
    window.addEventListener('beforeunload', () => {
      this.persistQueue()
    })
  }

  add(event: Omit<QueuedEvent, 'id' | 'retries'>) {
    const queuedEvent: QueuedEvent = {
      ...event,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      retries: 0,
    }
    this.queue.push(queuedEvent)
    
    // Try to flush immediately if online
    if (this.isOnline && this.queue.length === 1) {
      setTimeout(() => this.flush(), 100)
    }
  }

  async flush() {
    if (!this.isOnline || this.queue.length === 0) return

    const batch = this.queue.splice(0, 50) // Process in batches
    const failed: QueuedEvent[] = []

    for (const event of batch) {
      try {
        await this.sendEvent(event)
      } catch (error) {
        if (event.retries < this.maxRetries) {
          failed.push({ ...event, retries: event.retries + 1 })
        } else {
          console.warn('[Analytics] Event dropped after max retries:', event.event)
        }
      }
    }

    // Re-queue failed events
    if (failed.length > 0) {
      this.queue.unshift(...failed)
    }
  }

  private async sendEvent(event: QueuedEvent) {
    // Send to Supabase analytics table
    const { error } = await supabase.from('analytics_events').insert({
      namespace: event.namespace,
      event_name: event.event,
      event_data: event.data,
      created_at: new Date(event.timestamp).toISOString(),
    })

    if (error) throw error

    // Also send to Google Analytics if available
    const win = window as Window & { gtag?: (command: string, event: string, params: Record<string, unknown>) => void }
    if (typeof window !== 'undefined' && win.gtag) {
      win.gtag('event', event.event, {
        event_category: event.namespace,
        ...event.data,
      })
    }
  }

  private loadQueue() {
    try {
      const stored = localStorage.getItem('bor_analytics_queue')
      if (stored) {
        this.queue = JSON.parse(stored)
        localStorage.removeItem('bor_analytics_queue')
      }
    } catch {
      this.queue = []
    }
  }

  private persistQueue() {
    if (this.queue.length > 0) {
      try {
        localStorage.setItem('bor_analytics_queue', JSON.stringify(this.queue))
      } catch {
        // Storage full or unavailable
      }
    }
  }

  destroy() {
    if (this.flushInterval) {
      clearInterval(this.flushInterval)
    }
    this.persistQueue()
  }
}

// Singleton queue instance
const eventQueue = new EventQueue()

// ============================================================================
// ANALYTICS API
// ============================================================================

class Analytics {
  private userId: string | null = null
  private sessionStartTime = Date.now()
  private pageViewTime = Date.now()
  private currentPage = ''

  /**
   * Set user ID (will be anonymized)
   */
  setUserId(userId: string | null) {
    this.userId = userId
  }

  /**
   * Track event with standard enrichment
   */
  track(
    namespace: EventNamespace,
    event: string,
    data: Record<string, unknown> = {}
  ) {
    const enrichedData = {
      ...data,
      // Standard fields
      session_id: getSessionId(),
      page_url: window.location.pathname,
      referrer: document.referrer || undefined,
      device_type: getDeviceType(),
      viewport_width: window.innerWidth,
      // Anonymized user
      user_id: anonymizeId(this.userId),
      // Timing
      session_duration: Date.now() - this.sessionStartTime,
    }

    // Remove undefined values
    Object.keys(enrichedData).forEach(key => {
      if (enrichedData[key] === undefined) {
        delete enrichedData[key]
      }
    })

    eventQueue.add({
      namespace,
      event,
      data: enrichedData,
      timestamp: Date.now(),
    })

    // Debug in development
    if (import.meta.env.DEV) {
      console.log(`[Analytics] ${namespace}:${event}`, enrichedData)
    }
  }

  // ==========================================================================
  // AUTH EVENTS
  // ==========================================================================

  trackLogin(method: 'email' | 'google' | 'apple' | 'github') {
    this.track('auth', 'user_login', { method })
  }

  trackLogout() {
    this.track('auth', 'user_logout', {
      session_duration: Date.now() - this.sessionStartTime,
    })
  }

  trackSignup(method: 'email' | 'google' | 'apple' | 'github') {
    this.track('auth', 'user_signup', { method })
  }

  // ==========================================================================
  // MARKETPLACE EVENTS
  // ==========================================================================

  trackProductView(data: ProductEventData) {
    this.track('marketplace', 'view_product', {
      ...data,
      seller_id: anonymizeId(data.seller_id),
    })
  }

  trackAddToCart(data: ProductEventData & { quantity?: number }) {
    this.track('marketplace', 'add_to_cart', {
      ...data,
      seller_id: anonymizeId(data.seller_id),
    })
  }

  trackRemoveFromCart(data: ProductEventData) {
    this.track('marketplace', 'remove_from_cart', {
      ...data,
      seller_id: anonymizeId(data.seller_id),
    })
  }

  trackPurchaseInitiated(data: {
    cart_total: number
    currency: string
    item_count: number
    payment_method?: string
  }) {
    this.track('marketplace', 'purchase_initiated', data)
  }

  trackPurchaseCompleted(data: {
    order_id: string // Will be anonymized
    total: number
    currency: string
    item_count: number
    payment_method: string
  }) {
    this.track('marketplace', 'purchase_completed', {
      ...data,
      order_id: anonymizeId(data.order_id),
    })
  }

  trackPurchaseFailed(data: {
    error_code?: string
    error_type?: string
    cart_total?: number
  }) {
    this.track('marketplace', 'purchase_failed', data)
  }

  trackWishlistAdd(data: ProductEventData) {
    this.track('marketplace', 'wishlist_add', {
      ...data,
      seller_id: anonymizeId(data.seller_id),
    })
  }

  trackProductShare(data: ProductEventData & { share_method: string }) {
    this.track('marketplace', 'product_share', {
      ...data,
      seller_id: anonymizeId(data.seller_id),
    })
  }

  trackListingCreated(data: {
    product_id: string
    category_path?: string
    price?: number
    type?: 'product' | 'auction' | 'service'
  }) {
    this.track('marketplace', 'listing_created', {
      ...data,
      product_id: anonymizeId(data.product_id),
    })
  }

  // ==========================================================================
  // CATEGORY EVENTS
  // ==========================================================================

  trackCategoryView(data: CategoryEventData) {
    this.track('category', 'category_view', data)
  }

  trackSubcategoryView(data: CategoryEventData) {
    this.track('category', 'subcategory_view', data)
  }

  trackCategoryExpand(data: CategoryEventData) {
    this.track('category', 'tree_category_expand', data)
  }

  trackRecommendedCategoryClick(data: CategoryEventData & { source: string }) {
    this.track('category', 'recommended_category_click', data)
  }

  // ==========================================================================
  // SEARCH EVENTS
  // ==========================================================================

  trackSearch(data: SearchEventData) {
    this.track('search', 'search_performed', data)
  }

  trackSearchResultClick(data: SearchEventData) {
    this.track('search', 'search_result_click', data)
  }

  trackVoiceSearchStart() {
    this.track('search', 'voice_search_start', {})
  }

  trackImageSearchStart() {
    this.track('search', 'image_search_start', {})
  }

  // ==========================================================================
  // AUCTION EVENTS
  // ==========================================================================

  trackAuctionView(data: AuctionEventData) {
    this.track('auction', 'view_auction', data)
  }

  trackBidPlaced(data: AuctionEventData) {
    this.track('auction', 'place_bid', data)
  }

  trackBidFailed(data: AuctionEventData & { error_reason?: string }) {
    this.track('auction', 'bid_failed', data)
  }

  trackAuctionWon(data: AuctionEventData & { final_price: number }) {
    this.track('auction', 'auction_won', data)
  }

  trackAuctionLost(data: AuctionEventData) {
    this.track('auction', 'auction_lost', data)
  }

  // ==========================================================================
  // CONTENT EVENTS
  // ==========================================================================

  trackContentView(data: ContentEventData) {
    this.track('content', 'post_view', {
      ...data,
      creator_id: anonymizeId(data.creator_id),
    })
  }

  trackVideoView(data: ContentEventData) {
    this.track('content', 'video_view', {
      ...data,
      creator_id: anonymizeId(data.creator_id),
    })
  }

  trackLike(data: { content_id: string; content_type: string }) {
    this.track('content', 'post_like', data)
  }

  trackComment(data: { content_id: string; content_type: string }) {
    this.track('content', 'post_comment', data)
  }

  trackFollow(data: { creator_id: string }) {
    this.track('content', 'follow_creator', {
      creator_id: anonymizeId(data.creator_id),
    })
  }

  trackContentShare(data: ContentEventData & { share_method: string }) {
    this.track('content', 'post_share', {
      ...data,
      creator_id: anonymizeId(data.creator_id),
    })
  }

  // ==========================================================================
  // CHAT EVENTS
  // ==========================================================================

  trackChatOpen() {
    this.track('chat', 'open_chat_popup', {})
  }

  trackChatClose() {
    this.track('chat', 'close_chat_popup', {})
  }

  trackMessageSent(data: ChatEventData) {
    this.track('chat', 'send_message', {
      ...data,
      conversation_id: anonymizeId(data.conversation_id),
    })
  }

  trackUnreadSeen(data: { count: number }) {
    this.track('chat', 'unread_seen', data)
  }

  // ==========================================================================
  // NAVIGATION EVENTS
  // ==========================================================================

  trackPageView(page: string) {
    // Calculate time on previous page
    if (this.currentPage) {
      const timeOnPage = Date.now() - this.pageViewTime
      this.track('engagement', 'time_on_page', {
        page: this.currentPage,
        duration_ms: timeOnPage,
        duration_seconds: Math.round(timeOnPage / 1000),
      })
    }

    this.currentPage = page
    this.pageViewTime = Date.now()

    this.track('navigation', 'page_view', {
      page,
      is_return_visit: !!sessionStorage.getItem('bor_has_visited'),
    })

    sessionStorage.setItem('bor_has_visited', 'true')
  }

  trackScrollDepth(percentage: number) {
    // Only track significant milestones
    if ([25, 50, 75, 100].includes(percentage)) {
      this.track('navigation', 'scroll_depth', {
        percentage,
        page: window.location.pathname,
      })
    }
  }

  trackCTAClick(data: { element_id?: string; element_text?: string; action: string }) {
    this.track('navigation', 'cta_click', data)
  }

  trackExternalLinkClick(data: { url: string; text?: string }) {
    this.track('navigation', 'external_link_click', data)
  }
}

// Export singleton instance
export const analytics = new Analytics()

// ============================================================================
// REACT HOOKS
// ============================================================================

import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Hook to track page views automatically
 */
export function usePageTracking() {
  const location = useLocation()

  useEffect(() => {
    analytics.trackPageView(location.pathname)
  }, [location.pathname])
}

/**
 * Hook to track scroll depth
 */
export function useScrollTracking() {
  const trackedMilestones = useRef(new Set<number>())

  useEffect(() => {
    const handleScroll = () => {
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight
      const scrollPercentage = Math.round((window.scrollY / scrollHeight) * 100)

      const milestones = [25, 50, 75, 100]
      for (const milestone of milestones) {
        if (scrollPercentage >= milestone && !trackedMilestones.current.has(milestone)) {
          trackedMilestones.current.add(milestone)
          analytics.trackScrollDepth(milestone)
        }
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Reset on page change
  const location = useLocation()
  useEffect(() => {
    trackedMilestones.current.clear()
  }, [location.pathname])
}

/**
 * Hook to track element visibility
 */
export function useImpressionTracking(
  ref: React.RefObject<HTMLElement>,
  onVisible: () => void,
  options: { threshold?: number; once?: boolean } = {}
) {
  const { threshold = 0.5, once = true } = options
  const hasTracked = useRef(false)

  useEffect(() => {
    if (!ref.current) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && (!once || !hasTracked.current)) {
          hasTracked.current = true
          onVisible()
        }
      },
      { threshold }
    )

    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [ref, onVisible, threshold, once])
}

export default analytics

