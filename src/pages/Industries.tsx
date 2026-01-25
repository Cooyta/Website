import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { SEO } from "@/components/SEO"
import { supabase } from "@/integrations/supabase/client"
import { Link } from "react-router-dom"
import { 
  Building2, 
  Cpu, 
  Heart, 
  Home,
  Car,
  Shirt,
  UtensilsCrossed,
  Palette,
  Wrench,
  Leaf,
  ArrowRight,
  Loader2,
  TrendingUp
} from 'lucide-react'

interface IndustryCategory {
  id: string
  name: string
  slug: string
  description: string
  icon: React.ElementType
  productCount: number
  trending: boolean
  color: string
}

const industryCategories: IndustryCategory[] = [
  { id: '1', name: 'Electronics & Technology', slug: 'electronics', description: 'Computers, phones, gadgets and tech accessories', icon: Cpu, productCount: 0, trending: true, color: 'bg-blue-500' },
  { id: '2', name: 'Fashion & Apparel', slug: 'fashion', description: 'Clothing, shoes, accessories and jewelry', icon: Shirt, productCount: 0, trending: true, color: 'bg-pink-500' },
  { id: '3', name: 'Home & Living', slug: 'home', description: 'Furniture, decor, kitchen and garden', icon: Home, productCount: 0, trending: false, color: 'bg-orange-500' },
  { id: '4', name: 'Health & Beauty', slug: 'health', description: 'Skincare, makeup, wellness and fitness', icon: Heart, productCount: 0, trending: true, color: 'bg-red-500' },
  { id: '5', name: 'Automotive', slug: 'automotive', description: 'Parts, accessories and vehicle care', icon: Car, productCount: 0, trending: false, color: 'bg-gray-500' },
  { id: '6', name: 'Food & Beverages', slug: 'food', description: 'Gourmet, specialty foods and beverages', icon: UtensilsCrossed, productCount: 0, trending: false, color: 'bg-yellow-500' },
  { id: '7', name: 'Arts & Crafts', slug: 'arts', description: 'Handmade, artwork, and craft supplies', icon: Palette, productCount: 0, trending: true, color: 'bg-purple-500' },
  { id: '8', name: 'Industrial & Tools', slug: 'industrial', description: 'Tools, equipment and industrial supplies', icon: Wrench, productCount: 0, trending: false, color: 'bg-slate-500' },
  { id: '9', name: 'Sustainable & Eco', slug: 'eco', description: 'Eco-friendly and sustainable products', icon: Leaf, productCount: 0, trending: true, color: 'bg-green-500' }
]

const Industries = () => {
  const [categories, setCategories] = useState<IndustryCategory[]>(industryCategories)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProductCounts()
  }, [])

  const fetchProductCounts = async () => {
    setLoading(true)
    
    const timeoutId = setTimeout(() => {
      setLoading(false)
    }, 10000)

    try {
      // Fetch product counts from categories table
      const { data, error } = await supabase
        .from('categories')
        .select('name, slug, product_count')
        .limit(20)

      if (!error && data) {
        // Update counts from database
        setCategories(prev => prev.map(cat => {
          const dbCat = data.find((d: { slug: string }) => d.slug === cat.slug)
          return dbCat ? { ...cat, productCount: dbCat.product_count || 0 } : cat
        }))
      }
    } catch (err) {
      console.error('[Industries] Error:', err)
    } finally {
      clearTimeout(timeoutId)
      setLoading(false)
    }
  }

  const trendingCategories = categories.filter(c => c.trending)

  return (
    <>
      <SEO title="Industries | Bor" description="Browse products by industry category" />
      
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-primary/10 mb-4">
            <Building2 className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-4xl font-bold mb-4">Shop by Industry</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Find products organized by industry and sector. From technology to sustainable goods.
          </p>
        </div>

        {/* Trending Industries */}
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-semibold">Trending Industries</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {trendingCategories.map(cat => (
              <Link key={cat.id} to={`/categories/${cat.slug}`}>
                <Card className="hover:shadow-lg transition-all hover:scale-105 cursor-pointer h-full">
                  <CardContent className="p-4 text-center">
                    <div className={`inline-flex items-center justify-center h-12 w-12 rounded-full ${cat.color}/10 mb-3`}>
                      <cat.icon className={`h-6 w-6 ${cat.color.replace('bg-', 'text-')}`} />
                    </div>
                    <h3 className="font-medium text-sm">{cat.name}</h3>
                    <Badge variant="secondary" className="mt-2 text-xs">Trending</Badge>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>

        {/* All Industries */}
        <h2 className="text-xl font-semibold mb-4">All Industries</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map(cat => (
            <Link key={cat.id} to={`/categories/${cat.slug}`}>
              <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className={`flex-shrink-0 h-14 w-14 rounded-xl ${cat.color}/10 flex items-center justify-center`}>
                      <cat.icon className={`h-7 w-7 ${cat.color.replace('bg-', 'text-')}`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-semibold">{cat.name}</h3>
                        <ArrowRight className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{cat.description}</p>
                      <span className="text-xs text-muted-foreground">
                        {loading ? '...' : `${cat.productCount} products`}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* CTA */}
        <Card className="mt-10 bg-gradient-to-r from-primary/5 to-primary/10">
          <CardContent className="py-8 text-center">
            <h3 className="text-xl font-bold mb-2">Can't find your industry?</h3>
            <p className="text-muted-foreground mb-4">Browse all categories or search for specific products</p>
            <div className="flex gap-4 justify-center">
              <Button asChild>
                <Link to="/categories">Browse Categories</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/search">Search Products</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}

export default Industries
