// src/pages/Advertise.tsx
// Advertising information page

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { SEO } from '@/components/SEO'
import { TrendingUp, Users, Target, BarChart, Mail } from 'lucide-react'
import { Link } from 'react-router-dom'

const adFormats = [
  {
    title: 'Sponsored Products',
    description: 'Boost your product visibility in search results and category pages.',
    features: ['Pay-per-click', 'Target by category', 'Real-time analytics']
  },
  {
    title: 'Display Ads',
    description: 'Banner advertisements across our platform for maximum brand exposure.',
    features: ['Multiple sizes', 'A/B testing', 'Retargeting options']
  },
  {
    title: 'Featured Listings',
    description: 'Premium placement for your products on homepage and category pages.',
    features: ['Top placement', 'Daily/weekly options', 'Guaranteed impressions']
  },
  {
    title: 'Email Marketing',
    description: 'Reach our engaged audience directly in their inbox.',
    features: ['Targeted segments', 'Custom templates', 'Performance tracking']
  }
]

const Advertise = () => {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      <SEO 
        title="Advertise on Bor" 
        description="Reach millions of engaged shoppers. Learn about advertising opportunities on Bor."
      />

      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold">Advertise on Bor</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Connect with millions of engaged shoppers actively looking to buy.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="text-center p-4">
          <Users className="h-8 w-8 mx-auto mb-2 text-primary" />
          <p className="text-2xl font-bold">10M+</p>
          <p className="text-sm text-muted-foreground">Monthly Users</p>
        </Card>
        <Card className="text-center p-4">
          <Target className="h-8 w-8 mx-auto mb-2 text-primary" />
          <p className="text-2xl font-bold">95%</p>
          <p className="text-sm text-muted-foreground">Purchase Intent</p>
        </Card>
        <Card className="text-center p-4">
          <TrendingUp className="h-8 w-8 mx-auto mb-2 text-primary" />
          <p className="text-2xl font-bold">3.5x</p>
          <p className="text-sm text-muted-foreground">Average ROAS</p>
        </Card>
        <Card className="text-center p-4">
          <BarChart className="h-8 w-8 mx-auto mb-2 text-primary" />
          <p className="text-2xl font-bold">Real-time</p>
          <p className="text-sm text-muted-foreground">Analytics</p>
        </Card>
      </div>

      {/* Ad Formats */}
      <div>
        <h2 className="text-2xl font-bold mb-6">Advertising Options</h2>
        <div className="grid md:grid-cols-2 gap-6">
          {adFormats.map((format, index) => (
            <Card key={index}>
              <CardHeader>
                <CardTitle>{format.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">{format.description}</p>
                <ul className="space-y-2">
                  {format.features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm">
                      <div className="h-1.5 w-1.5 bg-primary rounded-full" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Contact CTA */}
      <Card className="bg-primary text-primary-foreground">
        <CardContent className="py-8 text-center">
          <Mail className="h-12 w-12 mx-auto mb-4 opacity-80" />
          <h2 className="text-2xl font-bold mb-2">Get Started Today</h2>
          <p className="opacity-90 mb-4">Contact our advertising team to discuss your goals.</p>
          <Button asChild variant="secondary" size="lg">
            <Link to="/contact">Contact Us</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

export default Advertise

