// src/pages/HowItWorks.tsx
// How Bor Works page

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { SEO } from '@/components/SEO'
import { ShoppingBag, Users, Shield, Truck, CreditCard, MessageSquare } from 'lucide-react'

const steps = [
  {
    icon: Users,
    title: 'Create Your Account',
    description: 'Sign up for free and set up your profile. Whether you want to buy or sell, getting started takes just a few minutes.'
  },
  {
    icon: ShoppingBag,
    title: 'Browse & Discover',
    description: 'Explore thousands of unique products from sellers around the world. Use our advanced filters to find exactly what you need.'
  },
  {
    icon: MessageSquare,
    title: 'Connect with Sellers',
    description: 'Have questions? Message sellers directly. Our messaging system makes it easy to communicate and negotiate.'
  },
  {
    icon: CreditCard,
    title: 'Secure Checkout',
    description: 'Pay securely using our trusted payment methods. Your financial information is always protected.'
  },
  {
    icon: Truck,
    title: 'Track Your Order',
    description: 'Follow your order from purchase to delivery. Get real-time updates on shipping status.'
  },
  {
    icon: Shield,
    title: 'Buyer Protection',
    description: 'Shop with confidence knowing you are covered by our buyer protection program.'
  }
]

const HowItWorks = () => {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      <SEO 
        title="How Bor Works" 
        description="Learn how to buy and sell on Bor. Our step-by-step guide makes it easy to get started."
      />

      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold">How Bor Works</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Your guide to buying and selling on the world's most unique marketplace.
        </p>
      </div>

      <div className="grid gap-6">
        {steps.map((step, index) => (
          <Card key={index} className="relative overflow-hidden">
            <div className="absolute top-0 left-0 w-16 h-full bg-primary/5 flex items-start justify-center pt-6">
              <span className="text-3xl font-bold text-primary/30">{index + 1}</span>
            </div>
            <CardContent className="pl-20 py-6">
              <div className="flex items-start gap-4">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <step.icon className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                  <p className="text-muted-foreground">{step.description}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-primary text-primary-foreground">
        <CardContent className="py-8 text-center">
          <h2 className="text-2xl font-bold mb-2">Ready to Get Started?</h2>
          <p className="opacity-90 mb-4">Join millions of users buying and selling on Bor.</p>
          <a 
            href="/login" 
            className="inline-flex items-center justify-center rounded-md text-sm font-medium bg-primary-foreground text-primary h-10 px-6"
          >
            Create Free Account
          </a>
        </CardContent>
      </Card>
    </div>
  )
}

export default HowItWorks

