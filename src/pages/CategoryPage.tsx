import { useState, useEffect, useCallback, useMemo } from 'react'
import { useParams, useSearchParams, Link } from 'react-router-dom'
import { supabase } from '@/integrations/supabase/client'
import { Grid3X3, List, SlidersHorizontal, ArrowUpDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { ProductCard } from '@/components/ProductCard'
import { CategoryNavigation, MobileCategoryNav, CategoryBar } from '@/components/CategoryNavigation'
import { CategoryBreadcrumbs } from '@/components/CategoryBreadcrumbs'
import { ProductFilters, MobileProductFilters } from '@/components/ProductFilters'
import { type FilterState, initialFilters } from '@/lib/filterUtils'
import { TrendingTags } from '@/components/TagCloud'
import { SEO } from '@/components/SEO'
import { Skeleton } from '@/components/ui/skeleton'
import { useCategories, useCategoryBreadcrumbs } from '@/hooks/useCategories'
import type { EntityType, Category } from '@/lib/categories'

interface CategoryPageProps {
  entityType: EntityType
}

interface ProductItem {
  id: string
  title: string
  price: number
  image: string
  rating: number
  reviews: number
  seller: string
  sellerId: string
  sellerAvatar?: string
  sellerVerified?: boolean
  type: string
  category: string
  condition?: string
  stock?: number
}

type SortOption = 'newest' | 'price_asc' | 'price_desc' | 'popular' | 'rating'

const CategoryPage = ({ entityType }: CategoryPageProps) => {
  const { category: categorySlug, '*': subPath } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState<ProductItem[]>([])
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [sortBy, setSortBy] = useState<SortOption>('newest')
  const [filters, setFilters] = useState<FilterState>(initialFilters)
  const [totalCount, setTotalCount] = useState(0)
  const [currentCategory, setCurrentCategory] = useState<Category | null>(null)

  // Build full category path
  const categoryPath = useMemo(() => {
    if (!categorySlug) return ''
    if (subPath) return `${categorySlug}.${subPath.replace(/\//g, '.')}`
    return categorySlug
  }, [categorySlug, subPath])

  const { categories, getCategoryBySlug } = useCategories({ entityType })
  const { breadcrumbs } = useCategoryBreadcrumbs(categoryPath)

  // Get current category info
  useEffect(() => {
    if (categorySlug) {
      const cat = getCategoryBySlug(categorySlug)
      setCurrentCategory(cat || null)
    } else {
      setCurrentCategory(null)
    }
  }, [categorySlug, getCategoryBySlug])

  // Fetch products with filters
  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      let query = supabase
        .from('products')
        .select(`
          *,
          profiles!products_seller_id_fkey(id, username, display_name, avatar_url, seller_rating, seller_verified)
        `, { count: 'exact' })
        .eq('status', 'active')

      // Category filter
      if (categoryPath) {
        query = query.like('category_path', `${categoryPath}%`)
      }

      // Condition filter
      if (filters.conditions.length > 0) {
        query = query.in('condition', filters.conditions)
      }

      // Price range
      if (filters.priceRange[0] > 0) {
        query = query.gte('price', filters.priceRange[0])
      }
      if (filters.priceRange[1] < 1000) {
        query = query.lte('price', filters.priceRange[1])
      }

      // Sorting
      switch (sortBy) {
        case 'price_asc':
          query = query.order('price', { ascending: true })
          break
        case 'price_desc':
          query = query.order('price', { ascending: false })
          break
        case 'popular':
          query = query.order('stock_quantity', { ascending: false })
          break
        case 'newest':
        default:
          query = query.order('created_at', { ascending: false })
      }

      query = query.limit(24)

      const { data, error, count } = await query

      if (error) throw error
      
      setProducts(data?.map(p => ({
        id: p.id,
        title: p.title,
        price: p.price,
        image: p.images?.[0] || '/placeholder.svg',
        rating: 4.5,
        reviews: Math.floor(Math.random() * 100),
        seller: p.profiles?.display_name || p.profiles?.username || 'Unknown',
        sellerId: p.seller_id,
        sellerAvatar: p.profiles?.avatar_url,
        sellerVerified: p.profiles?.seller_verified,
        type: 'product',
        category: p.category_path,
        condition: p.condition,
        stock: p.stock_quantity
      })) || [])
      
      setTotalCount(count || 0)
    } catch {
      setProducts([])
    } finally {
      setLoading(false)
    }
  }, [categoryPath, filters, sortBy])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  // Get entity label
  const getEntityLabel = () => {
    switch (entityType) {
      case 'product': return 'Products'
      case 'auction': return 'Auctions'
      case 'service': return 'Services'
      case 'content': return 'Content'
      default: return 'Products'
    }
  }

  // SEO meta
  const seoTitle = currentCategory 
    ? currentCategory.seo_title || `${currentCategory.name} - ${getEntityLabel()}`
    : `Browse ${getEntityLabel()}`
  
  const seoDescription = currentCategory
    ? currentCategory.seo_description || `Shop ${currentCategory.name.toLowerCase()} from verified sellers.`
    : `Discover amazing ${getEntityLabel().toLowerCase()} from our marketplace.`

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
      <SEO title={seoTitle} description={seoDescription} />

      {/* Breadcrumbs */}
      {categoryPath && (
        <CategoryBreadcrumbs 
          categoryPath={categoryPath} 
          entityType={entityType}
          className="mb-4"
        />
      )}

      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">
          {currentCategory?.name || getEntityLabel()}
        </h1>
        {currentCategory?.description && (
          <p className="text-muted-foreground">{currentCategory.description}</p>
        )}
      </div>

      {/* Category Bar (mobile) */}
      <div className="mb-4 md:hidden">
        <CategoryBar entityType={entityType} />
      </div>

      <div className="flex gap-6">
        {/* Sidebar */}
        <aside className="hidden md:block w-64 shrink-0">
          <div className="sticky top-24 space-y-6">
            <Card>
              <CardContent className="pt-6">
                <h3 className="font-semibold mb-4">Categories</h3>
                <CategoryNavigation entityType={entityType} />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <h3 className="font-semibold mb-4">Filters</h3>
                <ProductFilters 
                  filters={filters}
                  onFiltersChange={setFilters}
                />
              </CardContent>
            </Card>

            <TrendingTags />
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2">
              <MobileCategoryNav entityType={entityType} />
              <MobileProductFilters filters={filters} onFiltersChange={setFilters} />
              <span className="text-sm text-muted-foreground">
                {totalCount} {totalCount === 1 ? 'item' : 'items'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
                <SelectTrigger className="w-[160px]">
                  <ArrowUpDown className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="price_asc">Price: Low to High</SelectItem>
                  <SelectItem value="price_desc">Price: High to Low</SelectItem>
                  <SelectItem value="popular">Most Popular</SelectItem>
                  <SelectItem value="rating">Top Rated</SelectItem>
                </SelectContent>
              </Select>

              <div className="hidden sm:flex border rounded-md">
                <Button
                  variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                  size="sm"
                  className="rounded-r-none"
                  onClick={() => setViewMode('grid')}
                >
                  <Grid3X3 className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                  size="sm"
                  className="rounded-l-none"
                  onClick={() => setViewMode('list')}
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Products Grid */}
          {loading ? (
            <div className={`grid gap-4 ${viewMode === 'grid' ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4' : 'grid-cols-1'}`}>
              {[...Array(12)].map((_, i) => (
                <Card key={i}>
                  <Skeleton className="aspect-square" />
                  <CardContent className="pt-4 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-6 w-1/3" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : products.length === 0 ? (
            <Card className="p-12 text-center">
              <p className="text-muted-foreground mb-4">No products found in this category.</p>
              <Button asChild>
                <Link to={`/${entityType}s`}>Browse All {getEntityLabel()}</Link>
              </Button>
            </Card>
          ) : (
            <div className={`grid gap-4 ${viewMode === 'grid' ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4' : 'grid-cols-1'}`}>
              {products.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {/* Load More */}
          {products.length > 0 && products.length < totalCount && (
            <div className="mt-8 text-center">
              <Button variant="outline">Load More</Button>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default CategoryPage

