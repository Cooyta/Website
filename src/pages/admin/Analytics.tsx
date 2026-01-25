// src/pages/admin/Analytics.tsx
// Admin analytics dashboard with comprehensive metrics

import { useState } from 'react'
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  ShoppingCart, 
  Search, 
  Eye,
  DollarSign,
  Package,
  ArrowUp,
  ArrowDown,
  Minus,
  Calendar,
  RefreshCw
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import {
  useAnalyticsSummary,
  useTopProducts,
  useFunnelAnalysis,
  usePopularSearches,
  useActiveUsers,
  useDailyMetrics,
} from '@/hooks/useAnalytics'

export default function AdminAnalytics() {
  const [timeRange, setTimeRange] = useState<'7' | '30' | '90'>('7')
  const [selectedNamespace, setSelectedNamespace] = useState<string>('all')

  const { data: summary, isLoading: summaryLoading, refetch: refetchSummary } = useAnalyticsSummary(
    selectedNamespace === 'all' ? undefined : selectedNamespace,
    parseInt(timeRange)
  )
  const { data: topProducts } = useTopProducts(10, 'week')
  const { data: purchaseFunnel } = useFunnelAnalysis('purchase', 30)
  const { data: popularSearches } = usePopularSearches()
  const { data: activeUsers } = useActiveUsers()
  const { data: dailyPageViews } = useDailyMetrics('navigation', 'page_view', parseInt(timeRange))

  // Calculate totals from summary
  const totals = {
    pageViews: summary?.find(s => s.event_name === 'page_view')?.event_count || 0,
    uniqueSessions: summary?.find(s => s.event_name === 'page_view')?.unique_sessions || 0,
    productViews: summary?.find(s => s.event_name === 'view_product')?.event_count || 0,
    purchases: summary?.find(s => s.event_name === 'purchase_completed')?.event_count || 0,
    searches: summary?.find(s => s.event_name === 'search_performed')?.event_count || 0,
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analytics Dashboard</h1>
          <p className="text-muted-foreground">
            Platform performance and user engagement metrics
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Select value={timeRange} onValueChange={(v) => setTimeRange(v as '7' | '30' | '90')}>
            <SelectTrigger className="w-[140px]">
              <Calendar className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Time range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
          
          <Button variant="outline" size="icon" onClick={() => refetchSummary()}>
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Real-time Stats */}
      <div className="flex items-center gap-2 p-3 bg-primary/10 rounded-lg">
        <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse" />
        <span className="text-sm font-medium">
          {activeUsers || 0} active users right now
        </span>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Page Views"
          value={totals.pageViews.toLocaleString()}
          description={`${totals.uniqueSessions.toLocaleString()} unique sessions`}
          icon={<Eye className="h-4 w-4" />}
          trend={12}
        />
        <MetricCard
          title="Product Views"
          value={totals.productViews.toLocaleString()}
          description="Marketplace engagement"
          icon={<Package className="h-4 w-4" />}
          trend={8}
        />
        <MetricCard
          title="Purchases"
          value={totals.purchases.toLocaleString()}
          description="Completed orders"
          icon={<ShoppingCart className="h-4 w-4" />}
          trend={-3}
        />
        <MetricCard
          title="Searches"
          value={totals.searches.toLocaleString()}
          description="Search queries"
          icon={<Search className="h-4 w-4" />}
          trend={15}
        />
      </div>

      {/* Main Content */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="products">Products</TabsTrigger>
          <TabsTrigger value="search">Search</TabsTrigger>
          <TabsTrigger value="funnels">Funnels</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Event Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Event Breakdown</CardTitle>
                <CardDescription>All tracked events in the selected period</CardDescription>
              </CardHeader>
              <CardContent>
                <Select value={selectedNamespace} onValueChange={setSelectedNamespace}>
                  <SelectTrigger className="mb-4">
                    <SelectValue placeholder="Filter by namespace" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Events</SelectItem>
                    <SelectItem value="auth">Authentication</SelectItem>
                    <SelectItem value="marketplace">Marketplace</SelectItem>
                    <SelectItem value="search">Search</SelectItem>
                    <SelectItem value="auction">Auctions</SelectItem>
                    <SelectItem value="content">Content</SelectItem>
                    <SelectItem value="chat">Chat</SelectItem>
                    <SelectItem value="navigation">Navigation</SelectItem>
                  </SelectContent>
                </Select>
                
                <ScrollArea className="h-[300px]">
                  {summaryLoading ? (
                    <div className="flex items-center justify-center h-full">
                      <RefreshCw className="h-6 w-6 animate-spin" />
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {summary?.map((event) => (
                        <div
                          key={event.event_name}
                          className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50"
                        >
                          <div>
                            <p className="font-medium text-sm">{formatEventName(event.event_name)}</p>
                            <p className="text-xs text-muted-foreground">
                              {event.unique_sessions.toLocaleString()} sessions
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">{event.event_count.toLocaleString()}</p>
                            <p className="text-xs text-muted-foreground">
                              ~{event.avg_per_day}/day
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Daily Trend */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Daily Page Views</CardTitle>
                <CardDescription>Traffic trend over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[350px] flex items-center justify-center text-muted-foreground">
                  {dailyPageViews && dailyPageViews.length > 0 ? (
                    <div className="w-full">
                      {/* Simple bar chart representation */}
                      <div className="flex items-end justify-between h-48 gap-1">
                        {dailyPageViews.slice(-14).map((day, idx) => {
                          const maxCount = Math.max(...dailyPageViews.map(d => d.count))
                          const height = (day.count / maxCount) * 100
                          return (
                            <div 
                              key={idx} 
                              className="flex-1 bg-primary/80 rounded-t hover:bg-primary transition-colors"
                              style={{ height: `${Math.max(height, 5)}%` }}
                              title={`${day.date}: ${day.count} views`}
                            />
                          )
                        })}
                      </div>
                      <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                        <span>{dailyPageViews[0]?.date}</span>
                        <span>{dailyPageViews[dailyPageViews.length - 1]?.date}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center">
                      <BarChart3 className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p>No data available</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="products" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Top Products by Engagement</CardTitle>
              <CardDescription>Most viewed and purchased products this week</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topProducts?.map((product, idx) => (
                  <div
                    key={product.product_id}
                    className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50"
                  >
                    <div className="flex items-center justify-center h-8 w-8 rounded-full bg-primary/10 text-primary font-semibold">
                      {idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{product.product_title}</p>
                      <div className="flex items-center gap-3 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Eye className="h-3 w-3" />
                          {product.views}
                        </span>
                        <span className="flex items-center gap-1">
                          <ShoppingCart className="h-3 w-3" />
                          {product.cart_adds}
                        </span>
                        <span className="flex items-center gap-1">
                          <DollarSign className="h-3 w-3" />
                          {product.purchases}
                        </span>
                      </div>
                    </div>
                    <Badge variant="secondary">
                      Score: {product.engagement_score}
                    </Badge>
                  </div>
                ))}
                
                {(!topProducts || topProducts.length === 0) && (
                  <div className="text-center py-8 text-muted-foreground">
                    <Package className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>No product data available yet</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="search" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Popular Searches</CardTitle>
              <CardDescription>What users are searching for</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {popularSearches?.map((search: { query_normalized: string; search_count: number; avg_results: number; click_through_rate: number }, idx: number) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50"
                  >
                    <div className="flex items-center gap-3">
                      <Search className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{search.query_normalized}</span>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="text-muted-foreground">
                        {search.search_count} searches
                      </span>
                      <span className="text-muted-foreground">
                        ~{Math.round(search.avg_results)} results
                      </span>
                      <Badge variant={search.click_through_rate > 0.5 ? 'default' : 'secondary'}>
                        {Math.round(search.click_through_rate * 100)}% CTR
                      </Badge>
                    </div>
                  </div>
                ))}
                
                {(!popularSearches || popularSearches.length === 0) && (
                  <div className="text-center py-8 text-muted-foreground">
                    <Search className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>No search data available yet</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="funnels" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Purchase Funnel</CardTitle>
              <CardDescription>Conversion from view to purchase</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {purchaseFunnel?.map((step: { step_number: number; step_name: string; sessions: number; conversion_rate?: number }) => (
                  <div key={step.step_number} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{step.step_name}</span>
                      <span className="text-muted-foreground">
                        {step.sessions.toLocaleString()} sessions
                      </span>
                    </div>
                    <div className="relative h-8 bg-muted rounded-lg overflow-hidden">
                      <div
                        className="absolute inset-y-0 left-0 bg-primary transition-all duration-500"
                        style={{ width: `${step.conversion_rate}%` }}
                      />
                      <span className="absolute inset-0 flex items-center justify-center text-sm font-medium">
                        {step.conversion_rate}%
                      </span>
                    </div>
                  </div>
                ))}
                
                {(!purchaseFunnel || purchaseFunnel.length === 0) && (
                  <div className="text-center py-8 text-muted-foreground">
                    <TrendingUp className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>No funnel data available yet</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

// Helper Components
function MetricCard({ 
  title, 
  value, 
  description, 
  icon, 
  trend 
}: { 
  title: string
  value: string
  description: string
  icon: React.ReactNode
  trend?: number
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">{description}</p>
          {trend !== undefined && (
            <div className={`flex items-center text-xs ${
              trend > 0 ? 'text-green-600' : trend < 0 ? 'text-red-600' : 'text-muted-foreground'
            }`}>
              {trend > 0 ? <ArrowUp className="h-3 w-3" /> : 
               trend < 0 ? <ArrowDown className="h-3 w-3" /> : 
               <Minus className="h-3 w-3" />}
              {Math.abs(trend)}%
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

// Helper function to format event names
function formatEventName(name: string): string {
  return name
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

