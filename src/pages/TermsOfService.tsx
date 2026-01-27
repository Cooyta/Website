import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { SEO } from "@/components/SEO"
import { FileText, Users, ShoppingBag, Gavel, Shield, AlertTriangle, Scale, Mail, Calendar } from "lucide-react"

const TermsOfService = () => {
  const lastUpdated = "January 25, 2026"
  
  return (
    <>
      <SEO title="Terms of Service | Bor" description="Read the terms and conditions for using the Bor marketplace" />
      
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 max-w-4xl mx-auto">
        <Card className="mb-6">
          <CardHeader className="text-center border-b">
            <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-primary/10 mx-auto mb-4">
              <FileText className="h-6 w-6 text-primary" />
            </div>
            <CardTitle className="text-3xl">Terms of Service</CardTitle>
            <p className="text-muted-foreground flex items-center justify-center gap-2 mt-2">
              <Calendar className="h-4 w-4" />
              Last Updated: {lastUpdated}
            </p>
          </CardHeader>
          <CardContent className="prose prose-sm dark:prose-invert max-w-none pt-6">
            <p className="text-lg text-muted-foreground">
              Welcome to Bor. These Terms of Service ("Terms") govern your use of our marketplace platform. By accessing or using Bor, you agree to be bound by these Terms.
            </p>

            <section className="mt-8">
              <div className="flex items-center gap-2 mb-4">
                <Users className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-semibold m-0">1. Account Registration</h2>
              </div>
              
              <h3 className="text-lg font-medium mt-4">1.1 Eligibility</h3>
              <p>You must be at least 16 years old to use Bor. By creating an account, you represent that you meet this requirement and have the legal capacity to enter into these Terms.</p>
              
              <h3 className="text-lg font-medium mt-4">1.2 Account Security</h3>
              <p>You are responsible for maintaining the confidentiality of your account credentials and for all activities under your account. You must immediately notify us of any unauthorized access.</p>
              
              <h3 className="text-lg font-medium mt-4">1.3 Account Information</h3>
              <p>You agree to provide accurate, current, and complete information during registration and to keep your account information updated.</p>
            </section>

            <section className="mt-8">
              <div className="flex items-center gap-2 mb-4">
                <ShoppingBag className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-semibold m-0">2. Marketplace Rules</h2>
              </div>
              
              <h3 className="text-lg font-medium mt-4">2.1 For Buyers</h3>
              <ul className="list-disc pl-6 space-y-1">
                <li>You agree to pay for items you purchase</li>
                <li>Review product descriptions carefully before purchasing</li>
                <li>Communicate respectfully with sellers</li>
                <li>Leave honest reviews based on actual experiences</li>
                <li>Report any issues through our dispute resolution system</li>
              </ul>
              
              <h3 className="text-lg font-medium mt-4">2.2 For Sellers</h3>
              <ul className="list-disc pl-6 space-y-1">
                <li>Accurately describe your products with honest photos</li>
                <li>Ship items within the stated timeframe</li>
                <li>Respond to buyer inquiries promptly</li>
                <li>Honor your listed prices and policies</li>
                <li>Comply with all applicable laws and regulations</li>
                <li>Maintain accurate inventory levels</li>
              </ul>
              
              <h3 className="text-lg font-medium mt-4">2.3 Prohibited Items</h3>
              <p>You may not list or sell:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Illegal items or stolen goods</li>
                <li>Counterfeit or unauthorized replicas</li>
                <li>Weapons, explosives, or hazardous materials</li>
                <li>Drugs, tobacco, or alcohol (unless licensed)</li>
                <li>Adult content or services</li>
                <li>Items that infringe intellectual property rights</li>
                <li>Personal information or data</li>
              </ul>
            </section>

            <section className="mt-8">
              <div className="flex items-center gap-2 mb-4">
                <Gavel className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-semibold m-0">3. Auctions</h2>
              </div>
              <ul className="list-disc pl-6 space-y-1">
                <li>Bids are binding commitments to purchase</li>
                <li>Sellers must honor the winning bid</li>
                <li>Shill bidding (fake bids to inflate prices) is prohibited</li>
                <li>Reserve prices must be clearly disclosed</li>
                <li>Auction manipulation results in account suspension</li>
              </ul>
            </section>

            <section className="mt-8">
              <div className="flex items-center gap-2 mb-4">
                <Shield className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-semibold m-0">4. Payments and Fees</h2>
              </div>
              
              <h3 className="text-lg font-medium mt-4">4.1 Transaction Fees</h3>
              <p>Bor charges sellers a commission on completed sales. Current fee structures are available on our <a href="/pricing" className="text-primary hover:underline">Pricing page</a>.</p>
              
              <h3 className="text-lg font-medium mt-4">4.2 Payment Processing</h3>
              <p>Payments are processed through secure third-party providers. Funds are held in escrow until delivery is confirmed or the protection period expires.</p>
              
              <h3 className="text-lg font-medium mt-4">4.3 Refunds</h3>
              <p>Refund eligibility depends on the specific situation. See our <a href="/returns" className="text-primary hover:underline">Return Policy</a> for details.</p>
            </section>

            <section className="mt-8">
              <div className="flex items-center gap-2 mb-4">
                <AlertTriangle className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-semibold m-0">5. Prohibited Conduct</h2>
              </div>
              <p>You agree not to:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Violate any laws or regulations</li>
                <li>Infringe on others' intellectual property rights</li>
                <li>Harass, threaten, or intimidate other users</li>
                <li>Post false, misleading, or fraudulent content</li>
                <li>Manipulate prices, reviews, or search results</li>
                <li>Use automated tools without authorization</li>
                <li>Circumvent fees or payment processes</li>
                <li>Attempt to gain unauthorized access to systems</li>
                <li>Interfere with the platform's operation</li>
              </ul>
            </section>

            <section className="mt-8">
              <h2 className="text-xl font-semibold">6. Intellectual Property</h2>
              <p>The Bor name, logo, and platform features are our intellectual property. You may not use our trademarks without permission.</p>
              <p className="mt-2">You retain ownership of content you post but grant Bor a license to display, distribute, and promote your listings and content on the platform.</p>
            </section>

            <section className="mt-8">
              <h2 className="text-xl font-semibold">7. Dispute Resolution</h2>
              <p>We encourage buyers and sellers to resolve disputes directly. If that fails:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Use our <a href="/disputes" className="text-primary hover:underline">Dispute Resolution Center</a></li>
                <li>A Bor mediator will review the case</li>
                <li>Decisions are based on evidence from both parties</li>
                <li>Refunds or actions will be taken as appropriate</li>
              </ul>
            </section>

            <section className="mt-8">
              <div className="flex items-center gap-2 mb-4">
                <Scale className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-semibold m-0">8. Limitation of Liability</h2>
              </div>
              <p>Bor is a marketplace platform connecting buyers and sellers. We are not responsible for:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>The quality, safety, or legality of listed items</li>
                <li>The accuracy of listings or user content</li>
                <li>The ability of sellers to complete sales</li>
                <li>The ability of buyers to pay</li>
              </ul>
              <p className="mt-2">To the maximum extent permitted by law, Bor's liability is limited to the fees you paid us in the 12 months preceding any claim.</p>
            </section>

            <section className="mt-8">
              <h2 className="text-xl font-semibold">9. Account Suspension and Termination</h2>
              <p>We may suspend or terminate your account if you:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Violate these Terms or our policies</li>
                <li>Engage in fraudulent activity</li>
                <li>Receive excessive negative feedback</li>
                <li>Pose a risk to the community</li>
              </ul>
              <p className="mt-2">You may close your account at any time through your settings. Outstanding transactions must be completed first.</p>
            </section>

            <section className="mt-8">
              <h2 className="text-xl font-semibold">10. Changes to Terms</h2>
              <p>We may modify these Terms at any time. Material changes will be communicated via email or platform notification at least 30 days before taking effect. Continued use after changes constitutes acceptance.</p>
            </section>

            <section className="mt-8">
              <h2 className="text-xl font-semibold">11. Governing Law</h2>
              <p>These Terms are governed by the laws of the jurisdiction where Bor is incorporated, without regard to conflict of law principles.</p>
            </section>

            <section className="mt-8 p-4 bg-muted rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Mail className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-semibold m-0">Contact Us</h2>
              </div>
              <p className="m-0">Questions about these Terms? Contact us:</p>
              <ul className="list-none pl-0 mt-2 space-y-1">
                <li>Email: legal@bor.com</li>
                <li>Or use our <a href="/contact" className="text-primary hover:underline">Contact Form</a></li>
              </ul>
            </section>
          </CardContent>
        </Card>
      </div>
    </>
  )
}

export default TermsOfService
