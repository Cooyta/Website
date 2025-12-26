import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Heart, MessageCircle, UserPlus, UserCheck, MapPin, Star, Calendar, Package, Gavel, DollarSign, Tag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { PostCard, Post } from '@/components/PostCard';
import { useUser } from '@/contexts/UserContext';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/supabase/types';
import { toast } from 'sonner';
import { ScrollArea } from '@/components/ui/scroll-area';

interface SellerProfile {
  id: string;
  profile_id: string;
  seller_type: 'independent_artisan' | 'professional_brand' | 'hybrid_seller' | 'reseller';
  category_path: string[];
  subcategory_name: string;
  business_name?: string;
  description?: string;
  rating: number;
  total_sales: number;
  response_time?: string;
  verified: boolean;
  profile?: {
    username: string;
    display_name?: string;
    avatar_url?: string;
    bio?: string;
    location?: string;
  };
}

const SellerProfile = () => {
  const { id } = useParams<{ id: string }>();
  const { isFollowing, toggleFollow } = useUser();
  const [profile, setProfile] = useState<SellerProfile | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'fixed_price' | 'auction' | 'representation' | 'service'>('all');

  useEffect(() => {
    if (id) {
      loadProfile();
      loadPosts();
    }
  }, [id, loadProfile, loadPosts]);

  const loadProfile = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, username, display_name, avatar_url, bio, location, seller_verified, seller_rating, seller_level')
        .eq('id', id)
        .single();

      if (error) throw error;
      if (data) {
        setProfile({
          ...data,
          profile: data.profile as unknown,
        });
      }
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Error loading profile:', error);
      }
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, [id, setProfile, setLoading]);

  const loadPosts = useCallback(async () => {
    if (!id) return;

    try {
      const { data, error } = await supabase
        .from('posts')
        .select(`
          *,
          profile:profiles(username, display_name, avatar_url)
        `)
        .eq('user_id', id)
        .order('created_at', { ascending: false });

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
          description: post.content || '',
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
          likes_count: post.likes_count || 0,
          comments_count: post.comments_count || 0,
          shares_count: post.shares_count || 0,
          created_at: post.created_at,
        }));

        setPosts(formattedPosts);
      }
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Error loading posts:', error);
      }
      toast.error('Failed to load posts');
    }
  }, [id, setPosts]);

  const filteredPosts = posts.filter(post => {
    if (activeTab === 'all') return true;
    return post.sale_type === activeTab;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="p-12 text-center">
          <p className="text-muted-foreground">Profile not found</p>
          <Button asChild className="mt-4">
            <Link to="/artisans">Browse Artisans</Link>
          </Button>
        </Card>
      </div>
    );
  }

  const sellerTypeLabels = {
    independent_artisan: 'Independent Artisan',
    professional_brand: 'Professional Brand',
    hybrid_seller: 'Hybrid Seller',
    reseller: 'Reseller',
  };

  return (
    <div className="min-h-screen bg-background pt-20">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile Header */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-6">
              <Avatar className="h-24 w-24 md:h-32 md:w-32">
                <AvatarImage src={profile.profile?.avatar_url} alt={profile.profile?.display_name || profile.profile?.username} />
                <AvatarFallback className="text-2xl">
                  {(profile.profile?.display_name || profile.profile?.username || 'U')[0]}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <h1 className="text-2xl font-bold">{profile.profile?.display_name || profile.profile?.username}</h1>
                      {profile.verified && (
                        <Badge variant="secondary" className="bg-blue-500/10 text-blue-500">
                          Verified
                        </Badge>
                      )}
                    </div>
                    {profile.business_name && (
                      <p className="text-muted-foreground">{profile.business_name}</p>
                    )}
                    <div className="flex items-center gap-4 mt-2">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-semibold">{profile.rating.toFixed(1)}</span>
                        <span className="text-sm text-muted-foreground">({profile.total_sales} sales)</span>
                      </div>
                      {profile.response_time && (
                        <span className="text-sm text-muted-foreground">
                          Responds in {profile.response_time}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => toggleFollow(profile.profile_id)}
                      variant={isFollowing(profile.profile_id) ? "secondary" : "default"}
                    >
                      {isFollowing(profile.profile_id) ? (
                        <>
                          <UserCheck className="h-4 w-4 mr-1" />
                          Following
                        </>
                      ) : (
                        <>
                          <UserPlus className="h-4 w-4 mr-1" />
                          Follow
                        </>
                      )}
                    </Button>
                    <Button variant="outline">
                      <MessageCircle className="h-4 w-4 mr-1" />
                      Message
                    </Button>
                  </div>
                </div>

                {profile.profile?.bio && (
                  <p className="text-sm">{profile.profile.bio}</p>
                )}

                {profile.description && (
                  <p className="text-sm text-muted-foreground">{profile.description}</p>
                )}

                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline">
                    {sellerTypeLabels[profile.seller_type]}
                  </Badge>
                  {profile.category_path && profile.category_path.length > 0 && (
                    <Badge variant="outline">
                      {profile.category_path.join(' / ')}
                    </Badge>
                  )}
                  {profile.profile?.location && (
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <MapPin className="h-3 w-3" />
                      {profile.profile.location}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Posts Section */}
        <Card>
          <CardHeader>
            <CardTitle>Products & Posts</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "all" | "fixed_price" | "auction" | "service" | "representation")}>
              <TabsList className="mb-4">
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="fixed_price">
                  <DollarSign className="h-4 w-4 mr-1" />
                  Fixed Price
                </TabsTrigger>
                <TabsTrigger value="auction">
                  <Gavel className="h-4 w-4 mr-1" />
                  Auctions
                </TabsTrigger>
                <TabsTrigger value="representation">
                  <Tag className="h-4 w-4 mr-1" />
                  Custom Orders
                </TabsTrigger>
                <TabsTrigger value="service">
                  <Tag className="h-4 w-4 mr-1" />
                  Services
                </TabsTrigger>
              </TabsList>

              <TabsContent value={activeTab}>
                {filteredPosts.length === 0 ? (
                  <div className="text-center py-12">
                    <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">No posts available</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredPosts.map((post) => (
                      <PostCard key={post.id} post={post} />
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SellerProfile;

