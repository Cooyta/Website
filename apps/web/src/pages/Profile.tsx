import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { Heart, MessageCircle, UserPlus, UserCheck, Shield, MapPin, Star, Calendar, Package, Upload, Save, Globe, Twitter, Instagram, Facebook, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useUser } from '@/contexts/UserContext';
import { useAuth } from '@/contexts/AuthContext';
import { mockPurchases, mockProducts } from '@/data/mockData';
import { ProductCard } from '@/components/ProductCard';
import { TwoFactorSetup } from '@/components/TwoFactorSetup';
import { use2FA } from '@/hooks/use2FA';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const Profile = () => {
  const { id, profileName } = useParams();
  const { currentUser, isFollowing, toggleFollow } = useUser();
  const { user } = useAuth();
  const { status, disable2FA } = use2FA();
  const [show2FASetup, setShow2FASetup] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  const [profileData, setProfileData] = useState({
    bio: '',
    location: '',
    website: '',
    twitter: '',
    instagram: '',
    facebook: ''
  });

  const [otherProfile, setOtherProfile] = useState(null);
  const [userPosts, setUserPosts] = useState([]);
  const [userProducts, setUserProducts] = useState([]);

  const profileId = id || profileName || '';
  const isOwnProfile = !id && !profileName || (user && profileId === user.id);

  const fetchOtherProfile = async () => {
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
  };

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
  }, [user, isOwnProfile, profileId, loadProfile]);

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

    const { error } = await supabase
      .from('profiles')
      .update({ bio: profileData.bio })
      .eq('id', user.id);

    if (error) {
      toast.error('Failed to update profile');
    } else {
      toast.success('Profile updated!');
      setIsEditing(false);
      loadProfile();
    }
  };

  const profile = isOwnProfile && currentUser
    ? currentUser
    : otherProfile
    ? otherProfile
    : { name: 'Profile not found', username: 'unknown', avatar: '', bio: '', followers: 0, following: 0 };
  
  const purchases = mockPurchases.map(purchase => ({
    ...purchase,
    product: mockProducts.find(p => p.id === purchase.productId)!
  }));

  const wishlist = isOwnProfile ? mockProducts.slice(0, 6) : userProducts.slice(0, 6);

  return (
    <div className="min-h-screen bg-background">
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
                        <Button onClick={handleSaveProfile} className="w-full">
                          <Save className="h-4 w-4 mr-2" />
                          Save Changes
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
                


                {profile?.badges && profile.badges.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-2">
                    {profile.badges.map((badge) => (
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
                        src={purchase.product.image}
                        alt={purchase.product.title}
                        className="h-24 w-24 rounded-lg object-cover"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold">{purchase.product.title}</h3>
                        <p className="text-sm text-muted-foreground mb-2">
                          Ordered on {new Date(purchase.date).toLocaleDateString()}
                        </p>
                        <Badge variant="secondary">{purchase.status}</Badge>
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
                    key={product.id} 
                    {...product}
                    auctionEndDate={product.auctionEndDate?.toISOString()}
                  />
                ))}
              </div>
            )}
          </TabsContent>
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
