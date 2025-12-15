import { usePosts } from '@/hooks/usePosts';
import { useTrendingContent } from '@/hooks/useRecommendations';
import { PostCard } from '@/components/PostCard';
import { ProductCard } from '@/components/ProductCard';

const Home = () => {
  const { posts: rawPosts, loading, error } = usePosts();
  const { items: trendingProducts, loading: trendingLoading } = useTrendingContent('products', 6);

  const posts = rawPosts.map(post => ({
    id: post.id,
    user_id: post.user_id,
    user_name: post.profiles?.display_name || 'Unknown User',
    user_avatar: post.profiles?.avatar_url || null,
    user_username: post.profiles?.username || 'unknown',
    type: post.type,
    content: post.content || '',
    description: '',
    image_urls: post.images || [],
    video_url: post.video_url,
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
    likes_count: post.likeCount || 0,
    comments_count: post.commentCount || 0,
    shares_count: 0,
    created_at: post.created_at,
  }));

  return (
    <div className="flex-1 min-h-screen bg-background" role="main" aria-label="Home page">
      <div className="px-4 py-6">
        <h1 className="text-2xl font-bold mb-4">Welcome to Findora</h1>
        <p className="text-muted-foreground mb-6">Your marketplace for unique items and artisan products.</p>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Recent Posts</h2>
          {loading && <p>Loading posts...</p>}
          {error && <p>Error loading posts: {error}</p>}
          {posts.length === 0 && !loading && <p>No posts yet.</p>}
          {posts.map(post => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>

        {/* Trending Products Section */}
        {!trendingLoading && trendingProducts.length > 0 && (
          <div className="mt-12">
            <h2 className="text-xl font-semibold mb-4">Trending Products</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {trendingProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  id={product.id}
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
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
