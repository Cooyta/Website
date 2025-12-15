import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Hash, TrendingUp, Sparkles, Grid3x3, List } from 'lucide-react';
import { PostCard, Post } from '@/components/PostCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/EmptyState';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/supabase/types';
import { toast } from 'sonner';
import { Tables } from '@/supabase/types';

const Explore = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const tag = searchParams.get('tag');
  const [posts, setPosts] = useState<Post[]>([]);
  const [trendingTags, setTrendingTags] = useState<string[]>([]);
  const [trendingPosts, setTrendingPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadTrendingData();
    if (tag) {
      loadPostsByTag(tag);
    } else {
      loadTrendingPosts();
    }
  }, [tag]);

  const loadTrendingData = async () => {
    try {
      // Load trending tags
      const { data: postsData } = await supabase
        .from('posts')
        .select('tags')
        .neq('tags', null);

      if (postsData) {
        const tagCounts: Record<string, number> = {};
        postsData.forEach(post => {
          if (post.tags && Array.isArray(post.tags)) {
            post.tags.forEach((tag: string) => {
              tagCounts[tag] = (tagCounts[tag] || 0) + 1;
            });
          }
        });

        const sortedTags = Object.entries(tagCounts)
          .sort(([, a], [, b]) => b - a)
          .slice(0, 20)
          .map(([tag]) => tag);

        setTrendingTags(sortedTags);
      }
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Error loading trending data:', error);
      }
      setError('Failed to load trending data');
    }
  };

  const loadPostsByTag = async (tagName: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('posts')
        .select(`
          *,
          profiles!posts_account_id_fkey(username, display_name, avatar_url),
          post_likes (id),
          post_comments (id)
        `)
        .contains('tags', [tagName])
        .eq('visibility', 'public')
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;

      if (data) {
        const formattedPosts: Post[] = data.map((post: Database['public']['Tables']['posts']['Row']) => ({
          id: post.id,
          user_id: post.user_id,
          user_name: post.profiles?.display_name || post.profiles?.username,
          user_avatar: post.profiles?.avatar_url,
          user_username: post.profiles?.username,
          type: post.type,
          content: post.content || '',
          description: '',
          image_urls: post.image_urls || [],
          video_url: post.video_url,
          price: post.price,
          sale_type: post.sale_type,
          auction_end_date: post.auction_end_date,
          current_bid: post.current_bid,
          min_bid: post.min_bid,
          is_available: post.is_available,
          stock_quantity: post.stock_quantity,
          tags: post.tags || [],
          category_path: post.category_path || [],
          material: post.material,
          condition: post.condition,
          shipping_cost: post.shipping_cost,
          estimated_delivery: post.estimated_delivery,
          likes_count: post.post_likes?.length || 0,
          comments_count: post.post_comments?.length || 0,
          shares_count: 0,
          created_at: post.created_at,
        }));
        setPosts(formattedPosts);
      }
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Error loading posts by tag:', error);
      }
      setError('Failed to load posts');
      toast.error('Failed to load posts');
    } finally {
      setLoading(false);
    }
  };

  const loadTrendingPosts = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('posts')
        .select(`
          *,
          profiles!posts_account_id_fkey(username, display_name, avatar_url),
          post_likes (id),
          post_comments (id)
        `)
        .eq('visibility', 'public')
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;

      if (data) {
        const formattedPosts: Post[] = data.map((post: Database['public']['Tables']['posts']['Row']) => ({
          id: post.id,
          user_id: post.user_id,
          user_name: post.profiles?.display_name || post.profiles?.username,
          user_avatar: post.profiles?.avatar_url,
          user_username: post.profiles?.username,
          type: post.type,
          content: post.content || '',
          description: '',
          image_urls: post.image_urls || [],
          video_url: post.video_url,
          price: post.price,
          sale_type: post.sale_type,
          auction_end_date: post.auction_end_date,
          current_bid: post.current_bid,
          min_bid: post.min_bid,
          is_available: post.is_available,
          stock_quantity: post.stock_quantity,
          tags: post.tags || [],
          category_path: post.category_path || [],
          material: post.material,
          condition: post.condition,
          shipping_cost: post.shipping_cost,
          estimated_delivery: post.estimated_delivery,
          likes_count: post.post_likes?.length || 0,
          comments_count: post.post_comments?.length || 0,
          shares_count: 0,
          created_at: post.created_at,
        }));
        setPosts(formattedPosts);
        setTrendingPosts(formattedPosts);
      }
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Error loading trending posts:', error);
      }
      setError('Failed to load posts');
      toast.error('Failed to load posts');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Sparkles className="h-8 w-8" />
            Explore
          </h1>
          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('grid')}
            >
              <Grid3x3 className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('list')}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Trending Tags */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Trending Tags
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {trendingTags.map((tagName) => (
                <Link
                  key={tagName}
                  to={`/explore?tag=${encodeURIComponent(tagName)}`}
                >
                  <Badge
                    variant={tag === tagName ? 'default' : 'secondary'}
                    className="cursor-pointer hover:bg-primary/20"
                  >
                    <Hash className="h-3 w-3 mr-1" />
                    {tagName}
                  </Badge>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Main Content */}
            {tag && (
              <div className="mb-6">
                <h2 className="text-2xl font-semibold mb-2">
                  Posts tagged with <span className="text-primary">#{tag}</span>
                </h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSearchParams({});
                    loadTrendingPosts();
                  }}
                >
                  Clear filter
                </Button>
              </div>
            )}

            {loading ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : error ? (
              <EmptyState variant="error" />
            ) : posts.length === 0 ? (
              <Card className="p-12 text-center">
                <p className="text-muted-foreground">No posts found</p>
              </Card>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {posts.map((post) => (
                  <Link key={post.id} to={`/post/${post.id}`}>
                    <PostCard post={post} />
                  </Link>
                ))}
              </div>
            ) : (
              <div className="space-y-6">
                {posts.map((post) => (
                  <Link key={post.id} to={`/post/${post.id}`}>
                    <PostCard post={post} />
                  </Link>
                ))}
              </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default Explore;

