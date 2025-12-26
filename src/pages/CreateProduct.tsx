// src/pages/CreateProduct.tsx
// Page for listing new products

import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Package, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SEO } from '@/components/SEO'
import { Link } from 'react-router-dom'

const CreateProduct = () => {
  const { user, loading } = useAuth()
  const navigate = useNavigate()

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!loading && !user) {
      navigate('/login', { 
        replace: true, 
        state: { from: '/create-product', message: 'Please sign in to list a product' }
      })
    }
  }, [user, loading, navigate])

  // Show loading state while checking auth
  if (loading) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <Skeleton className="h-10 w-48" />
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-64" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-10 w-full" />
          </CardContent>
        </Card>
      </div>
    )
  }

  // Show loading state while redirecting (prevents blank screen)
  if (!user) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <div className="flex items-center justify-center py-20">
          <p className="text-muted-foreground">Redirecting to login...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <SEO 
        title="List a Product" 
        description="List your product on Bor and reach thousands of buyers."
      />
      
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Package className="h-6 w-6 text-primary" />
            List a Product
          </h1>
          <p className="text-muted-foreground">Start selling on Bor</p>
        </div>
      </div>

      {/* Options */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="hover:border-primary transition-colors cursor-pointer">
          <Link to="/seller/product/new">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5 text-primary" />
                Standard Product
              </CardTitle>
              <CardDescription>
                List a physical or digital product with fixed pricing.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Set your own price</li>
                <li>• Add multiple images & variants</li>
                <li>• Manage inventory</li>
                <li>• Instant purchase</li>
              </ul>
            </CardContent>
          </Link>
        </Card>

        <Card className="hover:border-primary transition-colors cursor-pointer">
          <Link to="/seller/product/new?type=auction">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5 text-orange-500" />
                Auction Listing
              </CardTitle>
              <CardDescription>
                Let buyers bid on your item for the best price.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Set starting price & reserve</li>
                <li>• Choose auction duration</li>
                <li>• Real-time bidding</li>
                <li>• Best offer wins</li>
              </ul>
            </CardContent>
          </Link>
        </Card>
      </div>

      {/* Quick Start Button */}
      <Card>
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <p className="text-muted-foreground">
              Ready to start selling? Go directly to the product form.
            </p>
            <Button asChild size="lg">
              <Link to="/seller/product/new">
                <Package className="h-5 w-5 mr-2" />
                Create Product Listing
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default CreateProduct

