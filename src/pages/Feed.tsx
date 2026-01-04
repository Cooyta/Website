import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { PostCard, Post } from '@/components/PostCard';
import { ProductCard } from '@/components/ProductCard';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/EmptyState';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Loader2, Sparkles, TrendingUp, Users } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useProducts } from '@/hooks/useProducts';
import { usePersonalizedFeed, FeedPost } from '@/hooks/usePersonalizedFeed';
import { Database } from '@/supabase/types';
import { logger } from '@/lib/logger';
import { RealtimeChannel } from '@supabase/supabase-js';

const Feed = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [activeTab, setActiveTab] = useState<'global' | 'following' | 'forYou'>('global');
  const [error, setError] = useState<string | null>(null);
  const [loadingTimeout, setLoadingTimeout] = useState(false);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const { products: recommendedProducts, loading: productsLoading } = useProducts(undefined, 6);

  // Add loading timeout to prevent infinite loading
  useEffect(() => {
    if (!loading) {
      setLoadingTimeout(false);
      return;
    }
    
    const timeout = setTimeout(() => {
      if (loading) {
        setLoadingTimeout(true);
        setLoading(false);
        setError('Loading took too long. Please try again.');
      }
    }, 15000); // 15 second timeout
    
    return () => clearTimeout(timeout);
  }, [loading]);

  const loadPosts = useCallback(async () => {
    try {
        let query = supabase
          .from('posts')
          .select(`
            *,
            profiles(username, display_name, avatar_url)
          `)
          .order('created_at', { ascending: false })
          .limit(20);

       if (activeTab === 'following' && user) {
          // Get followed users
          const { data: follows } = await supabase
            .from('follows')
            .select('following_id')
            .eq('follower_id', user.id);

          const followedIds = follows?.map(f => f.following_id) || [];
          if (followedIds.length > 0) {
            query = query.in('user_id', followedIds);
          } else {
            // No follows, return empty
            setPosts([]);
            setHasMore(false);
            setLoading(false);
            return;
          }
        }

        const { data, error } = await query;

        if (error) {
          console.warn('Error loading posts:', error);
          setPosts([]);
          setLoading(false);
          return;
        }

        if (data) {
        // Define the shape of posts from the query
        interface PostData {
          id: string;
          user_id: string;
          content: string | null;
          images: string[];
          videos?: string[];
          type: string;
          tags?: string[];
          created_at: string;
          profiles?: {
            username: string;
            display_name: string | null;
            avatar_url: string | null;
          };
        }

        const formattedPosts: Post[] = (data as PostData[]).map((post) => ({
            id: post.id,
            user_id: post.user_id,
            user_name: post.profiles?.display_name || 'Unknown User',
            user_avatar: post.profiles?.avatar_url || null,
            user_username: post.profiles?.username || 'unknown',
           type: post.type,
           content: post.content || '',
           description: '',
           image_urls: post.images || [],
            video_url: post.videos?.[0] || undefined,
            tags: post.tags || [],
            likes_count: 0,
            comments_count: 0,
            shares_count: 0,
           created_at: post.created_at,
         }));
        setPosts(formattedPosts);
        setHasMore(data.length === 20);
      }
    } catch (err) {
      if (import.meta.env.DEV) {
        console.error("Error loading posts:", err);
      }
      setError('Failed to load feed');
      toast.error('Failed to load feed');
    } finally {
      setLoading(false);
    }
  }, [activeTab, user]);

  const loadMorePosts = useCallback(async () => {
    if (loadingMore || !hasMore) return;

    setLoadingMore(true);
    try {
      let query = supabase
        .from('posts')
        .select(`
          *,
          profiles(username, display_name, avatar_url),
          (select count(*) from post_likes where post_id = posts.id) as likes_count,
          (select count(*) from comments where post_id = posts.id) as comments_count,
          (select count(*) from post_shares where post_id = posts.id) as shares_count
        `)
        .eq('visibility', 'public')
        .order('(select count(*) from post_likes where post_id = posts.id) + (select count(*) from comments where post_id = posts.id) * 2 + (select count(*) from post_shares where post_id = posts.id) * 3', { ascending: false })
        .order('created_at', { ascending: false })
        .range(posts.length, posts.length + 19);

      if (activeTab === 'following' && user) {
        // Get followed users
        const { data: follows } = await supabase
          .from('follows')
          .select('following_id')
          .eq('follower_id', user.id);

        const followedIds = follows?.map(f => f.following_id) || [];
        if (followedIds.length > 0) {
          query = query.in('user_id', followedIds);
        } else {
          setHasMore(false);
          setLoadingMore(false);
          return;
        }
      }

      const { data, error } = await query;

      if (error) throw error;

      if (data && data.length > 0) {
        // Define the shape of posts from the query
        interface PostDataWithCounts {
          id: string;
          user_id: string;
          content: string | null;
          images: string[];
          videos?: string[];
          type: string;
          tags?: string[];
          created_at: string;
          likes_count?: number;
          comments_count?: number;
          shares_count?: number;
          profiles?: {
            username: string;
            display_name: string | null;
            avatar_url: string | null;
          };
        }

        const formattedPosts: Post[] = (data as PostDataWithCounts[]).map((post) => ({
            id: post.id,
            user_id: post.user_id,
            user_name: post.profiles?.display_name || 'Unknown User',
            user_avatar: post.profiles?.avatar_url || null,
            user_username: post.profiles?.username || 'unknown',
    type: 'text',
            content: post.content || '',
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
            shares_count: post.shares_count || 0,
            created_at: post.created_at,
          }));
        setPosts(prev => [...prev, ...formattedPosts]);
        setHasMore(data.length === 20);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      logger.error('Error loading more posts', error);
      toast.error('Failed to load more posts');
    } finally {
      setLoadingMore(false);
    }
  }, [posts.length, activeTab, user, loadingMore, hasMore]);

  // Initial load and reload when tab changes
  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingMore) {
          loadMorePosts();
        }
      },
      { threshold: 1.0 }
    );

    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }

    return () => observer.disconnect();
  }, [hasMore, loadingMore, loadMorePosts]);

  // Real-time subscription for new posts
  useEffect(() => {
    let subscription: RealtimeChannel | undefined;

    const setupRealtime = async () => {
      subscription = supabase
        .channel('feed-posts')
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'posts',
            filter: activeTab === 'global' ? undefined : undefined, // For following, would need complex filter
          },
          async (payload) => {
            const newPost = payload.new as Database['public']['Tables']['posts']['Row'];

            // Check if post is public
            if (newPost.visibility !== 'public') return;

            // For following tab, check if from followed user
            if (activeTab === 'following' && user) {
              const { data: follows } = await supabase
                .from('follows')
                .select('following_id')
                .eq('follower_id', user.id);

              const followedIds = follows?.map(f => f.following_id) || [];
              if (!followedIds.includes(newPost.user_id)) return;
            }

            // Format the new post
            const formattedPost: Post = {
              id: newPost.id,
              user_id: newPost.user_id,
              user_name: 'Unknown User', // Would need to fetch profile
              user_avatar: null,
              user_username: 'unknown',
              type: newPost.type as unknown,
              content: newPost.content || '',
              image_urls: newPost.images || [],
              price: null,
              sale_type: null,
              auction_end_date: null,
              current_bid: null,
              min_bid: null,
              is_available: true,
              stock_quantity: null,
              tags: newPost.tags || [],
              category_path: [],
              material: null,
              condition: null,
              shipping_cost: null,
              estimated_delivery: null,
              likes_count: 0, // New posts start with 0
              comments_count: 0,
              shares_count: 0,
              created_at: newPost.created_at,
            };

            // Add to the top of posts
            setPosts(prev => [formattedPost, ...prev]);
          }
        )
        .subscribe();
    };

    setupRealtime();

    return () => {
      if (subscription) {
        supabase.removeChannel(subscription);
      }
    };
  }, [activeTab, user]);

  if (loading) {
    // Show skeletons for posts with timeout detection
    return (
      <div className="w-full space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Feed</h1>
          <Link to="/explore" className="text-primary hover:underline">
            Explore
          </Link>
        </div>
        <div className="space-y-6">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="p-6 bg-card rounded-lg shadow flex gap-4 animate-pulse">
              <div className="h-12 w-12 rounded-full bg-muted" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-1/2 bg-muted rounded" />
                <div className="h-3 w-3/4 bg-muted rounded" />
                <div className="h-3 w-1/3 bg-muted rounded" />
              </div>
            </div>
          ))}
        </div>
        {loadingTimeout && (
          <Card className="p-6 text-center">
            <p className="text-muted-foreground mb-4">Loading is taking longer than expected</p>
            <Button onClick={() => window.location.reload()} variant="outline">
              Refresh Page
            </Button>
          </Card>
        )}
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Feed</h1>
          <Link to="/explore" className="text-primary hover:underline">
            Explore
          </Link>
        </div>

        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "following" | "global" | "forYou")}>
          <TabsList>
            <TabsTrigger value="forYou">For You</TabsTrigger>
            <TabsTrigger value="global">Global</TabsTrigger>
            <TabsTrigger value="following">Following</TabsTrigger>
          </TabsList>

          <TabsContent value="forYou">
            <ForYouTabContent />
          </TabsContent>

          <TabsContent value="global">
            {error ? (
              <Card className="p-12 text-center">
                <p className="text-muted-foreground mb-4">Failed to load feed.</p>
                <Button onClick={loadPosts} variant="outline">Retry</Button>
              </Card>
            ) : posts.length === 0 ? (
              <Card className="p-12 text-center">
                <p className="text-muted-foreground">No posts available</p>
              </Card>
            ) : (
              <>
                <div className="space-y-6">
                  {posts.map((post) => (
                    <Link key={post.id} to={`/post/${post.id}`}>
                      <PostCard post={post} />
                    </Link>
                  ))}
                </div>
                <div ref={loadMoreRef} className="flex justify-center py-8">
                  {loadingMore && <Loader2 className="h-6 w-6 animate-spin text-primary" />}
                  {!hasMore && !loadingMore && (
                    <p className="text-muted-foreground">No more posts to load</p>
                  )}
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="following">
            {posts.length === 0 ? (
              <Card className="p-12 text-center">
                <p className="text-muted-foreground">No posts available</p>
              </Card>
            ) : (
              <>
                <div className="space-y-6">
                  {posts.map((post) => (
                    <Link key={post.id} to={`/post/${post.id}`}>
                      <PostCard post={post} />
                    </Link>
                  ))}
                </div>
                  <div ref={loadMoreRef} className="flex justify-center py-8">
                    {loadingMore && <Loader2 className="h-6 w-6 animate-spin text-primary" />}
                    {!hasMore && !loadingMore && (
                      <p className="text-muted-foreground">No more posts to load</p>
                    )}
                  </div>
                </>
              )}
          </TabsContent>
        </Tabs>

        {/* Recommended Products Section */}
         {recommendedProducts.length > 0 && (
           <div className="mt-8">
             <h2 className="text-2xl font-bold mb-4">Recommended Products</h2>
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
               {recommendedProducts.slice(0, 6).map((product) => (
                 <ProductCard
                   key={product.id}
                   id={product.id}
                   title={product.title}
                   price={product.price}
                   image={product.images?.[0] || '/placeholder.svg'}
                   rating={4.5}
                   reviews={10}
                   type={product.type || 'Product'}
                    seller={product.seller?.name || product.seller?.username}
                   sellerId={product.seller_id}
                   category={product.category_id ? 'Category' : undefined}
                   saleType={product.type === 'auction' ? 'bidding' : 'selling'}
                   auctionEndDate={product.type === 'auction' ? product.auction_end : undefined}


                   inStock={product.is_available && (product.stock_quantity || 0) > 0}

                 />
               ))}
             </div>
           </div>
        )}
    </div>
  );
  };

const ForYouTabContent = () => {
  const {
    posts,
    loading,
    loadingMore,
    hasMore,
    error,
    refresh,
    loadMore
  } = usePersonalizedFeed({ feedType: 'for_you', limit: 20 });
  const loadMoreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingMore) {
          loadMore();
        }
      },
      { threshold: 1.0 }
    );
    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }
    return () => observer.disconnect();
  }, [hasMore, loadingMore, loadMore]);

  if (loading) {
    return (
      <div className="space-y-6">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="p-6 bg-card rounded-lg shadow flex gap-4 animate-pulse">
            <div className="h-12 w-12 rounded-full bg-muted" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-1/2 bg-muted rounded" />
              <div className="h-3 w-3/4 bg-muted rounded" />
              <div className="h-3 w-1/3 bg-muted rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Card className="p-12 text-center">
        <p className="text-muted-foreground mb-4">Error loading personalized feed: {error}</p>
        <Button onClick={refresh} variant="outline">Retry</Button>
      </Card>
    );
  }

  if (posts.length === 0) {
    return (
      <Card className="p-12 text-center">
        <div className="flex flex-col items-center gap-4">
          <Sparkles className="h-12 w-12 text-muted-foreground" />
          <p className="text-muted-foreground">
            No personalized content available yet. Follow some users to see their posts here!
          </p>
        </div>
      </Card>
    );
  }

  const convertToPost = (feedPost: FeedPost): Post => ({
    id: feedPost.post_id,
    user_id: feedPost.user_id,
    user_name: feedPost.author_display_name || feedPost.author_username,
    user_avatar: feedPost.author_avatar_url,
    user_username: feedPost.author_username,
    type: feedPost.type as 'text' | 'image' | 'video' | 'carousel' | 'poll',
    content: feedPost.content || '',
    image_urls: feedPost.images || [],
    video_url: feedPost.videos?.[0] || null,
    likes_count: feedPost.likes_count,
    comments_count: feedPost.comments_count,
    shares_count: 0,
    created_at: feedPost.created_at
  });

  return (
    <div className="space-y-6">
      {posts.map((feedPost) => {
        const post = convertToPost(feedPost);
        return (
          <div key={feedPost.post_id}>
            {feedPost.is_following && (
              <div className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                <Users className="h-3 w-3" />
                From someone you follow
              </div>
            )}
            {feedPost.engagement_score > 50 && !feedPost.is_following && (
              <div className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                Trending post
              </div>
            )}
            <Link to={`/post/${feedPost.post_id}`}>
              <PostCard post={post} />
            </Link>
          </div>
        );
      })}
      <div ref={loadMoreRef} className="flex justify-center py-8">
        {loadingMore && <Loader2 className="h-6 w-6 animate-spin text-primary" />}
        {!hasMore && !loadingMore && posts.length > 0 && (
          <p className="text-muted-foreground">No more posts to load</p>
        )}
      </div>
    </div>
  );
};

export default Feed;

