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
import { SEO } from '@/components/SEO';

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
    <div className="max-w-4xl mx-auto" role="main" aria-label="Home page">
      <SEO 
        title="Home" 
        description="Discover unique products, connect with sellers, and explore your personalized feed on our social commerce platform."
      />
      <StoriesBar onStoryClick={setSelectedStoryUser} />
      {selectedStoryUser && (
        <StoryViewer
          userId={selectedStoryUser}
          onClose={() => setSelectedStoryUser(null)}
          currentUserId={user?.id}
        />
      )}
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Welcome to Bor</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Your marketplace for unique items and artisan products.</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Posts</CardTitle>
          </CardHeader>
          <CardContent>
            {loading && <p>Loading posts...</p>}
            {error && <p>Error loading posts: {error}</p>}
            {posts.length === 0 && !loading && <p>No posts yet.</p>}
            <div className="space-y-4">
              {posts.map(post => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Trending Products Section */}
        {!trendingLoading && trendingProducts.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Trending Products</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {trendingProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    title={product.title || 'Product'}
                    price={0} // Would need to fetch actual price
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
      </div>
    </div>
  );
};

export default Home;
