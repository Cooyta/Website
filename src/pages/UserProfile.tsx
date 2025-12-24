// UserProfile.tsx - Vanity URL profile page (e.g., /cooyta)
// This component handles public profile views via username

import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { Heart, MessageCircle, UserPlus, UserCheck, MapPin, Calendar, ExternalLink, Package, Store, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ProductCard } from '@/components/ProductCard'
import { SellerBadge } from '@/components/SellerBadge'
import { useUser } from '@/contexts/UserContext'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/integrations/supabase/client'
import { formatDistanceToNow } from 'date-fns'

interface PublicProfile {
  id: string
  username: string
  display_name: string | null
  avatar_url: string | null
  bio: string | null
  location: string | null
  website: string | null
  seller_verified: boolean | null
  seller_rating: number | null
  created_at: string
}

interface UserPost {
  id: string
  content: string | null
  images: string[] | null
  created_at: string
  likes_count: number
  comments_count: number
}

interface UserProduct {
  id: string
  title: string
  images: string[]
  price: number
  currency: string
  is_available: boolean
}

const UserProfile = () => {
  const { username } = useParams<{ username: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { isFollowing, toggleFollow } = useUser()

  const [profile, setProfile] = useState<PublicProfile | null>(null)
  const [posts, setPosts] = useState<UserPost[]>([])
  const [products, setProducts] = useState<UserProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({ followers: 0, following: 0, posts: 0, products: 0 })

  const isOwnProfile = user && profile && user.id === profile.id

  const fetchProfile = useCallback(async () => {
    if (!username) return

    setLoading(true)
    try {
      // Fetch profile by username
      const { data: profileData, error } = await supabase
        .from('profiles')
        .select('id, username, display_name, avatar_url, bio, location, website, seller_verified, seller_rating, created_at')
        .eq('username', username.toLowerCase())
        .single()

      if (error || !profileData) {
        navigate('/404', { replace: true })
        return
      }

      setProfile(profileData)

      // Fetch user's posts
      const { data: postsData } = await supabase
        .from('posts')
        .select('id, content, images, created_at, likes_count, comments_count')
        .eq('user_id', profileData.id)
        .order('created_at', { ascending: false })
        .limit(20)

      setPosts(postsData || [])

      // Fetch user's products (if seller)
      const { data: productsData } = await supabase
        .from('products')
        .select('id, title, images, price, currency, is_available')
        .eq('seller_id', profileData.id)
        .eq('status', 'active')
        .limit(12)

      setProducts(productsData || [])

      // Fetch stats
      const { count: followersCount } = await supabase
        .from('follows')
        .select('*', { count: 'exact', head: true })
        .eq('following_id', profileData.id)

      const { count: followingCount } = await supabase
        .from('follows')
        .select('*', { count: 'exact', head: true })
        .eq('follower_id', profileData.id)

      setStats({
        followers: followersCount || 0,
        following: followingCount || 0,
        posts: postsData?.length || 0,
        products: productsData?.length || 0,
      })
    } catch (err) {
      console.error('Error fetching profile:', err)
    } finally {
      setLoading(false)
    }
  }, [username, navigate])

  useEffect(() => {
    fetchProfile()
  }, [fetchProfile])

  // SEO Meta Tags
  useEffect(() => {
    if (profile) {
      document.title = `${profile.display_name || profile.username} (@${profile.username}) | Bor`
      
      // Update meta tags
      const metaDescription = document.querySelector('meta[name="description"]')
      if (metaDescription) {
        metaDescription.setAttribute('content', profile.bio || `View ${profile.display_name || profile.username}'s profile on Bor`)
      }
    }
    return () => {
      document.title = 'Bor'
    }
  }, [profile])

  if (loading) {
    return (
      <div className="space-y-6">
        <Card className="p-8">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <Skeleton className="h-32 w-32 rounded-full" />
            <div className="flex-1 space-y-4">
              <Skeleton className="h-8 w-48" />
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-16 w-full" />
            </div>
          </div>
        </Card>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="text-center py-16">
        <h1 className="text-2xl font-bold mb-2">User Not Found</h1>
        <p className="text-muted-foreground mb-4">The user you're looking for doesn't exist.</p>
        <Button asChild>
          <Link to="/">Go Home</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <Card className="p-6 md:p-8">
        <div className="flex flex-col md:flex-row gap-6 md:gap-8">
          {/* Avatar */}
          <div className="flex justify-center md:justify-start">
            <Avatar className="h-28 w-28 md:h-36 md:w-36 border-4 border-background shadow-lg">
              <AvatarImage src={profile.avatar_url || ''} alt={profile.display_name || profile.username} />
              <AvatarFallback className="text-3xl">{(profile.display_name || profile.username)[0]?.toUpperCase()}</AvatarFallback>
            </Avatar>
          </div>

          {/* Profile Info */}
          <div className="flex-1 text-center md:text-left space-y-4">
            <div className="flex flex-col md:flex-row md:items-center gap-3">
              <h1 className="text-2xl font-bold">{profile.display_name || profile.username}</h1>
              <div className="flex justify-center md:justify-start gap-2">
                {profile.seller_verified && <SellerBadge verified level={1} />}
                {profile.seller_rating && profile.seller_rating >= 4.5 && (
                  <Badge variant="secondary" className="gap-1">
                    <Star className="h-3 w-3 fill-current" />
                    Top Rated
                  </Badge>
                )}
              </div>
            </div>

            <p className="text-muted-foreground">@{profile.username}</p>

            {profile.bio && <p className="max-w-xl">{profile.bio}</p>}

            {/* Meta Info */}
            <div className="flex flex-wrap justify-center md:justify-start gap-4 text-sm text-muted-foreground">
              {profile.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {profile.location}
                </span>
              )}
              {profile.website && (
                <a 
                  href={profile.website.startsWith('http') ? profile.website : `https://${profile.website}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-primary hover:underline"
                >
                  <ExternalLink className="h-4 w-4" />
                  Website
                </a>
              )}
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                Joined {formatDistanceToNow(new Date(profile.created_at), { addSuffix: true })}
              </span>
            </div>

            {/* Stats */}
            <div className="flex justify-center md:justify-start gap-6">
              <div>
                <span className="font-bold">{stats.posts}</span>
                <span className="text-muted-foreground ml-1">posts</span>
              </div>
              <div>
                <span className="font-bold">{stats.followers.toLocaleString()}</span>
                <span className="text-muted-foreground ml-1">followers</span>
              </div>
              <div>
                <span className="font-bold">{stats.following.toLocaleString()}</span>
                <span className="text-muted-foreground ml-1">following</span>
              </div>
              {products.length > 0 && (
                <div>
                  <span className="font-bold">{stats.products}</span>
                  <span className="text-muted-foreground ml-1">products</span>
                </div>
              )}
            </div>

            {/* Actions */}
            {!isOwnProfile && (
              <div className="flex justify-center md:justify-start gap-2">
                <Button
                  onClick={() => toggleFollow(profile.id)}
                  variant={isFollowing(profile.id) ? 'secondary' : 'default'}
                >
                  {isFollowing(profile.id) ? (
                    <>
                      <UserCheck className="h-4 w-4 mr-2" />
                      Following
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-4 w-4 mr-2" />
                      Follow
                    </>
                  )}
                </Button>
                <Button variant="outline">
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Message
                </Button>
              </div>
            )}

            {isOwnProfile && (
              <Button variant="outline" asChild>
                <Link to="/profile">Edit Profile</Link>
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Content Tabs */}
      <Tabs defaultValue="posts">
        <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent">
          <TabsTrigger
            value="posts"
            className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-6 py-3"
          >
            <Package className="h-4 w-4 mr-2" />
            Posts
          </TabsTrigger>
          {products.length > 0 && (
            <TabsTrigger
              value="shop"
              className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-6 py-3"
            >
              <Store className="h-4 w-4 mr-2" />
              Shop
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="posts" className="mt-6">
          {posts.length === 0 ? (
            <Card className="p-12 text-center">
              <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">No posts yet</p>
            </Card>
          ) : (
            <div className="grid grid-cols-3 gap-1 md:gap-2">
              {posts.map((post) => (
                <Link key={post.id} to={`/post/${post.id}`}>
                  <div className="aspect-square overflow-hidden rounded-sm bg-muted group cursor-pointer relative">
                    {post.images?.[0] ? (
                      <img
                        src={post.images[0]}
                        alt=""
                        className="h-full w-full object-cover transition-transform group-hover:scale-105"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-muted-foreground p-4">
                        <p className="text-xs line-clamp-3">{post.content}</p>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                      <span className="flex items-center gap-1 text-white text-sm">
                        <Heart className="h-4 w-4 fill-white" />
                        {post.likes_count}
                      </span>
                      <span className="flex items-center gap-1 text-white text-sm">
                        <MessageCircle className="h-4 w-4 fill-white" />
                        {post.comments_count}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="shop" className="mt-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                title={product.title}
                price={product.price}
                image={product.images?.[0] || '/placeholder.svg'}
                rating={profile.seller_rating || 0}
                reviews={0}
                type="Product"
                seller={profile.display_name || profile.username}
                sellerId={profile.id}
              />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default UserProfile

