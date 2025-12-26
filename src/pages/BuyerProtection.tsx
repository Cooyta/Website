import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { 
  Shield, CheckCircle, Clock, RefreshCw, 
  MessageSquare, DollarSign, Package, AlertCircle
} from 'lucide-react'
import { Link } from 'react-router-dom'

const protectionFeatures = [
  {
    icon: Shield,
    title: 'Money-Back Guarantee',
    description: 'Get a full refund if your item doesn\'t arrive, is damaged, or doesn\'t match the description.',
    color: 'text-green-500',
  },
  {
    icon: Package,
    title: 'Secure Shipping',
    description: 'All orders include tracking. We hold payment until you confirm delivery.',
    color: 'text-blue-500',
  },
  {
    icon: MessageSquare,
    title: '24/7 Support',
    description: 'Our support team is available around the clock to help resolve any issues.',
    color: 'text-purple-500',
  },
  {
    icon: DollarSign,
    title: 'Secure Payments',
    description: 'Your payment information is encrypted and never shared with sellers.',
    color: 'text-yellow-500',
  },
]

const BuyerProtection = () => {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      {/* Hero Section */}
      <div className="text-center space-y-4">
        <Shield className="h-16 w-16 mx-auto text-primary" />
        <h1 className="text-4xl font-bold tracking-tight">Buyer Protection</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Shop with confidence. Every purchase on Bor is protected by our comprehensive buyer protection program.
        </p>
      </div>

      {/* Protection Features */}
      <div className="grid gap-6 md:grid-cols-2">
        {protectionFeatures.map((feature, i) => (
          <Card key={i}>
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <feature.icon className={`h-6 w-6 ${feature.color}`} />
                {feature.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{feature.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* What's Covered */}
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">What's Covered</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              'Item not received',
              'Item significantly not as described',
              'Item arrived damaged',
              'Wrong item delivered',
              'Counterfeit items',
              'Missing parts or accessories',
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-green-500 shrink-0" />
                <span className="text-muted-foreground">{item}</span>
              </div>
            ))}
          </div>

          <Separator />

          <div>
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-orange-500" />
              What's Not Covered
            </h3>
            <ul className="list-disc pl-6 text-muted-foreground space-y-1">
              <li>Buyer's remorse or change of mind</li>
              <li>Items accurately described with disclosed defects</li>
              <li>Transactions made outside of Bor's platform</li>
              <li>Digital products after download/delivery</li>
              <li>Custom or personalized items made to your specifications</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* How to File a Claim */}
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">How to File a Protection Claim</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="grid gap-6 md:grid-cols-4">
              <div className="text-center space-y-2">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                  <span className="text-xl font-bold text-primary">1</span>
                </div>
                <h4 className="font-semibold">Contact Seller</h4>
                <p className="text-sm text-muted-foreground">
                  Try to resolve the issue directly with the seller first.
                </p>
              </div>
              <div className="text-center space-y-2">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                  <span className="text-xl font-bold text-primary">2</span>
                </div>
                <h4 className="font-semibold">Open a Case</h4>
                <p className="text-sm text-muted-foreground">
                  If unresolved, open a case within 30 days of delivery date.
                </p>
              </div>
              <div className="text-center space-y-2">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                  <span className="text-xl font-bold text-primary">3</span>
                </div>
                <h4 className="font-semibold">Provide Evidence</h4>
                <p className="text-sm text-muted-foreground">
                  Submit photos, tracking info, and communication records.
                </p>
              </div>
              <div className="text-center space-y-2">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                  <span className="text-xl font-bold text-primary">4</span>
                </div>
                <h4 className="font-semibold">Resolution</h4>
                <p className="text-sm text-muted-foreground">
                  We'll review and resolve within 48 hours.
                </p>
              </div>
            </div>

            <Separator />

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild>
                <Link to="/disputes">Open a Case</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/help">View Help Center</Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Refund Timeline */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-6 w-6" />
            Refund Timeline
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="font-medium">Credit/Debit Card</p>
                <p className="text-sm text-muted-foreground">Refund to original payment method</p>
              </div>
              <span className="font-semibold">5-10 business days</span>
            </div>
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="font-medium">Bor Wallet</p>
                <p className="text-sm text-muted-foreground">Credit to your Bor balance</p>
              </div>
              <span className="font-semibold">Instant</span>
            </div>
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="font-medium">PayPal</p>
                <p className="text-sm text-muted-foreground">Refund to PayPal account</p>
              </div>
              <span className="font-semibold">3-5 business days</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default BuyerProtection

