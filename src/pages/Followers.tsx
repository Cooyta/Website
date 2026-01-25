import { useState, useEffect, useCallback } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { SEO } from '@/components/SEO'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { EmptyState } from '@/components/EmptyState'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { supabase } from '@/integrations/supabase/client'
import { useAuth } from '@/contexts/AuthContext'
import { toast } from 'sonner'
import { Users, Search, UserPlus, UserMinus, Calendar } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

interface FollowUser {
  id: string
  follower_id: string
  following_id: string
  created_at: string
  profile: {
    id: string
    username: string
    display_name: string | null
    avatar_url: string | null
  }
}

const Followers = () => {
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const initialTab = searchParams.get('tab') === 'following' ? 'following' : 'followers'
  
  const [activeTab, setActiveTab] = useState<'followers' | 'following'>(initialTab)
  const [followers, setFollowers] = useState<FollowUser[]>([])
  const [following, setFollowing] = useState<FollowUser[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [followingIds, setFollowingIds] = useState<Set<string>>(new Set())
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  const fetchFollowData = useCallback(async () => {
    if (!user) {
      setLoading(false)
      return
    }

    setLoading(true)
    try {
      // Fetch followers (people who follow the current user)
      const { data: followersData, error: followersError } = await supabase
        .from('follows')
        .select(`
          id,
          follower_id,
          following_id,
          created_at,
          profile:profiles!follows_follower_id_fkey(id, username, display_name, avatar_url)
        `)
        .eq('following_id', user.id)
        .order('created_at', { ascending: false })

      if (followersError) throw followersError

      // Fetch following (people the current user follows)
      const { data: followingData, error: followingError } = await supabase
        .from('follows')
        .select(`
          id,
          follower_id,
          following_id,
          created_at,
          profile:profiles!follows_following_id_fkey(id, username, display_name, avatar_url)
        `)
        .eq('follower_id', user.id)
        .order('created_at', { ascending: false })

      if (followingError) throw followingError

      setFollowers(followersData as unknown as FollowUser[])
      setFollowing(followingData as unknown as FollowUser[])
      
      // Build set of IDs the user is following for quick lookup
      const ids = new Set((followingData || []).map(f => f.following_id))
      setFollowingIds(ids)
    } catch (error) {
      console.error('Error fetching follow data:', error)
      toast.error('Failed to load followers')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    fetchFollowData()
  }, [fetchFollowData])

  const handleTabChange = (value: string) => {
    const tab = value as 'followers' | 'following'
    setActiveTab(tab)
    setSearchParams({ tab })
  }

  const handleFollow = async (userId: string) => {
    if (!user) {
      toast.error('Please sign in to follow users')
      return
    }

    setActionLoading(userId)
    try {
      const { error } = await supabase
        .from('follows')
        .insert({ follower_id: user.id, following_id: userId })

      if (error) throw error

      setFollowingIds(prev => new Set([...prev, userId]))
      toast.success('Successfully followed user')
    } catch (error) {
      console.error('Error following user:', error)
      toast.error('Failed to follow user')
    } finally {
      setActionLoading(null)
    }
  }

  const handleUnfollow = async (userId: string) => {
    if (!user) return

    setActionLoading(userId)
    try {
      const { error } = await supabase
        .from('follows')
        .delete()
        .eq('follower_id', user.id)
        .eq('following_id', userId)

      if (error) throw error

      setFollowingIds(prev => {
        const newSet = new Set(prev)
        newSet.delete(userId)
        return newSet
      })
      
      // If on following tab, remove from the list
      if (activeTab === 'following') {
        setFollowing(prev => prev.filter(f => f.following_id !== userId))
      }
      
      toast.success('Successfully unfollowed user')
    } catch (error) {
      console.error('Error unfollowing user:', error)
      toast.error('Failed to unfollow user')
    } finally {
      setActionLoading(null)
    }
  }

  const filterUsers = (users: FollowUser[]) => {
    if (!searchQuery.trim()) return users
    const query = searchQuery.toLowerCase()
    return users.filter(u => 
      u.profile?.username?.toLowerCase().includes(query) ||
      u.profile?.display_name?.toLowerCase().includes(query)
    )
  }

  const renderUserList = (users: FollowUser[], type: 'followers' | 'following') => {
    const filteredUsers = filterUsers(users)

    if (filteredUsers.length === 0) {
      return (
        <EmptyState
          title={searchQuery ? 'No users found' : type === 'followers' ? 'No followers yet' : 'Not following anyone'}
          description={searchQuery 
            ? 'Try a different search term' 
            : type === 'followers' 
              ? 'When people follow you, they\'ll appear here'
              : 'Find people to follow on the Explore page'
          }
          icon={Users}
          action={!searchQuery ? { label: 'Explore', href: '/explore' } : undefined}
        />
      )
    }

    return (
      <div className="space-y-3">
        {filteredUsers.map((follow) => {
          const profile = follow.profile
          const targetUserId = type === 'followers' ? follow.follower_id : follow.following_id
          const isFollowing = followingIds.has(targetUserId)
          const isCurrentUser = targetUserId === user?.id

          return (
            <Card key={follow.id} className="p-4">
              <div className="flex items-center justify-between gap-4">
                <Link 
                  to={`/${profile?.username || targetUserId}`}
                  className="flex items-center gap-3 flex-1 min-w-0"
                >
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={profile?.avatar_url || ''} alt={profile?.display_name || ''} />
                    <AvatarFallback>
                      {(profile?.display_name || profile?.username || '?')[0]?.toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="font-medium truncate hover:underline">
                      {profile?.display_name || 'Unknown User'}
                    </p>
                    <p className="text-sm text-muted-foreground truncate">
                      @{profile?.username || 'unknown'}
                    </p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                      <Calendar className="h-3 w-3" />
                      {formatDistanceToNow(new Date(follow.created_at), { addSuffix: true })}
                    </p>
                  </div>
                </Link>
                
                {!isCurrentUser && (
                  <Button
                    variant={isFollowing ? 'outline' : 'default'}
                    size="sm"
                    onClick={() => isFollowing ? handleUnfollow(targetUserId) : handleFollow(targetUserId)}
                    disabled={actionLoading === targetUserId}
                  >
                    {actionLoading === targetUserId ? (
                      <LoadingSpinner size="sm" className="py-0" />
                    ) : isFollowing ? (
                      <>
                        <UserMinus className="h-4 w-4 mr-1" />
                        Unfollow
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-4 w-4 mr-1" />
                        Follow
                      </>
                    )}
                  </Button>
                )}
              </div>
            </Card>
          )
        })}
      </div>
    )
  }

  if (!user) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
        <SEO title="Followers" />
        <EmptyState
          title="Sign in required"
          description="Please sign in to view your followers and following"
          action={{ label: 'Sign In', href: '/auth' }}
        />
      </div>
    )
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
      <SEO title={activeTab === 'followers' ? 'Followers' : 'Following'} />
      
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Connections</h1>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        <Tabs value={activeTab} onValueChange={handleTabChange}>
          <TabsList className="w-full">
            <TabsTrigger value="followers" className="flex-1">
              Followers ({followers.length})
            </TabsTrigger>
            <TabsTrigger value="following" className="flex-1">
              Following ({following.length})
            </TabsTrigger>
          </TabsList>

          {loading ? (
            <LoadingSpinner text="Loading connections..." />
          ) : (
            <>
              <TabsContent value="followers" className="mt-4">
                {renderUserList(followers, 'followers')}
              </TabsContent>

              <TabsContent value="following" className="mt-4">
                {renderUserList(following, 'following')}
              </TabsContent>
            </>
          )}
        </Tabs>
      </div>
    </div>
  )
}

export default Followers
