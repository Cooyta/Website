import { Link } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Store, TrendingUp, Package, DollarSign, ArrowRight } from 'lucide-react'
import { SEO } from '@/components/SEO'

const Seller = () => {
  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      <SEO title="Become a Seller" description="Start selling on Bor and reach millions of buyers worldwide." />
      
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-primary/10 mb-4">
          <Store className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-4xl font-bold mb-4">Become a Seller</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Join thousands of sellers on Bor and turn your passion into profit.
          Set up your shop in minutes and start selling today.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-12">
        <Card className="text-center">
          <CardHeader>
            <div className="h-12 w-12 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-2">
              <Package className="h-6 w-6 text-green-500" />
            </div>
            <CardTitle className="text-lg">Easy Listings</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Create beautiful product listings with our intuitive tools
            </p>
          </CardContent>
        </Card>

        <Card className="text-center">
          <CardHeader>
            <div className="h-12 w-12 rounded-full bg-blue-500/10 flex items-center justify-center mx-auto mb-2">
              <TrendingUp className="h-6 w-6 text-blue-500" />
            </div>
            <CardTitle className="text-lg">Reach Buyers</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Access millions of buyers looking for unique products
            </p>
          </CardContent>
        </Card>

        <Card className="text-center">
          <CardHeader>
            <div className="h-12 w-12 rounded-full bg-purple-500/10 flex items-center justify-center mx-auto mb-2">
              <DollarSign className="h-6 w-6 text-purple-500" />
            </div>
            <CardTitle className="text-lg">Secure Payments</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Get paid securely with our protected payment system
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground mb-8">
        <CardContent className="py-8 text-center">
          <h2 className="text-2xl font-bold mb-2">Ready to Start Selling?</h2>
          <p className="opacity-90 mb-6">
            Create your seller account and list your first product today.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button variant="secondary" size="lg" asChild>
              <Link to="/seller/dashboard">
                Go to Seller Dashboard
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild className="bg-transparent border-white hover:bg-white/10">
              <Link to="/seller/product/new">Create First Listing</Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Seller Resources</CardTitle>
            <CardDescription>Everything you need to succeed</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button variant="link" asChild className="p-0 h-auto">
              <Link to="/seller-policy">Seller Policy</Link>
            </Button>
            <br />
            <Button variant="link" asChild className="p-0 h-auto">
              <Link to="/shipping">Shipping Guidelines</Link>
            </Button>
            <br />
            <Button variant="link" asChild className="p-0 h-auto">
              <Link to="/help">Help Center</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Already a Seller?</CardTitle>
            <CardDescription>Access your dashboard</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Manage your products, orders, and analytics from your seller dashboard.
            </p>
            <Button asChild className="w-full">
              <Link to="/seller/dashboard">Open Dashboard</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default Seller