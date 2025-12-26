import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { 
  Store, CheckCircle, AlertTriangle, DollarSign, 
  Package, Shield, Clock, Star, Ban
} from 'lucide-react'

const SellerPolicy = () => {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      <div className="text-center space-y-4">
        <Store className="h-16 w-16 mx-auto text-primary" />
        <h1 className="text-4xl font-bold tracking-tight">Seller Policy</h1>
        <p className="text-muted-foreground">Guidelines and requirements for selling on Bor</p>
        <p className="text-sm text-muted-foreground">Last updated: December 2024</p>
      </div>

      <Card>
        <CardContent className="prose dark:prose-invert max-w-none pt-6 space-y-8">
          {/* Eligibility */}
          <section className="space-y-4">
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <CheckCircle className="h-6 w-6 text-green-500" />
              Seller Eligibility
            </h2>
            <p className="text-muted-foreground">To sell on Bor, you must:</p>
            <ul className="list-disc pl-6 text-muted-foreground space-y-2">
              <li>Be at least 18 years old or the legal age in your jurisdiction</li>
              <li>Have a valid email address and phone number</li>
              <li>Provide accurate business or personal information</li>
              <li>Agree to our Terms of Service and this Seller Policy</li>
              <li>Have a valid payment method for receiving funds</li>
            </ul>
          </section>

          <Separator />

          {/* Listing Requirements */}
          <section className="space-y-4">
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <Package className="h-6 w-6 text-blue-500" />
              Listing Requirements
            </h2>
            <p className="text-muted-foreground">All listings must:</p>
            <ul className="list-disc pl-6 text-muted-foreground space-y-2">
              <li>Accurately describe the item or service being offered</li>
              <li>Include clear, high-quality photos of the actual item</li>
              <li>Specify the correct category and attributes</li>
              <li>Display accurate pricing including any additional fees</li>
              <li>Disclose any defects, damage, or limitations</li>
              <li>Comply with all applicable laws and regulations</li>
            </ul>
          </section>

          <Separator />

          {/* Prohibited Items */}
          <section className="space-y-4">
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <Ban className="h-6 w-6 text-red-500" />
              Prohibited Items
            </h2>
            <p className="text-muted-foreground">The following items are strictly prohibited:</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {[
                'Illegal drugs and substances',
                'Weapons and explosives',
                'Counterfeit goods',
                'Stolen property',
                'Hazardous materials',
                'Adult content (without proper licensing)',
                'Live animals',
                'Human remains or body parts',
                'Recalled products',
                'Items promoting hate or violence',
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-red-500 shrink-0" />
                  <span className="text-sm text-muted-foreground">{item}</span>
                </div>
              ))}
            </div>
          </section>

          <Separator />

          {/* Fees and Payments */}
          <section className="space-y-4">
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <DollarSign className="h-6 w-6 text-green-500" />
              Fees and Payments
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Listing Fee</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-primary">Free</p>
                  <p className="text-sm text-muted-foreground">List unlimited items at no cost</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Transaction Fee</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-primary">5%</p>
                  <p className="text-sm text-muted-foreground">Of the total sale price</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Payment Processing</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-primary">2.9% + $0.30</p>
                  <p className="text-sm text-muted-foreground">Standard payment processing fees</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Payout Schedule</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-primary">3-5 Days</p>
                  <p className="text-sm text-muted-foreground">After order completion</p>
                </CardContent>
              </Card>
            </div>
          </section>

          <Separator />

          {/* Seller Standards */}
          <section className="space-y-4">
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <Star className="h-6 w-6 text-yellow-500" />
              Seller Performance Standards
            </h2>
            <p className="text-muted-foreground">
              To maintain good standing, sellers must meet these standards:
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="text-center p-4 border rounded-lg">
                <p className="text-3xl font-bold text-primary">&gt;95%</p>
                <p className="text-sm text-muted-foreground">Order Completion Rate</p>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <p className="text-3xl font-bold text-primary">&lt;3%</p>
                <p className="text-sm text-muted-foreground">Defect Rate</p>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <p className="text-3xl font-bold text-primary">&lt;24h</p>
                <p className="text-sm text-muted-foreground">Response Time</p>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <p className="text-3xl font-bold text-primary">&gt;4.0</p>
                <p className="text-sm text-muted-foreground">Average Rating</p>
              </div>
            </div>
          </section>

          <Separator />

          {/* Shipping */}
          <section className="space-y-4">
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <Clock className="h-6 w-6 text-blue-500" />
              Shipping Requirements
            </h2>
            <ul className="list-disc pl-6 text-muted-foreground space-y-2">
              <li>Ship items within your stated handling time (maximum 3 business days)</li>
              <li>Provide valid tracking information for all shipments</li>
              <li>Package items securely to prevent damage during transit</li>
              <li>Ship to the buyer's confirmed address only</li>
              <li>Handle international customs and duties appropriately</li>
            </ul>
          </section>

          <Separator />

          {/* Violations */}
          <section className="space-y-4">
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <Shield className="h-6 w-6 text-orange-500" />
              Policy Violations
            </h2>
            <p className="text-muted-foreground">
              Violations of this policy may result in:
            </p>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Badge variant="outline">Warning</Badge>
                <span className="text-sm text-muted-foreground">First offense - written warning</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary">Restriction</Badge>
                <span className="text-sm text-muted-foreground">Limited selling privileges</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="destructive">Suspension</Badge>
                <span className="text-sm text-muted-foreground">Temporary or permanent account suspension</span>
              </div>
            </div>
          </section>
        </CardContent>
      </Card>
    </div>
  )
}

export default SellerPolicy

