import { useState, useEffect, useCallback, Suspense, lazy, memo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, DollarSign, ShoppingCart, Users, Calendar, BarChart3, PieChart, Activity } from 'lucide-react';
import { format, subDays } from 'date-fns';
import { LoadingSpinner } from '@/components/LoadingSpinner';

// Lazy load recharts to prevent bundle initialization issues
interface ChartDataPoint {
  date: string
  revenue: number
  orders: number
}

interface CategoryDataPoint {
  name: string
  revenue: number
}

interface ChartsContainerProps {
  revenueChartData: ChartDataPoint[]
  categoryChartData: CategoryDataPoint[]
  COLORS: string[]
}

interface PieLabelProps {
  name: string
  percent: number
}

const ChartsContainer = lazy(() => import('recharts').then(module => ({
  default: memo(({ revenueChartData, categoryChartData, COLORS }: ChartsContainerProps) => {
    const { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart: RechartsPieChart, Pie, Cell } = module
    
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Revenue &amp; Orders Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={revenueChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Line yAxisId="left" type="monotone" dataKey="revenue" stroke="#8884d8" strokeWidth={2} name="Revenue ($)" />
                <Line yAxisId="right" type="monotone" dataKey="orders" stroke="#82ca9d" strokeWidth={2} name="Orders" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="h-5 w-5" />
              Category Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <RechartsPieChart>
                <Pie
                  data={categoryChartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }: PieLabelProps) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="revenue"
                >
                  {categoryChartData.map((_entry: CategoryDataPoint, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </RechartsPieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    )
  })
})))

interface AnalyticsData {
  daily_stats: Array<{
    date: string;
    dau: number;
    revenue: number;
    orders: number;
    new_users: number;
    active_sellers?: number;
    messages_sent?: number;
    auction_participation?: number;
    service_requests?: number;
  }>;
  seller_stats?: Array<{
    date: string;
    revenue: number;
    orders: number;
    conversion_rate: number;
    auction_wins: number;
  }>;
  top_products: Array<{
    product_id: string;
    title: string;
    revenue: number;
    purchases: number;
  }>;
  category_performance: Array<{
    category: string;
    revenue: number;
    orders: number;
  }>;
}

const AnalyticsDashboard = () => {
  const { user } = useAuth();
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30');
  const [isAdmin, setIsAdmin] = useState(false);

  const checkAdminStatus = async () => {
    try {
      const { data } = await supabase.rpc('is_admin');
      setIsAdmin(data || false);
    } catch (error) {
      console.error('Error checking admin status:', error);
    }
  };

  const loadAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      const endDate = new Date();
      const startDate = subDays(endDate, parseInt(timeRange));

      const { data, error } = await supabase.rpc('get_analytics_data', {
        start_date: format(startDate, 'yyyy-MM-dd'),
        end_date: format(endDate, 'yyyy-MM-dd'),
        seller_id_param: isAdmin ? null : user?.id
      });

      if (error) throw error;
      setAnalyticsData(data);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  }, [timeRange, isAdmin, user]);

  useEffect(() => {
    checkAdminStatus();
    loadAnalytics();
  }, [timeRange, loadAnalytics]);



  if (loading) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-8 bg-gray-200 rounded"></div>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const totalRevenue = analyticsData?.daily_stats?.reduce((sum, day) => sum + (day.revenue || 0), 0) || 0;
  const totalOrders = analyticsData?.daily_stats?.reduce((sum, day) => sum + (day.orders || 0), 0) || 0;
  const totalUsers = analyticsData?.daily_stats?.reduce((sum, day) => sum + (day.new_users || 0), 0) || 0;
  let avgDAU = analyticsData?.daily_stats?.reduce((sum, day) => sum + (day.dau || 0), 0) || 0;
  if (analyticsData?.daily_stats?.length) {
    avgDAU /= analyticsData.daily_stats.length;
  }

  // Prepare chart data
  const revenueChartData = analyticsData?.daily_stats?.map(day => ({
    date: format(new Date(day.date), 'MMM dd'),
    revenue: day.revenue || 0,
    orders: day.orders || 0
  })) || [];

  const categoryChartData = analyticsData?.category_performance?.map(cat => ({
    name: cat.category,
    revenue: cat.revenue,
    orders: cat.orders
  })) || [];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <TrendingUp className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
        </div>
        <div className="flex items-center gap-4">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={loadAnalytics}>
            <Calendar className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              {timeRange} day period
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalOrders}</div>
            <p className="text-xs text-muted-foreground">
              Average ${(totalOrders > 0 ? totalRevenue / totalOrders : 0).toFixed(2)} per order
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">New Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUsers}</div>
            <p className="text-xs text-muted-foreground">
              User registrations
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Daily Users</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(avgDAU)}</div>
            <p className="text-xs text-muted-foreground">
              Daily active users
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts - Lazy loaded to prevent bundle issues */}
      <Suspense fallback={
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <Card><CardContent className="flex items-center justify-center h-[300px]"><LoadingSpinner /></CardContent></Card>
          <Card><CardContent className="flex items-center justify-center h-[300px]"><LoadingSpinner /></CardContent></Card>
        </div>
      }>
        <ChartsContainer revenueChartData={revenueChartData} categoryChartData={categoryChartData} COLORS={COLORS} />
      </Suspense>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader>
            <CardTitle>Daily Activity Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analyticsData?.daily_stats?.slice(-7).map((day, index) => (
                <div key={index} className="flex justify-between items-center p-3 border rounded">
                  <div>
                    <p className="font-medium">{format(new Date(day.date), 'MMM dd')}</p>
                    <p className="text-sm text-muted-foreground">
                      {day.new_users} new users, {day.dau} active
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">${day.revenue}</p>
                    <p className="text-sm text-muted-foreground">{day.orders} orders</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Platform Health</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span>Active Sellers</span>
                <Badge variant="secondary">{analyticsData?.daily_stats?.[0]?.active_sellers || 0}</Badge>
              </div>
              <div className="flex justify-between">
                <span>Messages Sent</span>
                <Badge variant="secondary">{analyticsData?.daily_stats?.[0]?.messages_sent || 0}</Badge>
              </div>
              <div className="flex justify-between">
                <span>Auction Participation</span>
                <Badge variant="secondary">{analyticsData?.daily_stats?.[0]?.auction_participation || 0}</Badge>
              </div>
              <div className="flex justify-between">
                <span>Service Requests</span>
                <Badge variant="secondary">{analyticsData?.daily_stats?.[0]?.service_requests || 0}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Products */}
      <Card>
        <CardHeader>
          <CardTitle>Top Products</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analyticsData?.top_products?.slice(0, 5).map((product, index) => (
              <div key={product.product_id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-4">
                  <Badge variant="secondary">{index + 1}</Badge>
                  <div>
                    <p className="font-medium">{product.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {product.purchases} purchases
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold">${product.revenue.toFixed(2)}</p>
                  <p className="text-sm text-muted-foreground">Revenue</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AnalyticsDashboard;