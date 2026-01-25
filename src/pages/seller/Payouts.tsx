import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAuth } from '@/contexts/AuthContext'
import { useSellerEarnings, usePayoutHistory, useExportEarnings } from '@/hooks/useSellerDashboard'
import { SEO } from '@/components/SEO'
import { 
  DollarSign, 
  Clock, 
  CheckCircle2, 
  Download,
  RefreshCw,
  Calendar,
  TrendingUp,
  Wallet,
  BanknoteIcon,
  AlertCircle
} from 'lucide-react'

const Payouts = () => {
  const navigate = useNavigate()
  const { user, loading: authLoading } = useAuth()
  const [dateRange, setDateRange] = useState<'30' | '60' | '90' | 'all'>('30')
  
  const startDate = dateRange === 'all' 
    ? undefined 
    : new Date(Date.now() - parseInt(dateRange) * 24 * 60 * 60 * 1000)
  
  const { data: earnings, isLoading: earningsLoading, refetch } = useSellerEarnings(startDate, new Date())
  const { data: payoutHistory, isLoading: historyLoading } = usePayoutHistory(20)
  const exportEarnings = useExportEarnings()

  // Redirect if not authenticated
  if (!authLoading && !user) {
    navigate('/auth')
    return null
  }

  const isLoading = authLoading || earningsLoading

  const handleExport = (format: 'csv' | 'json') => {
    const start = startDate || new Date(0)
    exportEarnings.mutate({ startDate: start, endDate: new Date(), format })
  }

  const formatCurrency = (amount: number | undefined) => {
    return `$${(amount || 0).toFixed(2)}`
  }

  const getPayoutStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'completed':
      case 'paid':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
      case 'pending':
      case 'processing':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
      case 'failed':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300'
    }
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <SEO title="Payouts & Earnings" description="View your earnings and payout history" />
      
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Payouts & Earnings</h1>
          <p className="text-muted-foreground">Track your revenue and payout history</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={dateRange} onValueChange={(v: '30' | '60' | '90' | 'all') => setDateRange(v)}>
            <SelectTrigger className="w-36">
              <Calendar className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="60">Last 60 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
              <SelectItem value="all">All time</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon" onClick={() => refetch()}>
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Earnings Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gross Sales</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="text-2xl font-bold">{formatCurrency(earnings?.gross_sales)}</div>
            )}
            <p className="text-xs text-muted-foreground mt-1">Total before fees</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Earnings</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="text-2xl font-bold text-green-600">{formatCurrency(earnings?.net_earnings)}</div>
            )}
            <p className="text-xs text-muted-foreground mt-1">After all fees</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Payout</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="text-2xl font-bold text-yellow-600">{formatCurrency(earnings?.pending_payout)}</div>
            )}
            <p className="text-xs text-muted-foreground mt-1">Awaiting transfer</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Paid Out</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="text-2xl font-bold">{formatCurrency(earnings?.total_paid_out)}</div>
            )}
            <p className="text-xs text-muted-foreground mt-1">All-time payouts</p>
          </CardContent>
        </Card>
      </div>

      {/* Fees Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BanknoteIcon className="h-5 w-5" />
            Fees Breakdown
          </CardTitle>
          <CardDescription>Understanding your deductions</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                <span>Gross Sales</span>
                <span className="font-semibold">{formatCurrency(earnings?.gross_sales)}</span>
              </div>
              <div className="flex justify-between items-center p-3 text-red-600">
                <span>Platform Fees (10%)</span>
                <span>-{formatCurrency(earnings?.platform_fees)}</span>
              </div>
              <div className="flex justify-between items-center p-3 text-red-600">
                <span>Payment Processing Fees</span>
                <span>-{formatCurrency(earnings?.payment_fees)}</span>
              </div>
              <div className="flex justify-between items-center p-3 text-red-600">
                <span>Refunds</span>
                <span>-{formatCurrency(earnings?.refunds)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-green-100 dark:bg-green-900/30 rounded-lg text-green-700 dark:text-green-300 font-semibold">
                <span>Net Earnings</span>
                <span>{formatCurrency(earnings?.net_earnings)}</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Payout Schedule Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Payout Schedule
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 border rounded-lg">
              <p className="text-sm text-muted-foreground">Next Payout</p>
              <p className="text-lg font-semibold mt-1">
                {new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString()}
              </p>
            </div>
            <div className="p-4 border rounded-lg">
              <p className="text-sm text-muted-foreground">Payout Frequency</p>
              <p className="text-lg font-semibold mt-1">Weekly</p>
            </div>
            <div className="p-4 border rounded-lg">
              <p className="text-sm text-muted-foreground">Minimum Payout</p>
              <p className="text-lg font-semibold mt-1">$50.00</p>
            </div>
          </div>
          <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-950/30 rounded-lg flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <div className="text-sm text-blue-700 dark:text-blue-300">
              <p className="font-medium">How payouts work</p>
              <p className="mt-1">
                Payouts are processed every Monday for orders completed in the previous week. 
                Funds are held for 7 days after order delivery to allow for refund requests.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payout History */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="h-5 w-5" />
              Payout History
            </CardTitle>
            <CardDescription>Your recent payout transactions</CardDescription>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => handleExport('csv')}
              disabled={exportEarnings.isPending}
            >
              <Download className="h-4 w-4 mr-2" />
              CSV
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => handleExport('json')}
              disabled={exportEarnings.isPending}
            >
              <Download className="h-4 w-4 mr-2" />
              JSON
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {historyLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map(i => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : !payoutHistory || payoutHistory.length === 0 ? (
            <div className="text-center py-12">
              <Wallet className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No payout history yet</p>
              <p className="text-sm text-muted-foreground mt-1">
                Your payouts will appear here once processed
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {payoutHistory.map((payout: { 
                id: string
                amount: number
                status: string
                created_at: string
                method?: string 
              }) => (
                <div key={payout.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                      <DollarSign className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-medium">{formatCurrency(payout.amount)}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(payout.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-muted-foreground hidden sm:inline">
                      {payout.method || 'Bank Transfer'}
                    </span>
                    <Badge className={getPayoutStatusColor(payout.status)}>
                      {payout.status}
                    </Badge>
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

export default Payouts
