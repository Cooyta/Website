import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Heart, MessageCircle, Share2, Bookmark, ArrowLeft, Gavel, DollarSign, Tag, Clock, Truck, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useCart } from '@/contexts/CartContext';
import { Database } from '@/supabase/types';
import { useWishlist } from '@/contexts/WishlistContext';
import { useNotifications } from '@/contexts/NotificationsContext';
import { supabase } from '@/integrations/supabase/client';
import { logger } from '@/lib/logger';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import { createCommentSchema, sanitizeInput, validateData } from '@/lib/validation';
import { PostCard, Post } from '@/components/PostCard';
import { getProfileUrl } from '@/lib/utils';

interface Comment {
  id: string;
  user_id: string;
  content: string;
  created_at: string;
  user?: {
    username: string;
    display_name?: string;
    avatar_url?: string;
  };
}

const PostDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { addToWishlist, isInWishlist } = useWishlist();
  const { addCommentNotification } = useNotifications();
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadPost();
      loadComments();
    }
  }, [id, loadPost, loadComments]);

  // Real-time subscriptions
  useEffect(() => {
    if (!id) return;

    const commentsChannel = supabase
      .channel(`post-comments-${id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'post_comments',
          filter: `post_id=eq.${id}`,
        },
        async (payload) => {
          const newComment = payload.new as Database['public']['Tables']['post_comments']['Row'];
          // Fetch profile
          const { data: profile } = await supabase
            .from('profiles')
            .select('username, avatar_url')
            .eq('id', newComment.user_id)
            .single();

          const formattedComment: Comment = {
            id: newComment.id,
            user_id: newComment.user_id,
            content: newComment.content,
            created_at: newComment.created_at,
            user: profile,
          };

          setComments(prev => [formattedComment, ...prev]);
        }
      )
      .subscribe();

    const likesChannel = supabase
      .channel(`post-likes-${id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'post_likes',
          filter: `post_id=eq.${id}`,
        },
        (payload) => {
          // Update like count
          setPost(prev => prev ? { ...prev, likes_count: prev.likes_count + 1 } : prev);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'post_likes',
          filter: `post_id=eq.${id}`,
        },
        (payload) => {
          // Update like count
          setPost(prev => prev ? { ...prev, likes_count: Math.max(0, prev.likes_count - 1) } : prev);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(commentsChannel);
      supabase.removeChannel(likesChannel);
    };
  }, [id]);

  const loadPost = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select(`
          *,
          profile:profiles(id, username, display_name, avatar_url)
        `)
        .eq('id', id)
        .single();

      if (error) throw error;

      if (data) {
        const formattedPost: Post = {
          id: data.id,
          user_id: data.user_id,
          user_name: data.profile?.display_name || data.profile?.username,
          user_avatar: data.profile?.avatar_url,
          user_username: data.profile?.username,
          type: data.type,
          content: data.content || '',
          description: data.description,
          image_urls: data.image_urls || [],
          video_url: data.video_url,
          price: data.price,
          sale_type: data.sale_type,
          auction_end_date: data.auction_end_date,
          current_bid: data.current_bid,
          min_bid: data.min_bid,
          is_available: data.is_available,
          stock_quantity: data.stock_quantity,
          tags: data.tags || [],
          category_path: data.category_path || [],
          material: data.material,
          condition: data.condition,
          shipping_cost: data.shipping_cost,
          estimated_delivery: data.estimated_delivery,
          likes_count: data.likes_count || 0,
          comments_count: data.comments_count || 0,
          shares_count: data.shares_count || 0,
          created_at: data.created_at,
        };
        setPost(formattedPost);
        setLikesCount(formattedPost.likes_count);
      }
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Error loading post:', error);
      }
      toast.error('Failed to load post');
    } finally {
      setLoading(false);
    }
  }, [id, setPost, setLikesCount, setLoading]);

  const loadComments = useCallback(async () => {
    if (!id) return;

    try {
      const { data, error } = await supabase
        .from('post_comments')
        .select(`
          *,
          profile:profiles(username, display_name, avatar_url)
        `)
        .eq('post_id', id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (data) {
        const formattedComments: Comment[] = data.map((comment: Database['public']['Tables']['post_comments']['Row']) => ({
          id: comment.id,
          user_id: comment.user_id,
          content: comment.content,
          created_at: comment.created_at,
          user: comment.profile,
        }));
        setComments(formattedComments);
      }
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Error loading comments:', error);
      }
    }
  }, [id, setComments]);

  const handleLike = async () => {
    if (!id) return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast.error('Please log in to like posts');
      return;
    }

    setIsLiked(!isLiked);
    setLikesCount(prev => isLiked ? prev - 1 : prev + 1);

    // In production, add like to database
    toast.success(isLiked ? 'Removed like' : 'Liked!');
  };

  const handleSave = async () => {
    if (!post) return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast.error('Please log in to save posts');
      return;
    }

    setIsSaved(!isSaved);
    if (!isSaved) {
      addToWishlist(parseInt(post.id) || 0);
      toast.success('Saved to wishlist!');
    } else {
      toast.success('Removed from wishlist');
    }
  };

  const handleComment = async () => {
    if (!newComment.trim() || !id) return;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast.error('Please log in to comment');
      return;
    }

    // Validate and sanitize input
    const sanitizedContent = sanitizeInput(newComment);
    const validation = validateData(createCommentSchema, { content: sanitizedContent });

    if (!validation.success) {
      toast.error('Invalid comment: ' + (validation as unknown).errors?.issues?.[0]?.message || 'Invalid input');
      return;
    }

    try {
      const { error } = await supabase
        .from('post_comments')
        .insert({
          post_id: id,
          user_id: user.id,
          content: validation.data.content,
        });

      if (error) throw error;

      // Create notification for post owner
      if (post && post.user_id !== user.id) {
        try {
          const commenterName = user.user_metadata?.display_name || user.email || 'Someone';
          await addCommentNotification(id, commenterName, post.user_id);
        } catch (notificationError) {
          console.warn('Could not create comment notification:', notificationError);
        }
      }

      setNewComment('');
      loadComments();
      toast.success('Comment added!');
    } catch (error) {
      logger.error('Error adding comment', error);
      toast.error('Failed to add comment');
    }
  };

  const handleAddToCart = () => {
    if (!post) return;

    if (post.sale_type === 'auction') {
      toast.info('This item is an auction. Click to place a bid.');
      return;
    }
    if (post.sale_type === 'representation' || post.sale_type === 'service') {
      toast.info('Contact the seller to place an order.');
      return;
    }

    if (post.price && post.id) {
      addToCart({
        id: parseInt(post.id) || 0,
        title: post.content.substring(0, 50) || 'Product',
        price: post.price,
        image: post.image_urls?.[0] || '',
        sale_type: post.sale_type,
        shipping_cost: post.shipping_cost,
      });
      toast.success('Added to cart!');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading post...</p>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="p-12 text-center">
          <p className="text-muted-foreground mb-4">Post not found</p>
          <Button onClick={() => navigate(-1)}>Go Back</Button>
        </Card>
      </div>
    );
  }

  const isAuction = post.sale_type === 'auction';
  const isRepresentation = post.sale_type === 'representation';
  const isService = post.sale_type === 'service';
  const isFixedPrice = post.sale_type === 'fixed_price' || !post.sale_type;

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Post Header */}
            <Card>
              <CardHeader>
                 <div className="flex items-center gap-3">
                   <Link to={post.user_username ? `/${post.user_username}` : getProfileUrl(post.user_id)}>
                     <Avatar className="h-12 w-12">
                      <AvatarImage src={post.user_avatar} alt={post.user_name} />
                      <AvatarFallback>{(post.user_name || 'U')[0]}</AvatarFallback>
                    </Avatar>
                  </Link>
                   <div className="flex-1">
                     <Link to={post.user_username ? `/${post.user_username}` : getProfileUrl(post.user_id)} className="hover:underline">
                       <h3 className="font-semibold">{post.user_name || post.user_username}</h3>
                     </Link>
                    <p className="text-sm text-muted-foreground">
                      {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {post.content && (
                  <p className="text-base whitespace-pre-wrap">{post.content}</p>
                )}

                {post.description && (
                  <p className="text-sm text-muted-foreground">{post.description}</p>
                )}

                {/* Images */}
                {post.image_urls && post.image_urls.length > 0 && (
                  <div className="space-y-2">
                    {post.image_urls.map((url, idx) => (
                      <img
                        key={idx}
                        src={url}
                        alt={`${post.content} - Image ${idx + 1}`}
                        className="w-full rounded-lg object-cover"
                      />
                    ))}
                  </div>
                )}

                {/* Tags */}
                {post.tags && post.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {post.tags.map((tag, idx) => (
                      <Link key={idx} to={`/explore?tag=${encodeURIComponent(tag)}`}>
                        <Badge variant="secondary" className="text-xs cursor-pointer hover:bg-primary/20">
                          #{tag}
                        </Badge>
                      </Link>
                    ))}
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center justify-between pt-4 border-t">
                  <div className="flex items-center gap-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleLike}
                      className={isLiked ? "text-primary" : ""}
                    >
                      <Heart className={`h-5 w-5 mr-2 ${isLiked ? "fill-current text-red-500" : ""}`} />
                      {likesCount}
                    </Button>
                    <Button variant="ghost" size="sm">
                      <MessageCircle className="h-5 w-5 mr-2" />
                      {post.comments_count || comments.length}
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Share2 className="h-5 w-5 mr-2" />
                      Share
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleSave}
                      className={isSaved ? "text-primary" : ""}
                    >
                      <Bookmark className={`h-5 w-5 ${isSaved ? "fill-current" : ""}`} />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Comments Section */}
            <Card>
              <CardHeader>
                <CardTitle>Comments ({comments.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 mb-4">
                  <Textarea
                    placeholder="Add a comment..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    rows={3}
                  />
                  <Button onClick={handleComment} disabled={!newComment.trim()}>
                    Post Comment
                  </Button>
                </div>
                <Separator className="my-4" />
                <ScrollArea className="h-[400px]">
                  <div className="space-y-4">
                    {comments.map((comment) => (
                      <div key={comment.id} className="flex gap-3">
                        <Link to={getProfileUrl(comment.user_id)}>
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={comment.user?.avatar_url} />
                            <AvatarFallback>{(comment.user?.username || 'U')[0]}</AvatarFallback>
                          </Avatar>
                        </Link>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Link to={getProfileUrl(comment.user_id)} className="font-semibold text-sm hover:text-primary transition-colors">
                              {comment.user?.display_name || comment.user?.username}
                            </Link>
                            <span className="text-xs text-muted-foreground">
                              {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                            </span>
                          </div>
                          <p className="text-sm">{comment.content}</p>
                        </div>
                      </div>
                    ))}
                    {comments.length === 0 && (
                      <p className="text-center text-muted-foreground py-8">No comments yet</p>
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar - Product Details */}
          {(post.price || post.sale_type) && (
            <div className="space-y-6">
              <Card className="sticky top-20">
                <CardHeader>
                  <CardTitle>Product Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {isAuction && <Gavel className="h-5 w-5 text-orange-500" />}
                      {isRepresentation && <Tag className="h-5 w-5 text-blue-500" />}
                      {isService && <Tag className="h-5 w-5 text-purple-500" />}
                      {isFixedPrice && <DollarSign className="h-5 w-5 text-green-500" />}
                      <span className="font-semibold">
                        {isAuction ? 'Auction' : isRepresentation ? 'Custom Order' : isService ? 'Service' : 'Price'}
                      </span>
                    </div>
                    {post.price && (
                      <span className="text-2xl font-bold text-primary">
                        ${post.price.toFixed(2)}
                      </span>
                    )}
                  </div>

                  {isAuction && post.auction_end_date && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>Ends {formatDistanceToNow(new Date(post.auction_end_date), { addSuffix: true })}</span>
                    </div>
                  )}

                  {isAuction && post.current_bid && (
                    <div className="p-3 bg-muted rounded-lg">
                      <p className="text-sm text-muted-foreground">Current Bid</p>
                      <p className="text-xl font-bold">${post.current_bid.toFixed(2)}</p>
                    </div>
                  )}

                  {post.material && (
                    <div>
                      <p className="text-sm text-muted-foreground">Material</p>
                      <p className="font-medium">{post.material}</p>
                    </div>
                  )}

                  {post.condition && (
                    <div>
                      <p className="text-sm text-muted-foreground">Condition</p>
                      <p className="font-medium">{post.condition.replace('_', ' ')}</p>
                    </div>
                  )}

                  {post.stock_quantity !== undefined && (
                    <div>
                      <p className="text-sm text-muted-foreground">Stock</p>
                      <p className="font-medium">{post.stock_quantity} available</p>
                    </div>
                  )}

                  {post.shipping_cost !== undefined && (
                    <div className="flex items-center gap-2">
                      <Truck className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">
                        {post.shipping_cost === 0 ? 'Free Shipping' : `Shipping: $${post.shipping_cost.toFixed(2)}`}
                      </span>
                    </div>
                  )}

                  {post.estimated_delivery && (
                    <div className="flex items-center gap-2">
                      <Package className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">Delivery: {post.estimated_delivery}</span>
                    </div>
                  )}

                  <Separator />

                  {post.is_available !== false && (
                    <div className="space-y-2">
                      {isAuction ? (
                        <Button size="lg" className="w-full" onClick={() => toast.info('Bidding feature coming soon!')}>
                          <Gavel className="h-4 w-4 mr-2" />
                          Place Bid
                        </Button>
                      ) : isRepresentation ? (
                         <Button size="lg" variant="outline" className="w-full" asChild>
                           <Link to={post.user_username ? `/${post.user_username}` : getProfileUrl(post.user_id)}>
                             Contact Seller
                           </Link>
                         </Button>
                       ) : isService ? (
                         <Button size="lg" variant="outline" className="w-full" asChild>
                           <Link to={post.user_username ? `/${post.user_username}` : getProfileUrl(post.user_id)}>
                             View Service Details
                           </Link>
                         </Button>
                      ) : (
                        <Button size="lg" className="w-full" onClick={handleAddToCart}>
                          <DollarSign className="h-4 w-4 mr-2" />
                          Add to Cart
                        </Button>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PostDetail;

