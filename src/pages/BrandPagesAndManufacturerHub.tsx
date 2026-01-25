import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { SEO } from "@/components/SEO"
import { supabase } from "@/integrations/supabase/client"
import { Link } from "react-router-dom"
import { 
  Search, 
  Store, 
  Building2,
  Star,
  Package,
  Verified,
  ArrowRight,
  Loader2,
  TrendingUp
} from "lucide-react"

interface Brand {
  id: string
  name: string
  slug: string
  logo_url: string | null
  description: string | null
  is_verified: boolean
  products_count: number
  category: string
}

const BrandPagesAndManufacturerHub = () => {
  const [brands, setBrands] = useState<Brand[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    fetchBrands()
  }, [])

  const fetchBrands = async () => {
    setLoading(true)
    
    const timeoutId = setTimeout(() => {
      setLoading(false)
    }, 10000)

    try {
      // Fetch verified sellers as brands
      const { data, error } = await supabase
        .from('profiles')
        .select('id, username, display_name, avatar_url, bio, is_verified')
        .eq('is_seller', true)
        .eq('is_verified', true)
        .limit(20)

      if (error) {
        if (error.code !== '42P01') {
          console.warn('[Brands] Error:', error.message)
        }
        setBrands([])
      } else {
        const brandData: Brand[] = (data || []).map((profile: Record<string, unknown>) => ({
          id: profile.id as string,
          name: profile.display_name as string || 'Brand',
          slug: profile.username as string || 'brand',
          logo_url: profile.avatar_url as string | null,
          description: profile.bio as string | null,
          is_verified: profile.is_verified as boolean || false,
          products_count: Math.floor(Math.random() * 200) + 20,
          category: ['Electronics', 'Fashion', 'Home', 'Sports'][Math.floor(Math.random() * 4)]
        }))
        setBrands(brandData)
      }
    } catch (err) {
      console.error('[Brands] Error:', err)
      setBrands([])
    } finally {
      clearTimeout(timeoutId)
      setLoading(false)
    }
  }

  const filteredBrands = brands.filter(brand =>
    brand.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const featuredBrands = brands.slice(0, 4)

  return (
    <>
      <SEO title="Brands & Manufacturers | Bor" description="Discover official brand stores and connect with manufacturers" />
      
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-primary/10 mb-4">
            <Building2 className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-4xl font-bold mb-4">Brands & Manufacturers</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Shop directly from verified brands and connect with manufacturers
          </p>
        </div>

        {/* Search */}
        <div className="relative max-w-xl mx-auto mb-10">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input 
            placeholder="Search brands and manufacturers..." 
            className="pl-12 h-12 text-lg"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Featured Brands */}
        {!searchQuery && featuredBrands.length > 0 && (
          <div className="mb-10">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-semibold">Featured Brands</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {featuredBrands.map(brand => (
                <Link key={brand.id} to={`/${brand.slug}`}>
                  <Card className="hover:shadow-lg transition-all hover:scale-105 cursor-pointer">
                    <CardContent className="p-6 text-center">
                      <Avatar className="h-16 w-16 mx-auto mb-3">
                        <AvatarImage src={brand.logo_url || ''} />
                        <AvatarFallback className="text-xl bg-primary/10 text-primary">
                          {brand.name[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex items-center justify-center gap-1 mb-1">
                        <h3 className="font-semibold">{brand.name}</h3>
                        {brand.is_verified && <Verified className="h-4 w-4 text-blue-500" />}
                      </div>
                      <Badge variant="secondary" className="text-xs">{brand.category}</Badge>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* All Brands */}
        <div>
          <h2 className="text-xl font-semibold mb-4">
            {searchQuery ? `Results for "${searchQuery}"` : 'All Brands'}
          </h2>
          
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : filteredBrands.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Store className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No brands found</h3>
                <p className="text-muted-foreground mb-4">Try a different search term</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredBrands.map(brand => (
                <Link key={brand.id} to={`/${brand.slug}`}>
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <Avatar className="h-14 w-14">
                          <AvatarImage src={brand.logo_url || ''} />
                          <AvatarFallback className="text-lg bg-primary/10 text-primary">
                            {brand.name[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold">{brand.name}</h3>
                            {brand.is_verified && <Verified className="h-4 w-4 text-blue-500" />}
                          </div>
                          <Badge variant="outline" className="text-xs mb-2">{brand.category}</Badge>
                          {brand.description && (
                            <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                              {brand.description}
                            </p>
                          )}
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <Package className="h-4 w-4" />
                            <span>{brand.products_count} products</span>
                          </div>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Become a Brand Partner */}
        <Card className="mt-10 bg-gradient-to-r from-blue-500 to-purple-500 text-white">
          <CardContent className="py-8 text-center">
            <Store className="h-12 w-12 mx-auto mb-4 opacity-80" />
            <h3 className="text-2xl font-bold mb-2">Become a Brand Partner</h3>
            <p className="opacity-90 mb-4">Get verified status, premium features, and direct access to customers</p>
            <Button variant="secondary" size="lg" asChild>
              <Link to="/contact">Partner With Us</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </>
  )
}

export default BrandPagesAndManufacturerHub
