// src/components/ShippingProfileManager.tsx
// Manage shipping profiles for sellers

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Plus, Edit, MapPin, Clock, Truck, Package, Check } from 'lucide-react'
import { toast } from 'sonner'
import {
  useShippingProfiles,
  useCreateShippingProfile,
  useUpdateShippingProfile,
  ShippingProfile,
  PackagePreset,
} from '@/hooks/useShipping'

const COUNTRIES = [
  { code: 'US', name: 'United States' },
  { code: 'CA', name: 'Canada' },
  { code: 'UK', name: 'United Kingdom' },
  { code: 'AU', name: 'Australia' },
  { code: 'DE', name: 'Germany' },
  { code: 'FR', name: 'France' },
]

const DEFAULT_PACKAGE_PRESETS: PackagePreset[] = [
  { name: 'Small Box', length: 6, width: 4, height: 3, unit: 'in', weight_kg: 0.5 },
  { name: 'Medium Box', length: 12, width: 8, height: 6, unit: 'in', weight_kg: 2 },
  { name: 'Large Box', length: 18, width: 12, height: 10, unit: 'in', weight_kg: 5 },
]

export function ShippingProfileManager() {
  const { data: profiles, isLoading } = useShippingProfiles()
  const createProfile = useCreateShippingProfile()
  const updateProfile = useUpdateShippingProfile()

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingProfile, setEditingProfile] = useState<ShippingProfile | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    origin_address_line1: '',
    origin_address_line2: '',
    origin_city: '',
    origin_state: '',
    origin_postal_code: '',
    origin_country: 'US',
    handling_time_days: 1,
    default_carrier: 'mock_standard',
    is_default: false,
  })

  const openCreateDialog = () => {
    setEditingProfile(null)
    setFormData({
      name: '',
      origin_address_line1: '',
      origin_address_line2: '',
      origin_city: '',
      origin_state: '',
      origin_postal_code: '',
      origin_country: 'US',
      handling_time_days: 1,
      default_carrier: 'mock_standard',
      is_default: profiles?.length === 0,
    })
    setIsDialogOpen(true)
  }

  const openEditDialog = (profile: ShippingProfile) => {
    setEditingProfile(profile)
    setFormData({
      name: profile.name,
      origin_address_line1: profile.origin_address_line1 || '',
      origin_address_line2: profile.origin_address_line2 || '',
      origin_city: profile.origin_city || '',
      origin_state: profile.origin_state || '',
      origin_postal_code: profile.origin_postal_code || '',
      origin_country: profile.origin_country || 'US',
      handling_time_days: profile.handling_time_days || 1,
      default_carrier: profile.default_carrier || 'mock_standard',
      is_default: profile.is_default,
    })
    setIsDialogOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name || !formData.origin_address_line1 || !formData.origin_city) {
      toast.error('Please fill in all required fields')
      return
    }

    try {
      if (editingProfile) {
        await updateProfile.mutateAsync({
          id: editingProfile.id,
          ...formData,
          package_presets: DEFAULT_PACKAGE_PRESETS,
        })
      } else {
        await createProfile.mutateAsync({
          ...formData,
          package_presets: DEFAULT_PACKAGE_PRESETS,
        })
      }
      setIsDialogOpen(false)
    } catch {
      // Error handled by mutation
    }
  }

  const handleSetDefault = async (profileId: string) => {
    for (const profile of profiles || []) {
      if (profile.is_default && profile.id !== profileId) {
        await updateProfile.mutateAsync({ id: profile.id, is_default: false })
      }
    }
    await updateProfile.mutateAsync({ id: profileId, is_default: true })
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          Loading shipping profiles...
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Shipping Profiles</h2>
          <p className="text-sm text-muted-foreground">
            Manage your shipping origin addresses and default settings
          </p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="h-4 w-4 mr-2" />
          Add Profile
        </Button>
      </div>

      {(!profiles || profiles.length === 0) ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="font-medium mb-2">No shipping profiles yet</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Create a shipping profile to start shipping products
            </p>
            <Button onClick={openCreateDialog}>
              <Plus className="h-4 w-4 mr-2" />
              Create First Profile
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {profiles.map((profile) => (
            <Card key={profile.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      {profile.name}
                      {profile.is_default && (
                        <Badge variant="secondary" className="text-xs">
                          <Check className="h-3 w-3 mr-1" />
                          Default
                        </Badge>
                      )}
                    </CardTitle>
                    <CardDescription className="mt-1">
                      <MapPin className="h-3 w-3 inline mr-1" />
                      {profile.origin_city}, {profile.origin_state} {profile.origin_postal_code}
                    </CardDescription>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => openEditDialog(profile)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {profile.handling_time_days} day{profile.handling_time_days !== 1 ? 's' : ''} handling
                  </span>
                  <span className="flex items-center gap-1">
                    <Truck className="h-4 w-4" />
                    {profile.default_carrier}
                  </span>
                </div>
                {!profile.is_default && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-3"
                    onClick={() => handleSetDefault(profile.id)}
                  >
                    Set as Default
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingProfile ? 'Edit Shipping Profile' : 'Create Shipping Profile'}
            </DialogTitle>
            <DialogDescription>
              Set up your shipping origin address and handling preferences
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Profile Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Main Warehouse"
              />
            </div>

            <Separator />

            <div className="space-y-4">
              <h4 className="font-medium">Origin Address</h4>
              
              <div className="space-y-2">
                <Label htmlFor="address1">Address Line 1 *</Label>
                <Input
                  id="address1"
                  value={formData.origin_address_line1}
                  onChange={(e) => setFormData({ ...formData, origin_address_line1: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address2">Address Line 2</Label>
                <Input
                  id="address2"
                  value={formData.origin_address_line2}
                  onChange={(e) => setFormData({ ...formData, origin_address_line2: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">City *</Label>
                  <Input
                    id="city"
                    value={formData.origin_city}
                    onChange={(e) => setFormData({ ...formData, origin_city: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state">State</Label>
                  <Input
                    id="state"
                    value={formData.origin_state}
                    onChange={(e) => setFormData({ ...formData, origin_state: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="postal">Postal Code</Label>
                  <Input
                    id="postal"
                    value={formData.origin_postal_code}
                    onChange={(e) => setFormData({ ...formData, origin_postal_code: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="country">Country</Label>
                  <Select
                    value={formData.origin_country}
                    onValueChange={(v) => setFormData({ ...formData, origin_country: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {COUNTRIES.map((c) => (
                        <SelectItem key={c.code} value={c.code}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <Separator />

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="handling">Handling Time (days)</Label>
                <Input
                  id="handling"
                  type="number"
                  min={1}
                  max={14}
                  value={formData.handling_time_days}
                  onChange={(e) => setFormData({ ...formData, handling_time_days: parseInt(e.target.value) || 1 })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="carrier">Default Carrier</Label>
                <Select
                  value={formData.default_carrier}
                  onValueChange={(v) => setFormData({ ...formData, default_carrier: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mock_standard">Standard Shipping</SelectItem>
                    <SelectItem value="mock_express">Express Shipping</SelectItem>
                    <SelectItem value="usps">USPS</SelectItem>
                    <SelectItem value="fedex">FedEx</SelectItem>
                    <SelectItem value="ups">UPS</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Switch
                checked={formData.is_default}
                onCheckedChange={(checked) => setFormData({ ...formData, is_default: checked })}
              />
              <Label>Set as default profile</Label>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createProfile.isPending || updateProfile.isPending}>
                {(createProfile.isPending || updateProfile.isPending) ? 'Saving...' : 'Save Profile'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
