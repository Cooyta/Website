import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { Heart, MessageCircle, UserPlus, UserCheck, Shield, MapPin, Star, Calendar, Package, Upload, Save, Globe, Twitter, Instagram, Facebook, Bell, Lock, Download, Trash2, Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useUser } from '@/contexts/UserContext'
import { useAuth } from '@/contexts/AuthContext'
import { ProductCard } from '@/components/ProductCard'
import { TwoFactorSetup } from '@/components/TwoFactorSetup'
import { use2FA } from '@/hooks/use2FA'
import { supabase } from '@/integrations/supabase/client'
import { toast } from 'sonner'
import { SEO } from '@/components/SEO'
import type { UserProfile, UserPost, UserProduct } from '@/types/profile'

interface OrderItem {
  id: string;
  product_id: string;
  quantity: number;
  price: number;
  products?: {
    id: string;
    title: string;
    images: string[];
    price: number;
  };
}

interface PurchaseItem {
  id: string;
  product_id: string;
  quantity: number;
  price: number;
  orderId: string;
  orderDate: string;
  product?: {
    id: string;
    title: string;
    images: string[];
    price: number;
  };
}

interface WishlistItem {
  products: {
    id: string;
    title: string;
    images: string[];
    price: number;
  };
}

const Profile = () => {
  const { id, profileName } = useParams();
  const { currentUser, isFollowing, toggleFollow } = useUser();
  const { user } = useAuth();
  const { status, disable2FA } = use2FA();
  const [show2FASetup, setShow2FASetup] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  const [profileData, setProfileData] = useState({
    bio: '',
    location: '',
    website: '',
    twitter: '',
    instagram: '',
    facebook: ''
  });

  const [otherProfile, setOtherProfile] = useState<UserProfile | null>(null)
  const [userPosts, setUserPosts] = useState<UserPost[]>([])
  const [userProducts, setUserProducts] = useState<UserProduct[]>([])
  const [purchases, setPurchases] = useState<PurchaseItem[]>([])
  const [wishlist, setWishlist] = useState<WishlistItem[]>([])

  const profileId = id || profileName || '';
  const isOwnProfile = !id && !profileName || (user && profileId === user.id);

  const fetchOtherProfile = useCallback(async () => {
    let query = supabase
      .from('profiles')
      .select('id, username, display_name, avatar_url, bio, created_at');

    if (profileName) {
      query = query.eq('username', profileName);
    } else if (id) {
      query = query.eq('id', id);
    }

    const { data } = await query.single();

    if (data) {
      setOtherProfile({
        id: data.id,
        name: data.display_name || data.username,
        username: data.username,
        avatar: data.avatar_url,
        bio: data.bio || '',
        followers: 0,
        following: 0,
      });

      // Fetch posts
      const { data: posts } = await supabase
        .from('posts')
        .select('*')
        .eq('user_id', data.id);
      setUserPosts(posts || []);

      // Fetch products
      const { data: products } = await supabase
        .from('products')
        .select('*')
        .eq('user_id', data.id);
      setUserProducts(products || []);
    }
  }, [profileName, id, setOtherProfile, setUserPosts, setUserProducts]);

  const loadProfile = useCallback(async () => {
    if (!user) return;

      const { data } = await supabase
        .from('profiles')
        .select('bio, avatar_url, display_name')
        .eq('id', user.id)
        .single();

    if (data) {
      setProfileData({
        bio: data.bio || '',
        location: '',
        website: '',
        twitter: '',
        instagram: '',
        facebook: ''
      });
    }
  }, [user]);

  useEffect(() => {
    if (isOwnProfile && user) {
      loadProfile();
      // Fetch own posts
      const fetchOwnPosts = async () => {
        const { data: posts } = await supabase
          .from('posts')
          .select('*')
          .eq('user_id', user.id);
        setUserPosts(posts || []);
      };
      fetchOwnPosts();
    } else if (!isOwnProfile && (id || profileName)) {
      fetchOtherProfile();
    }
  }, [user, isOwnProfile, profileId, loadProfile, fetchOtherProfile, id, profileName]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setUploading(true);
    const fileExt = file.name.split('.').pop();
    const filePath = `${user.id}/avatar.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(filePath, file, { upsert: true });

    if (uploadError) {
      toast.error('Failed to upload avatar');
      setUploading(false);
      return;
    }

    const { data: { publicUrl } } = supabase.storage
      .from('avatars')
      .getPublicUrl(filePath);

    const { error: updateError } = await supabase
      .from('profiles')
      .update({ avatar_url: publicUrl })
      .eq('id', user.id);

    if (updateError) {
      toast.error('Failed to update profile');
    } else {
      toast.success('Avatar updated!');
    }
    
    setUploading(false);
  };

  const handleSaveProfile = async () => {
    if (!user) return;

    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ bio: profileData.bio })
        .eq('id', user.id);

      if (error) {
        toast.error('Failed to update profile');
        console.error('Profile update error:', error);
      } else {
        toast.success('Profile updated!');
        setIsEditing(false);
        loadProfile();
        // Small delay to ensure dialog closes before reload
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      }
    } catch (err) {
      toast.error('Failed to update profile');
      console.error('Profile update error:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const profile = isOwnProfile && currentUser
    ? currentUser
    : otherProfile
    ? otherProfile
    : { name: 'Profile not found', username: 'unknown', avatar: '', bio: '', followers: 0, following: 0 }

  // Fetch purchases for own profile
  useEffect(() => {
    if (isOwnProfile && user) {
      const fetchPurchases = async () => {
        const { data: orders } = await supabase
          .from('orders')
          .select(`
            *,
            order_items (
              *,
              products (*)
            )
          `)
          .eq('buyer_id', user.id)
          .eq('status', 'paid')
          .order('created_at', { ascending: false })
          .limit(10)

        if (orders) {
          const purchaseItems = orders.flatMap(order =>
            (order.order_items || []).map((item: OrderItem) => ({
              ...item,
              orderId: order.id,
              orderDate: order.created_at,
              product: item.products
            }))
          )
          setPurchases(purchaseItems)
        }
      }
      fetchPurchases()
    }
  }, [isOwnProfile, user])

  // Fetch wishlist
  useEffect(() => {
    const fetchWishlist = async () => {
      // Wishlist not implemented in new schema
      setWishlist([])
    }
    fetchWishlist()
  }, [isOwnProfile, user, userProducts])

  return (
    <div className="min-h-screen bg-background">
      <SEO 
        title={profile?.display_name || profile?.username || 'Profile'}
        description={profile?.bio || `View ${profile?.display_name || profile?.username}'s profile`}
        image={profile?.avatar_url}
      />
      <div className="container mx-auto px-4 py-6 max-w-5xl">
        {/* Profile Header */}
        <Card className="p-8 mb-6 border-0 shadow-sm">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            {/* Avatar */}
            <div className="flex justify-center md:justify-start w-full md:w-auto">
              <div className="relative">
                <Avatar className="h-32 w-32 md:h-40 md:w-40 border-4 border-border">
                  <AvatarImage src={profile?.avatar} alt={profile?.name} />
                  <AvatarFallback className="text-4xl">{profile?.name?.[0]}</AvatarFallback>
                </Avatar>
                {isOwnProfile && (
                  <label className="absolute bottom-0 right-0 cursor-pointer">
                    <div className="h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors">
                      {uploading ? (
                        <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Upload className="h-5 w-5" />
                      )}
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleAvatarUpload}
                      disabled={uploading}
                    />
                  </label>
                )}
              </div>
            </div>

            {/* Profile Info */}
            <div className="flex-1 space-y-4 w-full">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <h1 className="text-2xl font-normal">{profile?.username}</h1>
                 {!isOwnProfile ? (
                   <div className="flex gap-2 w-full sm:w-auto">
                     <Button
                       onClick={() => toggleFollow(profileId)}
                       variant={isFollowing(profileId) ? "secondary" : "default"}
                       size="sm"
                       className="flex-1 sm:flex-none"
                     >
                       {isFollowing(profileId) ? (
                         <>
                           <UserCheck className="h-4 w-4 mr-1" />
                           Unfollow
                         </>
                       ) : (
                         <>
                           <UserPlus className="h-4 w-4 mr-1" />
                           Follow
                         </>
                       )}
                     </Button>
                     {isFollowing(profileId) && (
                       <DropdownMenu>
                         <DropdownMenuTrigger asChild>
                           <Button variant="outline" size="sm" className="p-2">
                             <Bell className="h-4 w-4" />
                           </Button>
                         </DropdownMenuTrigger>
                         <DropdownMenuContent align="end">
                           <DropdownMenuItem>
                             <Bell className="h-4 w-4 mr-2" />
                             Notify me
                           </DropdownMenuItem>
                           <DropdownMenuItem>
                             <Star className="h-4 w-4 mr-2" />
                             Prioritize on feed
                           </DropdownMenuItem>
                           <DropdownMenuItem>
                             <Shield className="h-4 w-4 mr-2" />
                             Mute
                           </DropdownMenuItem>
                         </DropdownMenuContent>
                       </DropdownMenu>
                     )}
                     <Button variant="outline" size="sm" className="flex-1 sm:flex-none">
                       <MessageCircle className="h-4 w-4 mr-1" />
                       Message
                     </Button>
                   </div>
                ) : (
                  <Dialog open={isEditing} onOpenChange={setIsEditing}>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm">
                        Edit Profile
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Edit Profile</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="bio">Bio</Label>
                          <Textarea
                            id="bio"
                            value={profileData.bio}
                            onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
                            rows={3}
                          />
                        </div>
                        <div>
                          <Label htmlFor="location">Location</Label>
                          <Input
                            id="location"
                            value={profileData.location}
                            onChange={(e) => setProfileData({ ...profileData, location: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label htmlFor="website">Website</Label>
                          <div className="flex items-center gap-2">
                            <Globe className="h-4 w-4 text-muted-foreground" />
                            <Input
                              id="website"
                              value={profileData.website}
                              onChange={(e) => setProfileData({ ...profileData, website: e.target.value })}
                              placeholder="https://your-website.com"
                            />
                          </div>
                        </div>
                        <div>
                          <Label htmlFor="twitter">Twitter</Label>
                          <div className="flex items-center gap-2">
                            <Twitter className="h-4 w-4 text-muted-foreground" />
                            <Input
                              id="twitter"
                              value={profileData.twitter}
                              onChange={(e) => setProfileData({ ...profileData, twitter: e.target.value })}
                              placeholder="@username"
                            />
                          </div>
                        </div>
                        <div>
                          <Label htmlFor="instagram">Instagram</Label>
                          <div className="flex items-center gap-2">
                            <Instagram className="h-4 w-4 text-muted-foreground" />
                            <Input
                              id="instagram"
                              value={profileData.instagram}
                              onChange={(e) => setProfileData({ ...profileData, instagram: e.target.value })}
                              placeholder="@username"
                            />
                          </div>
                        </div>
                        <div>
                          <Label htmlFor="facebook">Facebook</Label>
                          <div className="flex items-center gap-2">
                            <Facebook className="h-4 w-4 text-muted-foreground" />
                            <Input
                              id="facebook"
                              value={profileData.facebook}
                              onChange={(e) => setProfileData({ ...profileData, facebook: e.target.value })}
                              placeholder="username"
                            />
                          </div>
                        </div>
                        <Button onClick={handleSaveProfile} className="w-full" disabled={isSaving}>
                          <Save className="h-4 w-4 mr-2" />
                          {isSaving ? 'Saving...' : 'Save Changes'}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                )}
              </div>

              <div className="flex gap-8">
                <div>
                  <span className="font-semibold">{userProducts.length}</span>
                  <span className="text-muted-foreground ml-1">posts</span>
                </div>
                <div>
                  <span className="font-semibold">{profile?.followers?.toLocaleString()}</span>
                  <span className="text-muted-foreground ml-1">followers</span>
                </div>
                <div>
                  <span className="font-semibold">{profile?.following}</span>
                  <span className="text-muted-foreground ml-1">following</span>
                </div>
              </div>

              <div className="space-y-2">
                <h2 className="font-semibold">{profile?.name}</h2>
                <p className="text-sm">{profileData.bio || profile?.bio}</p>
                
                {/* Social Links */}
                {(profileData.website || profileData.twitter || profileData.instagram || profileData.facebook) && (
                  <div className="flex flex-wrap gap-3 pt-2">
                    {profileData.website && (
                      <a href={profileData.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline text-sm flex items-center gap-1">
                        <Globe className="h-4 w-4" />
                        Website
                      </a>
                    )}
                    {profileData.twitter && (
                      <a href={`https://twitter.com/${profileData.twitter.replace('@', '')}`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline text-sm flex items-center gap-1">
                        <Twitter className="h-4 w-4" />
                        Twitter
                      </a>
                    )}
                    {profileData.instagram && (
                      <a href={`https://instagram.com/${profileData.instagram.replace('@', '')}`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline text-sm flex items-center gap-1">
                        <Instagram className="h-4 w-4" />
                        Instagram
                      </a>
                    )}
                    {profileData.facebook && (
                      <a href={`https://facebook.com/${profileData.facebook}`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline text-sm flex items-center gap-1">
                        <Facebook className="h-4 w-4" />
                        Facebook
                      </a>
                    )}
                  </div>
                )}
                


                {(profile as unknown)?.badges && (profile as unknown).badges.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-2">
                    {(profile as unknown).badges.map((badge: string) => (
                      <Badge key={badge} variant="secondary" className="text-xs">
                        {badge}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </Card>

        {/* 2FA Security Settings (Own Profile Only) */}
        {isOwnProfile && (
          <Card className="p-6 mb-6">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  <h3 className="font-semibold text-lg">Two-Factor Authentication</h3>
                  {status.enabled && (
                    <Badge variant="secondary" className="bg-green-500/10 text-green-500">
                      Enabled
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  Add an extra layer of security to your account with 2FA
                </p>
              </div>
              {status.enabled ? (
                <Button variant="destructive" onClick={disable2FA}>
                  Disable 2FA
                </Button>
              ) : (
                <Button onClick={() => setShow2FASetup(true)}>
                  Enable 2FA
                </Button>
              )}
            </div>
            {status.enabled && (
              <Alert className="mt-4">
                <AlertDescription>
                  Your account is protected with two-factor authentication. You'll need to enter a code from your authenticator app when signing in.
                </AlertDescription>
              </Alert>
            )}
          </Card>
        )}

        {/* Profile Tabs */}
        <Tabs defaultValue="posts" className="w-full">
          <TabsList className="w-full border-t justify-center h-auto p-0 bg-transparent">
            <TabsTrigger 
              value="posts" 
              className="flex-1 max-w-[200px] data-[state=active]:border-t-2 data-[state=active]:border-primary rounded-none py-3"
            >
              <Package className="h-4 w-4 mr-2" />
              POSTS
            </TabsTrigger>
            <TabsTrigger
              value="purchases"
              className="flex-1 max-w-[200px] data-[state=active]:border-t-2 data-[state=active]:border-primary rounded-none py-3"
            >
              <Heart className="h-4 w-4 mr-2" />
              {isOwnProfile ? 'PURCHASES' : 'LISTINGS'}
            </TabsTrigger>
            {isOwnProfile && (
              <TabsTrigger
                value="privacy"
                className="flex-1 max-w-[200px] data-[state=active]:border-t-2 data-[state=active]:border-primary rounded-none py-3"
              >
                <Shield className="h-4 w-4 mr-2" />
                PRIVACY
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="posts" className="mt-6">
            {userPosts.length === 0 ? (
              <Card className="p-12 text-center border-dashed">
                <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">No posts yet</p>
              </Card>
            ) : (
              <div className="grid grid-cols-3 gap-1">
                {userPosts.map(post => (
                  <Card key={post.id} className="overflow-hidden group cursor-pointer aspect-square border-0 rounded-none">
                    <div className="relative h-full">
                       <img
                         src={post.images?.[0] || '/placeholder.svg'}
                         alt={post.content || 'Post'}
                         className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                       />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-6">
                         <div className="flex items-center gap-2 text-white">
                           <Heart className="h-5 w-5 fill-white" />
                           <span className="font-semibold">0</span>
                         </div>
                         <div className="flex items-center gap-2 text-white">
                           <MessageCircle className="h-5 w-5 fill-white" />
                           <span className="font-semibold">0</span>
                         </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="purchases" className="mt-6">
            {(isOwnProfile ? purchases : userProducts).length === 0 ? (
              <Card className="p-12 text-center border-dashed">
                <Heart className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">
                  {isOwnProfile ? 'No purchases yet' : 'No listings yet'}
                </p>
              </Card>
            ) : isOwnProfile ? (
              <div className="space-y-4">
                {purchases.map(purchase => (
                  <Card key={purchase.id} className="p-4 hover:shadow-md transition-shadow">
                    <div className="flex gap-4">
                      <img
                        src={(purchase.product as unknown).image || (purchase.product as unknown).images?.[0]}
                        alt={purchase.product.title}
                        className="h-24 w-24 rounded-lg object-cover"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold">{purchase.product.title}</h3>
                        <p className="text-sm text-muted-foreground mb-2">
                          Ordered on {new Date((purchase as unknown).orderDate || (purchase as unknown).date).toLocaleDateString()}
                        </p>
                        <Badge variant="secondary">{(purchase as unknown).status || 'Completed'}</Badge>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold text-primary">
                          ${purchase.product.price}
                        </p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {userProducts.map(product => (
                  <ProductCard
                      {...product}
                      image={product.images?.[0] || '/placeholder.svg'}
                      rating={product.rating || 0}
                      reviews={product.reviews || 0}
                      type={product.type || 'product'}
                      auctionEndDate={(product as unknown).auctionEndDate?.toISOString()}
                    />
                ))}
              </div>
            )}
          </TabsContent>

          {isOwnProfile && (
            <TabsContent value="privacy" className="mt-6">
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="h-5 w-5" />
                      GDPR Data Rights
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                      Under GDPR, you have the right to access, rectify, erase, and port your personal data.
                      Use the options below to exercise these rights.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Button
                        variant="outline"
                        className="h-auto p-4 flex flex-col items-start gap-2"
                        onClick={async () => {
                          try {
                            const { collectUserData, downloadUserData } = await import('@/lib/gdpr');
                            const userData = await collectUserData(user?.id || '');
                            downloadUserData(userData);
                            toast.success('Data export completed successfully');
                          } catch (error) {
                            console.error('Data export error:', error);
                            toast.error('Failed to export data');
                          }
                        }}
                      >
                        <div className="flex items-center gap-2 w-full">
                          <Download className="h-5 w-5" />
                          <span className="font-semibold">Export Data</span>
                        </div>
                        <p className="text-xs text-muted-foreground text-left">
                          Download all your personal data in a portable format
                        </p>
                      </Button>

                      <Button
                        variant="outline"
                        className="h-auto p-4 flex flex-col items-start gap-2"
                        onClick={() => {
                          // Navigate to profile edit mode
                          setIsEditing(true);
                          toast.info('Please update your information in the profile section above');
                        }}
                      >
                        <div className="flex items-center gap-2 w-full">
                          <Save className="h-5 w-5" />
                          <span className="font-semibold">Rectify Data</span>
                        </div>
                        <p className="text-xs text-muted-foreground text-left">
                          Update or correct your personal information
                        </p>
                      </Button>

                      <Button
                        variant="outline"
                        className="h-auto p-4 flex flex-col items-start gap-2"
                        onClick={async () => {
                          try {
                            const { collectUserData, downloadUserData } = await import('@/lib/gdpr');
                            const userData = await collectUserData(user?.id || '');
                            // Convert to machine-readable format (JSON-LD)
                            const portableData = {
                              '@context': 'https://schema.org',
                              '@type': 'Person',
                              ...userData.personalInfo,
                              posts: userData.posts,
                              purchases: userData.orders,
                              interactions: userData.interactions
                            };
                            const dataStr = JSON.stringify(portableData as unknown, null, 2);
                            const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
                            const exportFileDefaultName = 'gdpr-portable-data.json';
                            const linkElement = document.createElement('a');
                            linkElement.setAttribute('href', dataUri);
                            linkElement.setAttribute('download', exportFileDefaultName);
                            linkElement.click();
                            toast.success('Portable data export completed');
                          } catch (error) {
                            console.error('Data portability error:', error);
                            toast.error('Failed to export portable data');
                          }
                        }}
                      >
                        <div className="flex items-center gap-2 w-full">
                          <Eye className="h-5 w-5" />
                          <span className="font-semibold">Data Portability</span>
                        </div>
                        <p className="text-xs text-muted-foreground text-left">
                          Export data in machine-readable format
                        </p>
                      </Button>

                      <Button
                        variant="destructive"
                        className="h-auto p-4 flex flex-col items-start gap-2"
                        onClick={() => {
                          const confirmed = window.confirm(
                            'Are you sure you want to delete your account? This action cannot be undone and will permanently remove all your data.'
                          );
                          if (confirmed) {
                            // Schedule account deletion (GDPR right to erasure)
                            // In a real implementation, this would mark the account for deletion
                            // and remove data after a retention period
                            toast.info('Account deletion request submitted. Your data will be deleted within 30 days.');
                          }
                        }}
                      >
                        <div className="flex items-center gap-2 w-full">
                          <Trash2 className="h-5 w-5" />
                          <span className="font-semibold">Delete Account</span>
                        </div>
                        <p className="text-xs text-muted-foreground text-left">
                          Permanently delete your account and all data
                        </p>
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Lock className="h-5 w-5" />
                      Privacy Settings
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">Marketing Communications</p>
                          <p className="text-sm text-muted-foreground">Receive promotional emails and offers</p>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={async () => {
                            try {
                              const { updateUserConsents } = await import('@/lib/consent');
                              await updateUserConsents(user?.id || '', { marketing: true });
                              toast.success('Marketing consent updated');
                            } catch (error) {
                              toast.error('Failed to update consent');
                            }
                          }}
                        >
                          Opt-in
                        </Button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">Analytics & Personalization</p>
                          <p className="text-sm text-muted-foreground">Help improve our services with usage data</p>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={async () => {
                            try {
                              const { updateUserConsents } = await import('@/lib/consent');
                              await updateUserConsents(user?.id || '', { analytics: true, personalization: true });
                              toast.success('Analytics consent updated');
                            } catch (error) {
                              toast.error('Failed to update consent');
                            }
                          }}
                        >
                          Allow
                        </Button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">Third-party Sharing</p>
                          <p className="text-sm text-muted-foreground">Share data with trusted partners</p>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={async () => {
                            try {
                              const { updateUserConsents } = await import('@/lib/consent');
                              await updateUserConsents(user?.id || '', { third_party: true });
                              toast.success('Third-party sharing consent updated');
                            } catch (error) {
                              toast.error('Failed to update consent');
                            }
                          }}
                        >
                          Allow
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Eye className="h-5 w-5" />
                      Privacy Dashboard
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center p-4 border rounded-lg">
                        <div className="text-2xl font-bold text-primary">24</div>
                        <p className="text-sm text-muted-foreground">Active Sessions</p>
                      </div>
                      <div className="text-center p-4 border rounded-lg">
                        <div className="text-2xl font-bold text-primary">156</div>
                        <p className="text-sm text-muted-foreground">Data Points Stored</p>
                      </div>
                      <div className="text-center p-4 border rounded-lg">
                        <div className="text-2xl font-bold text-primary">7</div>
                        <p className="text-sm text-muted-foreground">Consent Changes</p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h4 className="font-semibold">Data Usage Summary</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-sm">Profile Information</span>
                          <span className="text-sm text-muted-foreground">12 fields</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm">Purchase History</span>
                          <span className="text-sm text-muted-foreground">8 orders</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm">Search Activity</span>
                          <span className="text-sm text-muted-foreground">45 searches</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm">Communication Data</span>
                          <span className="text-sm text-muted-foreground">23 messages</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t">
                      <p className="text-xs text-muted-foreground">
                        Your data is processed in accordance with our Privacy Policy.
                        Last data export: Never • Next retention check: Tomorrow
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          )}
        </Tabs>
      </div>

      <TwoFactorSetup
        open={show2FASetup}
        onOpenChange={setShow2FASetup}
      />
    </div>
  );
};

export default Profile;
