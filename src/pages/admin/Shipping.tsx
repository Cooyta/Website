// src/pages/admin/Shipping.tsx
// Shipping configuration management

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { 
  Truck,
  Plus,
  Globe,
  DollarSign,
  Package,
  Settings,
  Pencil,
  Trash2,
  RefreshCw,
  Save,
  MapPin,
  Zap,
  CheckCircle
} from 'lucide-react'
import { toast } from 'sonner'
import { SEO } from '@/components/SEO'

interface ShippingZone {
  id: string
  name: string
  countries: string[]
  regions: string[]
  is_active: boolean
  created_at: string
}

interface ShippingRate {
  id: string
  zone_id: string
  zone_name?: string
  name: string
  rate_type: 'flat' | 'weight_based' | 'price_based' | 'free'
  base_rate: number
  per_kg_rate: number | null
  min_order_amount: number | null
  free_shipping_threshold: number | null
  estimated_days_min: number
  estimated_days_max: number
  is_active: boolean
}

interface ShippingSettings {
  default_zone_id: string | null
  enable_free_shipping: boolean
  free_shipping_threshold: number
  enable_express_shipping: boolean
  express_surcharge: number
  max_weight_kg: number
  default_handling_days: number
}

interface CarrierIntegration {
  id: string
  name: string
  code: string
  is_enabled: boolean
  api_configured: boolean
  supported_services: string[]
}

const defaultSettings: ShippingSettings = {
  default_zone_id: null,
  enable_free_shipping: true,
  free_shipping_threshold: 50,
  enable_express_shipping: true,
  express_surcharge: 9.99,
  max_weight_kg: 30,
  default_handling_days: 2,
}

const mockCarriers: CarrierIntegration[] = [
  { id: '1', name: 'USPS', code: 'usps', is_enabled: true, api_configured: true, supported_services: ['Priority Mail', 'First Class', 'Parcel Select'] },
  { id: '2', name: 'UPS', code: 'ups', is_enabled: true, api_configured: false, supported_services: ['Ground', 'Express', 'Overnight'] },
  { id: '3', name: 'FedEx', code: 'fedex', is_enabled: false, api_configured: false, supported_services: ['Ground', 'Express', 'Overnight'] },
  { id: '4', name: 'DHL', code: 'dhl', is_enabled: false, api_configured: false, supported_services: ['Express', 'Economy'] },
]

const countryList = [
  { code: 'US', name: 'United States' },
  { code: 'CA', name: 'Canada' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'DE', name: 'Germany' },
  { code: 'FR', name: 'France' },
  { code: 'AU', name: 'Australia' },
  { code: 'JP', name: 'Japan' },
  { code: 'MX', name: 'Mexico' },
]

export default function AdminShipping() {
  const [zones, setZones] = useState<ShippingZone[]>([])
  const [rates, setRates] = useState<ShippingRate[]>([])
  const [settings, setSettings] = useState<ShippingSettings>(defaultSettings)
  const [carriers, setCarriers] = useState<CarrierIntegration[]>(mockCarriers)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)
  
  const [zoneDialogOpen, setZoneDialogOpen] = useState(false)
  const [editingZone, setEditingZone] = useState<Partial<ShippingZone> | null>(null)
  const [rateDialogOpen, setRateDialogOpen] = useState(false)
  const [editingRate, setEditingRate] = useState<Partial<ShippingRate> | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [itemToDelete, setItemToDelete] = useState<{ type: 'zone' | 'rate'; item: ShippingZone | ShippingRate } | null>(null)

  const ZONES_KEY = 'bor_shipping_zones'
  const RATES_KEY = 'bor_shipping_rates'
  const SETTINGS_KEY = 'bor_shipping_settings'

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      // Load from localStorage
      const storedZones = localStorage.getItem(ZONES_KEY)
      const storedRates = localStorage.getItem(RATES_KEY)
      const storedSettings = localStorage.getItem(SETTINGS_KEY)

      if (storedZones) setZones(JSON.parse(storedZones))
      if (storedRates) setRates(JSON.parse(storedRates))
      if (storedSettings) setSettings({ ...defaultSettings, ...JSON.parse(storedSettings) })
    } catch {
      setZones([])
      setRates([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const saveZones = (newZones: ShippingZone[]) => {
    localStorage.setItem(ZONES_KEY, JSON.stringify(newZones))
    setZones(newZones)
  }

  const saveRates = (newRates: ShippingRate[]) => {
    localStorage.setItem(RATES_KEY, JSON.stringify(newRates))
    setRates(newRates)
  }

  const handleSaveSettings = async () => {
    setSaving(true)
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
      toast.success('Shipping settings saved')
      setHasChanges(false)
    } catch {
      toast.error('Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  const updateSettings = <K extends keyof ShippingSettings>(key: K, value: ShippingSettings[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }))
    setHasChanges(true)
  }

  const handleSaveZone = async () => {
    if (!editingZone?.name) {
      toast.error('Zone name is required')
      return
    }

    try {
      if (editingZone.id) {
        // Update existing zone
        const updatedZones = zones.map(z => 
          z.id === editingZone.id
            ? { ...z, ...editingZone, countries: editingZone.countries || [], regions: editingZone.regions || [], is_active: editingZone.is_active ?? true }
            : z
        )
        saveZones(updatedZones)
        toast.success('Zone updated')
      } else {
        // Create new zone
        const newZone: ShippingZone = {
          id: crypto.randomUUID(),
          name: editingZone.name,
          countries: editingZone.countries || [],
          regions: editingZone.regions || [],
          is_active: editingZone.is_active ?? true,
          created_at: new Date().toISOString(),
        }
        saveZones([...zones, newZone])
        toast.success('Zone created')
      }

      setZoneDialogOpen(false)
      setEditingZone(null)
    } catch {
      toast.error('Failed to save zone')
    }
  }

  const handleSaveRate = async () => {
    if (!editingRate?.name || !editingRate?.zone_id) {
      toast.error('Name and zone are required')
      return
    }

    try {
      if (editingRate.id) {
        // Update existing rate
        const updatedRates = rates.map(r => 
          r.id === editingRate.id
            ? {
                ...r,
                ...editingRate,
                rate_type: editingRate.rate_type || 'flat',
                base_rate: editingRate.base_rate || 0,
                estimated_days_min: editingRate.estimated_days_min || 3,
                estimated_days_max: editingRate.estimated_days_max || 7,
                is_active: editingRate.is_active ?? true,
              } as ShippingRate
            : r
        )
        saveRates(updatedRates)
        toast.success('Rate updated')
      } else {
        // Create new rate
        const newRate: ShippingRate = {
          id: crypto.randomUUID(),
          zone_id: editingRate.zone_id,
          name: editingRate.name,
          rate_type: (editingRate.rate_type as ShippingRate['rate_type']) || 'flat',
          base_rate: editingRate.base_rate || 0,
          per_kg_rate: editingRate.per_kg_rate || null,
          min_order_amount: editingRate.min_order_amount || null,
          free_shipping_threshold: editingRate.free_shipping_threshold || null,
          estimated_days_min: editingRate.estimated_days_min || 3,
          estimated_days_max: editingRate.estimated_days_max || 7,
          is_active: editingRate.is_active ?? true,
        }
        saveRates([...rates, newRate])
        toast.success('Rate created')
      }

      setRateDialogOpen(false)
      setEditingRate(null)
    } catch {
      toast.error('Failed to save rate')
    }
  }

  const handleDelete = async () => {
    if (!itemToDelete) return

    try {
      if (itemToDelete.type === 'zone') {
        saveZones(zones.filter(z => z.id !== itemToDelete.item.id))
      } else {
        saveRates(rates.filter(r => r.id !== itemToDelete.item.id))
      }
      toast.success(`${itemToDelete.type === 'zone' ? 'Zone' : 'Rate'} deleted`)
      setDeleteDialogOpen(false)
      setItemToDelete(null)
    } catch {
      toast.error('Failed to delete')
    }
  }

  const toggleCarrier = (carrierId: string) => {
    setCarriers(prev => prev.map(c => 
      c.id === carrierId ? { ...c, is_enabled: !c.is_enabled } : c
    ))
    toast.success('Carrier status updated')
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
      <SEO title="Shipping Configuration - Admin" noIndex />
      
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Truck className="h-8 w-8 text-primary" />
            Shipping Configuration
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage shipping zones, rates, and carrier integrations
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchData}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <Globe className="h-8 w-8 text-blue-500" />
              <div>
                <p className="text-2xl font-bold">{zones.length}</p>
                <p className="text-sm text-muted-foreground">Shipping Zones</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <DollarSign className="h-8 w-8 text-green-500" />
              <div>
                <p className="text-2xl font-bold">{rates.length}</p>
                <p className="text-sm text-muted-foreground">Shipping Rates</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <Package className="h-8 w-8 text-purple-500" />
              <div>
                <p className="text-2xl font-bold">{carriers.filter(c => c.is_enabled).length}</p>
                <p className="text-sm text-muted-foreground">Active Carriers</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <Zap className="h-8 w-8 text-yellow-500" />
              <div>
                <p className="text-2xl font-bold">${settings.free_shipping_threshold}</p>
                <p className="text-sm text-muted-foreground">Free Shipping Threshold</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="zones" className="space-y-4">
        <TabsList>
          <TabsTrigger value="zones">
            <MapPin className="h-4 w-4 mr-2" />
            Zones
          </TabsTrigger>
          <TabsTrigger value="rates">
            <DollarSign className="h-4 w-4 mr-2" />
            Rates
          </TabsTrigger>
          <TabsTrigger value="carriers">
            <Truck className="h-4 w-4 mr-2" />
            Carriers
          </TabsTrigger>
          <TabsTrigger value="settings">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </TabsTrigger>
        </TabsList>

        {/* Zones Tab */}
        <TabsContent value="zones">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Shipping Zones</CardTitle>
                  <CardDescription>Define geographic regions for shipping</CardDescription>
                </div>
                <Button onClick={() => { setEditingZone({}); setZoneDialogOpen(true) }}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Zone
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {zones.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Globe className="h-12 w-12 mx-auto mb-2 opacity-20" />
                  <p>No shipping zones configured</p>
                  <Button variant="link" onClick={() => { setEditingZone({}); setZoneDialogOpen(true) }}>
                    Create your first zone
                  </Button>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Countries</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {zones.map(zone => (
                      <TableRow key={zone.id}>
                        <TableCell className="font-medium">{zone.name}</TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {(zone.countries || []).slice(0, 3).map(c => (
                              <Badge key={c} variant="outline">{c}</Badge>
                            ))}
                            {(zone.countries?.length || 0) > 3 && (
                              <Badge variant="secondary">+{zone.countries.length - 3}</Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={zone.is_active ? 'default' : 'secondary'}>
                            {zone.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => { setEditingZone(zone); setZoneDialogOpen(true) }}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => { setItemToDelete({ type: 'zone', item: zone }); setDeleteDialogOpen(true) }}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Rates Tab */}
        <TabsContent value="rates">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Shipping Rates</CardTitle>
                  <CardDescription>Configure rates for each shipping zone</CardDescription>
                </div>
                <Button onClick={() => { setEditingRate({}); setRateDialogOpen(true) }}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Rate
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {rates.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <DollarSign className="h-12 w-12 mx-auto mb-2 opacity-20" />
                  <p>No shipping rates configured</p>
                  <Button variant="link" onClick={() => { setEditingRate({}); setRateDialogOpen(true) }}>
                    Create your first rate
                  </Button>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Zone</TableHead>
                      <TableHead>Rate Type</TableHead>
                      <TableHead>Base Rate</TableHead>
                      <TableHead>Delivery</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rates.map(rate => {
                      const zone = zones.find(z => z.id === rate.zone_id)
                      return (
                        <TableRow key={rate.id}>
                          <TableCell className="font-medium">{rate.name}</TableCell>
                          <TableCell>{zone?.name || 'Unknown'}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="capitalize">{rate.rate_type.replace('_', ' ')}</Badge>
                          </TableCell>
                          <TableCell>
                            {rate.rate_type === 'free' ? 'Free' : `$${rate.base_rate.toFixed(2)}`}
                          </TableCell>
                          <TableCell>
                            <span className="text-sm">
                              {rate.estimated_days_min}-{rate.estimated_days_max} days
                            </span>
                          </TableCell>
                          <TableCell>
                            <Badge variant={rate.is_active ? 'default' : 'secondary'}>
                              {rate.is_active ? 'Active' : 'Inactive'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => { setEditingRate(rate); setRateDialogOpen(true) }}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => { setItemToDelete({ type: 'rate', item: rate }); setDeleteDialogOpen(true) }}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Carriers Tab */}
        <TabsContent value="carriers">
          <Card>
            <CardHeader>
              <CardTitle>Carrier Integrations</CardTitle>
              <CardDescription>Connect shipping carriers for live rates and labels</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {carriers.map(carrier => (
                  <div key={carrier.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-lg ${carrier.is_enabled ? 'bg-green-100 dark:bg-green-900' : 'bg-muted'}`}>
                        <Truck className={`h-6 w-6 ${carrier.is_enabled ? 'text-green-600' : 'text-muted-foreground'}`} />
                      </div>
                      <div>
                        <p className="font-medium">{carrier.name}</p>
                        <div className="flex items-center gap-2 mt-1">
                          {carrier.api_configured ? (
                            <Badge variant="outline" className="text-green-600">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              API Connected
                            </Badge>
                          ) : (
                            <Badge variant="outline">Not Configured</Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {carrier.supported_services.join(', ')}
                        </p>
                      </div>
                    </div>
                    <Switch
                      checked={carrier.is_enabled}
                      onCheckedChange={() => toggleCarrier(carrier.id)}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Default Shipping Settings</CardTitle>
                  <CardDescription>Configure global shipping options</CardDescription>
                </div>
                <Button onClick={handleSaveSettings} disabled={!hasChanges || saving}>
                  <Save className="h-4 w-4 mr-2" />
                  {saving ? 'Saving...' : 'Save Settings'}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Enable Free Shipping</Label>
                      <p className="text-sm text-muted-foreground">
                        Offer free shipping above threshold
                      </p>
                    </div>
                    <Switch
                      checked={settings.enable_free_shipping}
                      onCheckedChange={(v) => updateSettings('enable_free_shipping', v)}
                    />
                  </div>
                  {settings.enable_free_shipping && (
                    <div className="space-y-2">
                      <Label>Free Shipping Threshold ($)</Label>
                      <Input
                        type="number"
                        value={settings.free_shipping_threshold}
                        onChange={(e) => updateSettings('free_shipping_threshold', parseFloat(e.target.value) || 0)}
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Enable Express Shipping</Label>
                      <p className="text-sm text-muted-foreground">
                        Offer expedited shipping option
                      </p>
                    </div>
                    <Switch
                      checked={settings.enable_express_shipping}
                      onCheckedChange={(v) => updateSettings('enable_express_shipping', v)}
                    />
                  </div>
                  {settings.enable_express_shipping && (
                    <div className="space-y-2">
                      <Label>Express Surcharge ($)</Label>
                      <Input
                        type="number"
                        value={settings.express_surcharge}
                        onChange={(e) => updateSettings('express_surcharge', parseFloat(e.target.value) || 0)}
                      />
                    </div>
                  )}
                </div>
              </div>

              <Separator />

              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Maximum Package Weight (kg)</Label>
                  <Input
                    type="number"
                    value={settings.max_weight_kg}
                    onChange={(e) => updateSettings('max_weight_kg', parseFloat(e.target.value) || 30)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Maximum weight for standard shipping
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>Default Handling Time (days)</Label>
                  <Input
                    type="number"
                    value={settings.default_handling_days}
                    onChange={(e) => updateSettings('default_handling_days', parseInt(e.target.value) || 2)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Processing time before shipment
                  </p>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <Label>Default Shipping Zone</Label>
                <Select
                  value={settings.default_zone_id || ''}
                  onValueChange={(v) => updateSettings('default_zone_id', v || null)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select default zone" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">No default</SelectItem>
                    {zones.map(zone => (
                      <SelectItem key={zone.id} value={zone.id}>{zone.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Zone Dialog */}
      <Dialog open={zoneDialogOpen} onOpenChange={setZoneDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingZone?.id ? 'Edit Zone' : 'Create Zone'}</DialogTitle>
            <DialogDescription>
              Define a shipping zone with countries and regions
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Zone Name</Label>
              <Input
                value={editingZone?.name || ''}
                onChange={(e) => setEditingZone(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., Domestic, Europe, Asia Pacific"
              />
            </div>

            <div className="space-y-2">
              <Label>Countries</Label>
              <Select
                value=""
                onValueChange={(v) => {
                  const current = editingZone?.countries || []
                  if (!current.includes(v)) {
                    setEditingZone(prev => ({ ...prev, countries: [...current, v] }))
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Add countries" />
                </SelectTrigger>
                <SelectContent>
                  {countryList.map(country => (
                    <SelectItem key={country.code} value={country.code}>
                      {country.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="flex flex-wrap gap-2 mt-2">
                {(editingZone?.countries || []).map(code => {
                  const country = countryList.find(c => c.code === code)
                  return (
                    <Badge key={code} variant="secondary" className="cursor-pointer" onClick={() => {
                      setEditingZone(prev => ({
                        ...prev,
                        countries: (prev?.countries || []).filter(c => c !== code)
                      }))
                    }}>
                      {country?.name || code} ×
                    </Badge>
                  )
                })}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <Label>Active</Label>
              <Switch
                checked={editingZone?.is_active ?? true}
                onCheckedChange={(v) => setEditingZone(prev => ({ ...prev, is_active: v }))}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setZoneDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveZone}>{editingZone?.id ? 'Update' : 'Create'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Rate Dialog */}
      <Dialog open={rateDialogOpen} onOpenChange={setRateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingRate?.id ? 'Edit Rate' : 'Create Rate'}</DialogTitle>
            <DialogDescription>
              Configure shipping rates for a zone
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Rate Name</Label>
              <Input
                value={editingRate?.name || ''}
                onChange={(e) => setEditingRate(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., Standard Shipping, Express"
              />
            </div>

            <div className="space-y-2">
              <Label>Shipping Zone</Label>
              <Select
                value={editingRate?.zone_id || ''}
                onValueChange={(v) => setEditingRate(prev => ({ ...prev, zone_id: v }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select zone" />
                </SelectTrigger>
                <SelectContent>
                  {zones.map(zone => (
                    <SelectItem key={zone.id} value={zone.id}>{zone.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Rate Type</Label>
                <Select
                  value={editingRate?.rate_type || 'flat'}
                  onValueChange={(v) => setEditingRate(prev => ({ ...prev, rate_type: v as ShippingRate['rate_type'] }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="flat">Flat Rate</SelectItem>
                    <SelectItem value="weight_based">Weight Based</SelectItem>
                    <SelectItem value="price_based">Price Based</SelectItem>
                    <SelectItem value="free">Free</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Base Rate ($)</Label>
                <Input
                  type="number"
                  value={editingRate?.base_rate || ''}
                  onChange={(e) => setEditingRate(prev => ({ ...prev, base_rate: parseFloat(e.target.value) || 0 }))}
                  disabled={editingRate?.rate_type === 'free'}
                />
              </div>
            </div>

            {editingRate?.rate_type === 'weight_based' && (
              <div className="space-y-2">
                <Label>Rate per kg ($)</Label>
                <Input
                  type="number"
                  value={editingRate?.per_kg_rate || ''}
                  onChange={(e) => setEditingRate(prev => ({ ...prev, per_kg_rate: parseFloat(e.target.value) || null }))}
                />
              </div>
            )}

            <div className="space-y-2">
              <Label>Free Shipping Threshold ($)</Label>
              <Input
                type="number"
                value={editingRate?.free_shipping_threshold || ''}
                onChange={(e) => setEditingRate(prev => ({ ...prev, free_shipping_threshold: parseFloat(e.target.value) || null }))}
                placeholder="Optional"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Min Delivery Days</Label>
                <Input
                  type="number"
                  value={editingRate?.estimated_days_min || 3}
                  onChange={(e) => setEditingRate(prev => ({ ...prev, estimated_days_min: parseInt(e.target.value) || 3 }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Max Delivery Days</Label>
                <Input
                  type="number"
                  value={editingRate?.estimated_days_max || 7}
                  onChange={(e) => setEditingRate(prev => ({ ...prev, estimated_days_max: parseInt(e.target.value) || 7 }))}
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <Label>Active</Label>
              <Switch
                checked={editingRate?.is_active ?? true}
                onCheckedChange={(v) => setEditingRate(prev => ({ ...prev, is_active: v }))}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setRateDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveRate}>{editingRate?.id ? 'Update' : 'Create'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this {itemToDelete?.type}? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
