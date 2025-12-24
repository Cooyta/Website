import { usePosts } from '@/hooks/usePosts';
import { useTrendingContent } from '@/hooks/useRecommendations';
import { PostCard } from '@/components/PostCard';
import { ProductCard } from '@/components/ProductCard';
import { StoriesBar } from '@/components/StoriesBar';
import { StoryViewer } from '@/components/StoryViewer';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { SEO } from '@/components/SEO';
import { Link } from 'react-router-dom';
import { ShoppingBag, TrendingUp, Users, ArrowRight, Sparkles } from 'lucide-react';

const Home = () => {
  const { user, loading: authLoading } = useAuth();
  const { posts: rawPosts, loading, error } = usePosts(undefined, 20, user?.id);
  const { items: trendingProducts, loading: trendingLoading } = useTrendingContent('products', 6);
  const [selectedStoryUser, setSelectedStoryUser] = useState<string | null>(null);

  if (authLoading) {
    return <LoadingSpinner />;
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
  }));

  return (
    <div className="w-full space-y-6" role="main" aria-label="Home page">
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
      <Card className="bg-gradient-to-br from-primary/5 via-background to-primary/10 border-primary/20">
        <CardContent className="py-8 sm:py-12">
          <div className="text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 rounded-full text-sm text-primary">
              <Sparkles className="h-4 w-4" />
              Welcome to Bor
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Your Marketplace for
              <span className="text-primary"> Unique Items</span>
            </h1>
            <p className="text-muted-foreground max-w-lg mx-auto">
              Discover handcrafted products, connect with artisan sellers, and find one-of-a-kind treasures.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Button asChild size="lg">
                <Link to="/explore">
                  <ShoppingBag className="h-5 w-5 mr-2" />
                  Explore Products
                </Link>
              </Button>
              {!user && (
                <Button asChild variant="outline" size="lg">
                  <Link to="/login">
                    Join Community
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats / Features */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: ShoppingBag, label: 'Products', value: '10K+', color: 'text-blue-500' },
          { icon: Users, label: 'Sellers', value: '500+', color: 'text-green-500' },
          { icon: TrendingUp, label: 'Active Auctions', value: '200+', color: 'text-orange-500' },
          { icon: Sparkles, label: 'Categories', value: '50+', color: 'text-purple-500' },
        ].map((stat) => (
          <Card key={stat.label} className="text-center p-4">
            <stat.icon className={`h-8 w-8 mx-auto mb-2 ${stat.color}`} />
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-sm text-muted-foreground">{stat.label}</p>
          </Card>
        ))}
      </div>

      {/* Recent Posts - only for logged in users */}
      {user && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Posts</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/feed">
                View All
                <ArrowRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {loading && (
              <div className="flex justify-center py-8">
                <LoadingSpinner />
              </div>
            )}
            {error && (
              <p className="text-center py-4 text-destructive">
                Error loading posts: {error}
              </p>
            )}
            {posts.length === 0 && !loading && (
              <div className="text-center py-8 text-muted-foreground">
                <p>No posts yet. Follow some users to see their posts!</p>
                <Button asChild variant="link" className="mt-2">
                  <Link to="/explore">Explore Users</Link>
                </Button>
              </div>
            )}
            <div className="space-y-4">
              {posts.slice(0, 5).map(post => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Trending Products Section */}
      {!trendingLoading && trendingProducts.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Trending Products
            </CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/explore">
                View All
                <ArrowRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {trendingProducts.map((product) => (
                <ProductCard
                  key={product.id}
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

      {/* Call to Action for logged out users */}
      {!user && (
        <Card className="bg-primary text-primary-foreground">
          <CardContent className="py-8 text-center">
            <h2 className="text-2xl font-bold mb-2">Ready to Start Selling?</h2>
            <p className="mb-4 opacity-90">
              Join thousands of sellers and reach buyers worldwide.
            </p>
            <Button asChild variant="secondary" size="lg">
              <Link to="/login">Get Started Free</Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Home;
