// src/pages/admin/Moderation.tsx
// Admin content moderation panel

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Eye, 
  Ban, 
  MessageSquare,
  Flag,
  User,
  Package,
  FileText,
  Filter,
  RefreshCw,
  ChevronRight,
  ExternalLink
} from 'lucide-react'
import { 
  useModerationQueue, 
  useModerationQueueCounts, 
  useReviewContent, 
  useClaimForReview,
  useAppealsQueue,
  useReviewAppeal,
  useBanUser,
  useBlockedKeywords,
  useAddBlockedKeyword,
  useDeleteBlockedKeyword,
  useModerationAuditLog
} from '@/hooks/useModeration'
import { formatDistanceToNow } from 'date-fns'

export default function ModerationPage() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('queue')
  const [statusFilter, setStatusFilter] = useState<'pending' | 'reviewing'>('pending')
  const [contentTypeFilter, setContentTypeFilter] = useState<string>('')
  
  interface ModerationQueueItem {
    id: string
    content_type: string
    content_id: string
    content_snapshot: Record<string, unknown>
    flag_reason: string
    priority: number
    status: string
    created_at: string
    reporter_username?: string
  }
  const [selectedItem, setSelectedItem] = useState<ModerationQueueItem | null>(null)
  const [reviewDialog, setReviewDialog] = useState(false)
  const [reviewAction, setReviewAction] = useState<'approve' | 'reject'>('reject')
  const [actionTaken, setActionTaken] = useState('warning')
  const [reviewNotes, setReviewNotes] = useState('')
  const [keywordDialog, setKeywordDialog] = useState(false)
  const [newKeyword, setNewKeyword] = useState({ keyword: '', category: 'spam', severity: 'medium' })

  // Queries
  const { data: queueCounts } = useModerationQueueCounts()
  const { data: queue, isLoading: queueLoading, refetch: refetchQueue } = useModerationQueue(
    statusFilter, 
    contentTypeFilter || undefined
  )
  const { data: appeals } = useAppealsQueue('pending')
  const { data: blockedKeywords } = useBlockedKeywords()
  const { data: auditLog } = useModerationAuditLog(50)

  // Mutations
  const reviewMutation = useReviewContent()
  const claimMutation = useClaimForReview()
  const banMutation = useBanUser()
  const appealMutation = useReviewAppeal()
  const addKeywordMutation = useAddBlockedKeyword()
  const deleteKeywordMutation = useDeleteBlockedKeyword()

  const handleClaim = async (flagId: string) => {
    await claimMutation.mutateAsync(flagId)
    refetchQueue()
  }

  const handleReview = async () => {
    if (!selectedItem) return
    
    await reviewMutation.mutateAsync({
      flagId: selectedItem.id,
      action: reviewAction,
      actionTaken: reviewAction === 'reject' ? actionTaken : 'none',
      notes: reviewNotes,
    })
    
    setReviewDialog(false)
    setSelectedItem(null)
    setReviewNotes('')
    refetchQueue()
  }

  const handleAddKeyword = async () => {
    await addKeywordMutation.mutateAsync({
      keyword: newKeyword.keyword,
      category: newKeyword.category,
      severity: newKeyword.severity as 'low' | 'medium' | 'high' | 'critical',
    })
    setKeywordDialog(false)
    setNewKeyword({ keyword: '', category: 'spam', severity: 'medium' })
  }

  const getContentTypeIcon = (type: string) => {
    switch (type) {
      case 'product': return <Package className="h-4 w-4" />
      case 'post': return <FileText className="h-4 w-4" />
      case 'profile': return <User className="h-4 w-4" />
      case 'message': return <MessageSquare className="h-4 w-4" />
      default: return <Flag className="h-4 w-4" />
    }
  }

  const getPriorityBadge = (priority: number) => {
    if (priority <= 2) return <Badge variant="destructive">Critical</Badge>
    if (priority <= 3) return <Badge variant="default" className="bg-orange-500">High</Badge>
    if (priority <= 5) return <Badge variant="secondary">Medium</Badge>
    return <Badge variant="outline">Low</Badge>
  }

  const getReasonBadge = (reason: string) => {
    const colors: Record<string, string> = {
      'illegal': 'bg-red-600',
      'scam': 'bg-red-500',
      'hate': 'bg-orange-600',
      'harassment': 'bg-orange-500',
      'spam': 'bg-yellow-500',
      'fake': 'bg-blue-500',
      'adult': 'bg-purple-500',
    }
    return (
      <Badge className={colors[reason] || 'bg-gray-500'}>
        {reason}
      </Badge>
    )
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Shield className="h-8 w-8 text-primary" />
            Content Moderation
          </h1>
          <p className="text-muted-foreground mt-1">
            Review flagged content and manage platform safety
          </p>
        </div>
        <Button onClick={() => refetchQueue()} variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold text-orange-500">{queueCounts?.pending || 0}</p>
              </div>
              <Clock className="h-8 w-8 text-orange-500/20" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Reviewing</p>
                <p className="text-2xl font-bold text-blue-500">{queueCounts?.reviewing || 0}</p>
              </div>
              <Eye className="h-8 w-8 text-blue-500/20" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Approved</p>
                <p className="text-2xl font-bold text-green-500">{queueCounts?.approved || 0}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500/20" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Rejected</p>
                <p className="text-2xl font-bold text-red-500">{queueCounts?.rejected || 0}</p>
              </div>
              <XCircle className="h-8 w-8 text-red-500/20" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Escalated</p>
                <p className="text-2xl font-bold text-purple-500">{queueCounts?.escalated || 0}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-purple-500/20" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-4">
          <TabsTrigger value="queue">
            Review Queue
            {(queueCounts?.pending || 0) > 0 && (
              <Badge variant="destructive" className="ml-2">{queueCounts?.pending}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="appeals">
            Appeals
            {(appeals?.length || 0) > 0 && (
              <Badge variant="secondary" className="ml-2">{appeals?.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="keywords">Blocked Keywords</TabsTrigger>
          <TabsTrigger value="audit">Audit Log</TabsTrigger>
        </TabsList>

        {/* Queue Tab */}
        <TabsContent value="queue">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Flagged Content</CardTitle>
                <div className="flex gap-2">
                  <Select value={statusFilter} onValueChange={(v: 'pending' | 'reviewing') => setStatusFilter(v)}>
                    <SelectTrigger className="w-[130px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="reviewing">Reviewing</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={contentTypeFilter} onValueChange={setContentTypeFilter}>
                    <SelectTrigger className="w-[130px]">
                      <SelectValue placeholder="All types" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All types</SelectItem>
                      <SelectItem value="product">Products</SelectItem>
                      <SelectItem value="post">Posts</SelectItem>
                      <SelectItem value="profile">Profiles</SelectItem>
                      <SelectItem value="message">Messages</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {queueLoading ? (
                <div className="text-center py-8 text-muted-foreground">Loading...</div>
              ) : !queue?.length ? (
                <div className="text-center py-8">
                  <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-2" />
                  <p className="text-muted-foreground">No items in queue</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {queue.map((item: ModerationQueueItem) => (
                    <div 
                      key={item.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="p-2 bg-muted rounded-full">
                          {getContentTypeIcon(item.content_type)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium capitalize">{item.content_type}</span>
                            {getPriorityBadge(item.priority)}
                            {getReasonBadge(item.flag_reason)}
                          </div>
                          <div className="text-sm text-muted-foreground mt-1">
                            <span>Owner: @{item.content_owner_username || 'unknown'}</span>
                            {item.reporter_username && (
                              <span className="ml-3">Reporter: @{item.reporter_username}</span>
                            )}
                            <span className="ml-3">
                              {formatDistanceToNow(new Date(item.created_at), { addSuffix: true })}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {item.status === 'pending' && (
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleClaim(item.id)}
                          >
                            Claim
                          </Button>
                        )}
                        <Button 
                          size="sm"
                          onClick={() => {
                            setSelectedItem(item)
                            setReviewDialog(true)
                          }}
                        >
                          Review
                          <ChevronRight className="h-4 w-4 ml-1" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Appeals Tab */}
        <TabsContent value="appeals">
          <Card>
            <CardHeader>
              <CardTitle>Pending Appeals</CardTitle>
              <CardDescription>Review user appeals against moderation actions</CardDescription>
            </CardHeader>
            <CardContent>
              {!appeals?.length ? (
                <div className="text-center py-8 text-muted-foreground">
                  No pending appeals
                </div>
              ) : (
                <div className="space-y-3">
                  {appeals.map((appeal: { id: string; user?: { username?: string }; appeal_type: string; appeal_reason: string; created_at: string }) => (
                    <div 
                      key={appeal.id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4" />
                          <span className="font-medium">
                            @{appeal.user?.username || 'unknown'}
                          </span>
                          <Badge variant="outline">{appeal.appeal_type}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                          {appeal.appeal_reason}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {formatDistanceToNow(new Date(appeal.created_at), { addSuffix: true })}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => appealMutation.mutate({ appealId: appeal.id, action: 'denied' })}
                        >
                          Deny
                        </Button>
                        <Button 
                          size="sm"
                          onClick={() => appealMutation.mutate({ appealId: appeal.id, action: 'approved' })}
                        >
                          Approve
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Keywords Tab */}
        <TabsContent value="keywords">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Blocked Keywords</CardTitle>
                  <CardDescription>Manage auto-flagging keywords and patterns</CardDescription>
                </div>
                <Button onClick={() => setKeywordDialog(true)}>
                  Add Keyword
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {blockedKeywords?.map((kw: { id: string; keyword: string; category: string; severity: string }) => (
                  <div 
                    key={kw.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div>
                      <code className="bg-muted px-2 py-1 rounded text-sm">{kw.keyword}</code>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-xs">{kw.category}</Badge>
                        <Badge 
                          variant={kw.severity === 'critical' ? 'destructive' : 'secondary'}
                          className="text-xs"
                        >
                          {kw.severity}
                        </Badge>
                      </div>
                    </div>
                    <Button 
                      size="sm" 
                      variant="ghost"
                      onClick={() => deleteKeywordMutation.mutate(kw.id)}
                    >
                      <XCircle className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Audit Log Tab */}
        <TabsContent value="audit">
          <Card>
            <CardHeader>
              <CardTitle>Moderation Audit Log</CardTitle>
              <CardDescription>Complete history of moderation actions</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px]">
                <div className="space-y-2">
                  {auditLog?.map((log: { id: string; actor?: { username?: string }; action: string; content_type?: string; created_at: string }) => (
                    <div 
                      key={log.id}
                      className="flex items-center gap-4 p-3 border-b last:border-0"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">@{log.actor?.username || 'system'}</span>
                          <Badge variant="outline">{log.action}</Badge>
                          <span className="text-muted-foreground">→</span>
                          <span className="text-sm">{log.target_type}: {log.target_id.slice(0, 8)}...</span>
                        </div>
                        {log.details && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {JSON.stringify(log.details)}
                          </p>
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(log.created_at), { addSuffix: true })}
                      </span>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Review Dialog */}
      <Dialog open={reviewDialog} onOpenChange={setReviewDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Review Flagged Content</DialogTitle>
            <DialogDescription>
              Examine the content and take appropriate action
            </DialogDescription>
          </DialogHeader>
          
          {selectedItem && (
            <div className="space-y-4">
              {/* Content Preview */}
              <div className="p-4 bg-muted rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  {getContentTypeIcon(selectedItem.content_type)}
                  <span className="font-medium capitalize">{selectedItem.content_type}</span>
                  {getPriorityBadge(selectedItem.priority)}
                  {getReasonBadge(selectedItem.flag_reason)}
                </div>
                <Separator className="my-2" />
                <pre className="text-sm overflow-auto max-h-40">
                  {JSON.stringify(selectedItem.content_snapshot, null, 2)}
                </pre>
              </div>

              {/* Action Selection */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Decision</label>
                  <Select value={reviewAction} onValueChange={(v: 'approve' | 'reject') => setReviewAction(v)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="approve">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          Approve (No violation)
                        </div>
                      </SelectItem>
                      <SelectItem value="reject">
                        <div className="flex items-center gap-2">
                          <XCircle className="h-4 w-4 text-red-500" />
                          Reject (Violation found)
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {reviewAction === 'reject' && (
                  <div>
                    <label className="text-sm font-medium">Action to Take</label>
                    <Select value={actionTaken} onValueChange={setActionTaken}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="warning">Issue Warning</SelectItem>
                        <SelectItem value="hide">Hide Content</SelectItem>
                        <SelectItem value="delete">Delete Content</SelectItem>
                        <SelectItem value="strike">Add Strike</SelectItem>
                        <SelectItem value="ban_temp">Temporary Ban</SelectItem>
                        <SelectItem value="ban_perm">Permanent Ban</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>

              {/* Notes */}
              <div>
                <label className="text-sm font-medium">Review Notes</label>
                <Textarea 
                  placeholder="Add notes about your decision..."
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  rows={3}
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setReviewDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleReview}
              disabled={reviewMutation.isPending}
              variant={reviewAction === 'reject' ? 'destructive' : 'default'}
            >
              {reviewMutation.isPending ? 'Submitting...' : 'Submit Review'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Keyword Dialog */}
      <Dialog open={keywordDialog} onOpenChange={setKeywordDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Blocked Keyword</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Keyword or Pattern</label>
              <Input 
                value={newKeyword.keyword}
                onChange={(e) => setNewKeyword(prev => ({ ...prev, keyword: e.target.value }))}
                placeholder="e.g., counterfeit, replica"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Category</label>
                <Select 
                  value={newKeyword.category} 
                  onValueChange={(v) => setNewKeyword(prev => ({ ...prev, category: v }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="illegal">Illegal</SelectItem>
                    <SelectItem value="scam">Scam</SelectItem>
                    <SelectItem value="spam">Spam</SelectItem>
                    <SelectItem value="fake">Fake</SelectItem>
                    <SelectItem value="hate">Hate</SelectItem>
                    <SelectItem value="adult">Adult</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">Severity</label>
                <Select 
                  value={newKeyword.severity}
                  onValueChange={(v) => setNewKeyword(prev => ({ ...prev, severity: v }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setKeywordDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddKeyword} disabled={!newKeyword.keyword}>
              Add Keyword
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
