// src/components/RightSidebar.tsx
// Activity-only sidebar (chat moved to floating popup)
// NOT SCROLLABLE - content fits within viewport height

import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/integrations/supabase/client'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import {
  MessageSquare,
  Heart,
  AtSign,
  UserPlus,
  Share,
  ShoppingBag,
  Gavel,
  Star,
  ChevronDown,
  Bell,
  TrendingUp
} from 'lucide-react'

interface Activity {
  id: string
  type: string
  message: string
  time: string
  icon: React.ComponentType<{ className?: string }>
}

type ActivityTimeframe = '24h' | '7d' | '30d'

const formatRelativeTime = (date: Date): string => {
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const mins = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7) return `${days}d ago`
  return date.toLocaleDateString()
}

const timeframeLabels: Record<ActivityTimeframe, string> = {
  '24h': 'Last 24 hours',
  '7d': 'Last 7 days',
  '30d': 'Last 30 days'
}

// Logged out view component
function LoggedOutView() {
  return (
    <div className="h-full flex flex-col p-5 overflow-hidden">
      <div className="flex items-center justify-between mb-5 shrink-0">
        <h3 className="font-semibold text-lg flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          Trending
        </h3>
      </div>
      <div className="flex-1 flex items-center justify-center text-muted-foreground min-h-0">
        <div className="text-center px-6">
          <Bell className="h-14 w-14 mx-auto mb-4 opacity-30" />
          <p className="text-base mb-2">Sign in to see your activity</p>
          <p className="text-sm opacity-70">Track your notifications, sales, and interactions</p>
        </div>
      </div>
    </div>
  )
}

// Logged in view component - NO SCROLL, content fits viewport
function LoggedInView({ userId }: { userId: string }) {
  const [timeframe, setTimeframe] = useState<ActivityTimeframe>('24h')
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchActivities = useCallback(async () => {
    // Don't set loading to true here - it's already true on mount
    // Only set it when timeframe changes
    setError(null)
    
    try {
      // Calculate date range based on timeframe
      const startDate = new Date()
      
      switch (timeframe) {
        case '24h':
          startDate.setHours(startDate.getHours() - 24)
          break
        case '7d':
          startDate.setDate(startDate.getDate() - 7)
          break
        case '30d':
          startDate.setDate(startDate.getDate() - 30)
          break
      }

      const { data, error: fetchError } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .gte('created_at', startDate.toISOString())
        .order('created_at', { ascending: false })
        .limit(5) // Limit to 5 items to fit in viewport without scrolling

      if (fetchError) {
        console.warn('[RightSidebar] Failed to fetch notifications:', fetchError.message)
        setError('Failed to load activity')
        setActivities([])
        return
      }

      if (data && data.length > 0) {
        const activityData = data.map(notification => {
          let icon = Bell
          let message = notification.title || notification.description || 'New notification'

          switch (notification.type) {
            case 'like':
              icon = Heart
              message = notification.title || 'Someone liked your content'
              break
            case 'comment':
              icon = MessageSquare
              message = notification.title || 'New comment on your post'
              break
            case 'follow':
              icon = UserPlus
              message = notification.title || 'You have a new follower'
              break
            case 'mention':
              icon = AtSign
              message = notification.title || 'You were mentioned'
              break
            case 'share':
              icon = Share
              message = notification.title || 'Your content was shared'
              break
            case 'order':
            case 'purchase':
              icon = ShoppingBag
              message = notification.title || 'New order received'
              break
            case 'auction':
            case 'bid':
              icon = Gavel
              message = notification.title || 'New bid on your auction'
              break
            case 'review':
              icon = Star
              message = notification.title || 'You received a review'
              break
          }

          return {
            id: notification.id,
            type: notification.type || 'notification',
            message,
            time: formatRelativeTime(new Date(notification.created_at)),
            icon
          } as Activity
        })

        setActivities(activityData)
      } else {
        setActivities([])
      }
    } catch (err) {
      console.error('[RightSidebar] Error:', err)
      setError('Failed to load activity')
      setActivities([])
    } finally {
      setLoading(false)
    }
  }, [userId, timeframe])

  // Fetch activities when userId or timeframe changes
  useEffect(() => {
    fetchActivities()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, timeframe])

  return (
    <div className="h-full flex flex-col p-4 overflow-hidden">
      <div className="flex flex-col rounded-xl border bg-card shadow-lg h-full relative overflow-hidden">
        {/* Header + period dropdown */}
        <div className="flex items-center justify-between p-4 shrink-0 border-b">
          <h3 className="font-semibold text-base flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" />
            Activity
          </h3>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 text-sm gap-1">
                {timeframe}
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {(['24h', '7d', '30d'] as ActivityTimeframe[]).map((tf) => (
                <DropdownMenuItem
                  key={tf}
                  onClick={() => setTimeframe(tf)}
                  className={timeframe === tf ? 'bg-accent' : ''}
                >
                  {timeframeLabels[tf]}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Activity List - flex-1 with overflow hidden to prevent scrolling */}
        <div className="flex-1 p-4 overflow-hidden min-h-0">
          {loading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="flex items-start gap-3">
                  <Skeleton className="h-10 w-10 rounded-full shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
              <Bell className="h-12 w-12 mb-3 opacity-30" />
              <p className="text-sm font-medium">Unable to load activity</p>
              <Button 
                variant="ghost" 
                size="sm" 
                className="mt-2"
                onClick={() => {
                  setLoading(true)
                  fetchActivities()
                }}
              >
                Try again
              </Button>
            </div>
          ) : activities.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
              <Bell className="h-12 w-12 mb-3 opacity-30" />
              <p className="text-sm font-medium">No activity yet</p>
              <p className="text-sm text-center mt-1 opacity-70">
                {timeframe === '24h' 
                  ? 'Nothing in the last 24 hours' 
                  : `No activity in the last ${timeframe}`}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {activities.map((activity) => {
                const Icon = activity.icon
                return (
                  <div
                    key={activity.id}
                    className="flex items-start gap-3 p-3 rounded-lg hover:bg-accent/50 transition-colors cursor-pointer group"
                  >
                    <div className="p-2 rounded-full bg-primary/10 text-primary group-hover:bg-primary/20 transition-colors shrink-0">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm leading-snug line-clamp-2">{activity.message}</p>
                      <p className="text-xs text-muted-foreground mt-1">{activity.time}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Quick Stats - always visible at bottom */}
        <div className="p-4 bg-muted/30 shrink-0 border-t">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <p className="text-lg font-bold text-primary">
                {activities.filter(a => a.type === 'like').length}
              </p>
              <p className="text-xs text-muted-foreground">Likes</p>
            </div>
            <div>
              <p className="text-lg font-bold text-primary">
                {activities.filter(a => a.type === 'comment').length}
              </p>
              <p className="text-xs text-muted-foreground">Comments</p>
            </div>
            <div>
              <p className="text-lg font-bold text-primary">
                {activities.filter(a => a.type === 'follow').length}
              </p>
              <p className="text-xs text-muted-foreground">Follows</p>
            </div>
          </div>
        </div>

        {/* Chat Button - bottom right inside sidebar */}
        <div className="absolute bottom-20 right-4">
          <Button
            size="icon"
            className="rounded-full shadow-xl h-14 w-14 flex items-center justify-center border-2 border-primary/60 bg-primary text-primary-foreground hover:bg-primary/90 focus:ring-4 focus:ring-primary/30 transition-all"
            aria-label="Open chat"
            onClick={() => window.dispatchEvent(new CustomEvent('openFloatingChat'))}
          >
            <MessageSquare className="h-6 w-6" />
          </Button>
        </div>
      </div>
    </div>
  )
}

export function RightSidebar() {
  const { user } = useAuth()

  if (!user) {
    return <LoggedOutView />
  }

  return <LoggedInView userId={user.id} />
}
