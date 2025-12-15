import { useParams } from 'react-router-dom';
import { useProduct } from '@/hooks/useProduct';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Loader2, ShoppingCart, Heart, Share2, Star } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { toast } from 'sonner';

const ProductDetails = () => {
  const { id } = useParams<{ id: string }>();
  const { product, loading, error } = useProduct(id);
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

  const handleAddToCart = () => {
    if (!product) return;
    addToCart({
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.images[0] || '/placeholder.svg',
      quantity: 1,
    });
    toast.success('Added to cart');
  };

  const handleToggleWishlist = () => {
    if (!product) return;
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
      toast.success('Removed from wishlist');
    } else {
      addToWishlist({
        id: product.id,
        title: product.title,
        price: product.price,
        image: product.images[0] || '/placeholder.svg',
      });
      toast.success('Added to wishlist');
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600">Product Not Found</h1>
          <p className="text-muted-foreground mt-2">
            {error || 'The product you are looking for does not exist.'}
          </p>
        </div>
      </div>
    );
  }

  const inWishlist = isInWishlist(product.id);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Product Images */}
        <div className="space-y-4">
          <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
            <img
              src={product.images[0] || '/placeholder.svg'}
              alt={product.title}
              className="w-full h-full object-cover"
            />
          </div>
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {product.images.slice(1).map((image, index) => (
                <div key={index} className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                  <img
                    src={image}
                    alt={`${product.title} ${index + 2}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold">{product.title}</h1>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-2xl font-bold text-primary">
                ${product.price}
              </span>
              <span className="text-muted-foreground">{product.currency}</span>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <div className="flex items-center">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <span className="text-sm text-muted-foreground">(4.5) • 10 reviews</span>
            </div>
          </div>

          <Separator />

          {/* Seller Info */}
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarImage src={product.profiles?.avatar_url} />
              <AvatarFallback>
                {product.profiles?.display_name?.[0] || product.profiles?.username?.[0] || 'U'}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium">
                {product.profiles?.display_name || product.profiles?.username || 'Unknown Seller'}
              </p>
              <p className="text-sm text-muted-foreground">Seller</p>
            </div>
          </div>

          <Separator />

          {/* Product Details */}
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Description</h3>
              <p className="text-muted-foreground">{product.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <h4 className="font-medium">Category</h4>
                <p className="text-sm text-muted-foreground">
                  {product.category_path?.join(' > ') || 'Uncategorized'}
                </p>
              </div>
              <div>
                <h4 className="font-medium">Stock</h4>
                <p className="text-sm text-muted-foreground">
                  {product.stock_quantity > 0 ? `${product.stock_quantity} available` : 'Out of stock'}
                </p>
              </div>
              {product.is_made_to_order && (
                <div>
                  <h4 className="font-medium">Made to Order</h4>
                  <p className="text-sm text-muted-foreground">
                    {product.lead_time_days} days lead time
                  </p>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              onClick={handleAddToCart}
              className="flex-1"
              disabled={product.stock_quantity <= 0}
            >
              <ShoppingCart className="h-4 w-4 mr-2" />
              Add to Cart
            </Button>
            <Button
              variant="outline"
              onClick={handleToggleWishlist}
            >
              <Heart className={`h-4 w-4 ${inWishlist ? 'fill-red-500 text-red-500' : ''}`} />
            </Button>
            <Button variant="outline">
              <Share2 className="h-4 w-4" />
            </Button>
          </div>

          {/* Badges */}
          <div className="flex gap-2">
            {product.is_made_to_order && (
              <Badge variant="secondary">Made to Order</Badge>
            )}
            {product.stock_quantity <= 0 && (
              <Badge variant="destructive">Out of Stock</Badge>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;