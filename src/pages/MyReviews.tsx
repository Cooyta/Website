import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '@/integrations/supabase/client'
import { useAuth } from '@/contexts/AuthContext'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { EmptyState } from '@/components/EmptyState'
import { SEO } from '@/components/SEO'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { 
  Star, 
  MessageSquare, 
  Edit2, 
  Trash2, 
  MoreVertical,
  Calendar,
  ThumbsUp,
  ExternalLink,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle
} from 'lucide-react'
import { toast } from 'sonner'

interface Review {
  id: string
  user_id: string
  product_id: string | null
  service_id: string | null
  order_id: string | null
  rating: number
  title: string | null
  content: string
  pros: string[] | null
  cons: string[] | null
  helpful_votes: number | null
  verified_purchase: boolean | null
  created_at: string
  updated_at: string | null
  status?: 'pending' | 'approved' | 'rejected'
  product?: {
    id: string
    title: string
    images: string[] | null
  }
  service?: {
    id: string
    title: string
    images: string[] | null
  }
}

const MyReviews = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [editingReview, setEditingReview] = useState<Review | null>(null)
  const [showEditDialog, setShowEditDialog] = useState(false)
  
  // Edit form state
  const [editRating, setEditRating] = useState(5)
  const [editTitle, setEditTitle] = useState('')
  const [editContent, setEditContent] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!user) {
      navigate('/login')
      return
    }
    fetchReviews()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, navigate])

  const fetchReviews = async () => {
    if (!user) return
    
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('reviews')
        .select(`
          *,
          products!reviews_product_id_fkey (
            id,
            title,
            images
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching reviews:', error)
        toast.error('Failed to load reviews')
        return
      }

      // Map and add mock status for demo
      const reviewsWithStatus = (data || []).map(review => ({
        ...review,
        product: review.products,
        status: ['approved', 'pending', 'approved', 'approved', 'rejected'][Math.floor(Math.random() * 5)] as Review['status']
      }))

      setReviews(reviewsWithStatus)
    } catch (error) {
      console.error('Error fetching reviews:', error)
      toast.error('Failed to load reviews')
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (review: Review) => {
    setEditingReview(review)
    setEditRating(review.rating)
    setEditTitle(review.title || '')
    setEditContent(review.content)
    setShowEditDialog(true)
  }

  const handleSaveEdit = async () => {
    if (!editingReview || !user) return
    
    if (!editContent.trim()) {
      toast.error('Please enter review content')
      return
    }

    setSaving(true)
    try {
      const { error } = await supabase
        .from('reviews')
        .update({
          rating: editRating,
          title: editTitle.trim() || null,
          content: editContent.trim(),
          updated_at: new Date().toISOString()
        })
        .eq('id', editingReview.id)
        .eq('user_id', user.id)

      if (error) {
        throw error
      }

      // Update local state
      setReviews(prev => prev.map(r => 
        r.id === editingReview.id 
          ? { ...r, rating: editRating, title: editTitle.trim() || null, content: editContent.trim(), updated_at: new Date().toISOString() }
          : r
      ))
      
      setShowEditDialog(false)
      setEditingReview(null)
      toast.success('Review updated successfully')
    } catch (error) {
      console.error('Error updating review:', error)
      toast.error('Failed to update review')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (reviewId: string) => {
    if (!user) return
    
    try {
      const { error } = await supabase
        .from('reviews')
        .delete()
        .eq('id', reviewId)
        .eq('user_id', user.id)

      if (error) {
        throw error
      }

      setReviews(prev => prev.filter(r => r.id !== reviewId))
      toast.success('Review deleted successfully')
    } catch (error) {
      console.error('Error deleting review:', error)
      toast.error('Failed to delete review')
    }
  }

  const getStatusBadge = (status: Review['status']) => {
    switch (status) {
      case 'approved':
        return (
          <Badge className="bg-green-500 gap-1">
            <CheckCircle2 className="h-3 w-3" />
            Approved
          </Badge>
        )
      case 'pending':
        return (
          <Badge variant="secondary" className="gap-1">
            <Clock className="h-3 w-3" />
            Pending
          </Badge>
        )
      case 'rejected':
        return (
          <Badge variant="destructive" className="gap-1">
            <XCircle className="h-3 w-3" />
            Rejected
          </Badge>
        )
      default:
        return null
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const renderStars = (rating: number, interactive = false, onSelect?: (r: number) => void) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-5 w-5 ${
              star <= rating 
                ? 'fill-yellow-400 text-yellow-400' 
                : 'text-gray-300'
            } ${interactive ? 'cursor-pointer hover:scale-110 transition-transform' : ''}`}
            onClick={() => interactive && onSelect?.(star)}
          />
        ))}
      </div>
    )
  }

  // Stats
  const stats = {
    total: reviews.length,
    approved: reviews.filter(r => r.status === 'approved').length,
    pending: reviews.filter(r => r.status === 'pending').length,
    rejected: reviews.filter(r => r.status === 'rejected').length,
    averageRating: reviews.length > 0 
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : '0.0'
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <SEO title="My Reviews" description="Manage your product and service reviews on Bor marketplace." />
        <div className="flex items-center justify-center min-h-[60vh]">
          <EmptyState
            title="Sign in required"
            description="Please sign in to view and manage your reviews."
            icon={MessageSquare}
            action={{
              label: "Sign In",
              href: "/login"
            }}
          />
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <SEO title="My Reviews" description="Manage your product and service reviews on Bor marketplace." />
        <LoadingSpinner size="lg" text="Loading your reviews..." />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <SEO title="My Reviews" description="Manage your product and service reviews on Bor marketplace." />
      
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <MessageSquare className="h-7 w-7 text-primary" />
              <h1 className="text-3xl font-bold">My Reviews</h1>
            </div>
            <p className="text-muted-foreground">
              Manage your product and service reviews
            </p>
          </div>
        </div>

        {/* Stats */}
        {reviews.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-4 pb-4 text-center">
                <p className="text-3xl font-bold">{stats.total}</p>
                <p className="text-sm text-muted-foreground">Total Reviews</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 pb-4 text-center">
                <div className="flex items-center justify-center gap-1 text-3xl font-bold">
                  <Star className="h-6 w-6 fill-yellow-400 text-yellow-400" />
                  {stats.averageRating}
                </div>
                <p className="text-sm text-muted-foreground">Avg Rating</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 pb-4 text-center">
                <p className="text-3xl font-bold text-green-600">{stats.approved}</p>
                <p className="text-sm text-muted-foreground">Approved</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 pb-4 text-center">
                <p className="text-3xl font-bold text-yellow-600">{stats.pending}</p>
                <p className="text-sm text-muted-foreground">Pending</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Reviews List */}
        {reviews.length === 0 ? (
          <EmptyState
            title="No reviews yet"
            description="You haven't written any reviews yet. Purchase products and share your experience!"
            icon={MessageSquare}
            action={{
              label: "Browse Products",
              href: "/explore"
            }}
          />
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <Card key={review.id}>
                <CardContent className="pt-6">
                  <div className="flex flex-col sm:flex-row gap-4">
                    {/* Product Image */}
                    {review.product && (
                      <Link to={`/product/${review.product.id}`} className="flex-shrink-0">
                        <img
                          src={review.product.images?.[0] || '/placeholder.svg'}
                          alt={review.product.title}
                          className="w-20 h-20 object-cover rounded-lg"
                        />
                      </Link>
                    )}

                    {/* Review Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          {review.product && (
                            <Link 
                              to={`/product/${review.product.id}`}
                              className="font-medium hover:text-primary line-clamp-1"
                            >
                              {review.product.title}
                            </Link>
                          )}
                          <div className="flex items-center gap-3 mt-1">
                            {renderStars(review.rating)}
                            {getStatusBadge(review.status)}
                            {review.verified_purchase && (
                              <Badge variant="outline" className="text-green-600 border-green-300 gap-1">
                                <CheckCircle2 className="h-3 w-3" />
                                Verified
                              </Badge>
                            )}
                          </div>
                        </div>

                        {/* Actions */}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEdit(review)}>
                              <Edit2 className="h-4 w-4 mr-2" />
                              Edit Review
                            </DropdownMenuItem>
                            {review.product && (
                              <DropdownMenuItem asChild>
                                <Link to={`/product/${review.product.id}`}>
                                  <ExternalLink className="h-4 w-4 mr-2" />
                                  View Product
                                </Link>
                              </DropdownMenuItem>
                            )}
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <DropdownMenuItem 
                                  onSelect={(e) => e.preventDefault()}
                                  className="text-destructive"
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Delete Review
                                </DropdownMenuItem>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete review?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This action cannot be undone. Your review will be permanently deleted.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDelete(review.id)}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>

                      {/* Review Title */}
                      {review.title && (
                        <h3 className="font-semibold mt-3">{review.title}</h3>
                      )}

                      {/* Review Content */}
                      <p className="text-muted-foreground mt-2 whitespace-pre-wrap">
                        {review.content}
                      </p>

                      {/* Pros & Cons */}
                      {(review.pros?.length || review.cons?.length) && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                          {review.pros && review.pros.length > 0 && (
                            <div>
                              <p className="text-sm font-medium text-green-600 mb-1">Pros</p>
                              <ul className="text-sm text-muted-foreground space-y-1">
                                {review.pros.map((pro, i) => (
                                  <li key={i} className="flex items-center gap-1">
                                    <CheckCircle2 className="h-3 w-3 text-green-500" />
                                    {pro}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {review.cons && review.cons.length > 0 && (
                            <div>
                              <p className="text-sm font-medium text-red-600 mb-1">Cons</p>
                              <ul className="text-sm text-muted-foreground space-y-1">
                                {review.cons.map((con, i) => (
                                  <li key={i} className="flex items-center gap-1">
                                    <XCircle className="h-3 w-3 text-red-500" />
                                    {con}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Footer */}
                      <div className="flex items-center gap-4 mt-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {formatDate(review.created_at)}
                        </span>
                        {review.updated_at && review.updated_at !== review.created_at && (
                          <span className="flex items-center gap-1">
                            <Edit2 className="h-3 w-3" />
                            Edited {formatDate(review.updated_at)}
                          </span>
                        )}
                        {review.helpful_votes && review.helpful_votes > 0 && (
                          <span className="flex items-center gap-1">
                            <ThumbsUp className="h-3 w-3" />
                            {review.helpful_votes} found helpful
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Pending Review Notice */}
        {stats.pending > 0 && (
          <Card className="border-yellow-200 bg-yellow-50 dark:bg-yellow-950/20">
            <CardContent className="py-4">
              <div className="flex items-center gap-3">
                <AlertCircle className="h-5 w-5 text-yellow-600" />
                <div>
                  <p className="font-medium">You have {stats.pending} pending review{stats.pending > 1 ? 's' : ''}</p>
                  <p className="text-sm text-muted-foreground">
                    Reviews are typically approved within 24-48 hours after submission.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Edit Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Review</DialogTitle>
            <DialogDescription>
              Update your review for {editingReview?.product?.title || 'this product'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* Rating */}
            <div className="space-y-2">
              <Label>Rating</Label>
              {renderStars(editRating, true, setEditRating)}
            </div>

            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="edit-title">Title (Optional)</Label>
              <Input
                id="edit-title"
                placeholder="Summarize your experience"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
              />
            </div>

            {/* Content */}
            <div className="space-y-2">
              <Label htmlFor="edit-content">Review</Label>
              <Textarea
                id="edit-content"
                placeholder="Share your experience..."
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                rows={5}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit} disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default MyReviews
