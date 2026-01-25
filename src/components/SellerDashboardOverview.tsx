// src/components/SellerDashboardOverview.tsx
// Business-grade seller dashboard with analytics

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { 
  DollarSign, Package, ShoppingCart, TrendingUp, AlertTriangle,
  Star, Truck, RefreshCw, Eye, ArrowUpRight, ArrowDownRight,
  BarChart3, Users, Loader2
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  useSellerDashboardStats,
  useSellerSalesAnalytics,
  useSellerTopProducts,
  useLowStockProducts,
} from '@/hooks/useSellerDashboard'
import { cn } from '@/lib/utils'

interface StatCardProps {
  title: string
  value: string | number
  change?: number
  icon: typeof DollarSign
  trend?: 'up' | 'down' | 'neutral'
  loading?: boolean
}

function StatCard({ title, value, change, icon: Icon, trend = 'neutral', loading }: StatCardProps) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">{title}</p>
            {loading ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : (
              <p className="text-2xl font-bold">{value}</p>
            )}
          </div>
          <div className={cn(
            'p-3 rounded-lg',
            trend === 'up' ? 'bg-green-100 text-green-600' :
            trend === 'down' ? 'bg-red-100 text-red-600' :
            'bg-gray-100 text-gray-600'
          )}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
        {change !== undefined && (
          <div className={cn(
            'flex items-center mt-2 text-sm',
            change >= 0 ? 'text-green-600' : 'text-red-600'
          )}>
            {change >= 0 ? (
              <ArrowUpRight className="h-4 w-4 mr-1" />
            ) : (
              <ArrowDownRight className="h-4 w-4 mr-1" />
            )}
            <span>{Math.abs(change)}% from last period</span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export function SellerDashboardOverview() {
  const [period, setPeriod] = useState<'day' | 'week' | 'month'>('day')
  
  const { data: stats, isLoading: statsLoading } = useSellerDashboardStats()
  const { data: salesData, isLoading: salesLoading } = useSellerSalesAnalytics(period, 14)
  const { data: topProducts, isLoading: productsLoading } = useSellerTopProducts(5)
  const { data: lowStock, isLoading: lowStockLoading } = useLowStockProducts(5)

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount)
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Seller Dashboard</h1>
          <p className="text-muted-foreground">Welcome back! Here's what's happening with your store.</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={period} onValueChange={(v: 'day' | 'week' | 'month') => setPeriod(v)}>
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="day">Daily</SelectItem>
              <SelectItem value="week">Weekly</SelectItem>
              <SelectItem value="month">Monthly</SelectItem>
            </SelectContent>
          </Select>
          <Button asChild>
            <Link to="/seller/product/new">
              <Package className="h-4 w-4 mr-2" />
              Add Product
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Sales"
          value={formatCurrency(stats?.total_sales || 0)}
          icon={DollarSign}
          trend="up"
          loading={statsLoading}
        />
        <StatCard
          title="Orders Today"
          value={stats?.orders_today || 0}
          icon={ShoppingCart}
          trend="neutral"
          loading={statsLoading}
        />
        <StatCard
          title="Pending Shipments"
          value={stats?.pending_shipments || 0}
          icon={Truck}
          trend={stats?.pending_shipments && stats.pending_shipments > 5 ? 'down' : 'neutral'}
          loading={statsLoading}
        />
        <StatCard
          title="Average Rating"
          value={stats?.avg_rating ? `${stats.avg_rating.toFixed(1)} ⭐` : 'N/A'}
          icon={Star}
          trend="up"
          loading={statsLoading}
        />
      </div>

      {/* Quick Actions + Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Alerts Section */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-500" />
              Alerts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {statsLoading ? (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : (
              <>
                {stats?.pending_shipments && stats.pending_shipments > 0 && (
                  <div className="flex items-center justify-between p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Truck className="h-4 w-4 text-yellow-600" />
                      <span className="text-sm font-medium">Pending Shipments</span>
                    </div>
                    <Badge variant="outline">{stats.pending_shipments}</Badge>
                  </div>
                )}
                
                {stats?.refunds_pending && stats.refunds_pending > 0 && (
                  <div className="flex items-center justify-between p-3 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex items-center gap-2">
                      <RefreshCw className="h-4 w-4 text-red-600" />
                      <span className="text-sm font-medium">Refunds to Review</span>
                    </div>
                    <Badge variant="destructive">{stats.refunds_pending}</Badge>
                  </div>
                )}
                
                {stats?.low_stock_count && stats.low_stock_count > 0 && (
                  <div className="flex items-center justify-between p-3 bg-orange-50 border border-orange-200 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Package className="h-4 w-4 text-orange-600" />
                      <span className="text-sm font-medium">Low Stock Items</span>
                    </div>
                    <Badge variant="outline" className="border-orange-300 text-orange-600">
                      {stats.low_stock_count}
                    </Badge>
                  </div>
                )}

                {(!stats?.pending_shipments || stats.pending_shipments === 0) &&
                 (!stats?.refunds_pending || stats.refunds_pending === 0) &&
                 (!stats?.low_stock_count || stats.low_stock_count === 0) && (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No alerts at this time 🎉
                  </p>
                )}
              </>
            )}
          </CardContent>
        </Card>

        {/* Sales Chart Placeholder */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Sales Overview</CardTitle>
              <CardDescription>Your sales performance over time</CardDescription>
            </div>
            <BarChart3 className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {salesLoading ? (
              <div className="flex items-center justify-center h-48">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            ) : salesData && salesData.length > 0 ? (
              <div className="space-y-4">
                {/* Simple bar chart representation */}
                <div className="flex items-end gap-2 h-32">
                  {salesData.slice(-7).map((day, i) => {
                    const maxSales = Math.max(...salesData.map(d => d.total_sales))
                    const height = maxSales > 0 ? (day.total_sales / maxSales) * 100 : 0
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1">
                        <div 
                          className="w-full bg-primary rounded-t transition-all"
                          style={{ height: `${Math.max(height, 4)}%` }}
                        />
                        <span className="text-xs text-muted-foreground">
                          {new Date(day.period_date).toLocaleDateString('en-US', { weekday: 'short' })}
                        </span>
                      </div>
                    )
                  })}
                </div>
                <div className="grid grid-cols-3 gap-4 pt-4 border-t">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Orders</p>
                    <p className="text-xl font-bold">
                      {salesData.reduce((sum, d) => sum + d.order_count, 0)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Revenue</p>
                    <p className="text-xl font-bold">
                      {formatCurrency(salesData.reduce((sum, d) => sum + d.total_sales, 0))}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Avg Order Value</p>
                    <p className="text-xl font-bold">
                      {formatCurrency(
                        salesData.reduce((sum, d) => sum + d.avg_order_value, 0) / salesData.length || 0
                      )}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-48 text-muted-foreground">
                <div className="text-center">
                  <BarChart3 className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No sales data for this period</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Products Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Products */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Top Products</CardTitle>
              <CardDescription>Best performing items this month</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/seller/inventory">View All</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {productsLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : topProducts && topProducts.length > 0 ? (
              <div className="space-y-4">
                {topProducts.map((product, i) => (
                  <div key={product.product_id} className="flex items-center gap-4">
                    <span className="text-lg font-bold text-muted-foreground w-6">
                      {i + 1}
                    </span>
                    <div className="h-12 w-12 rounded bg-muted flex items-center justify-center overflow-hidden">
                      {product.product_image ? (
                        <img 
                          src={product.product_image} 
                          alt={product.product_title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Package className="h-6 w-6 text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{product.product_title}</p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span>{product.units_sold} sold</span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Eye className="h-3 w-3" />
                          {product.views}
                        </span>
                      </div>
                    </div>
                    <p className="font-semibold">{formatCurrency(product.revenue)}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <TrendingUp className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No sales data yet</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Low Stock */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Low Stock Alert</CardTitle>
              <CardDescription>Products that need restocking</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/seller/inventory">Manage Inventory</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {lowStockLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : lowStock && lowStock.length > 0 ? (
              <div className="space-y-4">
                {lowStock.map((product) => (
                  <div key={product.product_id} className="flex items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{product.product_title}</p>
                      <p className="text-sm text-muted-foreground">
                        Last sold: {product.last_sold_at 
                          ? new Date(product.last_sold_at).toLocaleDateString()
                          : 'Never'}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge variant={product.current_stock <= 2 ? 'destructive' : 'outline'}>
                        {product.current_stock} left
                      </Badge>
                      <Progress 
                        value={(product.current_stock / 10) * 100} 
                        className="w-20 h-2 mt-1"
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Package className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>All products are well stocked</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Button variant="outline" className="h-auto py-4 flex-col" asChild>
          <Link to="/seller/orders">
            <ShoppingCart className="h-6 w-6 mb-2" />
            <span>Orders</span>
          </Link>
        </Button>
        <Button variant="outline" className="h-auto py-4 flex-col" asChild>
          <Link to="/seller/settings">
            <Truck className="h-6 w-6 mb-2" />
            <span>Shipping</span>
          </Link>
        </Button>
        <Button variant="outline" className="h-auto py-4 flex-col" asChild>
          <Link to="/seller/analytics">
            <TrendingUp className="h-6 w-6 mb-2" />
            <span>Analytics</span>
          </Link>
        </Button>
        <Button variant="outline" className="h-auto py-4 flex-col" asChild>
          <Link to="/seller/promotions">
            <Users className="h-6 w-6 mb-2" />
            <span>Promotions</span>
          </Link>
        </Button>
      </div>
    </div>
  )
}
