import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Search, Users, FileText, Package, DollarSign, Shield, Ban, Eye, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface AdminStats {
  total_users: number;
  active_users: number;
  banned_users: number;
  total_posts: number;
  total_products: number;
  total_orders: number;
  total_payments: number;
  total_revenue: number;
}

interface User {
  id: string;
  username: string;
  display_name: string;
  email: string;
  role: string;
  banned_at?: string;
  ban_reason?: string;
  created_at: string;
}

interface Post {
  id: string;
  content: string;
  author: { username: string; display_name: string };
  created_at: string;
  deleted_at?: string;
}

interface Product {
  id: string;
  title: string;
  seller: { username: string };
  status: string;
  created_at: string;
}

interface Order {
  id: string;
  buyer: { username: string };
  seller: { username: string };
  total: number;
  status: string;
  created_at: string;
}

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<AdminStats>({
    total_users: 0, active_users: 0, banned_users: 0,
    total_posts: 0, total_products: 0, total_orders: 0,
    total_payments: 0, total_revenue: 0
  });
  const [users, setUsers] = useState<User[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [banReason, setBanReason] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const loadUsers = useCallback(async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, username, display_name, role, banned_at, ban_reason, created_at')
      .order('created_at', { ascending: false })
      .limit(50);

    if (!error) {
      // Get emails from auth.users would require admin API, so we'll show username instead
      const formattedUsers = (data || []).map(profile => ({
        ...profile,
        email: profile.username ? `${profile.username}@user` : 'N/A'
      }));
      setUsers(formattedUsers);
    }
  }, []);

  const loadPosts = useCallback(async () => {
    const { data, error } = await supabase
      .from('posts')
      .select(`
        id, content, created_at,
        profiles:user_id (username, display_name)
      `)
      .order('created_at', { ascending: false })
      .limit(50);

    if (!error) {
      const formattedPosts = (data || []).map(post => ({
        ...post,
        author: post.profiles
      }));
      setPosts(formattedPosts);
    }
  }, []);

  const loadProducts = useCallback(async () => {
    const { data, error } = await supabase
      .from('products')
      .select(`
        id, title, status, created_at,
        profiles:seller_id (username)
      `)
      .order('created_at', { ascending: false })
      .limit(50);

    if (!error) {
      const formattedProducts = (data || []).map(product => ({
        ...product,
        seller: product.profiles
      }));
      setProducts(formattedProducts);
    }
  }, []);

  const loadOrders = useCallback(async () => {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        id, total_amount, status, created_at,
        buyer:profiles!orders_buyer_id_fkey (username),
        seller:profiles!orders_seller_id_fkey (username)
      `)
      .order('created_at', { ascending: false })
      .limit(50);

    if (!error) {
      const formattedOrders = (data || []).map(order => ({
        ...order,
        total: order.total_amount
      }));
      setOrders(formattedOrders);
    }
  }, []);

  const loadAdminData = useCallback(async () => {
    try {
      // Get admin stats
      const { data: statsData } = await supabase.rpc('get_admin_stats');
      setStats(statsData || {});

      // Load recent data
      await Promise.all([
        loadUsers(),
        loadPosts(),
        loadProducts(),
        loadOrders()
      ]);
    } catch (error) {
      console.error('Error loading admin data:', error);
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  }, [loadUsers, loadPosts, loadProducts, loadOrders]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleBanUser = async () => {
    if (!selectedUser) return;

    try {
      const { error } = await supabase.rpc('admin_ban_user', {
        target_user_id: selectedUser.id,
        ban_reason: banReason
      });

      if (error) throw error;

      toast.success(`User ${banReason ? 'banned' : 'unbanned'} successfully`);
      setSelectedUser(null);
      setBanReason('');
      loadUsers();
    } catch (error: unknown) {
      console.error('Error banning user:', error);
      toast.error((error as Error).message || 'Failed to ban user');
    }
  };

  const handleRemovePost = async (postId: string) => {
    try {
      const { error } = await supabase.rpc('admin_remove_post', {
        post_id_param: postId,
        removal_reason: 'Admin removal'
      });

      if (error) throw error;

      toast.success('Post removed successfully');
      loadPosts();
    } catch (error: unknown) {
      console.error('Error removing post:', error);
      toast.error((error as Error).message || 'Failed to remove post');
    }
  };

  const handleRemoveProduct = async (productId: string) => {
    try {
      const { error } = await supabase.rpc('admin_remove_product', {
        product_id_param: productId,
        removal_reason: 'Admin removal'
      });

      if (error) throw error;

      toast.success('Product removed successfully');
      loadProducts();
    } catch (error: unknown) {
      console.error('Error removing product:', error);
      toast.error((error as Error).message || 'Failed to remove product');
    }
  };

  const filteredUsers = users.filter(user =>
    user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-8 bg-gray-200 rounded"></div>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Shield className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        </div>
        <div className="flex items-center gap-4">
          <Input
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-64"
          />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total_users || 0}</div>
            <p className="text-xs text-muted-foreground">
              {stats.active_users || 0} active, {stats.banned_users || 0} banned
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Posts</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total_posts || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total_products || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.total_revenue || 0}</div>
            <p className="text-xs text-muted-foreground">
              From {stats.total_payments || 0} payments
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Management Tabs */}
      <Tabs defaultValue="users" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="posts">Posts</TabsTrigger>
          <TabsTrigger value="products">Products</TabsTrigger>
          <TabsTrigger value="orders">Orders</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>User Management</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Username</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>{user.username}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>
                          {user.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {user.banned_at ? (
                          <Badge variant="destructive">Banned</Badge>
                        ) : (
                          <Badge variant="secondary">Active</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {formatDistanceToNow(new Date(user.created_at), { addSuffix: true })}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button
                                size="sm"
                                variant={user.banned_at ? "default" : "destructive"}
                                onClick={() => setSelectedUser(user)}
                              >
                                {user.banned_at ? <Eye className="h-4 w-4" /> : <Ban className="h-4 w-4" />}
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>
                                  {user.banned_at ? 'Unban' : 'Ban'} User
                                </DialogTitle>
                              </DialogHeader>
                              <div className="space-y-4">
                                <p>Are you sure you want to {user.banned_at ? 'unban' : 'ban'} {user.username}?</p>
                                {!user.banned_at && (
                                  <div>
                                    <Label htmlFor="banReason">Reason (optional)</Label>
                                    <Textarea
                                      id="banReason"
                                      value={banReason}
                                      onChange={(e) => setBanReason(e.target.value)}
                                      placeholder="Reason for ban..."
                                    />
                                  </div>
                                )}
                                <div className="flex justify-end gap-2">
                                  <Button variant="outline" onClick={() => setSelectedUser(null)}>
                                    Cancel
                                  </Button>
                                  <Button onClick={handleBanUser}>
                                    {user.banned_at ? 'Unban' : 'Ban'} User
                                  </Button>
                                </div>
                              </div>
                            </DialogContent>
                          </Dialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="posts" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Content Moderation</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Content</TableHead>
                    <TableHead>Author</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {posts.map((post) => (
                    <TableRow key={post.id}>
                      <TableCell className="max-w-xs truncate">{post.content}</TableCell>
                      <TableCell>{post.author?.display_name || post.author?.username}</TableCell>
                      <TableCell>
                        {post.deleted_at ? (
                          <Badge variant="destructive">Removed</Badge>
                        ) : (
                          <Badge variant="secondary">Active</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
                      </TableCell>
                      <TableCell>
                        {!post.deleted_at && (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleRemovePost(post.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="products" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Product Moderation</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Seller</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell className="max-w-xs truncate">{product.title}</TableCell>
                      <TableCell>{product.seller?.username}</TableCell>
                      <TableCell>
                        <Badge variant={product.status === 'active' ? 'secondary' : 'destructive'}>
                          {product.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {formatDistanceToNow(new Date(product.created_at), { addSuffix: true })}
                      </TableCell>
                      <TableCell>
                        {product.status === 'active' && (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleRemoveProduct(product.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="orders" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Order Oversight</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Buyer</TableHead>
                    <TableHead>Seller</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-mono text-sm">{order.id.slice(0, 8)}...</TableCell>
                      <TableCell>{order.buyer?.username}</TableCell>
                      <TableCell>{order.seller?.username}</TableCell>
                      <TableCell>${order.total}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{order.status}</Badge>
                      </TableCell>
                      <TableCell>
                        {formatDistanceToNow(new Date(order.created_at), { addSuffix: true })}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminDashboard;
