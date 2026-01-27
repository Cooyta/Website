import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { SEO } from "@/components/SEO"
import { Link } from "react-router-dom"
import { 
  Search, 
  MessageCircle, 
  Mail, 
  Phone,
  FileText,
  ShoppingBag,
  CreditCard,
  Truck,
  RotateCcw,
  Shield,
  Users,
  HelpCircle,
  ChevronRight,
  ExternalLink
} from "lucide-react"

const helpCategories = [
  { id: 'buying', name: 'Buying', icon: ShoppingBag, description: 'Orders, payments, and purchases' },
  { id: 'selling', name: 'Selling', icon: Users, description: 'Listing, shipping, and payouts' },
  { id: 'payments', name: 'Payments', icon: CreditCard, description: 'Payment methods and billing' },
  { id: 'shipping', name: 'Shipping', icon: Truck, description: 'Delivery and tracking' },
  { id: 'returns', name: 'Returns', icon: RotateCcw, description: 'Refunds and returns' },
  { id: 'account', name: 'Account', icon: Shield, description: 'Security and settings' }
]

const faqs = [
  {
    category: 'buying',
    question: 'How do I place an order?',
    answer: 'Browse products, add items to your cart, and proceed to checkout. You can pay using credit card, PayPal, or Bor Coins. Once payment is confirmed, the seller will ship your order.'
  },
  {
    category: 'buying',
    question: 'How does buyer protection work?',
    answer: 'All purchases are protected by our Buyer Protection program. If an item does not arrive or is significantly different from the description, you can open a dispute within 14 days of delivery for a full refund.'
  },
  {
    category: 'buying',
    question: 'Can I cancel my order?',
    answer: 'You can request cancellation before the seller ships the item. Once shipped, you\'ll need to wait for delivery and then request a return if needed.'
  },
  {
    category: 'selling',
    question: 'How do I become a seller?',
    answer: 'Go to the Seller page and click "Start Selling". Complete your profile, verify your identity, and set up your payment method. You can then start listing products immediately.'
  },
  {
    category: 'selling',
    question: 'What are the seller fees?',
    answer: 'Bor charges a commission on completed sales. The rate depends on your seller tier and subscription plan. Visit our Pricing page for detailed fee information.'
  },
  {
    category: 'selling',
    question: 'When do I get paid?',
    answer: 'Funds are released to your balance after the buyer confirms delivery or after 14 days (whichever comes first). You can then withdraw to your bank account or PayPal.'
  },
  {
    category: 'payments',
    question: 'What payment methods are accepted?',
    answer: 'We accept Visa, Mastercard, American Express, PayPal, Apple Pay, Google Pay, and Bor Coins. Available methods may vary by region.'
  },
  {
    category: 'payments',
    question: 'Is my payment information secure?',
    answer: 'Yes, all payment information is encrypted and processed through PCI-compliant payment providers. We never store your full card details on our servers.'
  },
  {
    category: 'shipping',
    question: 'How do I track my order?',
    answer: 'Go to your Orders page to see tracking information. You\'ll receive email notifications when your order ships and is delivered.'
  },
  {
    category: 'shipping',
    question: 'What if my package is lost or damaged?',
    answer: 'Contact the seller first. If unresolved, open a dispute through our Resolution Center. Lost or damaged items are covered by Buyer Protection.'
  },
  {
    category: 'returns',
    question: 'How do I return an item?',
    answer: 'Go to your Orders page, select the order, and click "Request Return". Follow the instructions to ship the item back. Refunds are processed once the seller receives the return.'
  },
  {
    category: 'returns',
    question: 'Who pays for return shipping?',
    answer: 'If the return is due to a seller error (wrong item, defective), the seller covers shipping. For buyer\'s remorse returns, the buyer typically pays return shipping.'
  },
  {
    category: 'account',
    question: 'How do I reset my password?',
    answer: 'Click "Forgot Password" on the login page, enter your email, and follow the link sent to reset your password. For security, links expire after 1 hour.'
  },
  {
    category: 'account',
    question: 'How do I enable two-factor authentication?',
    answer: 'Go to Settings > Security > Two-Factor Authentication. You can use an authenticator app or receive codes via SMS.'
  },
  {
    category: 'account',
    question: 'How do I delete my account?',
    answer: 'Go to Settings > Account > Delete Account. Note that you must complete all pending orders and resolve any disputes before deletion.'
  }
]

const HelpAndSupportCenter = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  const filteredFaqs = faqs.filter(faq => {
    const matchesSearch = !searchQuery || 
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = !selectedCategory || faq.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  return (
    <>
      <SEO title="Help & Support | Bor" description="Get help with orders, payments, shipping, and more" />
      
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-primary/10 mb-4">
            <HelpCircle className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-4xl font-bold mb-4">How can we help?</h1>
          <div className="relative max-w-xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input 
              placeholder="Search for help..." 
              className="pl-12 h-12 text-lg"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-10">
          <Link to="/orders">
            <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
              <CardContent className="p-4 flex items-center gap-3">
                <ShoppingBag className="h-8 w-8 text-primary" />
                <div>
                  <h3 className="font-medium">Track Order</h3>
                  <p className="text-sm text-muted-foreground">View order status</p>
                </div>
              </CardContent>
            </Card>
          </Link>
          <Link to="/disputes">
            <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
              <CardContent className="p-4 flex items-center gap-3">
                <Shield className="h-8 w-8 text-primary" />
                <div>
                  <h3 className="font-medium">Open Dispute</h3>
                  <p className="text-sm text-muted-foreground">Resolve issues</p>
                </div>
              </CardContent>
            </Card>
          </Link>
          <Link to="/contact">
            <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
              <CardContent className="p-4 flex items-center gap-3">
                <MessageCircle className="h-8 w-8 text-primary" />
                <div>
                  <h3 className="font-medium">Contact Us</h3>
                  <p className="text-sm text-muted-foreground">Get in touch</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Categories */}
        <div className="mb-10">
          <h2 className="text-xl font-semibold mb-4">Browse by Topic</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {helpCategories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(selectedCategory === cat.id ? null : cat.id)}
                className={`p-4 rounded-lg border text-center transition-all ${
                  selectedCategory === cat.id 
                    ? 'border-primary bg-primary/5' 
                    : 'border-border hover:border-primary/50'
                }`}
              >
                <cat.icon className={`h-6 w-6 mx-auto mb-2 ${selectedCategory === cat.id ? 'text-primary' : 'text-muted-foreground'}`} />
                <h3 className="font-medium text-sm">{cat.name}</h3>
              </button>
            ))}
          </div>
        </div>

        {/* FAQs */}
        <Card className="mb-10">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Frequently Asked Questions</span>
              {selectedCategory && (
                <Badge variant="secondary" className="cursor-pointer" onClick={() => setSelectedCategory(null)}>
                  {helpCategories.find(c => c.id === selectedCategory)?.name} ×
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {filteredFaqs.length === 0 ? (
              <p className="text-center py-8 text-muted-foreground">
                No results found. Try a different search term or <Link to="/contact" className="text-primary hover:underline">contact support</Link>.
              </p>
            ) : (
              <Accordion type="single" collapsible className="w-full">
                {filteredFaqs.map((faq, index) => (
                  <AccordionItem key={index} value={`faq-${index}`}>
                    <AccordionTrigger className="text-left">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            )}
          </CardContent>
        </Card>

        {/* Helpful Links */}
        <div className="grid md:grid-cols-2 gap-6 mb-10">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Policies & Guidelines
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link to="/terms" className="flex items-center justify-between p-2 hover:bg-muted rounded-md">
                <span>Terms of Service</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
              <Link to="/privacy" className="flex items-center justify-between p-2 hover:bg-muted rounded-md">
                <span>Privacy Policy</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
              <Link to="/returns" className="flex items-center justify-between p-2 hover:bg-muted rounded-md">
                <span>Return Policy</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
              <Link to="/seller-policy" className="flex items-center justify-between p-2 hover:bg-muted rounded-md">
                <span>Seller Policy</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
              <Link to="/community-guidelines" className="flex items-center justify-between p-2 hover:bg-muted rounded-md">
                <span>Community Guidelines</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Users className="h-5 w-5" />
                Resources
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link to="/how-it-works" className="flex items-center justify-between p-2 hover:bg-muted rounded-md">
                <span>How Bor Works</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
              <Link to="/buyer-protection" className="flex items-center justify-between p-2 hover:bg-muted rounded-md">
                <span>Buyer Protection</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
              <Link to="/seller" className="flex items-center justify-between p-2 hover:bg-muted rounded-md">
                <span>Start Selling</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
              <Link to="/forum" className="flex items-center justify-between p-2 hover:bg-muted rounded-md">
                <span>Community Forum</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
              <Link to="/blog" className="flex items-center justify-between p-2 hover:bg-muted rounded-md">
                <span>Blog & Guides</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Contact Section */}
        <Card className="bg-gradient-to-r from-primary/5 to-primary/10">
          <CardContent className="py-8">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold mb-2">Still need help?</h2>
              <p className="text-muted-foreground">Our support team is here for you</p>
            </div>
            <div className="grid md:grid-cols-3 gap-4 max-w-3xl mx-auto">
              <Card className="text-center">
                <CardContent className="py-6">
                  <MessageCircle className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <h3 className="font-medium">Live Chat</h3>
                  <p className="text-sm text-muted-foreground mb-3">Available 24/7</p>
                  <Button size="sm">Start Chat</Button>
                </CardContent>
              </Card>
              <Card className="text-center">
                <CardContent className="py-6">
                  <Mail className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <h3 className="font-medium">Email</h3>
                  <p className="text-sm text-muted-foreground mb-3">support@bor.com</p>
                  <Button size="sm" variant="outline" asChild>
                    <a href="mailto:support@bor.com">Send Email</a>
                  </Button>
                </CardContent>
              </Card>
              <Card className="text-center">
                <CardContent className="py-6">
                  <Phone className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <h3 className="font-medium">Phone</h3>
                  <p className="text-sm text-muted-foreground mb-3">Mon-Fri 9am-6pm</p>
                  <Button size="sm" variant="outline">1-800-BOR-HELP</Button>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}

export default HelpAndSupportCenter
