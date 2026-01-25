import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useAuth } from '@/contexts/AuthContext'
import { useSellerReviews, useSellerReviewsAnalytics, useRespondToReview } from '@/hooks/useSellerDashboard'
import { SEO } from '@/components/SEO'
import { 
  Star, 
  MessageSquare, 
  RefreshCw,
  Filter,
  StarIcon,
  ThumbsUp,
  Reply,
  User
} from 'lucide-react'

const Reviews = () => {
  const navigate = useNavigate()
  const { user, loading: authLoading } = useAuth()
  const [ratingFilter, setRatingFilter] = useState<'all' | '5' | '4' | '3' | '2' | '1'>('all')
  const [replyDialogOpen, setReplyDialogOpen] = useState(false)
  const [selectedReview, setSelectedReview] = useState<{ id: string; content: string } | null>(null)
  const [replyText, setReplyText] = useState('')
  
  const ratingValue = ratingFilter === 'all' ? undefined : parseInt(ratingFilter)
  const { data: reviews, isLoading: reviewsLoading, refetch } = useSellerReviews(ratingValue, 50)
  const { data: analytics, isLoading: analyticsLoading } = useSellerReviewsAnalytics()
  const respondToReview = useRespondToReview()

  // Redirect if not authenticated
  if (!authLoading && !user) {
    navigate('/auth')
    return null
  }

  const isLoading = authLoading || reviewsLoading || analyticsLoading

  const handleOpenReplyDialog = (reviewId: string, reviewContent: string) => {
    setSelectedReview({ id: reviewId, content: reviewContent })
    setReplyText('')
    setReplyDialogOpen(true)
  }

  const handleSubmitReply = async () => {
    if (!selectedReview || !replyText.trim()) return

    try {
      await respondToReview.mutateAsync({
        reviewId: selectedReview.id,
        response: replyText.trim(),
      })
      setReplyDialogOpen(false)
      setSelectedReview(null)
      setReplyText('')
    } catch (error) {
      console.error('Failed to submit reply:', error)
    }
  }

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    )
  }

  const getRatingDistribution = () => {
    if (!analytics?.rating_distribution) return []
    const distribution = analytics.rating_distribution as Record<string, number>
    return [5, 4, 3, 2, 1].map(rating => ({
      rating,
      count: distribution[rating.toString()] || 0,
      percentage: analytics.total_reviews > 0 
        ? ((distribution[rating.toString()] || 0) / analytics.total_reviews) * 100 
        : 0,
    }))
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <SEO title="Product Reviews" description="View and manage reviews on your products" />
      
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Reviews</h1>
          <p className="text-muted-foreground">Customer feedback on your products</p>
        </div>
        <Button variant="outline" size="icon" onClick={() => refetch()}>
          <RefreshCw className="h-4 w-4" />
        </Button>
      </div>

      {/* Analytics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
            <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
          </CardHeader>
          <CardContent>
            {analyticsLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold">{analytics?.avg_rating?.toFixed(1) || '0.0'}</span>
                {renderStars(Math.round(analytics?.avg_rating || 0))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Reviews</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {analyticsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold">{analytics?.total_reviews || 0}</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Response Rate</CardTitle>
            <Reply className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {analyticsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold">{((analytics?.response_rate || 0) * 100).toFixed(0)}%</div>
            )}
            <p className="text-xs text-muted-foreground mt-1">Reviews with responses</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">5-Star Reviews</CardTitle>
            <StarIcon className="h-4 w-4 text-yellow-400 fill-yellow-400" />
          </CardHeader>
          <CardContent>
            {analyticsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold">
                {(analytics?.rating_distribution as Record<string, number>)?.['5'] || 0}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Rating Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Rating Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          {analyticsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map(i => (
                <Skeleton key={i} className="h-6 w-full" />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {getRatingDistribution().map(({ rating, count, percentage }) => (
                <div key={rating} className="flex items-center gap-3">
                  <div className="flex items-center gap-1 w-16">
                    <span className="text-sm font-medium">{rating}</span>
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  </div>
                  <div className="flex-1 h-4 bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-yellow-400 transition-all"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="text-sm text-muted-foreground w-12 text-right">{count}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Filter */}
      <div className="flex items-center gap-4">
        <Select value={ratingFilter} onValueChange={(v: 'all' | '5' | '4' | '3' | '2' | '1') => setRatingFilter(v)}>
          <SelectTrigger className="w-40">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Ratings</SelectItem>
            <SelectItem value="5">5 Stars</SelectItem>
            <SelectItem value="4">4 Stars</SelectItem>
            <SelectItem value="3">3 Stars</SelectItem>
            <SelectItem value="2">2 Stars</SelectItem>
            <SelectItem value="1">1 Star</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Reviews List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Customer Reviews
          </CardTitle>
          <CardDescription>
            {reviews?.length || 0} review(s) {ratingFilter !== 'all' && `with ${ratingFilter} star(s)`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <Skeleton key={i} className="h-32 w-full" />
              ))}
            </div>
          ) : !reviews || reviews.length === 0 ? (
            <div className="text-center py-12">
              <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No reviews yet</p>
              <p className="text-sm text-muted-foreground mt-1">
                Reviews from customers will appear here
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((review: {
                id: string
                rating: number
                title?: string
                content: string
                created_at: string
                helpful_votes?: number
                verified_purchase?: boolean
                seller_response?: string
                seller_response_at?: string
                product?: { id: string; title: string }
                reviewer?: { id: string; username?: string; avatar_url?: string }
              }) => (
                <div key={review.id} className="border rounded-lg p-4 space-y-3">
                  {/* Review Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      {review.reviewer?.avatar_url ? (
                        <img 
                          src={review.reviewer.avatar_url} 
                          alt={review.reviewer.username || 'User'} 
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                          <User className="h-5 w-5 text-muted-foreground" />
                        </div>
                      )}
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{review.reviewer?.username || 'Anonymous'}</span>
                          {review.verified_purchase && (
                            <Badge variant="secondary" className="text-xs">Verified Purchase</Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          {renderStars(review.rating)}
                          <span className="text-sm text-muted-foreground">
                            {new Date(review.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    {!review.seller_response && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenReplyDialog(review.id, review.content)}
                      >
                        <Reply className="h-4 w-4 mr-2" />
                        Reply
                      </Button>
                    )}
                  </div>

                  {/* Product Info */}
                  {review.product && (
                    <p className="text-sm text-muted-foreground">
                      Review for: <span className="font-medium text-foreground">{review.product.title}</span>
                    </p>
                  )}

                  {/* Review Content */}
                  {review.title && <p className="font-medium">{review.title}</p>}
                  <p className="text-sm">{review.content}</p>

                  {/* Helpful Votes */}
                  {(review.helpful_votes ?? 0) > 0 && (
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <ThumbsUp className="h-4 w-4" />
                      <span>{review.helpful_votes} found this helpful</span>
                    </div>
                  )}

                  {/* Seller Response */}
                  {review.seller_response && (
                    <div className="ml-4 pl-4 border-l-2 border-primary/30 bg-muted/50 p-3 rounded-r-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline">Seller Response</Badge>
                        <span className="text-sm text-muted-foreground">
                          {review.seller_response_at && new Date(review.seller_response_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm">{review.seller_response}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reply Dialog */}
      <Dialog open={replyDialogOpen} onOpenChange={setReplyDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reply to Review</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {selectedReview && (
              <div className="p-3 bg-muted rounded-lg text-sm">
                <p className="text-muted-foreground mb-1">Original review:</p>
                <p>"{selectedReview.content}"</p>
              </div>
            )}
            <Textarea
              placeholder="Write your response..."
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              rows={4}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReplyDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmitReply} 
              disabled={!replyText.trim() || respondToReview.isPending}
            >
              {respondToReview.isPending ? 'Submitting...' : 'Submit Reply'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default Reviews
