import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { SEO } from "@/components/SEO"
import { Shield, Eye, Lock, Users, Globe, Mail, FileText, Calendar } from "lucide-react"

const PrivacyPolicy = () => {
  const lastUpdated = "January 25, 2026"
  
  return (
    <>
      <SEO title="Privacy Policy | Bor" description="Learn how Bor collects, uses, and protects your personal information" />
      
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 max-w-4xl mx-auto">
        <Card className="mb-6">
          <CardHeader className="text-center border-b">
            <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-primary/10 mx-auto mb-4">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <CardTitle className="text-3xl">Privacy Policy</CardTitle>
            <p className="text-muted-foreground flex items-center justify-center gap-2 mt-2">
              <Calendar className="h-4 w-4" />
              Last Updated: {lastUpdated}
            </p>
          </CardHeader>
          <CardContent className="prose prose-sm dark:prose-invert max-w-none pt-6">
            <p className="text-lg text-muted-foreground">
              At Bor, we take your privacy seriously. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our marketplace platform.
            </p>

            <section className="mt-8">
              <div className="flex items-center gap-2 mb-4">
                <Eye className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-semibold m-0">1. Information We Collect</h2>
              </div>
              
              <h3 className="text-lg font-medium mt-4">1.1 Personal Information</h3>
              <p>When you create an account or use our services, we may collect:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Name, email address, phone number</li>
                <li>Billing and shipping addresses</li>
                <li>Payment information (processed securely through payment providers)</li>
                <li>Profile information (avatar, bio, preferences)</li>
                <li>Government-issued ID for seller verification</li>
              </ul>

              <h3 className="text-lg font-medium mt-4">1.2 Automatically Collected Information</h3>
              <ul className="list-disc pl-6 space-y-1">
                <li>Device information (browser type, operating system, device ID)</li>
                <li>IP address and approximate location</li>
                <li>Usage data (pages visited, features used, time spent)</li>
                <li>Cookies and similar tracking technologies</li>
              </ul>

              <h3 className="text-lg font-medium mt-4">1.3 Transaction Information</h3>
              <ul className="list-disc pl-6 space-y-1">
                <li>Purchase and sale history</li>
                <li>Auction bids and activity</li>
                <li>Messages between buyers and sellers</li>
                <li>Reviews and ratings</li>
              </ul>
            </section>

            <section className="mt-8">
              <div className="flex items-center gap-2 mb-4">
                <FileText className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-semibold m-0">2. How We Use Your Information</h2>
              </div>
              <p>We use the information we collect to:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Provide, maintain, and improve our marketplace services</li>
                <li>Process transactions and send related information</li>
                <li>Verify your identity and prevent fraud</li>
                <li>Personalize your experience with recommendations</li>
                <li>Send promotional communications (with your consent)</li>
                <li>Respond to your comments, questions, and requests</li>
                <li>Monitor and analyze trends, usage, and activities</li>
                <li>Comply with legal obligations</li>
              </ul>
            </section>

            <section className="mt-8">
              <div className="flex items-center gap-2 mb-4">
                <Users className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-semibold m-0">3. Information Sharing</h2>
              </div>
              <p>We may share your information with:</p>
              
              <h3 className="text-lg font-medium mt-4">3.1 Other Users</h3>
              <p>When you make a purchase, your shipping information is shared with sellers. When you sell, buyers can see your seller profile.</p>
              
              <h3 className="text-lg font-medium mt-4">3.2 Service Providers</h3>
              <p>We work with third parties who provide services such as payment processing, shipping, customer support, and analytics.</p>
              
              <h3 className="text-lg font-medium mt-4">3.3 Legal Requirements</h3>
              <p>We may disclose information if required by law, court order, or government request, or to protect rights, property, or safety.</p>
              
              <h3 className="text-lg font-medium mt-4">3.4 Business Transfers</h3>
              <p>In the event of a merger, acquisition, or sale of assets, your information may be transferred as part of that transaction.</p>
            </section>

            <section className="mt-8">
              <div className="flex items-center gap-2 mb-4">
                <Lock className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-semibold m-0">4. Data Security</h2>
              </div>
              <p>We implement appropriate security measures to protect your information:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Encryption of data in transit and at rest</li>
                <li>Regular security audits and penetration testing</li>
                <li>Access controls and authentication requirements</li>
                <li>Secure payment processing through PCI-compliant providers</li>
                <li>Employee training on data protection</li>
              </ul>
            </section>

            <section className="mt-8">
              <div className="flex items-center gap-2 mb-4">
                <Globe className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-semibold m-0">5. Your Rights and Choices</h2>
              </div>
              <p>Depending on your location, you may have the right to:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li><strong>Access:</strong> Request a copy of your personal data</li>
                <li><strong>Correction:</strong> Update or correct inaccurate information</li>
                <li><strong>Deletion:</strong> Request deletion of your personal data</li>
                <li><strong>Portability:</strong> Receive your data in a portable format</li>
                <li><strong>Opt-out:</strong> Unsubscribe from marketing communications</li>
                <li><strong>Restrict:</strong> Limit how we process your data</li>
              </ul>
              <p className="mt-4">To exercise these rights, visit your <a href="/settings" className="text-primary hover:underline">account settings</a> or contact us.</p>
            </section>

            <section className="mt-8">
              <h2 className="text-xl font-semibold">6. Cookies and Tracking</h2>
              <p>We use cookies and similar technologies to:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Keep you logged in</li>
                <li>Remember your preferences</li>
                <li>Analyze site traffic and usage</li>
                <li>Deliver relevant advertising</li>
              </ul>
              <p className="mt-2">You can control cookies through your browser settings. See our <a href="/cookies" className="text-primary hover:underline">Cookie Policy</a> for more details.</p>
            </section>

            <section className="mt-8">
              <h2 className="text-xl font-semibold">7. Children's Privacy</h2>
              <p>Our services are not intended for users under 16 years of age. We do not knowingly collect personal information from children. If we learn we have collected such information, we will delete it promptly.</p>
            </section>

            <section className="mt-8">
              <h2 className="text-xl font-semibold">8. International Data Transfers</h2>
              <p>Your information may be transferred to and processed in countries other than your own. We ensure appropriate safeguards are in place for such transfers, including standard contractual clauses and adequacy decisions.</p>
            </section>

            <section className="mt-8">
              <h2 className="text-xl font-semibold">9. Data Retention</h2>
              <p>We retain your information for as long as your account is active or as needed to provide services. We may retain certain information for legal, tax, or audit purposes, or to prevent fraud.</p>
            </section>

            <section className="mt-8">
              <h2 className="text-xl font-semibold">10. Changes to This Policy</h2>
              <p>We may update this Privacy Policy from time to time. We will notify you of material changes by email or through the platform. Your continued use after changes constitutes acceptance.</p>
            </section>

            <section className="mt-8 p-4 bg-muted rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Mail className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-semibold m-0">Contact Us</h2>
              </div>
              <p className="m-0">If you have questions about this Privacy Policy or our data practices, please contact us:</p>
              <ul className="list-none pl-0 mt-2 space-y-1">
                <li>Email: privacy@bor.com</li>
                <li>Address: Bor Marketplace, Privacy Team</li>
                <li>Or use our <a href="/contact" className="text-primary hover:underline">Contact Form</a></li>
              </ul>
            </section>
          </CardContent>
        </Card>
      </div>
    </>
  )
}

export default PrivacyPolicy
