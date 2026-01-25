import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/integrations/supabase/client'
import { SEO } from '@/components/SEO'
import { toast } from 'sonner'
import { 
  Store, 
  User, 
  CreditCard, 
  Bell, 
  Palmtree,
  Save,
  RefreshCw,
  Building,
  Phone,
  MapPin,
  Globe
} from 'lucide-react'

interface SellerSettings {
  store_name: string
  store_description: string
  store_logo: string
  business_address: string
  business_phone: string
  business_email: string
  payout_method: string
  bank_account_last4: string
  notification_new_order: boolean
  notification_order_shipped: boolean
  notification_review: boolean
  notification_low_stock: boolean
  vacation_mode: boolean
  vacation_message: string
}

const defaultSettings: SellerSettings = {
  store_name: '',
  store_description: '',
  store_logo: '',
  business_address: '',
  business_phone: '',
  business_email: '',
  payout_method: 'bank_transfer',
  bank_account_last4: '',
  notification_new_order: true,
  notification_order_shipped: true,
  notification_review: true,
  notification_low_stock: true,
  vacation_mode: false,
  vacation_message: '',
}

const Settings = () => {
  const navigate = useNavigate()
  const { user, loading: authLoading } = useAuth()
  const [settings, setSettings] = useState<SellerSettings>(defaultSettings)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [profile, setProfile] = useState<{ username?: string; display_name?: string; avatar_url?: string } | null>(null)

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth')
    }
  }, [authLoading, user, navigate])

  // Fetch settings
  useEffect(() => {
    const fetchSettings = async () => {
      if (!user?.id) return

      try {
        setLoading(true)

        // Fetch profile data
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('username, display_name, avatar_url, bio, location, website')
          .eq('id', user.id)
          .single()

        if (profileError) throw profileError
        setProfile(profileData)

        // Try to fetch seller settings from a seller_settings table or use profile data
        // Since seller_settings table might not exist, we'll use profile + user_metadata
        const metadata = user.user_metadata || {}
        
        setSettings({
          store_name: metadata.store_name || profileData?.display_name || '',
          store_description: profileData?.bio || '',
          store_logo: profileData?.avatar_url || '',
          business_address: metadata.business_address || profileData?.location || '',
          business_phone: metadata.business_phone || '',
          business_email: user.email || '',
          payout_method: metadata.payout_method || 'bank_transfer',
          bank_account_last4: metadata.bank_account_last4 || '',
          notification_new_order: metadata.notification_new_order ?? true,
          notification_order_shipped: metadata.notification_order_shipped ?? true,
          notification_review: metadata.notification_review ?? true,
          notification_low_stock: metadata.notification_low_stock ?? true,
          vacation_mode: metadata.vacation_mode ?? false,
          vacation_message: metadata.vacation_message || '',
        })
      } catch (error) {
        console.error('Failed to fetch settings:', error)
        toast.error('Failed to load settings')
      } finally {
        setLoading(false)
      }
    }

    fetchSettings()
  }, [user])

  const handleSave = async () => {
    if (!user?.id) return

    setSaving(true)
    try {
      // Update profile table
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          display_name: settings.store_name,
          bio: settings.store_description,
          avatar_url: settings.store_logo,
          location: settings.business_address,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id)

      if (profileError) throw profileError

      // Update user metadata for seller-specific settings
      const { error: metadataError } = await supabase.auth.updateUser({
        data: {
          store_name: settings.store_name,
          business_address: settings.business_address,
          business_phone: settings.business_phone,
          payout_method: settings.payout_method,
          bank_account_last4: settings.bank_account_last4,
          notification_new_order: settings.notification_new_order,
          notification_order_shipped: settings.notification_order_shipped,
          notification_review: settings.notification_review,
          notification_low_stock: settings.notification_low_stock,
          vacation_mode: settings.vacation_mode,
          vacation_message: settings.vacation_message,
        },
      })

      if (metadataError) throw metadataError

      toast.success('Settings saved successfully')
    } catch (error) {
      console.error('Failed to save settings:', error)
      toast.error('Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  const handleInputChange = (field: keyof SellerSettings, value: string | boolean) => {
    setSettings(prev => ({ ...prev, [field]: value }))
  }

  if (authLoading || loading) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <SEO title="Store Settings" />
        <Skeleton className="h-10 w-48" />
        <div className="space-y-6">
          {[1, 2, 3, 4, 5].map(i => (
            <Skeleton key={i} className="h-64 w-full" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <SEO title="Store Settings" description="Manage your seller store settings" />
      
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Store Settings</h1>
          <p className="text-muted-foreground">Manage your seller profile and preferences</p>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? (
            <>
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Save Changes
            </>
          )}
        </Button>
      </div>

      {/* Vacation Mode Alert */}
      {settings.vacation_mode && (
        <Card className="border-yellow-500 bg-yellow-50 dark:bg-yellow-950/20">
          <CardContent className="flex items-center gap-3 py-4">
            <Palmtree className="h-6 w-6 text-yellow-600" />
            <div>
              <p className="font-medium text-yellow-700 dark:text-yellow-400">Vacation Mode is ON</p>
              <p className="text-sm text-yellow-600 dark:text-yellow-500">
                Your store is currently hidden from buyers
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Store Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Store className="h-5 w-5" />
            Store Information
          </CardTitle>
          <CardDescription>How your store appears to buyers</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="store_name">Store Name</Label>
              <Input
                id="store_name"
                value={settings.store_name}
                onChange={(e) => handleInputChange('store_name', e.target.value)}
                placeholder="My Awesome Store"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="store_logo">Logo URL</Label>
              <Input
                id="store_logo"
                value={settings.store_logo}
                onChange={(e) => handleInputChange('store_logo', e.target.value)}
                placeholder="https://example.com/logo.png"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="store_description">Store Description</Label>
            <Textarea
              id="store_description"
              value={settings.store_description}
              onChange={(e) => handleInputChange('store_description', e.target.value)}
              placeholder="Tell buyers about your store..."
              rows={4}
            />
          </div>
        </CardContent>
      </Card>

      {/* Business Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building className="h-5 w-5" />
            Business Information
          </CardTitle>
          <CardDescription>Your business contact details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="business_email" className="flex items-center gap-2">
                <Globe className="h-4 w-4" />
                Business Email
              </Label>
              <Input
                id="business_email"
                type="email"
                value={settings.business_email}
                onChange={(e) => handleInputChange('business_email', e.target.value)}
                placeholder="business@example.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="business_phone" className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                Business Phone
              </Label>
              <Input
                id="business_phone"
                value={settings.business_phone}
                onChange={(e) => handleInputChange('business_phone', e.target.value)}
                placeholder="+1 (555) 000-0000"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="business_address" className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Business Address
            </Label>
            <Textarea
              id="business_address"
              value={settings.business_address}
              onChange={(e) => handleInputChange('business_address', e.target.value)}
              placeholder="123 Business St, City, Country"
              rows={2}
            />
          </div>
        </CardContent>
      </Card>

      {/* Payment Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Payment Settings
          </CardTitle>
          <CardDescription>How you receive your earnings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-muted rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Bank Transfer</p>
                <p className="text-sm text-muted-foreground">
                  {settings.bank_account_last4 
                    ? `Account ending in ****${settings.bank_account_last4}`
                    : 'No bank account connected'}
                </p>
              </div>
              <Button variant="outline" size="sm">
                {settings.bank_account_last4 ? 'Update' : 'Connect'}
              </Button>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            Payouts are processed weekly on Mondays. Minimum payout amount is $50.
          </p>
        </CardContent>
      </Card>

      {/* Notification Preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notification Preferences
          </CardTitle>
          <CardDescription>Choose what notifications you want to receive</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">New Orders</p>
              <p className="text-sm text-muted-foreground">Get notified when you receive a new order</p>
            </div>
            <Switch
              checked={settings.notification_new_order}
              onCheckedChange={(checked) => handleInputChange('notification_new_order', checked)}
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Order Shipped</p>
              <p className="text-sm text-muted-foreground">Get notified when orders are shipped</p>
            </div>
            <Switch
              checked={settings.notification_order_shipped}
              onCheckedChange={(checked) => handleInputChange('notification_order_shipped', checked)}
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">New Reviews</p>
              <p className="text-sm text-muted-foreground">Get notified when customers leave reviews</p>
            </div>
            <Switch
              checked={settings.notification_review}
              onCheckedChange={(checked) => handleInputChange('notification_review', checked)}
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Low Stock Alerts</p>
              <p className="text-sm text-muted-foreground">Get notified when products are running low</p>
            </div>
            <Switch
              checked={settings.notification_low_stock}
              onCheckedChange={(checked) => handleInputChange('notification_low_stock', checked)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Vacation Mode */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palmtree className="h-5 w-5" />
            Vacation Mode
          </CardTitle>
          <CardDescription>Temporarily hide your store when you're away</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Enable Vacation Mode</p>
              <p className="text-sm text-muted-foreground">
                Your store will be hidden from search results and buyers won't be able to place orders
              </p>
            </div>
            <Switch
              checked={settings.vacation_mode}
              onCheckedChange={(checked) => handleInputChange('vacation_mode', checked)}
            />
          </div>
          {settings.vacation_mode && (
            <div className="space-y-2">
              <Label htmlFor="vacation_message">Vacation Message</Label>
              <Textarea
                id="vacation_message"
                value={settings.vacation_message}
                onChange={(e) => handleInputChange('vacation_message', e.target.value)}
                placeholder="We're currently on vacation and will be back soon!"
                rows={3}
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default Settings
