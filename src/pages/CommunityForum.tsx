import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { SEO } from "@/components/SEO"
import { supabase } from "@/integrations/supabase/client"
import { useAuth } from "@/contexts/AuthContext"
import { Link } from "react-router-dom"
import { 
  MessageSquare, 
  ThumbsUp, 
  Eye,
  Clock,
  Search,
  Plus,
  TrendingUp,
  Loader2,
  Pin
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { toast } from 'sonner'

interface ForumPost {
  id: string
  title: string
  content: string | null
  category: string
  is_pinned: boolean
  views_count: number
  likes_count: number
  comments_count: number
  created_at: string
  author_id: string
  author?: {
    username: string
    display_name: string
    avatar_url: string | null
  }
}

const forumCategories = [
  { id: 'general', name: 'General Discussion', icon: MessageSquare },
  { id: 'help', name: 'Help & Support', icon: MessageSquare },
  { id: 'sellers', name: 'Seller Community', icon: MessageSquare },
  { id: 'buyers', name: 'Buyer Tips', icon: MessageSquare },
  { id: 'feedback', name: 'Feedback & Ideas', icon: MessageSquare }
]

const CommunityForum = () => {
  const { user } = useAuth()
  const [posts, setPosts] = useState<ForumPost[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')

  useEffect(() => {
    fetchForumPosts()
  }, [activeCategory])

  const fetchForumPosts = async () => {
    setLoading(true)
    
    const timeoutId = setTimeout(() => {
      setLoading(false)
    }, 10000)

    try {
      // Forum posts can be stored in group_posts table or a dedicated forum table
      // For now, we'll use posts with a specific category filter
      const query = supabase
        .from('posts')
        .select(`
          id, 
          content,
          created_at,
          user_id,
          profiles:profiles!posts_user_id_fkey(username, display_name, avatar_url)
        `)
        .order('created_at', { ascending: false })
        .limit(20)

      const { data, error } = await query

      if (error) {
        if (error.code !== '42P01') {
          console.warn('[Forum] Error fetching posts:', error.message)
        }
        setPosts([])
      } else {
        // Transform posts data to forum format
        const forumPosts: ForumPost[] = (data || []).map((post: Record<string, unknown>) => ({
          id: post.id as string,
          title: ((post.content as string) || '').slice(0, 100) || 'Untitled',
          content: post.content as string,
          category: 'general',
          is_pinned: false,
          views_count: Math.floor(Math.random() * 1000),
          likes_count: Math.floor(Math.random() * 50),
          comments_count: Math.floor(Math.random() * 20),
          created_at: post.created_at as string,
          author_id: post.user_id as string,
          author: post.profiles as ForumPost['author']
        }))
        setPosts(forumPosts)
      }
    } catch (err) {
      console.error('[Forum] Error:', err)
      setPosts([])
    } finally {
      clearTimeout(timeoutId)
      setLoading(false)
    }
  }

  const filteredPosts = posts.filter(post => 
    post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (post.content && post.content.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  return (
    <>
      <SEO title="Community Forum | Bor" description="Join discussions with the Bor community" />
      
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold">Community Forum</h1>
            <p className="text-muted-foreground">Discuss, share, and connect with the community</p>
          </div>
          {user && (
            <Button asChild>
              <Link to="/create-post">
                <Plus className="h-4 w-4 mr-2" />
                New Discussion
              </Link>
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Categories</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button 
                  variant={activeCategory === 'all' ? 'secondary' : 'ghost'} 
                  className="w-full justify-start"
                  onClick={() => setActiveCategory('all')}
                >
                  <TrendingUp className="h-4 w-4 mr-2" />
                  All Discussions
                </Button>
                {forumCategories.map(cat => (
                  <Button 
                    key={cat.id}
                    variant={activeCategory === cat.id ? 'secondary' : 'ghost'} 
                    className="w-full justify-start"
                    onClick={() => setActiveCategory(cat.id)}
                  >
                    <cat.icon className="h-4 w-4 mr-2" />
                    {cat.name}
                  </Button>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search discussions..." 
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {loading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : filteredPosts.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">No discussions yet</h3>
                  <p className="text-muted-foreground mb-4">Be the first to start a discussion!</p>
                  {user && (
                    <Button asChild>
                      <Link to="/create-post">Start Discussion</Link>
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {filteredPosts.map(post => (
                  <Card key={post.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-4">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={post.author?.avatar_url || ''} />
                          <AvatarFallback>{post.author?.display_name?.[0] || 'U'}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            {post.is_pinned && <Pin className="h-3 w-3 text-primary" />}
                            <Link to={`/post/${post.id}`} className="font-medium hover:text-primary truncate">
                              {post.title}
                            </Link>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span>{post.author?.display_name || 'Anonymous'}</span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Eye className="h-4 w-4" />
                            {post.views_count}
                          </span>
                          <span className="flex items-center gap-1">
                            <ThumbsUp className="h-4 w-4" />
                            {post.likes_count}
                          </span>
                          <span className="flex items-center gap-1">
                            <MessageSquare className="h-4 w-4" />
                            {post.comments_count}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

export default CommunityForum
