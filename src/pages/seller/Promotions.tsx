import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { useAuth } from '@/contexts/AuthContext'
import { useSellerPromotions, useCreatePromotion, useUpdatePromotion, useDeletePromotion, SellerPromotion } from '@/hooks/useSellerDashboard'
import { SEO } from '@/components/SEO'
import { toast } from 'sonner'
import { 
  Tag, 
  Plus,
  RefreshCw,
  Percent,
  DollarSign,
  Calendar,
  Users,
  Trash2,
  Edit,
  ToggleLeft,
  Ticket,
  Clock
} from 'lucide-react'

const Promotions = () => {
  const navigate = useNavigate()
  const { user, loading: authLoading } = useAuth()
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [editPromotion, setEditPromotion] = useState<SellerPromotion | null>(null)
  
  const { data: promotions, isLoading: promotionsLoading, refetch } = useSellerPromotions()
  const createPromotion = useCreatePromotion()
  const updatePromotion = useUpdatePromotion()
  const deletePromotion = useDeletePromotion()

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    discount_code: '',
    discount_type: 'percentage' as 'percentage' | 'fixed_amount',
    discount_value: 10,
    min_purchase: 0,
    max_uses: 100,
    starts_at: new Date().toISOString().split('T')[0],
    ends_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    is_active: true,
  })

  // Redirect if not authenticated
  if (!authLoading && !user) {
    navigate('/auth')
    return null
  }

  const isLoading = authLoading || promotionsLoading

  const resetForm = () => {
    setFormData({
      name: '',
      discount_code: '',
      discount_type: 'percentage',
      discount_value: 10,
      min_purchase: 0,
      max_uses: 100,
      starts_at: new Date().toISOString().split('T')[0],
      ends_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      is_active: true,
    })
  }

  const handleOpenCreate = () => {
    resetForm()
    setEditPromotion(null)
    setCreateDialogOpen(true)
  }

  const handleOpenEdit = (promo: SellerPromotion) => {
    setFormData({
      name: promo.name,
      discount_code: promo.discount_code,
      discount_type: promo.discount_type,
      discount_value: promo.discount_value,
      min_purchase: promo.min_purchase,
      max_uses: promo.max_uses,
      starts_at: new Date(promo.starts_at).toISOString().split('T')[0],
      ends_at: new Date(promo.ends_at).toISOString().split('T')[0],
      is_active: promo.is_active,
    })
    setEditPromotion(promo)
    setCreateDialogOpen(true)
  }

  const handleSubmit = async () => {
    if (!formData.name.trim() || !formData.discount_code.trim()) {
      toast.error('Please fill in all required fields')
      return
    }

    const promotionData = {
      name: formData.name,
      discount_code: formData.discount_code.toUpperCase(),
      promo_type: 'discount_code' as const,
      discount_type: formData.discount_type,
      discount_value: formData.discount_value,
      min_purchase: formData.min_purchase,
      max_uses: formData.max_uses,
      current_uses: 0,
      applies_to: 'all',
      product_ids: [],
      starts_at: new Date(formData.starts_at).toISOString(),
      ends_at: new Date(formData.ends_at).toISOString(),
      is_active: formData.is_active,
    }

    try {
      if (editPromotion) {
        await updatePromotion.mutateAsync({ id: editPromotion.id, ...promotionData })
      } else {
        await createPromotion.mutateAsync(promotionData)
      }
      setCreateDialogOpen(false)
      resetForm()
      setEditPromotion(null)
    } catch (error) {
      console.error('Failed to save promotion:', error)
    }
  }

  const handleDelete = async (promoId: string) => {
    if (!confirm('Are you sure you want to delete this promotion?')) return
    
    try {
      await deletePromotion.mutateAsync(promoId)
    } catch (error) {
      console.error('Failed to delete promotion:', error)
    }
  }

  const handleToggleActive = async (promo: SellerPromotion) => {
    try {
      await updatePromotion.mutateAsync({ id: promo.id, is_active: !promo.is_active })
    } catch (error) {
      console.error('Failed to update promotion:', error)
    }
  }

  const generateCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    let code = ''
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    setFormData(prev => ({ ...prev, discount_code: code }))
  }

  const getPromoStatus = (promo: SellerPromotion) => {
    const now = new Date()
    const startDate = new Date(promo.starts_at)
    const endDate = new Date(promo.ends_at)

    if (!promo.is_active) return { label: 'Inactive', color: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300' }
    if (now < startDate) return { label: 'Scheduled', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300' }
    if (now > endDate) return { label: 'Expired', color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300' }
    if (promo.current_uses >= promo.max_uses) return { label: 'Exhausted', color: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300' }
    return { label: 'Active', color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' }
  }

  const activePromotions = promotions?.filter(p => {
    const status = getPromoStatus(p)
    return status.label === 'Active' || status.label === 'Scheduled'
  }) || []

  const expiredPromotions = promotions?.filter(p => {
    const status = getPromoStatus(p)
    return status.label === 'Expired' || status.label === 'Exhausted' || status.label === 'Inactive'
  }) || []

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <SEO title="Promotions & Coupons" description="Create and manage discount codes for your store" />
      
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Promotions</h1>
          <p className="text-muted-foreground">Create and manage discount codes</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={() => refetch()}>
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button onClick={handleOpenCreate}>
            <Plus className="h-4 w-4 mr-2" />
            Create Promotion
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Promotions</CardTitle>
            <Tag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold text-green-600">{activePromotions.length}</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Redemptions</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold">
                {promotions?.reduce((sum, p) => sum + (p.current_uses || 0), 0) || 0}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expired/Inactive</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold text-gray-500">{expiredPromotions.length}</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Active Promotions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Ticket className="h-5 w-5" />
            Active & Scheduled Promotions
          </CardTitle>
          <CardDescription>Currently running and upcoming discount codes</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          ) : activePromotions.length === 0 ? (
            <div className="text-center py-12">
              <Tag className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No active promotions</p>
              <Button variant="outline" className="mt-4" onClick={handleOpenCreate}>
                Create Your First Promotion
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {activePromotions.map(promo => {
                const status = getPromoStatus(promo)
                return (
                  <div key={promo.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                        {promo.discount_type === 'percentage' ? (
                          <Percent className="h-6 w-6 text-primary" />
                        ) : (
                          <DollarSign className="h-6 w-6 text-primary" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold">{promo.name}</p>
                          <Badge className={status.color}>{status.label}</Badge>
                        </div>
                        <p className="text-sm font-mono bg-muted px-2 py-0.5 rounded mt-1 inline-block">
                          {promo.discount_code}
                        </p>
                        <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                          <span>
                            {promo.discount_type === 'percentage' 
                              ? `${promo.discount_value}% off` 
                              : `$${promo.discount_value} off`}
                          </span>
                          <span>{promo.current_uses}/{promo.max_uses} used</span>
                          <span>Ends {new Date(promo.ends_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="icon" onClick={() => handleOpenEdit(promo)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleToggleActive(promo)}>
                        <ToggleLeft className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(promo.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Expired Promotions */}
      {expiredPromotions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Expired & Inactive Promotions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {expiredPromotions.map(promo => {
                const status = getPromoStatus(promo)
                return (
                  <div key={promo.id} className="flex items-center justify-between p-3 border rounded-lg opacity-60">
                    <div className="flex items-center gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{promo.name}</p>
                          <Badge className={status.color}>{status.label}</Badge>
                        </div>
                        <p className="text-sm font-mono text-muted-foreground">{promo.discount_code}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">
                        {promo.current_uses} redemptions
                      </span>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(promo.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editPromotion ? 'Edit Promotion' : 'Create New Promotion'}</DialogTitle>
            <DialogDescription>
              Set up a discount code for your customers
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Promotion Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Summer Sale 2024"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="discount_code">Discount Code *</Label>
              <div className="flex gap-2">
                <Input
                  id="discount_code"
                  value={formData.discount_code}
                  onChange={(e) => setFormData(prev => ({ ...prev, discount_code: e.target.value.toUpperCase() }))}
                  placeholder="SUMMER20"
                  className="font-mono"
                />
                <Button type="button" variant="outline" onClick={generateCode}>
                  Generate
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Discount Type</Label>
                <Select 
                  value={formData.discount_type} 
                  onValueChange={(v: 'percentage' | 'fixed_amount') => setFormData(prev => ({ ...prev, discount_type: v }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percentage">Percentage</SelectItem>
                    <SelectItem value="fixed_amount">Fixed Amount</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="discount_value">
                  {formData.discount_type === 'percentage' ? 'Discount %' : 'Discount $'}
                </Label>
                <Input
                  id="discount_value"
                  type="number"
                  min="0"
                  max={formData.discount_type === 'percentage' ? 100 : undefined}
                  value={formData.discount_value}
                  onChange={(e) => setFormData(prev => ({ ...prev, discount_value: parseFloat(e.target.value) || 0 }))}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="min_purchase">Min. Purchase ($)</Label>
                <Input
                  id="min_purchase"
                  type="number"
                  min="0"
                  value={formData.min_purchase}
                  onChange={(e) => setFormData(prev => ({ ...prev, min_purchase: parseFloat(e.target.value) || 0 }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="max_uses">Max Uses</Label>
                <Input
                  id="max_uses"
                  type="number"
                  min="1"
                  value={formData.max_uses}
                  onChange={(e) => setFormData(prev => ({ ...prev, max_uses: parseInt(e.target.value) || 1 }))}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="starts_at">Start Date</Label>
                <Input
                  id="starts_at"
                  type="date"
                  value={formData.starts_at}
                  onChange={(e) => setFormData(prev => ({ ...prev, starts_at: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ends_at">End Date</Label>
                <Input
                  id="ends_at"
                  type="date"
                  value={formData.ends_at}
                  onChange={(e) => setFormData(prev => ({ ...prev, ends_at: e.target.value }))}
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="is_active">Active</Label>
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit} 
              disabled={createPromotion.isPending || updatePromotion.isPending}
            >
              {createPromotion.isPending || updatePromotion.isPending ? 'Saving...' : 'Save Promotion'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default Promotions
