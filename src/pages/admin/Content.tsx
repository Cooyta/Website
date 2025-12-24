import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { 
  Search, MoreHorizontal, Eye, Trash2, Flag, 
  CheckCircle, XCircle, Image, Package, MessageSquare,
  AlertTriangle, Clock
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { toast } from 'sonner'
import { SEO } from '@/components/SEO'

interface ContentItem {
  id: string
  type: 'post' | 'product' | 'review'
  title?: string
  content: string
  author_id: string
  author_name: string
  status: string
  reported: boolean
  created_at: string
  images?: string[]
}

const AdminContent = () => {
  const [activeTab, setActiveTab] = useState('posts')
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [posts, setPosts] = useState<ContentItem[]>([])
  const [products, setProducts] = useState<ContentItem[]>([])
  const [selectedItem, setSelectedItem] = useState<ContentItem | null>(null)
  const [rejectionReason, setRejectionReason] = useState('')

  const fetchContent = useCallback(async () => {
    setLoading(true)
    try {
      if (activeTab === 'posts') {
        const { data, error } = await supabase
          .from('posts')
          .select(`
            id, content, images, created_at, visibility,
            profiles!posts_user_id_fkey(id, username, display_name)
          `)
          .order('created_at', { ascending: false })
          .limit(50)

        if (error) throw error
        setPosts((data || []).map(p => ({
          id: p.id,
          type: 'post' as const,
          content: p.content || '',
          author_id: p.profiles?.id || '',
          author_name: p.profiles?.display_name || p.profiles?.username || 'Unknown',
          status: p.visibility || 'public',
          reported: false,
          created_at: p.created_at,
          images: p.images
        })))
      } else if (activeTab === 'products') {
        const { data, error } = await supabase
          .from('products')
          .select(`
            id, title, description, images, status, created_at,
            profiles!products_seller_id_fkey(id, username, display_name)
          `)
          .order('created_at', { ascending: false })
          .limit(50)

        if (error) throw error
        setProducts((data || []).map(p => ({
          id: p.id,
          type: 'product' as const,
          title: p.title,
          content: p.description || '',
          author_id: p.profiles?.id || '',
          author_name: p.profiles?.display_name || p.profiles?.username || 'Unknown',
          status: p.status || 'active',
          reported: false,
          created_at: p.created_at,
          images: p.images
        })))
      }
    } catch {
      toast.error('Failed to load content')
    } finally {
      setLoading(false)
    }
  }, [activeTab])

  useEffect(() => {
    fetchContent()
  }, [fetchContent])

  const handleApprove = async (item: ContentItem) => {
    try {
      const table = item.type === 'post' ? 'posts' : 'products'
      const statusField = item.type === 'post' ? 'visibility' : 'status'
      
      const { error } = await supabase
        .from(table)
        .update({ [statusField]: item.type === 'post' ? 'public' : 'active' })
        .eq('id', item.id)

      if (error) throw error
      toast.success('Content approved')
      fetchContent()
    } catch {
      toast.error('Failed to approve content')
    }
  }

  const handleReject = async (item: ContentItem) => {
    try {
      const table = item.type === 'post' ? 'posts' : 'products'
      const statusField = item.type === 'post' ? 'visibility' : 'status'
      
      const { error } = await supabase
        .from(table)
        .update({ [statusField]: item.type === 'post' ? 'hidden' : 'archived' })
        .eq('id', item.id)

      if (error) throw error
      toast.success('Content rejected')
      setSelectedItem(null)
      setRejectionReason('')
      fetchContent()
    } catch {
      toast.error('Failed to reject content')
    }
  }

  const handleDelete = async (item: ContentItem) => {
    if (!confirm('Are you sure you want to delete this content? This action cannot be undone.')) return

    try {
      const table = item.type === 'post' ? 'posts' : 'products'
      
      const { error } = await supabase
        .from(table)
        .delete()
        .eq('id', item.id)

      if (error) throw error
      toast.success('Content deleted')
      fetchContent()
    } catch {
      toast.error('Failed to delete content')
    }
  }

  const currentItems = activeTab === 'posts' ? posts : products
  const filteredItems = currentItems.filter(item =>
    item.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.author_name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const stats = {
    totalPosts: posts.length,
    totalProducts: products.length,
    pendingReview: [...posts, ...products].filter(i => i.status === 'pending').length,
    flagged: [...posts, ...products].filter(i => i.reported).length,
  }

  return (
    <div className="space-y-6">
      <SEO title="Content Moderation - Admin" noIndex />
      
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Content Moderation</h1>
        <p className="text-muted-foreground">Review and moderate user-generated content.</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <MessageSquare className="h-8 w-8 text-blue-500" />
              <div>
                <p className="text-2xl font-bold">{stats.totalPosts}</p>
                <p className="text-sm text-muted-foreground">Total Posts</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <Package className="h-8 w-8 text-green-500" />
              <div>
                <p className="text-2xl font-bold">{stats.totalProducts}</p>
                <p className="text-sm text-muted-foreground">Total Products</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <Clock className="h-8 w-8 text-yellow-500" />
              <div>
                <p className="text-2xl font-bold">{stats.pendingReview}</p>
                <p className="text-sm text-muted-foreground">Pending Review</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <AlertTriangle className="h-8 w-8 text-red-500" />
              <div>
                <p className="text-2xl font-bold">{stats.flagged}</p>
                <p className="text-sm text-muted-foreground">Flagged Content</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <TabsList>
            <TabsTrigger value="posts">Posts</TabsTrigger>
            <TabsTrigger value="products">Products</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
            <TabsTrigger value="flagged">Flagged</TabsTrigger>
          </TabsList>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search content..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <TabsContent value={activeTab} className="mt-6">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Content</TableHead>
                    <TableHead>Author</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8">
                        <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full mx-auto" />
                      </TableCell>
                    </TableRow>
                  ) : filteredItems.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                        No content found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredItems.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <div className="flex items-start gap-3 max-w-md">
                            {item.images?.[0] && (
                              <img 
                                src={item.images[0]} 
                                alt="" 
                                className="h-12 w-12 rounded object-cover"
                              />
                            )}
                            <div className="min-w-0">
                              {item.title && <p className="font-medium truncate">{item.title}</p>}
                              <p className="text-sm text-muted-foreground line-clamp-2">{item.content}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="font-medium">{item.author_name}</p>
                        </TableCell>
                        <TableCell>
                          <Badge variant={
                            item.status === 'active' || item.status === 'public' ? 'default' :
                            item.status === 'pending' ? 'secondary' : 'destructive'
                          }>
                            {item.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {formatDistanceToNow(new Date(item.created_at), { addSuffix: true })}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => setSelectedItem(item)}>
                                <Eye className="h-4 w-4 mr-2" />
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleApprove(item)}>
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Approve
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => setSelectedItem(item)}>
                                <XCircle className="h-4 w-4 mr-2" />
                                Reject
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleDelete(item)} className="text-destructive">
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Content Detail Dialog */}
      <Dialog open={!!selectedItem} onOpenChange={() => setSelectedItem(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Content Review</DialogTitle>
          </DialogHeader>
          {selectedItem && (
            <div className="space-y-4">
              {selectedItem.images?.[0] && (
                <img 
                  src={selectedItem.images[0]} 
                  alt="" 
                  className="w-full max-h-64 rounded-lg object-cover"
                />
              )}
              {selectedItem.title && (
                <h3 className="font-semibold text-lg">{selectedItem.title}</h3>
              )}
              <p className="text-muted-foreground">{selectedItem.content}</p>
              <div className="flex justify-between text-sm">
                <span>By: {selectedItem.author_name}</span>
                <span>{new Date(selectedItem.created_at).toLocaleString()}</span>
              </div>
              
              <div className="space-y-2 pt-4 border-t">
                <label className="text-sm font-medium">Rejection Reason (optional)</label>
                <Textarea
                  placeholder="Enter reason for rejection..."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                />
              </div>
              
              <div className="flex gap-2 pt-4">
                <Button onClick={() => handleApprove(selectedItem)} className="flex-1">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Approve
                </Button>
                <Button variant="destructive" onClick={() => handleReject(selectedItem)} className="flex-1">
                  <XCircle className="h-4 w-4 mr-2" />
                  Reject
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default AdminContent

