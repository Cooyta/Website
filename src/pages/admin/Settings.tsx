// src/pages/admin/Settings.tsx
// Platform settings management page

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { 
  Settings as SettingsIcon, 
  Globe, 
  Shield, 
  Palette,
  Mail,
  Gauge,
  Save,
  RefreshCw,
  AlertTriangle,
} from 'lucide-react'
import { toast } from 'sonner'
import { SEO } from '@/components/SEO'

interface SiteSettings {
  site_name: string
  tagline: string
  logo_url: string
  favicon_url: string
  default_currency: string
  default_language: string
  maintenance_mode: boolean
  maintenance_message: string
  features: FeatureFlags
  api_rate_limits: ApiRateLimits
  email_templates: EmailTemplates
}

interface FeatureFlags {
  marketplace_enabled: boolean
  auctions_enabled: boolean
  messaging_enabled: boolean
  reviews_enabled: boolean
  social_features_enabled: boolean
  seller_registration_open: boolean
  guest_checkout_enabled: boolean
  two_factor_required: boolean
}

interface ApiRateLimits {
  requests_per_minute: number
  requests_per_hour: number
  max_upload_size_mb: number
}

interface EmailTemplates {
  welcome_subject: string
  welcome_body: string
  order_confirmation_subject: string
  password_reset_subject: string
}

const defaultSettings: SiteSettings = {
  site_name: 'Bor',
  tagline: 'The Social Commerce Marketplace',
  logo_url: '/logo.png',
  favicon_url: '/favicon.ico',
  default_currency: 'USD',
  default_language: 'en',
  maintenance_mode: false,
  maintenance_message: 'We are currently performing scheduled maintenance. Please check back soon.',
  features: {
    marketplace_enabled: true,
    auctions_enabled: true,
    messaging_enabled: true,
    reviews_enabled: true,
    social_features_enabled: true,
    seller_registration_open: true,
    guest_checkout_enabled: false,
    two_factor_required: false,
  },
  api_rate_limits: {
    requests_per_minute: 60,
    requests_per_hour: 1000,
    max_upload_size_mb: 10,
  },
  email_templates: {
    welcome_subject: 'Welcome to Bor!',
    welcome_body: 'Thank you for joining Bor. Start exploring unique products today!',
    order_confirmation_subject: 'Order Confirmed - #{order_id}',
    password_reset_subject: 'Reset Your Password',
  },
}

export default function AdminSettings() {
  const [settings, setSettings] = useState<SiteSettings>(defaultSettings)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)

  const STORAGE_KEY = 'bor_site_settings'

  const fetchSettings = useCallback(async () => {
    setLoading(true)
    try {
      // Load from localStorage as primary storage
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        setSettings({
          ...defaultSettings,
          ...JSON.parse(stored),
        })
      }
    } catch {
      setSettings(defaultSettings)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchSettings()
  }, [fetchSettings])

  const handleSave = async () => {
    setSaving(true)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
      toast.success('Settings saved successfully')
      setHasChanges(false)
    } catch {
      toast.error('Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  const updateSettings = <K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }))
    setHasChanges(true)
  }

  const updateFeature = (key: keyof FeatureFlags, value: boolean) => {
    setSettings(prev => ({
      ...prev,
      features: { ...prev.features, [key]: value },
    }))
    setHasChanges(true)
  }

  const updateRateLimit = (key: keyof ApiRateLimits, value: number) => {
    setSettings(prev => ({
      ...prev,
      api_rate_limits: { ...prev.api_rate_limits, [key]: value },
    }))
    setHasChanges(true)
  }

  const updateEmailTemplate = (key: keyof EmailTemplates, value: string) => {
    setSettings(prev => ({
      ...prev,
      email_templates: { ...prev.email_templates, [key]: value },
    }))
    setHasChanges(true)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <SEO title="Platform Settings - Admin" noIndex />
      
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <SettingsIcon className="h-8 w-8 text-primary" />
            Platform Settings
          </h1>
          <p className="text-muted-foreground mt-1">
            Configure site-wide settings and features
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchSettings}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Reset
          </Button>
          <Button onClick={handleSave} disabled={!hasChanges || saving}>
            <Save className="h-4 w-4 mr-2" />
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>

      {settings.maintenance_mode && (
        <Card className="border-yellow-500 bg-yellow-50 dark:bg-yellow-950">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-yellow-700 dark:text-yellow-300">
              <AlertTriangle className="h-5 w-5" />
              <span className="font-medium">Maintenance mode is enabled</span>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="general" className="space-y-4">
        <TabsList>
          <TabsTrigger value="general">
            <Globe className="h-4 w-4 mr-2" />
            General
          </TabsTrigger>
          <TabsTrigger value="features">
            <Palette className="h-4 w-4 mr-2" />
            Features
          </TabsTrigger>
          <TabsTrigger value="email">
            <Mail className="h-4 w-4 mr-2" />
            Email
          </TabsTrigger>
          <TabsTrigger value="security">
            <Shield className="h-4 w-4 mr-2" />
            Security
          </TabsTrigger>
          <TabsTrigger value="api">
            <Gauge className="h-4 w-4 mr-2" />
            API Limits
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Site Identity</CardTitle>
                <CardDescription>Basic information about your marketplace</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="site_name">Site Name</Label>
                  <Input
                    id="site_name"
                    value={settings.site_name}
                    onChange={(e) => updateSettings('site_name', e.target.value)}
                    placeholder="Your marketplace name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tagline">Tagline</Label>
                  <Input
                    id="tagline"
                    value={settings.tagline}
                    onChange={(e) => updateSettings('tagline', e.target.value)}
                    placeholder="A short description of your marketplace"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="logo_url">Logo URL</Label>
                  <Input
                    id="logo_url"
                    value={settings.logo_url}
                    onChange={(e) => updateSettings('logo_url', e.target.value)}
                    placeholder="/logo.png"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="favicon_url">Favicon URL</Label>
                  <Input
                    id="favicon_url"
                    value={settings.favicon_url}
                    onChange={(e) => updateSettings('favicon_url', e.target.value)}
                    placeholder="/favicon.ico"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Localization</CardTitle>
                <CardDescription>Default currency and language settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="currency">Default Currency</Label>
                  <Select
                    value={settings.default_currency}
                    onValueChange={(v) => updateSettings('default_currency', v)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USD">USD - US Dollar</SelectItem>
                      <SelectItem value="EUR">EUR - Euro</SelectItem>
                      <SelectItem value="GBP">GBP - British Pound</SelectItem>
                      <SelectItem value="CAD">CAD - Canadian Dollar</SelectItem>
                      <SelectItem value="AUD">AUD - Australian Dollar</SelectItem>
                      <SelectItem value="JPY">JPY - Japanese Yen</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="language">Default Language</Label>
                  <Select
                    value={settings.default_language}
                    onValueChange={(v) => updateSettings('default_language', v)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="es">Spanish</SelectItem>
                      <SelectItem value="fr">French</SelectItem>
                      <SelectItem value="de">German</SelectItem>
                      <SelectItem value="ja">Japanese</SelectItem>
                      <SelectItem value="zh">Chinese</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-500" />
                  Maintenance Mode
                </CardTitle>
                <CardDescription>
                  Enable maintenance mode to temporarily disable site access
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Enable Maintenance Mode</p>
                    <p className="text-sm text-muted-foreground">
                      When enabled, only admins can access the site
                    </p>
                  </div>
                  <Switch
                    checked={settings.maintenance_mode}
                    onCheckedChange={(v) => updateSettings('maintenance_mode', v)}
                  />
                </div>
                <Separator />
                <div className="space-y-2">
                  <Label htmlFor="maintenance_message">Maintenance Message</Label>
                  <Textarea
                    id="maintenance_message"
                    value={settings.maintenance_message}
                    onChange={(e) => updateSettings('maintenance_message', e.target.value)}
                    placeholder="Message to display during maintenance"
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="features">
          <Card>
            <CardHeader>
              <CardTitle>Feature Flags</CardTitle>
              <CardDescription>Enable or disable platform features</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {Object.entries(settings.features).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium capitalize">
                        {key.replace(/_/g, ' ')}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {getFeatureDescription(key)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={value ? 'default' : 'secondary'}>
                        {value ? 'Enabled' : 'Disabled'}
                      </Badge>
                      <Switch
                        checked={value}
                        onCheckedChange={(v) => updateFeature(key as keyof FeatureFlags, v)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="email">
          <Card>
            <CardHeader>
              <CardTitle>Email Templates</CardTitle>
              <CardDescription>Configure email notification templates</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h4 className="font-medium">Welcome Email</h4>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Subject</Label>
                    <Input
                      value={settings.email_templates.welcome_subject}
                      onChange={(e) => updateEmailTemplate('welcome_subject', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label>Body</Label>
                    <Textarea
                      value={settings.email_templates.welcome_body}
                      onChange={(e) => updateEmailTemplate('welcome_body', e.target.value)}
                      rows={3}
                    />
                  </div>
                </div>
              </div>
              <Separator />
              <div className="space-y-4">
                <h4 className="font-medium">Order Confirmation</h4>
                <div className="space-y-2">
                  <Label>Subject</Label>
                  <Input
                    value={settings.email_templates.order_confirmation_subject}
                    onChange={(e) => updateEmailTemplate('order_confirmation_subject', e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Use {'{order_id}'} to include the order number
                  </p>
                </div>
              </div>
              <Separator />
              <div className="space-y-4">
                <h4 className="font-medium">Password Reset</h4>
                <div className="space-y-2">
                  <Label>Subject</Label>
                  <Input
                    value={settings.email_templates.password_reset_subject}
                    onChange={(e) => updateEmailTemplate('password_reset_subject', e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle>Security Settings</CardTitle>
              <CardDescription>Configure security-related options</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <p className="font-medium">Require Two-Factor Authentication</p>
                  <p className="text-sm text-muted-foreground">
                    Force all users to enable 2FA for their accounts
                  </p>
                </div>
                <Switch
                  checked={settings.features.two_factor_required}
                  onCheckedChange={(v) => updateFeature('two_factor_required', v)}
                />
              </div>
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <p className="font-medium">Guest Checkout</p>
                  <p className="text-sm text-muted-foreground">
                    Allow purchases without creating an account
                  </p>
                </div>
                <Switch
                  checked={settings.features.guest_checkout_enabled}
                  onCheckedChange={(v) => updateFeature('guest_checkout_enabled', v)}
                />
              </div>
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <p className="font-medium">Open Seller Registration</p>
                  <p className="text-sm text-muted-foreground">
                    Allow new users to register as sellers
                  </p>
                </div>
                <Switch
                  checked={settings.features.seller_registration_open}
                  onCheckedChange={(v) => updateFeature('seller_registration_open', v)}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="api">
          <Card>
            <CardHeader>
              <CardTitle>API Rate Limits</CardTitle>
              <CardDescription>Configure API throttling and limits</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 md:grid-cols-3">
                <div className="space-y-2">
                  <Label>Requests per Minute</Label>
                  <Input
                    type="number"
                    value={settings.api_rate_limits.requests_per_minute}
                    onChange={(e) => updateRateLimit('requests_per_minute', parseInt(e.target.value) || 60)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Maximum API requests per user per minute
                  </p>
                </div>
                <div className="space-y-2">
                  <Label>Requests per Hour</Label>
                  <Input
                    type="number"
                    value={settings.api_rate_limits.requests_per_hour}
                    onChange={(e) => updateRateLimit('requests_per_hour', parseInt(e.target.value) || 1000)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Maximum API requests per user per hour
                  </p>
                </div>
                <div className="space-y-2">
                  <Label>Max Upload Size (MB)</Label>
                  <Input
                    type="number"
                    value={settings.api_rate_limits.max_upload_size_mb}
                    onChange={(e) => updateRateLimit('max_upload_size_mb', parseInt(e.target.value) || 10)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Maximum file upload size in megabytes
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function getFeatureDescription(key: string): string {
  const descriptions: Record<string, string> = {
    marketplace_enabled: 'Allow buying and selling products',
    auctions_enabled: 'Enable auction listings',
    messaging_enabled: 'Allow users to message each other',
    reviews_enabled: 'Allow product and seller reviews',
    social_features_enabled: 'Enable posts, likes, and follows',
    seller_registration_open: 'Allow new seller registrations',
    guest_checkout_enabled: 'Allow checkout without account',
    two_factor_required: 'Require 2FA for all users',
  }
  return descriptions[key] || 'Feature toggle'
}
