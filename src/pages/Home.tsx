import { usePosts } from '@/hooks/usePosts'
import { useTrendingContent } from '@/hooks/useRecommendations'
import { usePlatformStats } from '@/hooks/usePlatformStats'
import { PostCard } from '@/components/PostCard'
import { ProductCard } from '@/components/ProductCard'
import { StoriesBar } from '@/components/StoriesBar'
import { StoryViewer } from '@/components/StoryViewer'
import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useUser } from '@/contexts/UserContext'
import { LoadingWithTimeout } from '@/components/LoadingWithTimeout'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { SEO } from '@/components/SEO'
import { Link, Navigate } from 'react-router-dom'
import { 
  ShoppingBag, 
  TrendingUp, 
  Users, 
  ArrowRight, 
  Sparkles, 
  Gavel, 
  Package,
  Clock,
  RefreshCw
} from 'lucide-react'

const Home = () => {
  const { user, loading: authLoading, error: authError } = useAuth()
  const { needsOnboarding, loading: profileLoading } = useUser()
  const { posts: rawPosts, loading: postsLoading, error: postsError } = usePosts(undefined, 20, user?.id)
  const { items: trendingProducts, loading: trendingLoading } = useTrendingContent('products', 6)
  const { 
    totalProducts, 
    totalSellers, 
    activeAuctions, 
    purchasesLast24h, 
    loading: statsLoading,
    refresh: refreshStats
  } = usePlatformStats()
  const [selectedStoryUser, setSelectedStoryUser] = useState<string | null>(null)
  
  // Log loading states for debugging
  useEffect(() => {
    if (import.meta.env.DEV) {
      console.log('[Home] States:', { 
        authLoading,
        profileLoading,
        postsLoading, 
        trendingLoading, 
        statsLoading,
        user: !!user,
        authError,
        needsOnboarding
      })
    }
  }, [authLoading, profileLoading, postsLoading, trendingLoading, statsLoading, user, authError, needsOnboarding])

  // Use LoadingWithTimeout for auth loading with automatic timeout
  if (authLoading) {
    return (
      <LoadingWithTimeout
        loading={authLoading}
        error={authError}
        timeoutMs={15000}
        onRetry={() => window.location.reload()}
        loadingMessage="Loading your experience..."
        size="lg"
      />
    )
  }

  // Show error state if auth failed
  if (authError) {
    return (
      <LoadingWithTimeout
        loading={false}
        error={authError}
        onRetry={() => window.location.reload()}
        size="lg"
      />
    )
  }

  // CRITICAL: Redirect logged-out users to Auth page
  if (!user) {
    return <Navigate to="/login" replace />
  }

  // Wait for profile to load before checking onboarding
  if (profileLoading) {
    return (
      <LoadingWithTimeout
        loading={profileLoading}
        timeoutMs={10000}
        onRetry={() => window.location.reload()}
        loadingMessage="Setting up your profile..."
        size="lg"
      />
    )
  }

  // Redirect users who need onboarding
  if (needsOnboarding) {
    return <Navigate to="/onboarding" replace />
  }

  const posts = rawPosts.map(post => ({
    id: post.id,
    user_id: post.user_id,
    user_name: post.profiles?.display_name || 'Unknown User',
    user_avatar: post.profiles?.avatar_url || null,
    user_username: post.profiles?.username || 'unknown',
    type: post.type as 'text' | 'image' | 'video' | 'product_review' | 'status_update' | 'purchase_share',
    content: post.content || '',
    description: '',
    image_urls: post.images || [],
    video_url: post.videos?.[0] || undefined,
    price: null,
    sale_type: null,
    auction_end_date: null,
    current_bid: null,
    min_bid: null,
    is_available: true,
    stock_quantity: null,
    tags: post.tags || [],
    category_path: [],
    material: null,
    condition: null,
    shipping_cost: null,
    estimated_delivery: null,
    likes_count: post.likes_count || 0,
    comments_count: post.comments_count || 0,
    shares_count: 0,
    created_at: post.created_at,
    taggedProducts: [] as { id: string; title: string }[],
  }))

  // Stats cards configuration with real data
  const statsCards = [
    { 
      icon: Package, 
      label: 'Products', 
      value: totalProducts,
      color: 'text-blue-500',
      href: '/explore'
    },
    { 
      icon: Users, 
      label: 'Sellers', 
      value: totalSellers,
      color: 'text-green-500',
      href: '/sellers'
    },
    { 
      icon: Gavel, 
      label: 'Live Auctions', 
      value: activeAuctions,
      color: 'text-orange-500',
      href: '/auctions'
    },
    { 
      icon: Clock, 
      label: 'Sales Today', 
      value: purchasesLast24h,
      color: 'text-purple-500',
      href: '/trending'
    },
  ]

  return (
    <div className="w-full space-y-8 p-4 sm:p-6 lg:p-8" role="main" aria-label="Home page">
      <SEO 
        title="Home" 
        description="Discover unique products, connect with sellers, and explore your personalized feed on our social commerce platform."
      />

      {/* Stories Bar - only shown when logged in and there are stories */}
      {user && (
        <>
          <StoriesBar onStoryClick={setSelectedStoryUser} />
          {selectedStoryUser && (
            <StoryViewer
              userId={selectedStoryUser}
              onClose={() => setSelectedStoryUser(null)}
              currentUserId={user?.id}
            />
          )}
        </>
      )}

      {/* Hero Section */}
      <Card className="bg-gradient-to-br from-primary/5 via-background to-primary/10 border-primary/20 overflow-hidden">
        <CardContent className="py-10 sm:py-14 relative">
          <div className="text-center space-y-5 relative z-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full text-base text-primary font-medium">
              <Sparkles className="h-5 w-5" />
              Welcome to Bor
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight">
              Your Marketplace for
              <span className="text-primary"> Unique Items</span>
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto">
              Discover handcrafted products, connect with artisan sellers, and find one-of-a-kind treasures.
            </p>
            <div className="flex flex-wrap justify-center gap-4 pt-4">
              <Button asChild size="lg" className="h-12 px-8 text-lg">
                <Link to="/explore">
                  <ShoppingBag className="h-5 w-5 mr-2" />
                  Explore Products
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-12 px-8 text-lg">
                <Link to="/feed">
                  View Feed
                </Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Platform Stats - Real Data */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        {statsCards.map((stat) => (
          <Link key={stat.label} to={stat.href}>
            <Card className="text-center p-5 sm:p-6 hover:shadow-lg transition-shadow cursor-pointer group">
              <stat.icon className={`h-10 w-10 mx-auto mb-3 ${stat.color} group-hover:scale-110 transition-transform`} />
              {statsLoading ? (
                <Skeleton className="h-10 w-20 mx-auto mb-2" />
              ) : (
                <p className="text-3xl sm:text-4xl font-bold">
                  {stat.value.toLocaleString()}
                </p>
              )}
              <p className="text-base text-muted-foreground mt-1">{stat.label}</p>
            </Card>
          </Link>
        ))}
      </div>

      {/* Refresh Stats Button (for demo/debugging) */}
      {import.meta.env.DEV && (
        <div className="flex justify-center">
          <Button variant="ghost" size="sm" onClick={refreshStats} className="text-xs">
            <RefreshCw className="h-3 w-3 mr-1" />
            Refresh Stats
          </Button>
        </div>
      )}

      {/* Recent Posts - only for logged in users */}
      {user && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <CardTitle className="text-xl">Recent Posts</CardTitle>
            <Button variant="ghost" asChild className="text-base">
              <Link to="/feed">
                View All
                <ArrowRight className="h-5 w-5 ml-2" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <LoadingWithTimeout
              loading={postsLoading}
              error={postsError}
              timeoutMs={10000}
              onRetry={() => window.location.reload()}
              loadingMessage="Loading posts..."
              size="sm"
            >
              {posts.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <p className="text-base">No posts yet. Follow some users to see their posts!</p>
                  <Button asChild variant="link" className="mt-3 text-base">
                    <Link to="/explore">Explore Users</Link>
                  </Button>
                </div>
              ) : (
                <div className="space-y-5">
                  {posts.slice(0, 5).map(post => (
                    <PostCard key={post.id} post={post} />
                  ))}
                </div>
              )}
            </LoadingWithTimeout>
          </CardContent>
        </Card>
      )}

      {/* Trending Products Section */}
      {!trendingLoading && trendingProducts.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <CardTitle className="flex items-center gap-2 text-xl">
              <TrendingUp className="h-6 w-6 text-primary" />
              Trending Products
            </CardTitle>
            <Button variant="ghost" asChild className="text-base">
              <Link to="/explore">
                View All
                <ArrowRight className="h-5 w-5 ml-2" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {trendingProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  id={product.id}
                  title={product.title || 'Product'}
                  price={0}
                  image={product.image || '/placeholder.svg'}
                  rating={4.5}
                  reviews={10}
                  type="Product"
                  seller="Trending Seller"
                  sellerId=""
                />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Live Auctions Preview */}
      {activeAuctions > 0 && (
        <Card className="border-orange-200 dark:border-orange-900">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="flex items-center gap-2">
              <Gavel className="h-5 w-5 text-orange-500" />
              Live Auctions
            </CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/auctions">
                View All ({activeAuctions})
                <ArrowRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-center py-4">
              {activeAuctions} auctions ending soon. Don't miss out!
            </p>
            <div className="flex justify-center">
              <Button asChild variant="outline">
                <Link to="/auctions">
                  <Gavel className="h-4 w-4 mr-2" />
                  Browse Auctions
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default Home
