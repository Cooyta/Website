import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAuth } from '@/contexts/AuthContext'
import { useSellerProducts, useBulkUpdateStock, useLowStockProducts } from '@/hooks/useSellerDashboard'
import { SEO } from '@/components/SEO'
import { 
  Package, 
  Search, 
  AlertTriangle, 
  RefreshCw, 
  Plus,
  Minus,
  Save,
  Filter,
  PackageX
} from 'lucide-react'
import { toast } from 'sonner'

const LOW_STOCK_THRESHOLD = 5

const Inventory = () => {
  const navigate = useNavigate()
  const { user, loading: authLoading } = useAuth()
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'draft' | 'archived'>('all')
  const [stockUpdates, setStockUpdates] = useState<Record<string, number>>({})
  
  const { data: products, isLoading: productsLoading, refetch } = useSellerProducts({
    status: statusFilter === 'all' ? undefined : statusFilter,
    sortBy: 'stock',
    sortOrder: 'asc',
    limit: 200,
  })
  
  const { data: lowStockProducts } = useLowStockProducts(LOW_STOCK_THRESHOLD)
  const bulkUpdateStock = useBulkUpdateStock()

  const filteredProducts = useMemo(() => {
    if (!products) return []
    return products.filter(p => 
      p.title?.toLowerCase().includes(searchQuery.toLowerCase())
    )
  }, [products, searchQuery])

  const hasUnsavedChanges = Object.keys(stockUpdates).length > 0

  // Redirect if not authenticated
  if (!authLoading && !user) {
    navigate('/auth')
    return null
  }

  const handleStockChange = (productId: string, currentStock: number, delta: number) => {
    const newStock = Math.max(0, (stockUpdates[productId] ?? currentStock) + delta)
    setStockUpdates(prev => ({
      ...prev,
      [productId]: newStock,
    }))
  }

  const handleStockInput = (productId: string, value: string) => {
    const numValue = parseInt(value, 10)
    if (!isNaN(numValue) && numValue >= 0) {
      setStockUpdates(prev => ({
        ...prev,
        [productId]: numValue,
      }))
    }
  }

  const handleSaveAll = async () => {
    const updates = Object.entries(stockUpdates).map(([product_id, new_stock]) => ({
      product_id,
      new_stock,
    }))

    if (updates.length === 0) {
      toast.info('No changes to save')
      return
    }

    try {
      await bulkUpdateStock.mutateAsync(updates)
      setStockUpdates({})
    } catch (error) {
      console.error('Failed to update stock:', error)
    }
  }

  const handleQuickRestock = (productId: string, amount = 10) => {
    const product = products?.find(p => p.id === productId)
    if (!product) return
    const currentStock = stockUpdates[productId] ?? product.stock_quantity ?? 0
    setStockUpdates(prev => ({
      ...prev,
      [productId]: currentStock + amount,
    }))
  }

  const isLoading = authLoading || productsLoading

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <SEO title="Inventory Management" description="Manage your product inventory and stock levels" />
      
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Inventory</h1>
          <p className="text-muted-foreground">Manage your product stock levels</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={() => refetch()}>
            <RefreshCw className="h-4 w-4" />
          </Button>
          {hasUnsavedChanges && (
            <Button onClick={handleSaveAll} disabled={bulkUpdateStock.isPending}>
              <Save className="h-4 w-4 mr-2" />
              Save Changes ({Object.keys(stockUpdates).length})
            </Button>
          )}
        </div>
      </div>

      {/* Low Stock Alert */}
      {lowStockProducts && lowStockProducts.length > 0 && (
        <Card className="border-yellow-500 bg-yellow-50 dark:bg-yellow-950/20">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-yellow-700 dark:text-yellow-400">
              <AlertTriangle className="h-5 w-5" />
              Low Stock Alert
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-yellow-700 dark:text-yellow-400 mb-2">
              {lowStockProducts.length} product(s) have stock below {LOW_STOCK_THRESHOLD} units
            </p>
            <div className="flex flex-wrap gap-2">
              {lowStockProducts.slice(0, 5).map(p => (
                <Badge key={p.product_id} variant="outline" className="border-yellow-500">
                  {p.product_title} ({p.current_stock} left)
                </Badge>
              ))}
              {lowStockProducts.length > 5 && (
                <Badge variant="outline">+{lowStockProducts.length - 5} more</Badge>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={(v: 'all' | 'active' | 'draft' | 'archived') => setStatusFilter(v)}>
          <SelectTrigger className="w-40">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="archived">Archived</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Products Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Products ({filteredProducts.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map(i => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-12">
              <PackageX className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No products found</p>
              <Button 
                variant="outline" 
                className="mt-4"
                onClick={() => navigate('/seller/product/new')}
              >
                Add Your First Product
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {/* Header */}
              <div className="hidden md:grid grid-cols-12 gap-4 px-4 py-2 text-sm font-medium text-muted-foreground border-b">
                <div className="col-span-5">Product</div>
                <div className="col-span-2 text-center">Status</div>
                <div className="col-span-3 text-center">Stock</div>
                <div className="col-span-2 text-right">Actions</div>
              </div>
              
              {/* Products */}
              {filteredProducts.map(product => {
                const currentStock = stockUpdates[product.id] ?? product.stock_quantity ?? 0
                const isLowStock = currentStock <= LOW_STOCK_THRESHOLD
                const hasChanged = stockUpdates[product.id] !== undefined
                
                return (
                  <div 
                    key={product.id} 
                    className={`grid grid-cols-1 md:grid-cols-12 gap-4 p-4 border rounded-lg items-center ${
                      isLowStock ? 'border-yellow-500 bg-yellow-50/50 dark:bg-yellow-950/10' : ''
                    } ${hasChanged ? 'ring-2 ring-primary/50' : ''}`}
                  >
                    <div className="md:col-span-5 flex items-center gap-3">
                      {product.images?.[0] ? (
                        <img 
                          src={product.images[0]} 
                          alt={product.title || ''} 
                          className="w-12 h-12 object-cover rounded"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-muted rounded flex items-center justify-center">
                          <Package className="h-6 w-6 text-muted-foreground" />
                        </div>
                      )}
                      <div>
                        <p className="font-medium line-clamp-1">{product.title}</p>
                        <p className="text-sm text-muted-foreground">${product.price?.toFixed(2)}</p>
                      </div>
                    </div>
                    
                    <div className="md:col-span-2 flex md:justify-center">
                      <Badge variant={product.status === 'active' ? 'default' : 'secondary'}>
                        {product.status}
                      </Badge>
                    </div>
                    
                    <div className="md:col-span-3 flex items-center justify-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => handleStockChange(product.id, product.stock_quantity ?? 0, -1)}
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <Input
                        type="number"
                        min="0"
                        value={currentStock}
                        onChange={(e) => handleStockInput(product.id, e.target.value)}
                        className={`w-20 text-center ${isLowStock ? 'border-yellow-500' : ''}`}
                      />
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => handleStockChange(product.id, product.stock_quantity ?? 0, 1)}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    <div className="md:col-span-2 flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuickRestock(product.id, 10)}
                      >
                        +10
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default Inventory
