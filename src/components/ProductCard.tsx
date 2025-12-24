import { useState, useEffect, useRef, memo, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Star, ShoppingCart, Package, TrendingUp, Plus, Minus, Heart, Eye, ThumbsUp, MessageSquare, Gavel } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCart } from '@/contexts/CartContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { useLikes } from '@/contexts/LikesContext';
import { useResolution } from '@/contexts/ResolutionContext';
import { useCurrency } from '@/contexts/CurrencyContext';
import { useAuth } from '@/contexts/AuthContext';
import { useNotifications } from '@/contexts/NotificationsContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { UserHoverCard } from '@/components/UserHoverCard';
import { getProductUrlBySellerAndTitle } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';


interface Auction {
  id: string;
  start_price: number;
  current_price: number;
  min_increment: number;
  start_time: string;
  end_time: string;
  status: string;
  winner_id?: string;
}

interface ProductCardProps {
  id: string;
  title: string;
  price: number;
  image: string;
  rating?: number;
  reviews?: number;
  type: string;
  inStock?: boolean;
  seller?: string;
  sellerId?: string;
  category?: string;
  discount?: number;
  qtySold?: number;
  saleType?: string;
  auctionEndDate?: string;
  auction?: Auction;
  variant?: 'default' | 'compact' | 'featured' | 'list';
  showQuickActions?: boolean;
  priority?: 'high' | 'low';
}

// Comment Modal Component
const CommentModal = ({
  isOpen,
  onClose,
  commentText,
  setCommentText,
  onSubmit,
  title
}: {
  isOpen: boolean;
  onClose: () => void;
  commentText: string;
  setCommentText: (text: string) => void;
  onSubmit: () => void;
  title: string;
}) => (
  <Dialog open={isOpen} onOpenChange={onClose}>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Comment on {title}</DialogTitle>
      </DialogHeader>
      <div className="space-y-4">
        <Textarea
          placeholder="Write your comment..."
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          rows={4}
        />
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={onSubmit}>
          Post Comment
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);

// Review Modal Component
const ReviewModal = ({
  isOpen,
  onClose,
  reviewText,
  setReviewText,
  reviewRating,
  setReviewRating,
  onSubmit,
  title
}: {
  isOpen: boolean;
  onClose: () => void;
  reviewText: string;
  setReviewText: (text: string) => void;
  reviewRating: number;
  setReviewRating: (rating: number) => void;
  onSubmit: () => void;
  title: string;
}) => (
  <Dialog open={isOpen} onOpenChange={onClose}>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Review {title}</DialogTitle>
      </DialogHeader>
      <div className="space-y-4">
        <div>
          <Label>Rating</Label>
          <div className="flex gap-1 mt-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`h-5 w-5 cursor-pointer ${
                  star <= reviewRating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                }`}
                onClick={() => setReviewRating(star)}
              />
            ))}
          </div>
        </div>
        <Textarea
          placeholder="Write your review..."
          value={reviewText}
          onChange={(e) => setReviewText(e.target.value)}
          rows={4}
        />
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={onSubmit}>
          Submit Review
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);

// Bid Modal Component
const BidModal = ({
  isOpen,
  onClose,
  bidAmount,
  setBidAmount,
  onSubmit,
  minBid
}: {
  isOpen: boolean;
  onClose: () => void;
  bidAmount: string;
  setBidAmount: (amount: string) => void;
  onSubmit: () => void;
  minBid: number;
}) => (
  <Dialog open={isOpen} onOpenChange={onClose}>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Place Your Bid</DialogTitle>
      </DialogHeader>
      <div className="space-y-4">
        <div>
          <Label htmlFor="bid-amount">Bid Amount ($)</Label>
          <Input
            id="bid-amount"
            type="number"
            placeholder={`Minimum bid: $${minBid}`}
            value={bidAmount}
            onChange={(e) => setBidAmount(e.target.value)}
            min={minBid}
            step="0.01"
          />
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={onSubmit}>
          Place Bid
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);

const ProductCardComponent = ({
  id, title, price, image, rating = 0, reviews = 0, type, inStock = true,
  seller, sellerId, category, discount, qtySold, saleType = 'selling', auctionEndDate, auction,
  variant = 'default', showQuickActions = true, priority = 'low'
}: ProductCardProps) => {
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { toggleLike, isLiked, addComment, addReview } = useLikes();
  const { isMobile } = useResolution();
  const { formatPrice } = useCurrency();
  const { user } = useAuth();
  const { addAuctionNotification } = useNotifications();

  // Get seller username for URL generation
  const sellerUsername = seller || 'unknown';
  const [showCommentModal, setShowCommentModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [showPreview, setShowPreview] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [showBidDialog, setShowBidDialog] = useState(false);
  const [bidAmount, setBidAmount] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isWatching, setIsWatching] = useState(false);
  const hoverTimeoutRef = useRef<NodeJS.Timeout>();

  // Mock multiple images for carousel
  const images = [image, image, image];

  // Card variant styles
  const getCardStyles = () => {
    const baseStyles = "group relative overflow-hidden rounded-xl border bg-card transition-all duration-300 hover:shadow-[--shadow-hover]";

    switch (variant) {
      case 'compact':
        return `${baseStyles} max-w-sm`;
      case 'featured':
        return `${baseStyles} ring-2 ring-primary/20 shadow-lg`;
      case 'list':
        return "group relative overflow-hidden rounded-lg border bg-card transition-all duration-300 hover:shadow-[--shadow-hover] flex";
      default:
        return baseStyles;
    }
  };

  const getImageStyles = () => {
    const baseStyles = "h-full w-full object-cover transition-all duration-500";

    if (variant === 'list') {
      return `${baseStyles} aspect-square w-24 h-24 sm:w-32 sm:h-32 flex-shrink-0`;
    }

    return `${baseStyles} aspect-square ${isZoomed ? 'scale-125' : 'group-hover:scale-105'}`;
  };

  const getContentStyles = () => {
    if (variant === 'list') {
      return "flex-1 p-3 sm:p-4";
    }
    return "p-3 sm:p-4";
  };

  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    };
  }, []);

  const handleMouseEnter = () => {
    hoverTimeoutRef.current = setTimeout(() => {
      setShowPreview(true);
      setIsZoomed(true);
    }, 1500);
  };

  const handleMouseLeave = (e: React.MouseEvent) => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    
    // Check if we're moving to the preview card
    const relatedTarget = e.relatedTarget as HTMLElement;
    if (relatedTarget?.closest('.preview-card')) {
      return; // Don't hide if moving to preview
    }
    
    setShowPreview(false);
    setIsZoomed(false);
    setCurrentImageIndex(0);
  };

  const handlePreviewMouseLeave = () => {
    setShowPreview(false);
    setIsZoomed(false);
    setCurrentImageIndex(0);
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    for (let i = 0; i < quantity; i++) {
      addToCart({ id, title, price, image });
    }
    toast.success(`Added ${quantity} item(s) to cart!`);
  };

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isInWishlist(Number(id))) {
      removeFromWishlist(Number(id));
    } else {
      addToWishlist(Number(id));
    }
  };

  const handleWatchToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsWatching(!isWatching);
    toast.success(isWatching ? 'Stopped watching this auction' : 'Now watching this auction');
  };

  const handlePlaceBid = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (auction && auction.status === 'active') {
      setBidAmount((auction.current_price + (auction.min_increment || 1)).toString());
      setShowBidDialog(true);
    }
  };

  const handleSubmitBid = async () => {
    if (!auction || !bidAmount) return;

    const bidValue = parseFloat(bidAmount);
    const minBid = auction.current_price + (auction.min_increment || 1);

    if (bidValue < minBid) {
      toast.error(`Minimum bid is $${minBid}`);
      return;
    }

    try {
      // Submit bid to database
      const { data, error } = await supabase
        .from('auction_bids')
        .insert({
          auction_id: auction.id,
          bidder_id: user?.id,
          amount: bidValue,
        })
        .select()
        .single();

      if (error) throw error;

      // Update auction current price
      await supabase
        .from('auctions')
        .update({ current_price: bidValue })
        .eq('id', auction.id);

      // Create notification for seller
      if (sellerId) {
        await addAuctionNotification(auction.id, user?.user_metadata?.display_name || user?.email || 'Someone', sellerId, bidValue);
      }

      toast.success('Bid placed successfully!');
      setShowBidDialog(false);
      setBidAmount('');
    } catch (error) {
      console.error('Error placing bid:', error);
      toast.error('Failed to place bid. Please try again.');
    }
  };

  const incrementQuantity = (e: React.MouseEvent) => {
    e.preventDefault();
    setQuantity(prev => prev + 1);
  };

  const decrementQuantity = (e: React.MouseEvent) => {
    e.preventDefault();
    setQuantity(prev => Math.max(1, prev - 1));
  };

  return (
    <>
      <div
        className="relative"
        onMouseEnter={!isMobile ? handleMouseEnter : undefined}
        onMouseLeave={!isMobile ? handleMouseLeave : undefined}
        role="article"
        aria-label={`Product: ${title}`}
      >
        <Link to={getProductUrlBySellerAndTitle(sellerUsername, title, Number(id))} aria-label={`View details for ${title}`}>
          <div className={getCardStyles()}>
            <div className="relative overflow-hidden bg-muted">
              <img
                src={images[currentImageIndex]}
                alt={title}
                className={getImageStyles()}
                loading={priority === 'high' ? 'eager' : 'lazy'}
                onMouseMove={(e) => {
                  if (showPreview && !isMobile) {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const x = (e.clientX - rect.left) / rect.width;
                    const newIndex = Math.floor(x * images.length);
                    setCurrentImageIndex(Math.min(newIndex, images.length - 1));
                  }
                }}
              />
              {discount && discount > 0 && (
                <Badge className="absolute top-2 right-2 bg-red-500">-{discount}%</Badge>
              )}
              {type === "Handmade" && (
                <Badge className="absolute top-2 left-2 bg-accent">Handmade</Badge>
              )}
              {saleType === 'bidding' && auctionEndDate && (
                <Badge className="absolute top-2 left-2 bg-orange-500">Auction</Badge>
              )}
              {!inStock && (
                <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
                  <Badge variant="destructive">Out of Stock</Badge>
                </div>
              )}

              {/* Wishlist & Watch buttons */}
              <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                {saleType === 'selling' && (
                  <Button
                    size="icon"
                    variant={isInWishlist(Number(id)) ? "default" : "secondary"}
                    className="h-8 w-8 rounded-full"
                    onClick={handleWishlistToggle}
                    aria-label={isInWishlist(Number(id)) ? `Remove ${title} from wishlist` : `Add ${title} from wishlist`}
                  >
                    <Heart className={`h-4 w-4 ${isInWishlist(Number(id)) ? 'fill-current' : ''}`} />
                  </Button>
                )}
                {saleType === 'bidding' && (
                  <Button
                    size="icon"
                    variant={isWatching ? "default" : "secondary"}
                    className="h-8 w-8 rounded-full"
                    onClick={handleWatchToggle}
                  >
                    <Eye className={`h-4 w-4 ${isWatching ? 'fill-current' : ''}`} />
                  </Button>
                )}
              </div>

              {/* Image indicators */}
              {showPreview && (
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
                  {images.map((_, idx) => (
                    <div
                      key={idx}
                      className={`h-1 w-8 rounded-full transition-colors ${
                        idx === currentImageIndex ? 'bg-white' : 'bg-white/50'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className={getContentStyles()}>
              {/* Title */}
              <h3 className={`font-semibold text-foreground line-clamp-1 mb-2 ${
                variant === 'compact' ? 'text-sm' : variant === 'featured' ? 'text-lg' : 'text-base'
              }`}>
                {title}
              </h3>

              {/* Rating */}
              <div className="flex items-center gap-1 mb-2">
                <Star className="h-3 w-3 sm:h-4 sm:w-4 fill-yellow-400 text-yellow-400" />
                <span className="text-xs sm:text-sm font-medium">{rating}</span>
                <span className="text-xs sm:text-sm text-muted-foreground">({reviews})</span>
              </div>

              {/* Seller info for list variant */}
              {variant === 'list' && seller && (
                <p className="text-xs text-muted-foreground mb-2">by {seller}</p>
              )}

               {/* Price and actions */}
               <div className={`flex items-center ${variant === 'list' ? 'justify-between' : 'justify-between'}`}>
                 <div className="flex flex-col">
                   <div className="flex items-baseline gap-2">
                     <span className={`font-bold text-primary ${
                       variant === 'compact' ? 'text-lg' : variant === 'featured' ? 'text-2xl' : 'text-xl'
                     }`}>
                        {formatPrice(auction?.current_price || price)}
                     </span>
                     {auction && (
                       <Badge variant="secondary" className="text-xs">
                         Auction
                       </Badge>
                     )}
                     {discount && discount > 0 && (
                       <span className="text-xs sm:text-sm text-muted-foreground line-through">
                           {formatPrice(Math.round(price / (1 - discount / 100)))}
                       </span>
                     )}
                   </div>
                   {auction && auction.end_time && (
                     <span className="text-xs text-muted-foreground">
                       Ends: {new Date(auction.end_time).toLocaleDateString()}
                     </span>
                   )}
                   {qtySold && variant !== 'compact' && !auction && (
                     <span className="text-xs text-muted-foreground">{qtySold} sold</span>
                   )}
                 </div>

                {/* Action buttons */}
                <div className="flex items-center gap-2">
                  {showQuickActions && (
                    <>
                      {/* Like button */}
                      <Button
                        size="icon"
                        variant={isLiked(id.toString()) ? "default" : "ghost"}
                        className={`${
                          isMobile ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                        } transition-opacity h-8 w-8`}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          toggleLike(id.toString(), 'product', title);
                          toast.success(isLiked(id.toString()) ? 'Removed from likes' : 'Added to likes');
                        }}
                        aria-label={isLiked(id.toString()) ? `Unlike ${title}` : `Like ${title}`}
                      >
                        <ThumbsUp className={`h-4 w-4 ${isLiked(id.toString()) ? 'fill-current' : ''}`} />
                      </Button>

                      {/* Comment button */}
                      <Button
                        size="icon"
                        variant="ghost"
                        className={`${
                          isMobile ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                        } transition-opacity h-8 w-8`}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setShowCommentModal(true);
                        }}
                        aria-label={`Comment on ${title}`}
                      >
                        <MessageSquare className="h-4 w-4" />
                      </Button>

                      {/* Review button */}
                      <Button
                        size="icon"
                        variant="ghost"
                        className={`${
                          isMobile ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                        } transition-opacity h-8 w-8`}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setShowReviewModal(true);
                        }}
                        aria-label={`Review ${title}`}
                      >
                        <Star className="h-4 w-4" />
                      </Button>

                      {/* Wishlist button - always visible on mobile, hover on desktop */}
                      <Button
                        size="icon"
                        variant={isInWishlist(Number(id)) ? "default" : "ghost"}
                        className={`${
                          isMobile ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                        } transition-opacity h-8 w-8`}
                        onClick={handleWishlistToggle}
                        aria-label={isInWishlist(Number(id)) ? `Remove ${title} from wishlist` : `Add ${title} from wishlist`}
                      >
                        <Heart className={`h-4 w-4 ${isInWishlist(Number(id)) ? 'fill-current' : ''}`} />
                      </Button>

                      {/* Add to cart button */}
                      <Button
                        size={variant === 'compact' ? 'sm' : 'default'}
                        onClick={handleAddToCart}
                        className={`${
                          isMobile ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                        } transition-opacity ${
                          variant === 'list' ? 'px-3 py-1 h-8 text-xs' : ''
                        }`}
                        aria-label={`Add ${title} to cart`}
                      >
                        <ShoppingCart className="h-4 w-4 mr-1" />
                        {variant === 'list' ? 'Add' : ''}
                      </Button>
                    </>
                  )}

                  {/* Auction watch button */}
                  {saleType === 'bidding' && showQuickActions && (
                    <Button
                      size="icon"
                      variant={isWatching ? "default" : "ghost"}
                      className={`${
                        isMobile ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                      } transition-opacity h-8 w-8`}
                      onClick={handleWatchToggle}
                    >
                      <Eye className={`h-4 w-4 ${isWatching ? 'fill-current' : ''}`} />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </Link>

        {/* Preview Tooltip with Add to Cart - Desktop only */}
        {showPreview && !isMobile && (
          <Card
            className="preview-card absolute left-full top-0 ml-2 w-64 p-4 shadow-xl z-50 animate-fade-in border-0 bg-background/95 backdrop-blur-sm"
            onMouseLeave={handlePreviewMouseLeave}
          >
            <h4 className="font-semibold text-sm mb-3">{title}</h4>
            <div className="space-y-1 text-xs text-muted-foreground mb-3">
              {seller && sellerId && (
                <div className="flex items-center gap-1">
                  <Package className="h-3 w-3" />
                  <span>Seller: </span>
                  <UserHoverCard userId={sellerId}>
                    <span className="hover:underline cursor-pointer font-medium">
                      {seller}
                    </span>
                  </UserHoverCard>
                </div>
              )}
              {category && <p>Category: {category}</p>}
              {qtySold && (
                <div className="flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  <span>{qtySold} sold</span>
                </div>
              )}
              <p className="flex items-center gap-1">
                <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                {rating} ({reviews} reviews)
              </p>
            </div>

            {/* Quantity Controls */}
            <div className="flex items-center gap-2 mb-2">
              <Button
                size="sm"
                variant="outline"
                className="h-7 w-7 p-0"
                onClick={decrementQuantity}
              >
                <Minus className="h-3 w-3" />
              </Button>
              <span className="text-sm font-medium w-8 text-center">{quantity}</span>
              <Button
                size="sm"
                variant="outline"
                className="h-7 w-7 p-0"
                onClick={incrementQuantity}
              >
                <Plus className="h-3 w-3" />
              </Button>
            </div>

             {/* Add to Cart or Place Bid Button */}
             {inStock && saleType !== 'bidding' && (
               <Button
                 size="sm"
                 className="w-full h-8 gap-2"
                 onClick={handleAddToCart}
               >
                 <ShoppingCart className="h-3 w-3" />
                 <span className="text-xs">Add to Cart</span>
               </Button>
             )}
             {saleType === 'bidding' && auction && (
               <Button
                 size="sm"
                 className="w-full h-8 gap-2"
                 onClick={handlePlaceBid}
                 disabled={auction.status !== 'active'}
               >
                 <Gavel className="h-3 w-3" />
                 <span className="text-xs">
                   {auction.status === 'active' ? 'Place Bid' : auction.status}
                 </span>
               </Button>
             )}
          </Card>
        )}
      </div>

      {/* Comment Modal */}
      <CommentModal
        isOpen={showCommentModal}
        onClose={() => setShowCommentModal(false)}
        commentText={commentText}
        setCommentText={setCommentText}
        onSubmit={() => {
          addComment(id.toString(), 'product', title, commentText);
          setCommentText('');
          setShowCommentModal(false);
          toast.success('Comment added!');
        }}
        title={title}
      />

      {/* Review Modal */}
      <ReviewModal
        isOpen={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        reviewText={reviewText}
        setReviewText={setReviewText}
        reviewRating={reviewRating}
        setReviewRating={setReviewRating}
        onSubmit={() => {
          addReview(id.toString(), 'product', title, reviewRating, reviewText);
          setReviewText('');
          setReviewRating(5);
          setShowReviewModal(false);
          toast.success('Review added!');
        }}
        title={title}
      />

      {/* Bid Modal */}
      <BidModal
        isOpen={showBidDialog}
        onClose={() => setShowBidDialog(false)}
        bidAmount={bidAmount}
        setBidAmount={setBidAmount}
        onSubmit={handleSubmitBid}
        minBid={auction ? auction.current_price + (auction.min_increment || 1) : 0}
      />
    </>
  );
};

// Memoized ProductCard - only re-renders when props change
export const ProductCard = memo(ProductCardComponent, (prevProps, nextProps) => {
  // Custom comparison for performance
  // Only re-render if these key props change
  return (
    prevProps.id === nextProps.id &&
    prevProps.price === nextProps.price &&
    prevProps.title === nextProps.title &&
    prevProps.image === nextProps.image &&
    prevProps.inStock === nextProps.inStock &&
    prevProps.discount === nextProps.discount &&
    prevProps.rating === nextProps.rating &&
    prevProps.variant === nextProps.variant &&
    prevProps.auction?.current_price === nextProps.auction?.current_price &&
    prevProps.auction?.status === nextProps.auction?.status
  );
});
