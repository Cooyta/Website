import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Star, ShoppingCart, Package, TrendingUp, Plus, Minus, Heart, Eye, ThumbsUp, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { useCart } from '@/contexts/CartContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { useLikes } from '@/contexts/LikesContext';
import { useResolution } from '@/contexts/ResolutionContext';
import { toast } from 'sonner';
import { UserHoverCard } from '@/components/UserHoverCard';
import { getProductUrlBySellerAndTitle } from '@/lib/utils';
import { expandedSellers } from '@/data/expandedMockData';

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
  rating: number;
  reviews: number;
  type: string;
  inStock?: boolean;
  seller?: string;
  sellerId?: number;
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

export const ProductCard = ({
  id, title, price, image, rating, reviews, type, inStock = true,
  seller, sellerId, category, discount, qtySold, saleType = 'selling', auctionEndDate, auction,
  variant = 'default', showQuickActions = true, priority = 'low'
}: ProductCardProps) => {
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { toggleLike, isLiked, addComment, addReview } = useLikes();
  const { isMobile } = useResolution();

  // Get seller username for URL generation
  const sellerData = sellerId ? expandedSellers.find(s => s.id === sellerId) : null;
  const sellerUsername = sellerData?.username || seller || 'unknown';
  const [showCommentModal, setShowCommentModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [showPreview, setShowPreview] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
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
    if (isInWishlist(id)) {
      removeFromWishlist(id);
    } else {
      addToWishlist(id);
    }
  };

  const handleWatchToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsWatching(!isWatching);
    toast.success(isWatching ? 'Stopped watching this auction' : 'Now watching this auction');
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
    <div
      className="relative"
      onMouseEnter={!isMobile ? handleMouseEnter : undefined}
      onMouseLeave={!isMobile ? handleMouseLeave : undefined}
      role="article"
      aria-label={`Product: ${title}`}
    >
      <Link to={getProductUrlBySellerAndTitle(sellerUsername, title, id)} aria-label={`View details for ${title}`}>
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
                  variant={isInWishlist(id) ? "default" : "secondary"}
                  className="h-8 w-8 rounded-full"
                  onClick={handleWishlistToggle}
                  aria-label={isInWishlist(id) ? `Remove ${title} from wishlist` : `Add ${title} to wishlist`}
                >
                  <Heart className={`h-4 w-4 ${isInWishlist(id) ? 'fill-current' : ''}`} />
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
                     ${auction?.current_price || price}
                   </span>
                   {auction && (
                     <Badge variant="secondary" className="text-xs">
                       Auction
                     </Badge>
                   )}
                   {discount && discount > 0 && (
                     <span className="text-xs sm:text-sm text-muted-foreground line-through">
                       ${Math.round(price / (1 - discount / 100))}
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
                      variant={isInWishlist(id) ? "default" : "ghost"}
                      className={`${
                        isMobile ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                      } transition-opacity h-8 w-8`}
                      onClick={handleWishlistToggle}
                      aria-label={isInWishlist(id) ? `Remove ${title} from wishlist` : `Add ${title} to wishlist`}
                    >
                      <Heart className={`h-4 w-4 ${isInWishlist(id) ? 'fill-current' : ''}`} />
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
          
          {/* Add to Cart Button */}
          {inStock && (
            <Button
              size="sm"
              className="w-full h-8 gap-2"
              onClick={handleAddToCart}
            >
              <ShoppingCart className="h-3 w-3" />
              <span className="text-xs">Add to Cart</span>
            </Button>
          )}
        </Card>
      )}
    </div>
  );

  // Comment Modal
  const CommentModal = () => (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-background rounded-lg p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold mb-4">Add Comment</h3>
        <textarea
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          placeholder="Write your comment..."
          className="w-full p-3 border rounded-md resize-none"
          rows={4}
        />
        <div className="flex gap-2 mt-4">
          <Button
            onClick={() => {
              if (commentText.trim()) {
                addComment(id.toString(), 'product', title, commentText);
                toast.success('Comment added!');
                setCommentText('');
                setShowCommentModal(false);
              }
            }}
            disabled={!commentText.trim()}
          >
            Post Comment
          </Button>
          <Button variant="outline" onClick={() => setShowCommentModal(false)}>
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );

  // Review Modal
  const ReviewModal = () => (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-background rounded-lg p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold mb-4">Add Review</h3>
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Rating</label>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => setReviewRating(star)}
                className="text-2xl"
              >
                <Star className={`h-6 w-6 ${star <= reviewRating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
              </button>
            ))}
          </div>
        </div>
        <textarea
          value={reviewText}
          onChange={(e) => setReviewText(e.target.value)}
          placeholder="Write your review..."
          className="w-full p-3 border rounded-md resize-none"
          rows={4}
        />
        <div className="flex gap-2 mt-4">
          <Button
            onClick={() => {
              if (reviewText.trim()) {
                addReview(id.toString(), 'product', title, reviewRating, reviewText);
                toast.success('Review added!');
                setReviewText('');
                setReviewRating(5);
                setShowReviewModal(false);
              }
            }}
            disabled={!reviewText.trim()}
          >
            Post Review
          </Button>
          <Button variant="outline" onClick={() => setShowReviewModal(false)}>
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div
        className="relative"
        onMouseEnter={!isMobile ? handleMouseEnter : undefined}
        onMouseLeave={!isMobile ? handleMouseLeave : undefined}
        role="article"
        aria-label={`Product: ${title}`}
      >
      <Link to={getProductUrlBySellerAndTitle(sellerUsername, title, id)} aria-label={`View details for ${title}`}>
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

              {/* Overlay buttons */}
              <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                {saleType === 'selling' && (
                  <Button
                    size="icon"
                    variant={isInWishlist(id) ? "default" : "secondary"}
                    className="h-8 w-8 rounded-full"
                    onClick={handleWishlistToggle}
                    aria-label={isInWishlist(id) ? `Remove ${title} from wishlist` : `Add ${title} to wishlist`}
                  >
                    <Heart className={`h-4 w-4 ${isInWishlist(id) ? 'fill-current' : ''}`} />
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
                      ${price}
                    </span>
                    {discount && discount > 0 && (
                      <span className="text-xs sm:text-sm text-muted-foreground line-through">
                        ${Math.round(price / (1 - discount / 100))}
                      </span>
                    )}
                  </div>
                  {qtySold && variant !== 'compact' && (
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
                        variant={isInWishlist(id) ? "default" : "ghost"}
                        className={`${
                          isMobile ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                        } transition-opacity h-8 w-8`}
                        onClick={handleWishlistToggle}
                        aria-label={isInWishlist(id) ? `Remove ${title} from wishlist` : `Add ${title} to wishlist`}
                      >
                        <Heart className={`h-4 w-4 ${isInWishlist(id) ? 'fill-current' : ''}`} />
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
            <div className="space-y-3">
              <h4 className="font-semibold">{title}</h4>
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span className="text-sm">{rating} ({reviews} reviews)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-lg font-bold">${price}</span>
                <Button size="sm" onClick={handleAddToCart}>
                  <ShoppingCart className="h-4 w-4 mr-1" />
                  Add to Cart
                </Button>
              </div>
            </div>
          </Card>
        )}
      </div>

      {/* Comment Modal */}
      {showCommentModal && <CommentModal />}

      {/* Review Modal */}
      {showReviewModal && <ReviewModal />}
    </>
  );
};
