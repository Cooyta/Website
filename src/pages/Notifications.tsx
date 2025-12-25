// src/pages/Notifications.tsx
// Full notifications page with filtering and infinite scroll

import { useState, useCallback, useEffect, useRef } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { 
  Bell, 
  Check, 
  CheckCheck, 
  Trash2, 
  Settings, 
  Filter,
  Loader2,
  RefreshCw,
  ArrowLeft
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import {
  useNotificationsInfinite,
  useNotificationCounts,
  useMarkAsRead,
  useDeleteNotification,
  useNotificationClick,
  getNotificationIcon,
  formatNotificationTime,
  Notification,
} from '@/hooks/useNotifications'
import { useAuth } from '@/contexts/AuthContext'

type CategoryFilter = 'all' | 'purchase' | 'bid' | 'follow' | 'mention' | 'system' | 'moderation'

export default function Notifications() {
  const { user } = useAuth()
  const [category, setCategory] = useState<CategoryFilter>('all')
  const [unreadOnly, setUnreadOnly] = useState(false)
  const loadMoreRef = useRef<HTMLDivElement>(null)

  const {
    data,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useNotificationsInfinite({
    category: category === 'all' ? undefined : category,
    unreadOnly,
  })

  const { data: counts } = useNotificationCounts()
  const { mutate: markAsRead } = useMarkAsRead()
  const { mutate: deleteNotification } = useDeleteNotification()
  const handleClick = useNotificationClick()

  // Infinite scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage()
        }
      },
      { threshold: 0.1 }
    )

    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current)
    }

    return () => observer.disconnect()
  }, [hasNextPage, isFetchingNextPage, fetchNextPage])

  const notifications = data?.pages.flatMap(page => page.data) || []

  const handleMarkCategoryRead = () => {
    if (category === 'all') {
      markAsRead({ all: true })
    } else {
      markAsRead({ category })
    }
  }

  const handleNotificationClick = (notification: Notification) => {
    handleClick(notification)
  }

  const handleDelete = useCallback((e: React.MouseEvent, notificationId: string) => {
    e.stopPropagation()
    deleteNotification(notificationId)
  }, [deleteNotification])

  // Redirect if not logged in
  if (!user) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="container mx-auto p-4 md:p-6 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-6">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" asChild>
            <Link to="/">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Bell className="h-6 w-6" />
              Notifications
            </h1>
            <p className="text-sm text-muted-foreground">
              {counts?.total || 0} unread
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setUnreadOnly(!unreadOnly)}
          >
            <Filter className="h-4 w-4 mr-2" />
            {unreadOnly ? 'Show All' : 'Unread Only'}
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={handleMarkCategoryRead}
          >
            <CheckCheck className="h-4 w-4 mr-2" />
            Mark All Read
          </Button>

          <Button variant="outline" size="icon" onClick={() => refetch()}>
            <RefreshCw className="h-4 w-4" />
          </Button>

          <Button variant="outline" size="icon" asChild>
            <Link to="/settings/notifications">
              <Settings className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>

      {/* Category Tabs */}
      <Tabs value={category} onValueChange={(v) => setCategory(v as CategoryFilter)} className="mb-6">
        <TabsList className="w-full justify-start overflow-x-auto">
          <TabsTrigger value="all" className="gap-1">
            All
            {counts?.total ? <Badge variant="secondary" className="ml-1">{counts.total}</Badge> : null}
          </TabsTrigger>
          <TabsTrigger value="purchase" className="gap-1">
            Purchases
            {counts?.purchase ? <Badge variant="secondary" className="ml-1">{counts.purchase}</Badge> : null}
          </TabsTrigger>
          <TabsTrigger value="bid" className="gap-1">
            Bids
            {counts?.bid ? <Badge variant="secondary" className="ml-1">{counts.bid}</Badge> : null}
          </TabsTrigger>
          <TabsTrigger value="follow" className="gap-1">
            Social
            {counts?.follow ? <Badge variant="secondary" className="ml-1">{counts.follow}</Badge> : null}
          </TabsTrigger>
          <TabsTrigger value="mention" className="gap-1">
            Mentions
            {counts?.mention ? <Badge variant="secondary" className="ml-1">{counts.mention}</Badge> : null}
          </TabsTrigger>
          <TabsTrigger value="system" className="gap-1">
            System
            {counts?.system ? <Badge variant="secondary" className="ml-1">{counts.system}</Badge> : null}
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Notifications List */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
              <Bell className="h-12 w-12 mb-3 opacity-50" />
              <p className="text-lg font-medium">No notifications</p>
              <p className="text-sm">
                {unreadOnly ? 'All caught up!' : 'You don\'t have any notifications yet'}
              </p>
            </div>
          ) : (
            <div className="divide-y">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  onClick={() => handleNotificationClick(notification)}
                  className={cn(
                    'flex items-start gap-4 p-4 cursor-pointer transition-colors hover:bg-muted/50 group',
                    !notification.is_read && 'bg-primary/5'
                  )}
                >
                  {/* Icon or Image */}
                  <div className="flex-shrink-0 mt-1">
                    {notification.image_url ? (
                      <img
                        src={notification.image_url}
                        alt=""
                        className="h-12 w-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center text-2xl">
                        {getNotificationIcon(notification.category)}
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <p className={cn(
                          'font-medium',
                          !notification.is_read && 'text-foreground'
                        )}>
                          {notification.title}
                        </p>
                        {notification.priority === 'high' || notification.priority === 'urgent' ? (
                          <Badge variant="destructive" className="text-xs">
                            {notification.priority}
                          </Badge>
                        ) : null}
                      </div>
                      
                      {!notification.is_read && (
                        <div className="h-2.5 w-2.5 rounded-full bg-primary flex-shrink-0 mt-2" />
                      )}
                    </div>
                    
                    <p className="text-sm text-muted-foreground mt-1">
                      {notification.message}
                    </p>
                    
                    <div className="flex items-center gap-4 mt-2">
                      <span className="text-xs text-muted-foreground">
                        {formatNotificationTime(notification.created_at)}
                      </span>
                      
                      {notification.grouped_count > 1 && (
                        <Badge variant="secondary" className="text-xs">
                          +{notification.grouped_count - 1} similar
                        </Badge>
                      )}

                      {notification.action_url && (
                        <span className="text-xs text-primary">
                          View details →
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Settings className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {!notification.is_read && (
                          <DropdownMenuItem
                            onClick={(e) => {
                              e.stopPropagation()
                              markAsRead({ notificationIds: [notification.id] })
                            }}
                          >
                            <Check className="h-4 w-4 mr-2" />
                            Mark as read
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={(e) => handleDelete(e, notification.id)}
                          className="text-destructive"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))}

              {/* Load more trigger */}
              <div ref={loadMoreRef} className="h-10 flex items-center justify-center">
                {isFetchingNextPage && (
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
