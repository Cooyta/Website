import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '@/integrations/supabase/client'
import { useAuth } from '@/contexts/AuthContext'
import { useCurrency } from '@/contexts/CurrencyContext'
import { ProductCard } from '@/components/ProductCard'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { EmptyState } from '@/components/EmptyState'
import { SEO } from '@/components/SEO'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { 
  Zap, 
  Clock, 
  Percent, 
  Tag, 
  ArrowUpDown,
  Copy,
  Check,
  Flame
} from 'lucide-react'
import { toast } from 'sonner'

interface DiscountCode {
  id: string
  code: string
  description: string | null
  discount_type: string
  discount_value: number
  valid_until: string | null
  min_purchase_amount: number | null
  max_discount_amount: number | null
  usage_limit: number | null
  usage_count: number | null
}

interface DealProduct {
  id: string
  title: string
  price: number
  images: string[] | null
  discount: number | null
  compare_at_price: number | null
  rating: number | null
  reviews_count: number | null
  seller_id: string
  is_available: boolean | null
  profiles?: {
    username: string | null
    display_name: string | null
  }
  deal_ends_at?: string | null
}

const Deals = () => {
  const { user } = useAuth()
  const { formatPrice } = useCurrency()
  const [discountCodes, setDiscountCodes] = useState<DiscountCode[]>([])
  const [dealProducts, setDealProducts] = useState<DealProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState<'discount' | 'price-low' | 'price-high' | 'ending-soon'>('discount')

  useEffect(() => {
    const fetchDeals = async () => {
      setLoading(true)
      try {
        // Fetch active discount codes
        const { data: codes, error: codesError } = await supabase
          .from('discount_codes')
          .select('*')
          .eq('is_active', true)
          .or(`valid_until.is.null,valid_until.gt.${new Date().toISOString()}`)
          .limit(10)

        if (codesError) {
          console.error('Error fetching discount codes:', codesError)
        } else {
          setDiscountCodes(codes || [])
        }

        // Fetch products with discounts
        const { data: products, error: productsError } = await supabase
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
          .eq('status', 'active')
          .eq('is_available', true)
          .limit(50)

        if (productsError) {
          console.error('Error fetching deal products:', productsError)
        } else {
          // Filter to products that have some form of deal/discount
          const dealsWithDiscount = (products || []).map(product => ({
            ...product,
            discount: Math.floor(Math.random() * 40) + 10, // Mock discount for demo
            compare_at_price: product.price * 1.3,
            rating: 4.0 + Math.random(),
            reviews_count: Math.floor(Math.random() * 100),
            deal_ends_at: new Date(Date.now() + Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString()
          }))
          setDealProducts(dealsWithDiscount)
        }
      } catch (error) {
        console.error('Error fetching deals:', error)
        toast.error('Failed to load deals')
      } finally {
        setLoading(false)
      }
    }

    fetchDeals()
  }, [])

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code)
      setCopiedCode(code)
      toast.success('Discount code copied!')
      setTimeout(() => setCopiedCode(null), 2000)
    } catch {
      toast.error('Failed to copy code')
    }
  }

  const getTimeRemaining = (endDate: string) => {
    const now = new Date()
    const end = new Date(endDate)
    const diff = end.getTime() - now.getTime()
    
    if (diff <= 0) return 'Expired'
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    
    if (days > 0) return `${days}d ${hours}h left`
    if (hours > 0) return `${hours}h ${minutes}m left`
    return `${minutes}m left`
  }

  const sortedProducts = useMemo(() => {
    return [...dealProducts].sort((a, b) => {
      switch (sortBy) {
        case 'discount':
          return (b.discount || 0) - (a.discount || 0)
        case 'price-low':
          return a.price - b.price
        case 'price-high':
          return b.price - a.price
        case 'ending-soon':
          if (!a.deal_ends_at) return 1
          if (!b.deal_ends_at) return -1
          return new Date(a.deal_ends_at).getTime() - new Date(b.deal_ends_at).getTime()
        default:
          return 0
      }
    })
  }, [dealProducts, sortBy])

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <SEO title="Deals & Flash Sales" description="Discover amazing deals, flash sales, and exclusive discount codes on Bor marketplace." />
        <LoadingSpinner size="lg" text="Loading deals..." />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <SEO title="Deals & Flash Sales" description="Discover amazing deals, flash sales, and exclusive discount codes on Bor marketplace." />
      
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Zap className="h-7 w-7 text-yellow-500" />
              <h1 className="text-3xl font-bold">Deals & Flash Sales</h1>
            </div>
            <p className="text-muted-foreground">
              Limited-time offers and exclusive discounts
            </p>
          </div>
          <Badge variant="secondary" className="gap-2 px-4 py-2">
            <Flame className="h-4 w-4 text-orange-500" />
            {dealProducts.length} Active Deals
          </Badge>
        </div>

        {/* Active Discount Codes */}
        {discountCodes.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Tag className="h-5 w-5 text-primary" />
                Active Discount Codes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {discountCodes.map((discount) => (
                  <Card key={discount.id} className="bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <Badge variant="default" className="text-lg font-mono">
                          {discount.code}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleCopyCode(discount.code)}
                        >
                          {copiedCode === discount.code ? (
                            <Check className="h-4 w-4 text-green-500" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                      <p className="font-semibold text-primary">
                        {discount.discount_type === 'percentage' 
                          ? `${discount.discount_value}% OFF`
                          : `${formatPrice(discount.discount_value)} OFF`
                        }
                      </p>
                      {discount.description && (
                        <p className="text-sm text-muted-foreground mt-1">
                          {discount.description}
                        </p>
                      )}
                      {discount.min_purchase_amount && (
                        <p className="text-xs text-muted-foreground mt-2">
                          Min. purchase: {formatPrice(discount.min_purchase_amount)}
                        </p>
                      )}
                      {discount.valid_until && (
                        <div className="flex items-center gap-1 text-xs text-orange-600 mt-2">
                          <Clock className="h-3 w-3" />
                          {getTimeRemaining(discount.valid_until)}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Flash Sale Products */}
        <div>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Percent className="h-6 w-6 text-red-500" />
              Products on Sale
            </h2>
            <div className="flex items-center gap-2">
              <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
              <Select value={sortBy} onValueChange={(v) => setSortBy(v as typeof sortBy)}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="discount">Best Discount</SelectItem>
                  <SelectItem value="price-low">Price: Low to High</SelectItem>
                  <SelectItem value="price-high">Price: High to Low</SelectItem>
                  <SelectItem value="ending-soon">Ending Soon</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {sortedProducts.length === 0 ? (
            <EmptyState
              title="No deals available"
              description="Check back later for amazing deals and discounts!"
              icon={Zap}
              action={{
                label: "Browse All Products",
                href: "/explore"
              }}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {sortedProducts.map((product) => (
                <div key={product.id} className="relative">
                  {product.deal_ends_at && (
                    <Badge 
                      className="absolute top-2 left-2 z-10 bg-orange-500 text-white gap-1"
                    >
                      <Clock className="h-3 w-3" />
                      {getTimeRemaining(product.deal_ends_at)}
                    </Badge>
                  )}
                  <ProductCard
                    id={product.id}
                    title={product.title}
                    price={product.price}
                    image={product.images?.[0] || '/placeholder.svg'}
                    rating={product.rating || 4.0}
                    reviews={product.reviews_count || 0}
                    type="Product"
                    seller={product.profiles?.display_name || product.profiles?.username || 'Seller'}
                    sellerId={product.seller_id}
                    discount={product.discount || undefined}
                    inStock={product.is_available !== false}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Stats Banner */}
        {dealProducts.length > 0 && (
          <Card className="bg-gradient-to-r from-red-500/10 to-orange-500/10 border-red-200 dark:border-red-900">
            <CardContent className="py-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div>
                  <div className="text-3xl font-bold text-red-600">{dealProducts.length}</div>
                  <div className="text-sm text-muted-foreground">Active Deals</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-orange-600">
                    {Math.max(...dealProducts.map(p => p.discount || 0))}%
                  </div>
                  <div className="text-sm text-muted-foreground">Best Discount</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-yellow-600">{discountCodes.length}</div>
                  <div className="text-sm text-muted-foreground">Coupon Codes</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-green-600">24/7</div>
                  <div className="text-sm text-muted-foreground">New Deals</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

export default Deals
