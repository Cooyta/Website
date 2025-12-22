import { useState } from 'react';
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, MessageCircle, Share2, ShoppingCart, Gavel, Clock, DollarSign, Tag, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { useCart } from '@/contexts/CartContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { useTrackInteraction } from '@/hooks/useTrackInteraction';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import { cn, getProfileUrl } from '@/lib/utils';

export interface Post {
  id: string;
  user_id: string;
  user_name?: string;
  user_avatar?: string;
  user_username?: string;
  type: 'text' | 'image' | 'video' | 'product_review' | 'status_update' | 'purchase_share';
  content: string;
  description?: string;
  image_urls?: string[];
  video_url?: string;
  price?: number | null;
  sale_type?: 'fixed_price' | 'auction' | 'representation' | 'service' | null;
  auction_end_date?: string | null;
  current_bid?: number | null;
  min_bid?: number | null;
  is_available?: boolean | null;
  stock_quantity?: number | null;
  tags?: string[];
  category_path?: string[];
  material?: string | null;
  condition?: 'new' | 'used' | 'refurbished' | 'like_new' | null;
  shipping_cost?: number | null;
  estimated_delivery?: string | null;
  likes_count: number;
  comments_count: number;
  taggedProducts?: { id: string; product_id: string; products: { title: string; price: number; images: string[] } }[];
  shares_count: number;
  created_at: string | null;
  is_liked?: boolean;
}

interface PostCardProps {
  post: Post;
  onLike?: (postId: string) => void;
  onComment?: (postId: string) => void;
  onShare?: (postId: string) => void;
  showFullContent?: boolean;
}

const PostCardComponent = ({ post, onLike, onComment, onShare, showFullContent = false }: PostCardProps) => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { addToWishlist, isInWishlist } = useWishlist();
  const { trackInteraction } = useTrackInteraction();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isLiked, setIsLiked] = useState(post.is_liked || false);
  const [likesCount, setLikesCount] = useState(post.likes_count || 0);

  const handleLike = () => {
    setIsLiked(!isLiked);
    setLikesCount(prev => isLiked ? prev - 1 : prev + 1);
    onLike?.(post.id);

    // Track like interaction
    trackInteraction({
      contentType: 'post',
      contentId: post.id,
      interactionType: 'like',
    });
  };

  const handleAddToCart = () => {
    if (post.sale_type === 'auction') {
      toast.info('This item is an auction. Click to view details and place a bid.');
      return;
    }
    if (post.sale_type === 'representation') {
      toast.info('This is a product representation. Contact the seller to place an order.');
      return;
    }
    if (post.sale_type === 'service') {
      toast.info('This is a service. Contact the seller for more information.');
      return;
    }
    
    if (post.price && post.id) {
      addToCart({
        id: parseInt(post.id) || 0,
        title: post.content.substring(0, 50) || 'Product',
        price: post.price,
        image: post.image_urls?.[0] || '',
      });
      toast.success('Added to cart!');
    }
  };

  const handleBid = () => {
    toast.info('Bidding feature coming soon!');
  };

  const isAuction = post.sale_type === 'auction';
  const isRepresentation = post.sale_type === 'representation';
  const isService = post.sale_type === 'service';
  const isFixedPrice = post.sale_type === 'fixed_price' || !post.sale_type;

  return (
    <Card className="overflow-hidden cursor-pointer hover:shadow-lg transition-shadow" onClick={() => navigate(`/post/${post.id}`)}>
      {/* Header */}
      <div className="p-4 border-b">
          <div className="flex items-center gap-3">
            <div onClick={(e) => { e.stopPropagation(); navigate(post.user_username ? `/${post.user_username}` : getProfileUrl(post.user_id)); }} className="cursor-pointer">
              <Avatar className="h-10 w-10">
              <AvatarImage src={post.user_avatar} alt={post.user_name || post.user_username} />
              <AvatarFallback>{(post.user_name || post.user_username || 'U')[0]}</AvatarFallback>
            </Avatar>
            </div>
           <div className="flex-1 min-w-0">
              <div onClick={(e) => { e.stopPropagation(); navigate(post.user_username ? `/${post.user_username}` : getProfileUrl(post.user_id)); }} className="cursor-pointer hover:underline">
               <h4 className="font-semibold text-sm truncate">{post.user_name || post.user_username || 'User'}</h4>
             </div>
            <p className="text-xs text-muted-foreground">
              {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
            </p>
          </div>
          {post.category_path && post.category_path.length > 0 && (
            <Badge variant="outline" className="text-xs">
              {post.category_path[post.category_path.length - 1]}
            </Badge>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-4">
        {/* Text Content */}
        {post.content && (
          <p className="text-sm whitespace-pre-wrap">{post.content}</p>
        )}

        {/* Description */}
        {post.description && (
          <p className="text-sm text-muted-foreground">{post.description}</p>
        )}

        {/* Images */}
        {post.image_urls && post.image_urls.length > 0 && (
          <div className="space-y-2">
            <div className="relative aspect-square rounded-lg overflow-hidden bg-muted">
              <img
                src={post.image_urls[selectedImageIndex]}
                alt={post.content.substring(0, 50)}
                className="w-full h-full object-cover"
              />
              {post.image_urls.length > 1 && (
                <>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute left-2 top-1/2 -translate-y-1/2"
                    onClick={() => setSelectedImageIndex(prev => Math.max(0, prev - 1))}
                  >
                    ←
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-2 top-1/2 -translate-y-1/2"
                    onClick={() => setSelectedImageIndex(prev => Math.min(post.image_urls!.length - 1, prev + 1))}
                  >
                    →
                  </Button>
                  <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
                    {post.image_urls.map((_, idx) => (
                      <div
                        key={idx}
                        className={cn(
                          "h-1.5 w-1.5 rounded-full transition-colors",
                          idx === selectedImageIndex ? "bg-white" : "bg-white/50"
                        )}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Tagged Products */}
        {post.taggedProducts && post.taggedProducts.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-semibold">Shop these products:</h4>
            <div className="grid grid-cols-1 gap-2">
              {post.taggedProducts.map((tag) => (
                <div key={tag.id} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                  <img
                    src={tag.products?.images?.[0] || '/placeholder.svg'}
                    alt={tag.products?.title}
                    className="w-12 h-12 object-cover rounded"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{tag.products?.title}</p>
                    <p className="text-sm font-bold text-primary">${tag.products?.price}</p>
                  </div>
                  <Button
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (tag.products) {
                        addToCart({
                          id: parseInt(tag.product_id) || 0,
                          title: tag.products.title,
                          price: tag.products.price,
                          image: tag.products.images?.[0] || '',
                        });
                        toast.success(`${tag.products.title} added to cart!`);
                      }
                    }}
                    className="gap-1"
                  >
                    <ShoppingCart className="h-3 w-3" />
                    Add
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Product Details */}
        {(post.price || post.sale_type) && (
          <div className="space-y-2 p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {isAuction && <Gavel className="h-4 w-4 text-orange-500" />}
                {isRepresentation && <Tag className="h-4 w-4 text-blue-500" />}
                {isService && <Tag className="h-4 w-4 text-purple-500" />}
                {isFixedPrice && <DollarSign className="h-4 w-4 text-green-500" />}
                <span className="font-semibold text-sm">
                  {isAuction ? 'Auction' : isRepresentation ? 'Custom Order' : isService ? 'Service' : 'Price'}
                </span>
              </div>
              {post.price && (
                <span className="text-lg font-bold text-primary">
                  ${post.price.toFixed(2)}
                </span>
              )}
            </div>

            {isAuction && post.auction_end_date && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                <span>Ends {formatDistanceToNow(new Date(post.auction_end_date), { addSuffix: true })}</span>
              </div>
            )}

            {isAuction && post.current_bid && (
              <div className="text-xs text-muted-foreground">
                Current bid: ${post.current_bid.toFixed(2)}
              </div>
            )}

            {post.material && (
              <div className="text-xs text-muted-foreground">
                Material: {post.material}
              </div>
            )}

            {post.condition && (
              <div className="text-xs text-muted-foreground">
                Condition: {post.condition.replace('_', ' ')}
              </div>
            )}

            {post.stock_quantity !== undefined && (
              <div className="text-xs text-muted-foreground">
                Stock: {post.stock_quantity} available
              </div>
            )}

            {post.shipping_cost !== undefined && post.shipping_cost > 0 && (
              <div className="text-xs text-muted-foreground">
                Shipping: ${post.shipping_cost.toFixed(2)}
              </div>
            )}

            {post.estimated_delivery && (
              <div className="text-xs text-muted-foreground">
                Delivery: {post.estimated_delivery}
              </div>
            )}
          </div>
        )}

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {post.tags.map((tag, idx) => (
              <Badge key={idx} variant="secondary" className="text-xs">
                #{tag}
              </Badge>
            ))}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="px-4 py-3 border-t flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              handleLike();
            }}
            className={cn("gap-2", isLiked && "text-primary")}
          >
            <Heart className={cn("h-4 w-4", isLiked && "fill-current text-red-500")} />
            <span className="text-xs">{likesCount}</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onComment?.(post.id);
            }}
            className="gap-2"
          >
            <MessageCircle className="h-4 w-4" />
            <span className="text-xs">{post.comments_count || 0}</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onShare?.(post.id);
            }}
            className="gap-2"
          >
            <Share2 className="h-4 w-4" />
            <span className="text-xs">{post.shares_count || 0}</span>
          </Button>
        </div>

        {/* Purchase Actions */}
        {post.sale_type && post.is_available !== false && (
          <div className="flex items-center gap-2">
            {isAuction ? (
              <Button 
                size="sm" 
                onClick={(e) => {
                  e.stopPropagation();
                  handleBid();
                }} 
                variant="default"
              >
                <Gavel className="h-4 w-4 mr-1" />
                Place Bid
              </Button>
            ) : isRepresentation ? (
               <Button size="sm" variant="outline" asChild onClick={(e) => e.stopPropagation()}>
                 <Link to={post.user_username ? `/${post.user_username}` : getProfileUrl(post.user_id)}>
                   Contact Seller
                 </Link>
               </Button>
            ) : isService ? (
               <Button size="sm" variant="outline" asChild onClick={(e) => e.stopPropagation()}>
                 <Link to={post.user_username ? `/${post.user_username}` : getProfileUrl(post.user_id)}>
                   View Service
                 </Link>
               </Button>
            ) : (
              <Button 
                size="sm" 
                onClick={(e) => {
                  e.stopPropagation();
                  handleAddToCart();
                }} 
                variant="default"
              >
                <ShoppingCart className="h-4 w-4 mr-1" />
                Add to Cart
              </Button>
            )}
          </div>
        )}
      </div>
    </Card>
  );
};

export const PostCard = React.memo(PostCardComponent);

