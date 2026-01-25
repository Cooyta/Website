import { useState, useEffect, useMemo } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { supabase } from '@/integrations/supabase/client'
import { useCurrency } from '@/contexts/CurrencyContext'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { EmptyState } from '@/components/EmptyState'
import { SEO } from '@/components/SEO'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { 
  Scale, 
  X, 
  Star, 
  Check, 
  Minus,
  ShoppingCart,
  ExternalLink,
  Plus,
  Search
} from 'lucide-react'
import { toast } from 'sonner'
import { useCart } from '@/contexts/CartContext'

interface CompareProduct {
  id: string
  title: string
  description: string
  price: number
  images: string[] | null
  is_available: boolean | null
  material: string | null
  condition: string | null
  weight: number | null
  dimensions: { width?: number; height?: number; depth?: number } | null
  attributes: Record<string, unknown> | null
  seller_id: string
  rating?: number
  reviews_count?: number
  profiles?: {
    username: string | null
    display_name: string | null
  }
}

const MAX_COMPARE_ITEMS = 4

const Compare = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const { formatPrice } = useCurrency()
  const { addToCart } = useCart()
  
  const [products, setProducts] = useState<CompareProduct[]>([])
  const [loading, setLoading] = useState(true)

  const productIds = useMemo(() => {
    const idsParam = searchParams.get('ids')
    if (!idsParam) return []
    return idsParam.split(',').filter(Boolean).slice(0, MAX_COMPARE_ITEMS)
  }, [searchParams])

  useEffect(() => {
    fetchProducts()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productIds])

  const fetchProducts = async () => {
    if (productIds.length === 0) {
      setProducts([])
      setLoading(false)
      return
    }

    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('products')
        .select(`
          id,
          title,
          description,
          price,
          images,
          is_available,
          material,
          condition,
          weight,
          dimensions,
          attributes,
          seller_id,
          profiles!products_seller_id_fkey (
            username,
            display_name
          )
        `)
        .in('id', productIds)

      if (error) {
        console.error('Error fetching products:', error)
        toast.error('Failed to load products for comparison')
        return
      }

      // Add mock rating data and preserve order from URL
      const productsWithRatings = productIds
        .map(id => {
          const product = data?.find(p => p.id === id)
          if (!product) return null
          return {
            ...product,
            rating: 3.5 + Math.random() * 1.5,
            reviews_count: Math.floor(Math.random() * 200)
          }
        })
        .filter((p): p is CompareProduct => p !== null)

      setProducts(productsWithRatings)
    } catch (error) {
      console.error('Error fetching products:', error)
      toast.error('Failed to load products for comparison')
    } finally {
      setLoading(false)
    }
  }

  const handleRemoveProduct = (productId: string) => {
    const newIds = productIds.filter(id => id !== productId)
    if (newIds.length === 0) {
      setSearchParams({})
    } else {
      setSearchParams({ ids: newIds.join(',') })
    }
  }

  const handleAddToCart = (product: CompareProduct) => {
    addToCart({
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.images?.[0] || '/placeholder.svg'
    })
    toast.success(`${product.title} added to cart`)
  }

  const getComparisonValue = (product: CompareProduct, key: string): string | React.ReactNode => {
    switch (key) {
      case 'price':
        return formatPrice(product.price)
      case 'availability':
        return product.is_available ? (
          <Badge className="bg-green-500">In Stock</Badge>
        ) : (
          <Badge variant="destructive">Out of Stock</Badge>
        )
      case 'rating':
        return (
          <div className="flex items-center gap-1">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            <span>{product.rating?.toFixed(1) || 'N/A'}</span>
            <span className="text-muted-foreground text-xs">
              ({product.reviews_count || 0})
            </span>
          </div>
        )
      case 'material':
        return product.material || <Minus className="h-4 w-4 text-muted-foreground" />
      case 'condition':
        return product.condition ? (
          <Badge variant="secondary">{product.condition}</Badge>
        ) : (
          <Minus className="h-4 w-4 text-muted-foreground" />
        )
      case 'weight':
        return product.weight ? `${product.weight} kg` : <Minus className="h-4 w-4 text-muted-foreground" />
      case 'dimensions':
        if (product.dimensions && typeof product.dimensions === 'object') {
          const d = product.dimensions as { width?: number; height?: number; depth?: number }
          if (d.width || d.height || d.depth) {
            return `${d.width || '-'} × ${d.height || '-'} × ${d.depth || '-'} cm`
          }
        }
        return <Minus className="h-4 w-4 text-muted-foreground" />
      case 'seller':
        return product.profiles?.display_name || product.profiles?.username || 'Unknown'
      default:
        return <Minus className="h-4 w-4 text-muted-foreground" />
    }
  }

  const comparisonRows = [
    { key: 'price', label: 'Price' },
    { key: 'availability', label: 'Availability' },
    { key: 'rating', label: 'Rating' },
    { key: 'seller', label: 'Seller' },
    { key: 'material', label: 'Material' },
    { key: 'condition', label: 'Condition' },
    { key: 'weight', label: 'Weight' },
    { key: 'dimensions', label: 'Dimensions' },
  ]

  // Find best values for highlighting
  const getBestValue = (key: string): string | null => {
    if (products.length < 2) return null
    
    switch (key) {
      case 'price': {
        const minPrice = Math.min(...products.map(p => p.price))
        return products.find(p => p.price === minPrice)?.id || null
      }
      case 'rating': {
        const maxRating = Math.max(...products.map(p => p.rating || 0))
        return products.find(p => p.rating === maxRating)?.id || null
      }
      default:
        return null
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <SEO title="Compare Products" description="Compare products side by side on Bor marketplace." />
        <LoadingSpinner size="lg" text="Loading comparison..." />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <SEO title="Compare Products" description="Compare products side by side on Bor marketplace." />
      
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Scale className="h-7 w-7 text-primary" />
              <h1 className="text-3xl font-bold">Compare Products</h1>
            </div>
            <p className="text-muted-foreground">
              {products.length > 0 
                ? `Comparing ${products.length} product${products.length === 1 ? '' : 's'} (max ${MAX_COMPARE_ITEMS})`
                : 'Add products to compare their features'
              }
            </p>
          </div>
          {products.length > 0 && products.length < MAX_COMPARE_ITEMS && (
            <Button asChild variant="outline">
              <Link to="/explore">
                <Plus className="h-4 w-4 mr-2" />
                Add More Products
              </Link>
            </Button>
          )}
        </div>

        {/* Content */}
        {products.length === 0 ? (
          <EmptyState
            title="No products to compare"
            description="Add products to your comparison from the product pages or search results."
            icon={Scale}
            action={{
              label: "Browse Products",
              href: "/explore"
            }}
            secondaryAction={{
              label: "Search Products",
              href: "/search"
            }}
          />
        ) : (
          <Card>
            <CardContent className="p-0 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[200px] min-w-[150px]">Feature</TableHead>
                    {products.map((product) => (
                      <TableHead key={product.id} className="min-w-[200px]">
                        <div className="space-y-3">
                          {/* Product Image */}
                          <div className="relative">
                            <Link to={`/product/${product.id}`}>
                              <img
                                src={product.images?.[0] || '/placeholder.svg'}
                                alt={product.title}
                                className="w-full h-32 object-cover rounded-lg"
                              />
                            </Link>
                            <Button
                              variant="destructive"
                              size="icon"
                              className="absolute -top-2 -right-2 h-6 w-6"
                              onClick={() => handleRemoveProduct(product.id)}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                          
                          {/* Product Title */}
                          <Link 
                            to={`/product/${product.id}`}
                            className="font-semibold text-sm hover:text-primary line-clamp-2 block"
                          >
                            {product.title}
                          </Link>
                          
                          {/* Actions */}
                          <div className="flex gap-2">
                            <Button 
                              size="sm" 
                              className="flex-1"
                              onClick={() => handleAddToCart(product)}
                              disabled={!product.is_available}
                            >
                              <ShoppingCart className="h-3 w-3 mr-1" />
                              Add
                            </Button>
                            <Button size="sm" variant="outline" asChild>
                              <Link to={`/product/${product.id}`}>
                                <ExternalLink className="h-3 w-3" />
                              </Link>
                            </Button>
                          </div>
                        </div>
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {comparisonRows.map((row) => {
                    const bestId = getBestValue(row.key)
                    return (
                      <TableRow key={row.key}>
                        <TableCell className="font-medium">{row.label}</TableCell>
                        {products.map((product) => (
                          <TableCell 
                            key={product.id}
                            className={bestId === product.id ? 'bg-green-50 dark:bg-green-950/20' : ''}
                          >
                            <div className="flex items-center gap-2">
                              {getComparisonValue(product, row.key)}
                              {bestId === product.id && (
                                <Badge variant="outline" className="text-green-600 border-green-300 text-xs">
                                  Best
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                        ))}
                      </TableRow>
                    )
                  })}
                  
                  {/* Description row */}
                  <TableRow>
                    <TableCell className="font-medium align-top">Description</TableCell>
                    {products.map((product) => (
                      <TableCell key={product.id} className="align-top">
                        <p className="text-sm text-muted-foreground line-clamp-4">
                          {product.description || 'No description available'}
                        </p>
                      </TableCell>
                    ))}
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        {/* Tips */}
        {products.length > 0 && products.length < MAX_COMPARE_ITEMS && (
          <Card className="bg-muted/50">
            <CardContent className="py-4">
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <Search className="h-5 w-5" />
                <span>
                  <strong>Tip:</strong> You can compare up to {MAX_COMPARE_ITEMS} products. 
                  Browse products and click "Compare" to add more items.
                </span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Summary for 2+ products */}
        {products.length >= 2 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Lowest Price */}
                <div className="p-4 bg-green-50 dark:bg-green-950/20 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Best Price</p>
                  <p className="font-semibold">
                    {products.reduce((min, p) => p.price < min.price ? p : min, products[0]).title}
                  </p>
                  <p className="text-green-600 font-bold">
                    {formatPrice(Math.min(...products.map(p => p.price)))}
                  </p>
                </div>
                
                {/* Highest Rated */}
                <div className="p-4 bg-yellow-50 dark:bg-yellow-950/20 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Highest Rated</p>
                  <p className="font-semibold">
                    {products.reduce((max, p) => (p.rating || 0) > (max.rating || 0) ? p : max, products[0]).title}
                  </p>
                  <div className="flex items-center gap-1 text-yellow-600 font-bold">
                    <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                    {Math.max(...products.map(p => p.rating || 0)).toFixed(1)}
                  </div>
                </div>
                
                {/* In Stock */}
                <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Availability</p>
                  <p className="font-semibold">
                    {products.filter(p => p.is_available).length} of {products.length} in stock
                  </p>
                  <div className="flex gap-1 mt-1">
                    {products.map(p => (
                      <div 
                        key={p.id}
                        className={`w-3 h-3 rounded-full ${p.is_available ? 'bg-green-500' : 'bg-red-500'}`}
                        title={p.title}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

export default Compare
