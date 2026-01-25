import { useState, Suspense, lazy, memo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useSellerDashboardStats, useSellerSalesAnalytics, useSellerTopProducts } from '@/hooks/useSellerDashboard'
import { TrendingUp, DollarSign, Package, ShoppingCart, RefreshCw } from 'lucide-react'
import { LoadingSpinner } from '@/components/LoadingSpinner'

// Lazy load recharts to prevent bundle initialization issues
interface SalesDataPoint {
  period_date: string
  total_sales: number
  order_count: number
}

interface TopProduct {
  product_title?: string
  revenue: number
}

interface ChartSectionProps {
  salesData: SalesDataPoint[] | null
  topProducts: TopProduct[] | null
  isLoading: boolean
}

const ChartSection = lazy(() => import('recharts').then(module => ({
  default: memo(({ salesData, topProducts, isLoading }: ChartSectionProps) => {
    const { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } = module
    
    if (isLoading || !salesData) {
      return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="animate-pulse">
            <CardHeader><div className="h-6 bg-muted rounded w-32"></div></CardHeader>
            <CardContent><div className="h-64 bg-muted/50 rounded"></div></CardContent>
          </Card>
          <Card className="animate-pulse">
            <CardHeader><div className="h-6 bg-muted rounded w-32"></div></CardHeader>
            <CardContent><div className="h-64 bg-muted/50 rounded"></div></CardContent>
          </Card>
        </div>
      )
    }

    const chartData = salesData.map((point: SalesDataPoint) => ({
      date: new Date(point.period_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      sales: point.total_sales || 0,
      orders: point.order_count || 0,
    }))

    const productChartData = (topProducts || []).slice(0, 5).map((product: TopProduct) => ({
      name: product.product_title && product.product_title.length > 15 
        ? product.product_title.substring(0, 15) + '...' 
        : product.product_title || 'Unknown',
      revenue: product.revenue || 0,
    }))

    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Sales Trend</CardTitle></CardHeader>
          <CardContent>
            {chartData.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-muted-foreground">No sales data</div>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis yAxisId="left" tick={{ fontSize: 12 }} tickFormatter={(v: number) => `$${v}`} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Line yAxisId="left" type="monotone" dataKey="sales" stroke="#3b82f6" strokeWidth={2} dot={false} />
                  <Line yAxisId="right" type="monotone" dataKey="orders" stroke="#10b981" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Top Products</CardTitle></CardHeader>
          <CardContent>
            {productChartData.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-muted-foreground">No product data</div>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={productChartData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" tickFormatter={(v: number) => `$${v}`} />
                  <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="revenue" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    )
  })
})))

const AdvancedSellerAnalytics = () => {
  const [period, setPeriod] = useState<'day' | 'week' | 'month'>('day')
  const { data: stats, isLoading: statsLoading, refetch: refetchStats } = useSellerDashboardStats()
  const { data: salesData, isLoading: salesLoading } = useSellerSalesAnalytics(period, 30)
  const { data: topProducts, isLoading: productsLoading } = useSellerTopProducts(5)

  const isLoading = statsLoading || salesLoading

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Advanced Analytics</h1>
          <p className="text-muted-foreground">Deep insights into your seller performance</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={period} onValueChange={(v: 'day' | 'week' | 'month') => setPeriod(v)}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="day">Daily</SelectItem>
              <SelectItem value="week">Weekly</SelectItem>
              <SelectItem value="month">Monthly</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon" onClick={() => refetchStats()}>
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="text-2xl font-bold">${stats?.total_sales?.toFixed(2) || '0.00'}</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="text-2xl font-bold">${stats?.net_profit?.toFixed(2) || '0.00'}</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold">{stats?.active_products || 0}</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Orders Today</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold">{stats?.orders_today || 0}</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts - Lazy loaded */}
      <Suspense fallback={
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <LoadingSpinner />
            <span className="ml-2 text-muted-foreground">Loading charts...</span>
          </CardContent>
        </Card>
      }>
        <ChartSection salesData={salesData || []} topProducts={topProducts || []} isLoading={isLoading} />
      </Suspense>

      {/* Top Products Table */}
      <Card>
        <CardHeader>
          <CardTitle>Top Performing Products</CardTitle>
        </CardHeader>
        <CardContent>
          {productsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : topProducts?.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No product data available yet</p>
          ) : (
            <div className="space-y-3">
              {topProducts?.map((product, index) => (
                <div key={product.product_id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="text-lg font-bold text-muted-foreground">#{index + 1}</span>
                    <div>
                      <p className="font-medium">{product.product_title}</p>
                      <p className="text-sm text-muted-foreground">{product.units_sold} sold • {product.views} views</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">${product.revenue.toFixed(2)}</p>
                    <p className="text-sm text-muted-foreground">Revenue</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default AdvancedSellerAnalytics