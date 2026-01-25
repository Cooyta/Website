// src/pages/admin/Coupons.tsx
// Platform-wide coupon management

import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Textarea } from '@/components/ui/textarea'
import { 
  Ticket,
  Plus,
  Search,
  MoreHorizontal,
  Pencil,
  Trash2,
  Copy,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Percent,
  DollarSign,
  Truck,
  Calendar,
  Users,
  TrendingUp
} from 'lucide-react'
import { formatDistanceToNow, format } from 'date-fns'
import { toast } from 'sonner'
import { SEO } from '@/components/SEO'

interface Coupon {
  id: string
  code: string
  description: string | null
  discount_type: 'percentage' | 'fixed' | 'free_shipping'
  discount_value: number
  min_purchase_amount: number | null
  max_discount_amount: number | null
  usage_limit: number | null
  usage_count: number | null
  valid_from: string | null
  valid_until: string | null
  is_active: boolean | null
  first_time_buyers_only: boolean | null
  applicable_categories: string[] | null
  applicable_products: string[] | null
  created_at: string | null
}

const defaultCoupon: Partial<Coupon> = {
  code: '',
  description: '',
  discount_type: 'percentage',
  discount_value: 10,
  min_purchase_amount: null,
  max_discount_amount: null,
  usage_limit: null,
  valid_from: null,
  valid_until: null,
  is_active: true,
  first_time_buyers_only: false,
}

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingCoupon, setEditingCoupon] = useState<Partial<Coupon> | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [couponToDelete, setCouponToDelete] = useState<Coupon | null>(null)
  const itemsPerPage = 20

  const fetchCoupons = useCallback(async () => {
    setLoading(true)
    try {
      let query = supabase
        .from('discount_codes')
        .select('*')
        .order('created_at', { ascending: false })
        .range((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage - 1)

      if (statusFilter === 'active') {
        query = query.eq('is_active', true)
      } else if (statusFilter === 'inactive') {
        query = query.eq('is_active', false)
      }

      const { data, error } = await query

      if (error) throw error
      setCoupons((data || []) as Coupon[])
    } catch {
      toast.error('Failed to load coupons')
    } finally {
      setLoading(false)
    }
  }, [currentPage, statusFilter])

  useEffect(() => {
    fetchCoupons()
  }, [fetchCoupons])

  const filteredCoupons = coupons.filter(coupon => {
    if (!searchQuery) return true
    const search = searchQuery.toLowerCase()
    return (
      coupon.code.toLowerCase().includes(search) ||
      coupon.description?.toLowerCase().includes(search)
    )
  })

  const handleSave = async () => {
    if (!editingCoupon?.code) {
      toast.error('Coupon code is required')
      return
    }

    setSaving(true)
    try {
      if (editingCoupon.id) {
        const { error } = await supabase
          .from('discount_codes')
          .update({
            code: editingCoupon.code.toUpperCase(),
            description: editingCoupon.description,
            discount_type: editingCoupon.discount_type,
            discount_value: editingCoupon.discount_value,
            min_purchase_amount: editingCoupon.min_purchase_amount,
            max_discount_amount: editingCoupon.max_discount_amount,
            usage_limit: editingCoupon.usage_limit,
            valid_from: editingCoupon.valid_from,
            valid_until: editingCoupon.valid_until,
            is_active: editingCoupon.is_active,
            first_time_buyers_only: editingCoupon.first_time_buyers_only,
            updated_at: new Date().toISOString(),
          })
          .eq('id', editingCoupon.id)

        if (error) throw error
        toast.success('Coupon updated successfully')
      } else {
        const { data: { user } } = await supabase.auth.getUser()
        
        const { error } = await supabase
          .from('discount_codes')
          .insert({
            code: editingCoupon.code.toUpperCase(),
            description: editingCoupon.description,
            discount_type: editingCoupon.discount_type || 'percentage',
            discount_value: editingCoupon.discount_value || 10,
            min_purchase_amount: editingCoupon.min_purchase_amount,
            max_discount_amount: editingCoupon.max_discount_amount,
            usage_limit: editingCoupon.usage_limit,
            valid_from: editingCoupon.valid_from,
            valid_until: editingCoupon.valid_until,
            is_active: editingCoupon.is_active ?? true,
            first_time_buyers_only: editingCoupon.first_time_buyers_only ?? false,
            created_by: user?.id,
          })

        if (error) throw error
        toast.success('Coupon created successfully')
      }

      setDialogOpen(false)
      setEditingCoupon(null)
      fetchCoupons()
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save coupon'
      toast.error(message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!couponToDelete) return

    try {
      const { error } = await supabase
        .from('discount_codes')
        .delete()
        .eq('id', couponToDelete.id)

      if (error) throw error
      toast.success('Coupon deleted')
      setDeleteDialogOpen(false)
      setCouponToDelete(null)
      fetchCoupons()
    } catch {
      toast.error('Failed to delete coupon')
    }
  }

  const handleToggleActive = async (coupon: Coupon) => {
    try {
      const { error } = await supabase
        .from('discount_codes')
        .update({ is_active: !coupon.is_active })
        .eq('id', coupon.id)

      if (error) throw error
      toast.success(coupon.is_active ? 'Coupon deactivated' : 'Coupon activated')
      fetchCoupons()
    } catch {
      toast.error('Failed to update coupon')
    }
  }

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code)
    toast.success('Code copied to clipboard')
  }

  const generateCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    let code = ''
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    setEditingCoupon(prev => ({ ...prev, code }))
  }

  const getDiscountIcon = (type: string) => {
    switch (type) {
      case 'percentage': return Percent
      case 'fixed': return DollarSign
      case 'free_shipping': return Truck
      default: return Percent
    }
  }

  const formatDiscount = (coupon: Coupon) => {
    switch (coupon.discount_type) {
      case 'percentage':
        return `${coupon.discount_value}% off`
      case 'fixed':
        return `$${coupon.discount_value} off`
      case 'free_shipping':
        return 'Free Shipping'
      default:
        return `${coupon.discount_value}`
    }
  }

  const isExpired = (coupon: Coupon) => {
    if (!coupon.valid_until) return false
    return new Date(coupon.valid_until) < new Date()
  }

  const stats = {
    total: coupons.length,
    active: coupons.filter(c => c.is_active && !isExpired(c)).length,
    totalRedemptions: coupons.reduce((acc, c) => acc + (c.usage_count || 0), 0),
  }

  return (
    <div className="space-y-6">
      <SEO title="Coupon Management - Admin" noIndex />
      
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Ticket className="h-8 w-8 text-primary" />
            Coupon Management
          </h1>
          <p className="text-muted-foreground mt-1">
            Create and manage platform-wide discount codes
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchCoupons}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={() => { setEditingCoupon(defaultCoupon); setDialogOpen(true) }}>
            <Plus className="h-4 w-4 mr-2" />
            New Coupon
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <Ticket className="h-8 w-8 text-blue-500" />
              <div>
                <p className="text-2xl font-bold">{stats.total}</p>
                <p className="text-sm text-muted-foreground">Total Coupons</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <TrendingUp className="h-8 w-8 text-green-500" />
              <div>
                <p className="text-2xl font-bold">{stats.active}</p>
                <p className="text-sm text-muted-foreground">Active Coupons</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <Users className="h-8 w-8 text-purple-500" />
              <div>
                <p className="text-2xl font-bold">{stats.totalRedemptions}</p>
                <p className="text-sm text-muted-foreground">Total Redemptions</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search coupons..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Coupons Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Discount</TableHead>
                <TableHead>Usage</TableHead>
                <TableHead>Validity</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full mx-auto" />
                  </TableCell>
                </TableRow>
              ) : filteredCoupons.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    <Ticket className="h-12 w-12 mx-auto mb-2 opacity-20" />
                    No coupons found
                  </TableCell>
                </TableRow>
              ) : (
                filteredCoupons.map((coupon) => {
                  const DiscountIcon = getDiscountIcon(coupon.discount_type)
                  const expired = isExpired(coupon)
                  return (
                    <TableRow key={coupon.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <code className="bg-muted px-2 py-1 rounded font-bold">
                            {coupon.code}
                          </code>
                          <Button variant="ghost" size="sm" onClick={() => copyCode(coupon.code)}>
                            <Copy className="h-3 w-3" />
                          </Button>
                        </div>
                        {coupon.description && (
                          <p className="text-sm text-muted-foreground mt-1">{coupon.description}</p>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <DiscountIcon className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">{formatDiscount(coupon)}</span>
                        </div>
                        {coupon.min_purchase_amount && (
                          <p className="text-xs text-muted-foreground">
                            Min. ${coupon.min_purchase_amount}
                          </p>
                        )}
                      </TableCell>
                      <TableCell>
                        <div>
                          <span className="font-medium">{coupon.usage_count || 0}</span>
                          {coupon.usage_limit && (
                            <span className="text-muted-foreground"> / {coupon.usage_limit}</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {coupon.valid_from || coupon.valid_until ? (
                          <div className="text-sm">
                            {coupon.valid_from && (
                              <p>From: {format(new Date(coupon.valid_from), 'MMM d, yyyy')}</p>
                            )}
                            {coupon.valid_until && (
                              <p>Until: {format(new Date(coupon.valid_until), 'MMM d, yyyy')}</p>
                            )}
                          </div>
                        ) : (
                          <span className="text-muted-foreground">No limit</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {expired ? (
                          <Badge variant="secondary">Expired</Badge>
                        ) : coupon.is_active ? (
                          <Badge variant="default" className="bg-green-600">Active</Badge>
                        ) : (
                          <Badge variant="secondary">Inactive</Badge>
                        )}
                        {coupon.first_time_buyers_only && (
                          <Badge variant="outline" className="ml-1">New users</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => { setEditingCoupon(coupon); setDialogOpen(true) }}>
                              <Pencil className="h-4 w-4 mr-2" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => copyCode(coupon.code)}>
                              <Copy className="h-4 w-4 mr-2" />
                              Copy Code
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleToggleActive(coupon)}>
                              {coupon.is_active ? 'Deactivate' : 'Activate'}
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => { setCouponToDelete(coupon); setDeleteDialogOpen(true) }}
                              className="text-destructive"
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {filteredCoupons.length} coupons
        </p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(p => p + 1)}
            disabled={coupons.length < itemsPerPage}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingCoupon?.id ? 'Edit Coupon' : 'Create Coupon'}</DialogTitle>
            <DialogDescription>
              {editingCoupon?.id ? 'Update the coupon details' : 'Create a new discount code'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Coupon Code</Label>
              <div className="flex gap-2">
                <Input
                  value={editingCoupon?.code || ''}
                  onChange={(e) => setEditingCoupon(prev => ({ ...prev, code: e.target.value.toUpperCase() }))}
                  placeholder="SAVE20"
                  className="font-mono"
                />
                <Button variant="outline" onClick={generateCode}>
                  Generate
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={editingCoupon?.description || ''}
                onChange={(e) => setEditingCoupon(prev => ({ ...prev, description: e.target.value }))}
                placeholder="20% off your first order"
                rows={2}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Discount Type</Label>
                <Select
                  value={editingCoupon?.discount_type || 'percentage'}
                  onValueChange={(v) => setEditingCoupon(prev => ({ ...prev, discount_type: v as Coupon['discount_type'] }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percentage">Percentage</SelectItem>
                    <SelectItem value="fixed">Fixed Amount</SelectItem>
                    <SelectItem value="free_shipping">Free Shipping</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Discount Value</Label>
                <Input
                  type="number"
                  value={editingCoupon?.discount_value || ''}
                  onChange={(e) => setEditingCoupon(prev => ({ ...prev, discount_value: parseFloat(e.target.value) }))}
                  placeholder={editingCoupon?.discount_type === 'percentage' ? '20' : '10.00'}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Min. Purchase ($)</Label>
                <Input
                  type="number"
                  value={editingCoupon?.min_purchase_amount || ''}
                  onChange={(e) => setEditingCoupon(prev => ({ ...prev, min_purchase_amount: parseFloat(e.target.value) || null }))}
                  placeholder="Optional"
                />
              </div>
              <div className="space-y-2">
                <Label>Max Discount ($)</Label>
                <Input
                  type="number"
                  value={editingCoupon?.max_discount_amount || ''}
                  onChange={(e) => setEditingCoupon(prev => ({ ...prev, max_discount_amount: parseFloat(e.target.value) || null }))}
                  placeholder="Optional"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Usage Limit</Label>
              <Input
                type="number"
                value={editingCoupon?.usage_limit || ''}
                onChange={(e) => setEditingCoupon(prev => ({ ...prev, usage_limit: parseInt(e.target.value) || null }))}
                placeholder="Unlimited"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Valid From</Label>
                <Input
                  type="date"
                  value={editingCoupon?.valid_from?.split('T')[0] || ''}
                  onChange={(e) => setEditingCoupon(prev => ({ ...prev, valid_from: e.target.value || null }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Valid Until</Label>
                <Input
                  type="date"
                  value={editingCoupon?.valid_until?.split('T')[0] || ''}
                  onChange={(e) => setEditingCoupon(prev => ({ ...prev, valid_until: e.target.value || null }))}
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label>Active</Label>
                <p className="text-sm text-muted-foreground">Enable this coupon</p>
              </div>
              <Switch
                checked={editingCoupon?.is_active ?? true}
                onCheckedChange={(v) => setEditingCoupon(prev => ({ ...prev, is_active: v }))}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label>First-time Buyers Only</Label>
                <p className="text-sm text-muted-foreground">Restrict to new customers</p>
              </div>
              <Switch
                checked={editingCoupon?.first_time_buyers_only ?? false}
                onCheckedChange={(v) => setEditingCoupon(prev => ({ ...prev, first_time_buyers_only: v }))}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : editingCoupon?.id ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Coupon</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the coupon "{couponToDelete?.code}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
