import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Cookie, Shield, Settings, Info } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Link } from 'react-router-dom'

const CookiePolicy = () => {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      <div className="text-center space-y-4">
        <Cookie className="h-16 w-16 mx-auto text-primary" />
        <h1 className="text-4xl font-bold tracking-tight">Cookie Policy</h1>
        <p className="text-muted-foreground">Last updated: December 2024</p>
      </div>

      <Card>
        <CardContent className="prose dark:prose-invert max-w-none pt-6">
          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">What Are Cookies?</h2>
            <p className="text-muted-foreground">
              Cookies are small text files that are placed on your device when you visit our website. 
              They help us provide you with a better experience by remembering your preferences, 
              understanding how you use our platform, and showing you relevant content.
            </p>
          </section>

          <Separator className="my-6" />

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">Types of Cookies We Use</h2>
            
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Shield className="h-5 w-5 text-green-500" />
                    Essential Cookies
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  Required for the website to function properly. These cannot be disabled. 
                  They include authentication, shopping cart, and security cookies.
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Settings className="h-5 w-5 text-blue-500" />
                    Functional Cookies
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  Remember your preferences like language, region, and display settings 
                  to provide a personalized experience.
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Info className="h-5 w-5 text-purple-500" />
                    Analytics Cookies
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  Help us understand how visitors interact with our website, allowing us 
                  to improve our services and user experience.
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Cookie className="h-5 w-5 text-orange-500" />
                    Marketing Cookies
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  Used to show you relevant advertisements and track the effectiveness 
                  of our marketing campaigns.
                </CardContent>
              </Card>
            </div>
          </section>

          <Separator className="my-6" />

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">Managing Your Cookie Preferences</h2>
            <p className="text-muted-foreground">
              You can control and manage cookies in several ways:
            </p>
            <ul className="list-disc pl-6 text-muted-foreground space-y-2">
              <li>
                <strong>Browser Settings:</strong> Most browsers allow you to refuse cookies or delete existing ones. 
                Check your browser's help section for instructions.
              </li>
              <li>
                <strong>Our Cookie Settings:</strong> Use our preference center to customize which cookies you accept.
              </li>
              <li>
                <strong>Third-Party Opt-Outs:</strong> Many advertising networks offer opt-out mechanisms.
              </li>
            </ul>
            <div className="flex gap-4 pt-4">
              <Button variant="outline">Manage Cookie Preferences</Button>
              <Button variant="outline" asChild>
                <Link to="/settings">Account Settings</Link>
              </Button>
            </div>
          </section>

          <Separator className="my-6" />

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">Third-Party Cookies</h2>
            <p className="text-muted-foreground">
              We may use third-party services that set their own cookies. These include:
            </p>
            <ul className="list-disc pl-6 text-muted-foreground space-y-1">
              <li>Google Analytics for website analytics</li>
              <li>Payment processors for secure transactions</li>
              <li>Social media platforms for sharing features</li>
              <li>Customer support tools</li>
            </ul>
          </section>

          <Separator className="my-6" />

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">Contact Us</h2>
            <p className="text-muted-foreground">
              If you have any questions about our Cookie Policy, please contact us at:
            </p>
            <p className="text-muted-foreground">
              Email: <a href="mailto:privacy@bor.com" className="text-primary hover:underline">privacy@bor.com</a>
            </p>
          </section>
        </CardContent>
      </Card>
    </div>
  )
}

export default CookiePolicy

