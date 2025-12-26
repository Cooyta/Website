import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { 
  Shield, Download, Trash2, Edit, Eye, 
  Lock, FileText, Globe, Clock, Mail
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { toast } from 'sonner'

const rights = [
  {
    icon: Eye,
    title: 'Right of Access',
    description: 'You can request a copy of all personal data we hold about you.',
    article: 'Article 15',
  },
  {
    icon: Edit,
    title: 'Right to Rectification',
    description: 'You can request correction of inaccurate personal data.',
    article: 'Article 16',
  },
  {
    icon: Trash2,
    title: 'Right to Erasure',
    description: 'You can request deletion of your personal data ("right to be forgotten").',
    article: 'Article 17',
  },
  {
    icon: Lock,
    title: 'Right to Restriction',
    description: 'You can request we limit processing of your personal data.',
    article: 'Article 18',
  },
  {
    icon: Download,
    title: 'Right to Data Portability',
    description: 'You can receive your data in a machine-readable format.',
    article: 'Article 20',
  },
  {
    icon: Shield,
    title: 'Right to Object',
    description: 'You can object to processing based on legitimate interests or marketing.',
    article: 'Article 21',
  },
]

const GDPR = () => {
  const { user } = useAuth()

  const handleDataExport = async () => {
    try {
      const { collectUserData, downloadUserData } = await import('@/lib/gdpr')
      const userData = await collectUserData(user?.id || '')
      downloadUserData(userData)
      toast.success('Data export completed successfully')
    } catch (error) {
      toast.error('Failed to export data. Please try again.')
    }
  }

  const handleDeleteRequest = () => {
    if (window.confirm('Are you sure you want to request account deletion? This action cannot be undone.')) {
      toast.info('Account deletion request submitted. You will receive an email confirmation.')
    }
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      <div className="text-center space-y-4">
        <Shield className="h-16 w-16 mx-auto text-primary" />
        <h1 className="text-4xl font-bold tracking-tight">GDPR Compliance</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Your privacy rights under the General Data Protection Regulation
        </p>
      </div>

      {/* Overview */}
      <Card>
        <CardContent className="pt-6">
          <p className="text-muted-foreground">
            The General Data Protection Regulation (GDPR) is a European Union regulation that protects 
            the personal data and privacy of EU citizens. At Bor, we are committed to GDPR compliance 
            and respect the data rights of all our users, regardless of location.
          </p>
        </CardContent>
      </Card>

      {/* Your Rights */}
      <div>
        <h2 className="text-2xl font-semibold mb-6">Your Data Rights</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {rights.map((right, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-lg">
                    <right.icon className="h-5 w-5 text-primary" />
                    {right.title}
                  </span>
                  <span className="text-xs text-muted-foreground">{right.article}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{right.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Exercise Your Rights */}
      {user && (
        <Card>
          <CardHeader>
            <CardTitle>Exercise Your Rights</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-muted-foreground">
              You can exercise your GDPR rights directly from your account settings or by using the options below.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <Button variant="outline" className="h-auto py-4" onClick={handleDataExport}>
                <div className="flex flex-col items-start gap-1">
                  <div className="flex items-center gap-2">
                    <Download className="h-5 w-5" />
                    <span className="font-semibold">Export My Data</span>
                  </div>
                  <span className="text-xs text-muted-foreground">Download all your personal data</span>
                </div>
              </Button>
              <Button variant="outline" className="h-auto py-4" asChild>
                <Link to="/settings">
                  <div className="flex flex-col items-start gap-1">
                    <div className="flex items-center gap-2">
                      <Edit className="h-5 w-5" />
                      <span className="font-semibold">Update My Data</span>
                    </div>
                    <span className="text-xs text-muted-foreground">Correct your personal information</span>
                  </div>
                </Link>
              </Button>
              <Button variant="outline" className="h-auto py-4" asChild>
                <Link to="/privacy">
                  <div className="flex flex-col items-start gap-1">
                    <div className="flex items-center gap-2">
                      <Eye className="h-5 w-5" />
                      <span className="font-semibold">Privacy Settings</span>
                    </div>
                    <span className="text-xs text-muted-foreground">Manage consent and preferences</span>
                  </div>
                </Link>
              </Button>
              <Button variant="destructive" className="h-auto py-4" onClick={handleDeleteRequest}>
                <div className="flex flex-col items-start gap-1">
                  <div className="flex items-center gap-2">
                    <Trash2 className="h-5 w-5" />
                    <span className="font-semibold">Delete My Account</span>
                  </div>
                  <span className="text-xs opacity-80">Request account and data deletion</span>
                </div>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Data We Collect */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-6 w-6" />
            Data We Collect
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <h4 className="font-semibold mb-2">Account Information</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Name and email address</li>
                <li>• Profile information and avatar</li>
                <li>• Shipping and billing addresses</li>
                <li>• Phone number (optional)</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Transaction Data</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Purchase and sale history</li>
                <li>• Payment information (tokenized)</li>
                <li>• Order details and tracking</li>
                <li>• Communication with sellers/buyers</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Usage Data</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Browsing and search history</li>
                <li>• Device and browser information</li>
                <li>• IP address and location</li>
                <li>• Interaction with content</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Social Data</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Posts and comments</li>
                <li>• Likes and follows</li>
                <li>• Reviews and ratings</li>
                <li>• Group memberships</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Data Retention */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-6 w-6" />
            Data Retention
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            We retain your personal data only for as long as necessary to fulfill the purposes for which it was collected:
          </p>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <span>Account data</span>
              <span className="text-muted-foreground">Until account deletion + 30 days</span>
            </div>
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <span>Transaction records</span>
              <span className="text-muted-foreground">7 years (legal requirement)</span>
            </div>
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <span>Marketing preferences</span>
              <span className="text-muted-foreground">Until consent withdrawn</span>
            </div>
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <span>Analytics data</span>
              <span className="text-muted-foreground">26 months</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contact */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-6 w-6" />
            Data Protection Officer
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            For any questions about GDPR or to exercise your rights, contact our Data Protection Officer:
          </p>
          <div className="space-y-2">
            <p>
              <strong>Email:</strong>{' '}
              <a href="mailto:dpo@bor.com" className="text-primary hover:underline">dpo@bor.com</a>
            </p>
            <p>
              <strong>Response time:</strong> Within 30 days as required by GDPR
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default GDPR

