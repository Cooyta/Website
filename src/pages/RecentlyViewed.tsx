import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '@/integrations/supabase/client'
import { useAuth } from '@/contexts/AuthContext'
import { useViewedItems } from '@/contexts/ViewedItemsContext'
import { useCurrency } from '@/contexts/CurrencyContext'
import { ProductCard } from '@/components/ProductCard'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { EmptyState } from '@/components/EmptyState'
import { SEO } from '@/components/SEO'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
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
  Eye, 
  Clock, 
  Trash2, 
  ShoppingBag,
  History,
  Calendar
} from 'lucide-react'
import { toast } from 'sonner'

interface ViewedProduct {
  id: string
  product_id: string
  viewed_at: string
  product: {
    id: string
    title: string
    price: number
    images: string[] | null
    is_available: boolean | null
    seller_id: string
    profiles?: {
      username: string | null
      display_name: string | null
    }
  } | null
}

const RecentlyViewed = () => {
  const { user } = useAuth()
  const { items: viewedItems, loading: contextLoading, refresh } = useViewedItems()
  const { formatPrice } = useCurrency()
  const navigate = useNavigate()
  
  const [products, setProducts] = useState<ViewedProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [clearing, setClearing] = useState(false)

  useEffect(() => {
    if (!user) {
      navigate('/login')
      return
    }
    fetchViewedProducts()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, viewedItems, navigate])

  const fetchViewedProducts = async () => {
    if (!user || viewedItems.length === 0) {
      setProducts([])
      setLoading(false)
      return
    }

    setLoading(true)
    try {
      const productIds = viewedItems.map(item => item.product_id)
      
      const { data, error } = await supabase
        .from('products')
        .select(`
          id,
          title,
          price,
          images,
          is_available,
          seller_id,
          profiles!products_seller_id_fkey (
            username,
            display_name
          )
        `)
        .in('id', productIds)

      if (error) {
        console.error('Error fetching viewed products:', error)
        toast.error('Failed to load recently viewed products')
        return
      }

      // Map the products with their view timestamps
      const viewedWithProducts: ViewedProduct[] = viewedItems
        .map(viewItem => {
          const product = data?.find(p => p.id === viewItem.product_id)
          return {
            id: viewItem.id,
            product_id: viewItem.product_id,
            viewed_at: viewItem.viewed_at,
            product: product || null
          }
        })
        .filter(item => item.product !== null)

      setProducts(viewedWithProducts)
    } catch (error) {
      console.error('Error fetching viewed products:', error)
      toast.error('Failed to load recently viewed products')
    } finally {
      setLoading(false)
    }
  }

  const handleClearHistory = async () => {
    if (!user) return
    
    setClearing(true)
    try {
      const { error } = await supabase
        .from('viewed_items')
        .delete()
        .eq('user_id', user.id)

      if (error) {
        throw error
      }

      setProducts([])
      await refresh()
      toast.success('Viewing history cleared')
    } catch (error) {
      console.error('Error clearing history:', error)
      toast.error('Failed to clear history')
    } finally {
      setClearing(false)
    }
  }

  const handleRemoveItem = async (itemId: string) => {
    try {
      const { error } = await supabase
        .from('viewed_items')
        .delete()
        .eq('id', itemId)

      if (error) {
        throw error
      }

      setProducts(prev => prev.filter(p => p.id !== itemId))
      await refresh()
      toast.success('Item removed from history')
    } catch (error) {
      console.error('Error removing item:', error)
      toast.error('Failed to remove item')
    }
  }

  const formatViewedTime = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / (1000 * 60))
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    return date.toLocaleDateString()
  }

  // Group products by date
  const groupedProducts = products.reduce((groups, item) => {
    const date = new Date(item.viewed_at).toDateString()
    if (!groups[date]) {
      groups[date] = []
    }
    groups[date].push(item)
    return groups
  }, {} as Record<string, ViewedProduct[]>)

  const dateGroups = Object.entries(groupedProducts).sort(
    ([a], [b]) => new Date(b).getTime() - new Date(a).getTime()
  )

  const formatDateHeader = (dateString: string) => {
    const date = new Date(dateString)
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    if (date.toDateString() === today.toDateString()) return 'Today'
    if (date.toDateString() === yesterday.toDateString()) return 'Yesterday'
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <SEO title="Recently Viewed" description="View products you've recently browsed on Bor marketplace." />
        <div className="flex items-center justify-center min-h-[60vh]">
          <EmptyState
            title="Sign in required"
            description="Please sign in to view your browsing history."
            icon={Eye}
            action={{
              label: "Sign In",
              href: "/login"
            }}
          />
        </div>
      </div>
    )
  }

  if (loading || contextLoading) {
    return (
      <div className="min-h-screen bg-background">
        <SEO title="Recently Viewed" description="View products you've recently browsed on Bor marketplace." />
        <LoadingSpinner size="lg" text="Loading your history..." />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <SEO title="Recently Viewed" description="View products you've recently browsed on Bor marketplace." />
      
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <History className="h-7 w-7 text-primary" />
              <h1 className="text-3xl font-bold">Recently Viewed</h1>
            </div>
            <p className="text-muted-foreground">
              {products.length > 0 
                ? `You've viewed ${products.length} product${products.length === 1 ? '' : 's'} recently`
                : 'Your browsing history will appear here'
              }
            </p>
          </div>
          {products.length > 0 && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="text-destructive hover:text-destructive">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Clear History
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Clear browsing history?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will remove all items from your recently viewed history. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleClearHistory}
                    disabled={clearing}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    {clearing ? 'Clearing...' : 'Clear All'}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>

        {/* Content */}
        {products.length === 0 ? (
          <EmptyState
            title="No recently viewed products"
            description="Products you view will appear here. Start exploring to build your history!"
            icon={Eye}
            action={{
              label: "Explore Products",
              href: "/explore"
            }}
          />
        ) : (
          <div className="space-y-8">
            {dateGroups.map(([date, items]) => (
              <div key={date}>
                <div className="flex items-center gap-2 mb-4">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <h2 className="text-lg font-semibold">{formatDateHeader(date)}</h2>
                  <Badge variant="secondary">{items.length} items</Badge>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {items.map((item) => (
                    <div key={item.id} className="relative group">
                      {/* Time badge */}
                      <Badge 
                        variant="secondary" 
                        className="absolute top-2 left-2 z-10 gap-1"
                      >
                        <Clock className="h-3 w-3" />
                        {formatViewedTime(item.viewed_at)}
                      </Badge>
                      
                      {/* Remove button */}
                      <Button
                        variant="destructive"
                        size="icon"
                        className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8"
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          handleRemoveItem(item.id)
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>

                      {item.product && (
                        <ProductCard
                          id={item.product.id}
                          title={item.product.title}
                          price={item.product.price}
                          image={item.product.images?.[0] || '/placeholder.svg'}
                          rating={4.0}
                          reviews={0}
                          type="Product"
                          seller={item.product.profiles?.display_name || item.product.profiles?.username || 'Seller'}
                          sellerId={item.product.seller_id}
                          inStock={item.product.is_available !== false}
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Quick Actions */}
        {products.length > 0 && (
          <Card className="mt-8">
            <CardContent className="py-6">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <ShoppingBag className="h-8 w-8 text-primary" />
                  <div>
                    <h3 className="font-semibold">Continue Shopping</h3>
                    <p className="text-sm text-muted-foreground">
                      Found something you like? Explore more products!
                    </p>
                  </div>
                </div>
                <Button asChild>
                  <Link to="/explore">
                    Browse All Products
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

export default RecentlyViewed
