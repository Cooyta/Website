import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { SEO } from '@/components/SEO'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { EmptyState } from '@/components/EmptyState'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { supabase } from '@/integrations/supabase/client'
import { useAuth } from '@/contexts/AuthContext'
import { toast } from 'sonner'
import {
  Activity as ActivityIcon,
  ShoppingBag,
  Star,
  Heart,
  UserPlus,
  MessageSquare,
  Share2,
  Eye,
  Package,
  Clock,
} from 'lucide-react'
import { formatDistanceToNow, isToday, isYesterday, isThisWeek, isThisMonth, format } from 'date-fns'

interface ActivityItem {
  id: string
  user_id: string
  activity_type: string
  entity_type: string | null
  entity_id: string | null
  metadata: Record<string, unknown> | null
  created_at: string
}

type ActivityType = 'all' | 'purchase' | 'review' | 'follow' | 'like' | 'comment' | 'share' | 'view'

const activityTypeConfig: Record<string, { icon: typeof ActivityIcon; label: string; color: string }> = {
  purchase: { icon: ShoppingBag, label: 'Purchase', color: 'text-green-500' },
  review: { icon: Star, label: 'Review', color: 'text-yellow-500' },
  follow: { icon: UserPlus, label: 'Follow', color: 'text-blue-500' },
  like: { icon: Heart, label: 'Like', color: 'text-red-500' },
  comment: { icon: MessageSquare, label: 'Comment', color: 'text-purple-500' },
  share: { icon: Share2, label: 'Share', color: 'text-cyan-500' },
  view: { icon: Eye, label: 'View', color: 'text-gray-500' },
  order: { icon: Package, label: 'Order', color: 'text-orange-500' },
  default: { icon: ActivityIcon, label: 'Activity', color: 'text-muted-foreground' },
}

const getActivityConfig = (type: string) => {
  return activityTypeConfig[type] || activityTypeConfig.default
}

const getActivityDescription = (activity: ActivityItem): string => {
  const metadata = activity.metadata as Record<string, string> | null
  
  switch (activity.activity_type) {
    case 'purchase':
      return `Purchased ${metadata?.product_title || 'an item'}`
    case 'review':
      return `Left a review on ${metadata?.product_title || 'a product'}`
    case 'follow':
      return `Started following ${metadata?.username || 'a user'}`
    case 'like':
      return `Liked ${activity.entity_type === 'post' ? 'a post' : activity.entity_type === 'product' ? 'a product' : 'content'}`
    case 'comment':
      return `Commented on ${activity.entity_type === 'post' ? 'a post' : 'content'}`
    case 'share':
      return `Shared ${activity.entity_type === 'post' ? 'a post' : 'content'}`
    case 'view':
      return `Viewed ${activity.entity_type === 'product' ? 'a product' : activity.entity_type === 'profile' ? 'a profile' : 'content'}`
    case 'order':
      return `Placed an order${metadata?.order_id ? ` #${metadata.order_id}` : ''}`
    default:
      return activity.activity_type.replace(/_/g, ' ')
  }
}

const getEntityLink = (activity: ActivityItem): string | null => {
  if (!activity.entity_id) return null
  
  switch (activity.entity_type) {
    case 'post':
      return `/post/${activity.entity_id}`
    case 'product':
      return `/product/${activity.entity_id}`
    case 'profile':
    case 'user':
      return `/${activity.entity_id}`
    case 'order':
      return `/orders`
    default:
      return null
  }
}

interface GroupedActivities {
  label: string
  activities: ActivityItem[]
}

const groupActivitiesByDate = (activities: ActivityItem[]): GroupedActivities[] => {
  const groups: Record<string, ActivityItem[]> = {
    'Today': [],
    'Yesterday': [],
    'This Week': [],
    'This Month': [],
    'Older': [],
  }

  activities.forEach(activity => {
    const date = new Date(activity.created_at)
    if (isToday(date)) {
      groups['Today'].push(activity)
    } else if (isYesterday(date)) {
      groups['Yesterday'].push(activity)
    } else if (isThisWeek(date)) {
      groups['This Week'].push(activity)
    } else if (isThisMonth(date)) {
      groups['This Month'].push(activity)
    } else {
      groups['Older'].push(activity)
    }
  })

  return Object.entries(groups)
    .filter(([, items]) => items.length > 0)
    .map(([label, activities]) => ({ label, activities }))
}

const Activity = () => {
  const { user } = useAuth()
  const [activities, setActivities] = useState<ActivityItem[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<ActivityType>('all')

  const fetchActivities = useCallback(async () => {
    if (!user) {
      setLoading(false)
      return
    }

    setLoading(true)
    try {
      let query = supabase
        .from('activity_log')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(100)

      if (filter !== 'all') {
        query = query.eq('activity_type', filter)
      }

      const { data, error } = await query

      if (error) throw error

      setActivities(data || [])
    } catch (error) {
      console.error('Error fetching activities:', error)
      toast.error('Failed to load activity')
    } finally {
      setLoading(false)
    }
  }, [user, filter])

  useEffect(() => {
    fetchActivities()
  }, [fetchActivities])

  if (!user) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
        <SEO title="Activity" />
        <EmptyState
          title="Sign in required"
          description="Please sign in to view your activity"
          action={{ label: 'Sign In', href: '/auth' }}
        />
      </div>
    )
  }

  const groupedActivities = groupActivitiesByDate(activities)

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
      <SEO title="Activity" />
      
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Activity</h1>
          <Select value={filter} onValueChange={(value) => setFilter(value as ActivityType)}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Activity</SelectItem>
              <SelectItem value="purchase">Purchases</SelectItem>
              <SelectItem value="review">Reviews</SelectItem>
              <SelectItem value="follow">Follows</SelectItem>
              <SelectItem value="like">Likes</SelectItem>
              <SelectItem value="comment">Comments</SelectItem>
              <SelectItem value="share">Shares</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {loading ? (
          <LoadingSpinner text="Loading activity..." />
        ) : activities.length === 0 ? (
          <EmptyState
            title="No activity yet"
            description={filter !== 'all' 
              ? `No ${filter} activity found. Try a different filter.`
              : "Your activity will appear here as you use the platform"
            }
            icon={ActivityIcon}
            action={filter !== 'all' ? { label: 'Clear Filter', onClick: () => setFilter('all') } : undefined}
          />
        ) : (
          <div className="space-y-8">
            {groupedActivities.map((group) => (
              <div key={group.label}>
                <h2 className="text-sm font-semibold text-muted-foreground mb-3">
                  {group.label}
                </h2>
                <div className="space-y-2">
                  {group.activities.map((activity) => {
                    const config = getActivityConfig(activity.activity_type)
                    const Icon = config.icon
                    const link = getEntityLink(activity)
                    
                    const content = (
                      <Card className="p-4 hover:bg-muted/50 transition-colors">
                        <div className="flex items-start gap-4">
                          <div className={`p-2 rounded-full bg-muted ${config.color}`}>
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-medium">
                                {getActivityDescription(activity)}
                              </p>
                              <Badge variant="secondary" className="text-xs">
                                {config.label}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                              <Clock className="h-3 w-3" />
                              {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                            </p>
                          </div>
                        </div>
                      </Card>
                    )

                    return link ? (
                      <Link key={activity.id} to={link}>
                        {content}
                      </Link>
                    ) : (
                      <div key={activity.id}>{content}</div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {activities.length > 0 && (
          <div className="text-center text-sm text-muted-foreground pt-4">
            Showing {activities.length} most recent activities
          </div>
        )}
      </div>
    </div>
  )
}

export default Activity
