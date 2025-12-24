import { useState, useEffect } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { 
  MoreHorizontal, Eye, CheckCircle, XCircle, 
  AlertTriangle, Flag, MessageSquare, User,
  ShieldAlert, Ban, Clock
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { toast } from 'sonner'
import { SEO } from '@/components/SEO'

interface Report {
  id: string
  type: 'user' | 'content' | 'product' | 'message'
  reason: string
  description: string
  status: 'pending' | 'reviewing' | 'resolved' | 'dismissed'
  reporter_id: string
  reporter_name: string
  reported_id: string
  reported_name?: string
  content_preview?: string
  created_at: string
  resolved_at?: string
  resolution_note?: string
}

const mockReports: Report[] = [
  {
    id: '1',
    type: 'user',
    reason: 'Harassment',
    description: 'User has been sending inappropriate messages to multiple people.',
    status: 'pending',
    reporter_id: 'user-1',
    reporter_name: 'Alice Johnson',
    reported_id: 'user-2',
    reported_name: 'Bad Actor',
    created_at: new Date(Date.now() - 3600000).toISOString()
  },
  {
    id: '2',
    type: 'product',
    reason: 'Counterfeit',
    description: 'This product appears to be a counterfeit of a well-known brand.',
    status: 'reviewing',
    reporter_id: 'user-3',
    reporter_name: 'Bob Smith',
    reported_id: 'product-1',
    content_preview: 'Designer Handbag - 90% off!',
    created_at: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: '3',
    type: 'content',
    reason: 'Spam',
    description: 'User is posting the same promotional content repeatedly.',
    status: 'resolved',
    reporter_id: 'user-4',
    reporter_name: 'Carol Williams',
    reported_id: 'post-1',
    content_preview: 'CHECK OUT MY LINK FOR FREE STUFF...',
    created_at: new Date(Date.now() - 172800000).toISOString(),
    resolved_at: new Date(Date.now() - 86400000).toISOString(),
    resolution_note: 'Content removed and user warned.'
  }
]

const AdminReports = () => {
  const [reports, setReports] = useState<Report[]>(mockReports)
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('all')
  const [selectedReport, setSelectedReport] = useState<Report | null>(null)
  const [resolutionNote, setResolutionNote] = useState('')

  const stats = {
    pending: reports.filter(r => r.status === 'pending').length,
    reviewing: reports.filter(r => r.status === 'reviewing').length,
    resolved: reports.filter(r => r.status === 'resolved').length,
    dismissed: reports.filter(r => r.status === 'dismissed').length,
  }

  const handleUpdateStatus = (reportId: string, status: Report['status']) => {
    setReports(prev => prev.map(r => 
      r.id === reportId 
        ? { 
            ...r, 
            status, 
            resolved_at: status === 'resolved' || status === 'dismissed' ? new Date().toISOString() : undefined,
            resolution_note: resolutionNote || undefined
          } 
        : r
    ))
    toast.success(`Report marked as ${status}`)
    setSelectedReport(null)
    setResolutionNote('')
  }

  const handleBanUser = (reportId: string) => {
    if (!confirm('Are you sure you want to ban this user?')) return
    handleUpdateStatus(reportId, 'resolved')
    toast.success('User has been banned')
  }

  const getTypeIcon = (type: Report['type']) => {
    switch (type) {
      case 'user': return <User className="h-4 w-4" />
      case 'content': return <MessageSquare className="h-4 w-4" />
      case 'product': return <Flag className="h-4 w-4" />
      case 'message': return <MessageSquare className="h-4 w-4" />
    }
  }

  const getStatusBadge = (status: Report['status']) => {
    switch (status) {
      case 'pending':
        return <Badge variant="destructive"><Clock className="h-3 w-3 mr-1" />Pending</Badge>
      case 'reviewing':
        return <Badge variant="secondary"><Eye className="h-3 w-3 mr-1" />Reviewing</Badge>
      case 'resolved':
        return <Badge variant="default"><CheckCircle className="h-3 w-3 mr-1" />Resolved</Badge>
      case 'dismissed':
        return <Badge variant="outline"><XCircle className="h-3 w-3 mr-1" />Dismissed</Badge>
    }
  }

  const filteredReports = reports.filter(r => {
    if (activeTab === 'all') return true
    return r.status === activeTab
  })

  return (
    <div className="space-y-6">
      <SEO title="Reports & Moderation - Admin" noIndex />
      
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Reports & Moderation</h1>
        <p className="text-muted-foreground">Review and resolve user reports and violations.</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className={stats.pending > 0 ? 'border-red-500' : ''}>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <AlertTriangle className={`h-8 w-8 ${stats.pending > 0 ? 'text-red-500' : 'text-muted-foreground'}`} />
              <div>
                <p className="text-2xl font-bold">{stats.pending}</p>
                <p className="text-sm text-muted-foreground">Pending</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <Eye className="h-8 w-8 text-yellow-500" />
              <div>
                <p className="text-2xl font-bold">{stats.reviewing}</p>
                <p className="text-sm text-muted-foreground">Under Review</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <CheckCircle className="h-8 w-8 text-green-500" />
              <div>
                <p className="text-2xl font-bold">{stats.resolved}</p>
                <p className="text-sm text-muted-foreground">Resolved</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <XCircle className="h-8 w-8 text-gray-500" />
              <div>
                <p className="text-2xl font-bold">{stats.dismissed}</p>
                <p className="text-sm text-muted-foreground">Dismissed</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs & Table */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">All Reports</TabsTrigger>
          <TabsTrigger value="pending">
            Pending
            {stats.pending > 0 && (
              <Badge variant="destructive" className="ml-2">{stats.pending}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="reviewing">Reviewing</TabsTrigger>
          <TabsTrigger value="resolved">Resolved</TabsTrigger>
          <TabsTrigger value="dismissed">Dismissed</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Reporter</TableHead>
                    <TableHead>Reported</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredReports.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                        No reports found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredReports.map((report) => (
                      <TableRow key={report.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getTypeIcon(report.type)}
                            <span className="capitalize">{report.type}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{report.reason}</Badge>
                        </TableCell>
                        <TableCell>{report.reporter_name}</TableCell>
                        <TableCell>
                          {report.reported_name || report.content_preview?.slice(0, 30) + '...' || 'N/A'}
                        </TableCell>
                        <TableCell>{getStatusBadge(report.status)}</TableCell>
                        <TableCell>
                          {formatDistanceToNow(new Date(report.created_at), { addSuffix: true })}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => setSelectedReport(report)}>
                                <Eye className="h-4 w-4 mr-2" />
                                View Details
                              </DropdownMenuItem>
                              {report.status === 'pending' && (
                                <DropdownMenuItem onClick={() => handleUpdateStatus(report.id, 'reviewing')}>
                                  <ShieldAlert className="h-4 w-4 mr-2" />
                                  Start Review
                                </DropdownMenuItem>
                              )}
                              {(report.status === 'pending' || report.status === 'reviewing') && (
                                <>
                                  <DropdownMenuItem onClick={() => {
                                    setSelectedReport(report)
                                  }}>
                                    <CheckCircle className="h-4 w-4 mr-2" />
                                    Resolve
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleUpdateStatus(report.id, 'dismissed')}>
                                    <XCircle className="h-4 w-4 mr-2" />
                                    Dismiss
                                  </DropdownMenuItem>
                                  {report.type === 'user' && (
                                    <DropdownMenuItem 
                                      onClick={() => handleBanUser(report.id)}
                                      className="text-destructive"
                                    >
                                      <Ban className="h-4 w-4 mr-2" />
                                      Ban User
                                    </DropdownMenuItem>
                                  )}
                                </>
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
        </TabsContent>
      </Tabs>

      {/* Report Detail Dialog */}
      <Dialog open={!!selectedReport} onOpenChange={() => setSelectedReport(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Report Details</DialogTitle>
          </DialogHeader>
          {selectedReport && (
            <div className="space-y-6">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  {getTypeIcon(selectedReport.type)}
                  <span className="font-medium capitalize">{selectedReport.type} Report</span>
                </div>
                {getStatusBadge(selectedReport.status)}
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Reported by</p>
                  <p className="font-medium">{selectedReport.reporter_name}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Submitted</p>
                  <p className="font-medium">{new Date(selectedReport.created_at).toLocaleString()}</p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Reason</p>
                <Badge variant="outline" className="text-base">{selectedReport.reason}</Badge>
              </div>

              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Description</p>
                <p className="p-4 bg-muted rounded-lg">{selectedReport.description}</p>
              </div>

              {selectedReport.content_preview && (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Reported Content</p>
                  <p className="p-4 bg-muted rounded-lg italic">{selectedReport.content_preview}</p>
                </div>
              )}

              {selectedReport.resolution_note && (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Resolution Note</p>
                  <p className="p-4 bg-green-50 dark:bg-green-950 rounded-lg">{selectedReport.resolution_note}</p>
                </div>
              )}

              {(selectedReport.status === 'pending' || selectedReport.status === 'reviewing') && (
                <div className="space-y-4 pt-4 border-t">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Resolution Note</label>
                    <Textarea
                      placeholder="Add a note about how this was resolved..."
                      value={resolutionNote}
                      onChange={(e) => setResolutionNote(e.target.value)}
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      onClick={() => handleUpdateStatus(selectedReport.id, 'resolved')}
                      className="flex-1"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Resolve
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => handleUpdateStatus(selectedReport.id, 'dismissed')}
                      className="flex-1"
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Dismiss
                    </Button>
                    {selectedReport.type === 'user' && (
                      <Button 
                        variant="destructive"
                        onClick={() => handleBanUser(selectedReport.id)}
                      >
                        <Ban className="h-4 w-4 mr-2" />
                        Ban User
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default AdminReports

