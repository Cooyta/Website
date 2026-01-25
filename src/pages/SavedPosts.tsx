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
  Bookmark,
  BookmarkX,
  Grid,
  List,
  Calendar,
  Heart,
  MessageSquare,
  Clock,
} from 'lucide-react'
import { formatDistanceToNow, subDays, subWeeks, subMonths } from 'date-fns'

interface SavedPost {
  id: string
  user_id: string
  post_id: string
  created_at: string
  post: {
    id: string
    content: string | null
    images: string[]
    type: string
    created_at: string
    user_id: string
    profiles: {
      username: string
      display_name: string | null
      avatar_url: string | null
    }
  } | null
}

type DateFilter = 'all' | 'today' | 'week' | 'month' | 'older'
type ViewMode = 'grid' | 'list'

const SavedPosts = () => {
  const { user } = useAuth()
  const [savedPosts, setSavedPosts] = useState<SavedPost[]>([])
  const [loading, setLoading] = useState(true)
  const [dateFilter, setDateFilter] = useState<DateFilter>('all')
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [unsavingId, setUnsavingId] = useState<string | null>(null)

  const fetchSavedPosts = useCallback(async () => {
    if (!user) {
      setLoading(false)
      return
    }

    setLoading(true)
    try {
      let query = supabase
        .from('saved_posts')
        .select(`
          id,
          user_id,
          post_id,
          created_at,
          post:posts(
            id,
            content,
            images,
            type,
            created_at,
            user_id,
            profiles(username, display_name, avatar_url)
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      // Apply date filter
      if (dateFilter !== 'all') {
        const now = new Date()
        let fromDate: Date

        switch (dateFilter) {
          case 'today':
            fromDate = subDays(now, 1)
            break
          case 'week':
            fromDate = subWeeks(now, 1)
            break
          case 'month':
            fromDate = subMonths(now, 1)
            break
          case 'older':
            query = query.lt('created_at', subMonths(now, 1).toISOString())
            break
          default:
            fromDate = now
        }

        if (dateFilter !== 'older') {
          query = query.gte('created_at', fromDate.toISOString())
        }
      }

      const { data, error } = await query

      if (error) throw error

      setSavedPosts(data as unknown as SavedPost[])
    } catch (error) {
      console.error('Error fetching saved posts:', error)
      toast.error('Failed to load saved posts')
    } finally {
      setLoading(false)
    }
  }, [user, dateFilter])

  useEffect(() => {
    fetchSavedPosts()
  }, [fetchSavedPosts])

  const handleUnsave = async (savedPostId: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (!user) return

    setUnsavingId(savedPostId)
    try {
      const { error } = await supabase
        .from('saved_posts')
        .delete()
        .eq('id', savedPostId)
        .eq('user_id', user.id)

      if (error) throw error

      setSavedPosts(prev => prev.filter(sp => sp.id !== savedPostId))
      toast.success('Post unsaved')
    } catch (error) {
      console.error('Error unsaving post:', error)
      toast.error('Failed to unsave post')
    } finally {
      setUnsavingId(null)
    }
  }

  if (!user) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
        <SEO title="Saved Posts" />
        <EmptyState
          title="Sign in required"
          description="Please sign in to view your saved posts"
          action={{ label: 'Sign In', href: '/auth' }}
        />
      </div>
    )
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
      <SEO title="Saved Posts" />
      
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <h1 className="text-3xl font-bold">Saved Posts</h1>
          
          <div className="flex items-center gap-2">
            <Select value={dateFilter} onValueChange={(value) => setDateFilter(value as DateFilter)}>
              <SelectTrigger className="w-32">
                <Calendar className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Time</SelectItem>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="older">Older</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex border rounded-md">
              <Button
                variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                size="icon"
                onClick={() => setViewMode('grid')}
                className="rounded-r-none"
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                size="icon"
                onClick={() => setViewMode('list')}
                className="rounded-l-none"
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner text="Loading saved posts..." />
        ) : savedPosts.length === 0 ? (
          <EmptyState
            title="No saved posts"
            description={dateFilter !== 'all'
              ? "No posts found for this time period. Try a different filter."
              : "Posts you save will appear here for easy access later"
            }
            icon={Bookmark}
            action={dateFilter !== 'all' 
              ? { label: 'Clear Filter', onClick: () => setDateFilter('all') }
              : { label: 'Explore Posts', href: '/feed' }
            }
          />
        ) : (
          <>
            <p className="text-sm text-muted-foreground">
              {savedPosts.length} saved post{savedPosts.length !== 1 ? 's' : ''}
            </p>

            {viewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {savedPosts.map((saved) => {
                  const post = saved.post
                  if (!post) return null

                  return (
                    <Link key={saved.id} to={`/post/${post.id}`}>
                      <Card className="overflow-hidden hover:shadow-lg transition-shadow h-full">
                        {post.images && post.images.length > 0 ? (
                          <div className="aspect-square relative">
                            <img
                              src={post.images[0]}
                              alt="Post image"
                              className="w-full h-full object-cover"
                            />
                            {post.images.length > 1 && (
                              <Badge className="absolute top-2 right-2">
                                +{post.images.length - 1}
                              </Badge>
                            )}
                          </div>
                        ) : (
                          <div className="aspect-square bg-muted flex items-center justify-center">
                            <Bookmark className="h-12 w-12 text-muted-foreground" />
                          </div>
                        )}
                        <div className="p-3">
                          <p className="text-sm line-clamp-2">
                            {post.content || 'No content'}
                          </p>
                          <div className="flex items-center justify-between mt-2">
                            <span className="text-xs text-muted-foreground">
                              @{post.profiles?.username}
                            </span>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={(e) => handleUnsave(saved.id, e)}
                              disabled={unsavingId === saved.id}
                            >
                              <BookmarkX className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </div>
                      </Card>
                    </Link>
                  )
                })}
              </div>
            ) : (
              <div className="space-y-3">
                {savedPosts.map((saved) => {
                  const post = saved.post
                  if (!post) return null

                  return (
                    <Link key={saved.id} to={`/post/${post.id}`}>
                      <Card className="p-4 hover:shadow-md transition-shadow">
                        <div className="flex gap-4">
                          {post.images && post.images.length > 0 ? (
                            <div className="w-20 h-20 flex-shrink-0">
                              <img
                                src={post.images[0]}
                                alt="Post image"
                                className="w-full h-full object-cover rounded-md"
                              />
                            </div>
                          ) : (
                            <div className="w-20 h-20 flex-shrink-0 bg-muted rounded-md flex items-center justify-center">
                              <Bookmark className="h-8 w-8 text-muted-foreground" />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="font-medium line-clamp-2">
                              {post.content || 'No content'}
                            </p>
                            <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                              <span>@{post.profiles?.username}</span>
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                Saved {formatDistanceToNow(new Date(saved.created_at), { addSuffix: true })}
                              </span>
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="flex-shrink-0"
                            onClick={(e) => handleUnsave(saved.id, e)}
                            disabled={unsavingId === saved.id}
                          >
                            <BookmarkX className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </Card>
                    </Link>
                  )
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default SavedPosts
