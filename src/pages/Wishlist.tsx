import { useWishlist } from '@/contexts/WishlistContext'
import { ProductCard } from '@/components/ProductCard'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { SEO } from '@/components/SEO'
import { Link } from 'react-router-dom'
import { Heart, ShoppingCart, Trash2, Share2, ArrowRight, Loader2 } from 'lucide-react'
import { useCart } from '@/contexts/CartContext'
import { toast } from 'sonner'

const Wishlist = () => {
  const { items, loading, removeFromWishlist, clearWishlist } = useWishlist()
  const { addToCart } = useCart()

  const handleAddAllToCart = () => {
    items.forEach(item => {
      if (item.products) {
        addToCart({
          id: item.product_id,
          title: item.products.title,
          price: item.products.price,
          image: item.products.image,
          quantity: 1
        })
      }
    })
    toast.success(`Added ${items.length} items to cart`)
  }

  const handleRemoveItem = async (productId: string) => {
    await removeFromWishlist(productId)
    toast.success('Removed from wishlist')
  }

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'My Bor Wishlist',
        text: 'Check out my wishlist on Bor!',
        url: window.location.href
      })
    } else {
      navigator.clipboard.writeText(window.location.href)
      toast.success('Link copied to clipboard')
    }
  }

  return (
    <>
      <SEO title="My Wishlist | Bor" description="View and manage your saved items" />
      
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-red-500/10 flex items-center justify-center">
              <Heart className="h-6 w-6 text-red-500" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">My Wishlist</h1>
              <p className="text-muted-foreground">{items.length} saved items</p>
            </div>
          </div>
          
          {items.length > 0 && (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleShare}>
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
              <Button variant="outline" size="sm" onClick={clearWishlist}>
                <Trash2 className="h-4 w-4 mr-2" />
                Clear All
              </Button>
              <Button size="sm" onClick={handleAddAllToCart}>
                <ShoppingCart className="h-4 w-4 mr-2" />
                Add All to Cart
              </Button>
            </div>
          )}
        </div>

        {loading ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
              <p className="text-muted-foreground mt-4">Loading your wishlist...</p>
            </CardContent>
          </Card>
        ) : items.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <Heart className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
              <h2 className="text-xl font-semibold mb-2">Your wishlist is empty</h2>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                Save items you love by clicking the heart icon on any product. They'll appear here for easy access later.
              </p>
              <Button asChild>
                <Link to="/explore">
                  Start Shopping
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {items.map((item) => (
              <div key={item.id} className="relative group">
                <ProductCard
                  id={item.product_id.toString()}
                  title={item.products?.title || 'Product'}
                  price={item.products?.price || 0}
                  image={item.products?.image || ''}
                  rating={item.products?.rating || 0}
                  reviews={item.products?.review_count || 0}
                  type={item.products?.condition || ''}
                />
                <Button
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2 h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => handleRemoveItem(item.product_id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}

        {/* Recommendations */}
        {items.length > 0 && (
          <div className="mt-12">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">You Might Also Like</h2>
              <Button variant="ghost" asChild>
                <Link to="/explore">View More</Link>
              </Button>
            </div>
            <p className="text-muted-foreground mb-4">Based on your wishlist items</p>
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                <p>Personalized recommendations based on your saved items</p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </>
  )
}

export default Wishlist
