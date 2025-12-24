import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  Search, MoreHorizontal, Eye, RefreshCw, Download,
  DollarSign, TrendingUp, CreditCard, AlertCircle,
  ChevronLeft, ChevronRight, ArrowUpRight, ArrowDownLeft
} from 'lucide-react'
import { formatDistanceToNow, format } from 'date-fns'
import { toast } from 'sonner'
import { SEO } from '@/components/SEO'

interface PaymentData {
  id: string
  order_id: string
  amount: number
  currency: string
  status: string
  payment_method: string
  created_at: string
  buyer_name?: string
  seller_name?: string
}

interface PayoutData {
  id: string
  seller_id: string
  seller_name: string
  amount: number
  currency: string
  status: string
  scheduled_at: string
  completed_at?: string
}

const AdminPayments = () => {
  const [payments, setPayments] = useState<PaymentData[]>([])
  const [payouts, setPayouts] = useState<PayoutData[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [activeView, setActiveView] = useState<'payments' | 'payouts'>('payments')
  const itemsPerPage = 20

  const fetchPayments = useCallback(async () => {
    setLoading(true)
    try {
      // Fetch payments from orders
      let query = supabase
        .from('orders')
        .select(`
          id, total_amount, currency, status, payment_method, created_at,
          buyer:profiles!orders_buyer_id_fkey(display_name, username),
          seller:profiles!orders_seller_id_fkey(display_name, username)
        `)
        .order('created_at', { ascending: false })
        .range((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage - 1)

      if (statusFilter !== 'all') {
        query = query.eq('status', statusFilter)
      }

      const { data, error } = await query

      if (error) throw error
      setPayments((data || []).map(o => ({
        id: o.id,
        order_id: o.id,
        amount: o.total_amount,
        currency: o.currency || 'USD',
        status: o.status,
        payment_method: o.payment_method || 'card',
        created_at: o.created_at,
        buyer_name: o.buyer?.display_name || o.buyer?.username,
        seller_name: o.seller?.display_name || o.seller?.username
      })))

      // Mock payouts data
      setPayouts([
        {
          id: '1',
          seller_id: 'seller-1',
          seller_name: 'Top Seller Store',
          amount: 1250.00,
          currency: 'USD',
          status: 'scheduled',
          scheduled_at: new Date(Date.now() + 86400000).toISOString()
        },
        {
          id: '2',
          seller_id: 'seller-2',
          seller_name: 'Artisan Crafts',
          amount: 890.50,
          currency: 'USD',
          status: 'completed',
          scheduled_at: new Date(Date.now() - 172800000).toISOString(),
          completed_at: new Date(Date.now() - 86400000).toISOString()
        }
      ])
    } catch {
      toast.error('Failed to load payments')
    } finally {
      setLoading(false)
    }
  }, [currentPage, statusFilter])

  useEffect(() => {
    fetchPayments()
  }, [fetchPayments])

  const handleRefund = async (paymentId: string) => {
    if (!confirm('Are you sure you want to process this refund?')) return
    
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: 'refunded' })
        .eq('id', paymentId)

      if (error) throw error
      toast.success('Refund processed')
      fetchPayments()
    } catch {
      toast.error('Failed to process refund')
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
      case 'completed':
        return 'default'
      case 'pending':
      case 'scheduled':
        return 'secondary'
      case 'refunded':
        return 'outline'
      case 'failed':
        return 'destructive'
      default:
        return 'secondary'
    }
  }

  const filteredPayments = payments.filter(p =>
    p.order_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.buyer_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.seller_name?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const totalRevenue = payments.filter(p => p.status === 'paid').reduce((sum, p) => sum + p.amount, 0)
  const pendingPayouts = payouts.filter(p => p.status === 'scheduled').reduce((sum, p) => sum + p.amount, 0)

  return (
    <div className="space-y-6">
      <SEO title="Payment Management - Admin" noIndex />
      
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Payments & Payouts</h1>
          <p className="text-muted-foreground">Manage transactions, refunds, and seller payouts.</p>
        </div>
        <Button variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <DollarSign className="h-8 w-8 text-green-500" />
              <div>
                <p className="text-2xl font-bold">${totalRevenue.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <CreditCard className="h-8 w-8 text-blue-500" />
              <div>
                <p className="text-2xl font-bold">{payments.length}</p>
                <p className="text-sm text-muted-foreground">Transactions</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <TrendingUp className="h-8 w-8 text-purple-500" />
              <div>
                <p className="text-2xl font-bold">${pendingPayouts.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">Pending Payouts</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <AlertCircle className="h-8 w-8 text-orange-500" />
              <div>
                <p className="text-2xl font-bold">{payments.filter(p => p.status === 'pending').length}</p>
                <p className="text-sm text-muted-foreground">Pending Payments</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* View Toggle */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex gap-2">
          <Button
            variant={activeView === 'payments' ? 'default' : 'outline'}
            onClick={() => setActiveView('payments')}
          >
            <ArrowDownLeft className="h-4 w-4 mr-2" />
            Payments
          </Button>
          <Button
            variant={activeView === 'payouts' ? 'default' : 'outline'}
            onClick={() => setActiveView('payouts')}
          >
            <ArrowUpRight className="h-4 w-4 mr-2" />
            Payouts
          </Button>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="paid">Paid</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="refunded">Refunded</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Payments Table */}
      {activeView === 'payments' && (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Buyer</TableHead>
                  <TableHead>Seller</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full mx-auto" />
                    </TableCell>
                  </TableRow>
                ) : filteredPayments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No payments found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredPayments.map((payment) => (
                    <TableRow key={payment.id}>
                      <TableCell className="font-mono text-sm">{payment.order_id.slice(0, 8)}...</TableCell>
                      <TableCell>{payment.buyer_name || 'N/A'}</TableCell>
                      <TableCell>{payment.seller_name || 'N/A'}</TableCell>
                      <TableCell className="font-medium">
                        ${payment.amount.toFixed(2)} {payment.currency}
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusColor(payment.status)}>{payment.status}</Badge>
                      </TableCell>
                      <TableCell>{formatDistanceToNow(new Date(payment.created_at), { addSuffix: true })}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <Eye className="h-4 w-4 mr-2" />
                              View Details
                            </DropdownMenuItem>
                            {payment.status === 'paid' && (
                              <DropdownMenuItem onClick={() => handleRefund(payment.id)}>
                                <RefreshCw className="h-4 w-4 mr-2" />
                                Process Refund
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Payouts Table */}
      {activeView === 'payouts' && (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Seller</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Scheduled</TableHead>
                  <TableHead>Completed</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payouts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No payouts found
                    </TableCell>
                  </TableRow>
                ) : (
                  payouts.map((payout) => (
                    <TableRow key={payout.id}>
                      <TableCell className="font-medium">{payout.seller_name}</TableCell>
                      <TableCell>${payout.amount.toFixed(2)} {payout.currency}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusColor(payout.status)}>{payout.status}</Badge>
                      </TableCell>
                      <TableCell>{format(new Date(payout.scheduled_at), 'MMM d, yyyy')}</TableCell>
                      <TableCell>
                        {payout.completed_at 
                          ? format(new Date(payout.completed_at), 'MMM d, yyyy')
                          : '-'
                        }
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, payments.length)} items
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
            disabled={payments.length < itemsPerPage}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}

export default AdminPayments

