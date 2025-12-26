import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { 
  Shield, Lock, Key, Eye, Server, 
  CheckCircle, AlertTriangle, FileKey, Fingerprint
} from 'lucide-react'
import { Link } from 'react-router-dom'

const securityFeatures = [
  {
    icon: Lock,
    title: 'End-to-End Encryption',
    description: 'All data transmitted between you and our servers is encrypted using TLS 1.3.',
    color: 'text-green-500',
  },
  {
    icon: Fingerprint,
    title: 'Two-Factor Authentication',
    description: 'Add an extra layer of security with TOTP-based 2FA for your account.',
    color: 'text-blue-500',
  },
  {
    icon: Server,
    title: 'Secure Infrastructure',
    description: 'Our servers are hosted in SOC 2 Type II certified data centers.',
    color: 'text-purple-500',
  },
  {
    icon: Eye,
    title: 'Fraud Detection',
    description: 'AI-powered systems monitor for suspicious activity 24/7.',
    color: 'text-orange-500',
  },
]

const Security = () => {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      <div className="text-center space-y-4">
        <Shield className="h-16 w-16 mx-auto text-primary" />
        <h1 className="text-4xl font-bold tracking-tight">Security Center</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Your security is our top priority. Learn about the measures we take to protect your data and account.
        </p>
      </div>

      {/* Security Features */}
      <div className="grid gap-6 md:grid-cols-2">
        {securityFeatures.map((feature, i) => (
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

      {/* Account Security Tips */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="h-6 w-6" />
            Protect Your Account
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4">
            {[
              {
                title: 'Use a strong, unique password',
                description: 'Create a password with at least 12 characters, including uppercase, lowercase, numbers, and symbols.',
                done: true,
              },
              {
                title: 'Enable two-factor authentication',
                description: 'Add an authenticator app for additional security when signing in.',
                done: false,
              },
              {
                title: 'Keep your email secure',
                description: 'Your email is the key to account recovery. Make sure it\'s protected.',
                done: true,
              },
              {
                title: 'Review connected apps',
                description: 'Regularly check and remove any apps you no longer use.',
                done: false,
              },
              {
                title: 'Monitor account activity',
                description: 'Review your login history and active sessions regularly.',
                done: true,
              },
            ].map((tip, i) => (
              <div key={i} className="flex items-start gap-4 p-4 border rounded-lg">
                {tip.done ? (
                  <CheckCircle className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="h-5 w-5 text-orange-500 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="font-medium">{tip.title}</p>
                  <p className="text-sm text-muted-foreground">{tip.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-4">
            <Button asChild>
              <Link to="/settings">Security Settings</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/change-password">Change Password</Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Data Protection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileKey className="h-6 w-6" />
            Data Protection
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            We implement industry-leading security practices to protect your data:
          </p>
          <ul className="list-none space-y-3">
            {[
              'AES-256 encryption for data at rest',
              'TLS 1.3 for data in transit',
              'Regular third-party security audits',
              'Automated vulnerability scanning',
              'Secure software development lifecycle (SSDLC)',
              'Employee security training and background checks',
              'Incident response team on standby 24/7',
            ].map((item, i) => (
              <li key={i} className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span className="text-muted-foreground">{item}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Report Security Issue */}
      <Card className="border-primary">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-6 w-6 text-orange-500" />
            Report a Security Issue
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            Found a security vulnerability? We appreciate your help in keeping our platform safe.
          </p>
          <p className="text-muted-foreground">
            Please report security issues to: <a href="mailto:security@bor.com" className="text-primary hover:underline font-medium">security@bor.com</a>
          </p>
          <p className="text-sm text-muted-foreground">
            We have a responsible disclosure program and may offer rewards for valid security reports.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

export default Security

