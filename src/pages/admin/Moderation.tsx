// src/pages/admin/Moderation.tsx
// Admin content moderation dashboard

import { useState } from 'react'
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Clock,
  Eye,
  Ban,
  MessageSquare,
  FileText,
  User,
  RefreshCw,
  Filter,
  MoreHorizontal,
  ExternalLink
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  useModerationQueue,
  useModerationQueueCounts,
  useReviewContent,
  useClaimForReview,
  useAppealsQueue,
  useReviewAppeal,
  useModerationAuditLog,
} from '@/hooks/useModeration'

type ContentType = 'product' | 'post' | 'comment' | 'review' | 'auction' | 'profile' | 'service'
type ActionType = 'none' | 'warning' | 'hide' | 'delete' | 'ban_temp' | 'ban_perm'

export default function AdminModeration() {
  const [selectedStatus, setSelectedStatus] = useState<'pending' | 'reviewing'>('pending')
  const [selectedType, setSelectedType] = useState<ContentType | 'all'>('all')
  const [reviewDialog, setReviewDialog] = useState<{
    open: boolean
    flagId: string | null
    content: any
  }>({ open: false, flagId: null, content: null })
  const [reviewNotes, setReviewNotes] = useState('')
  const [selectedAction, setSelectedAction] = useState<ActionType>('none')

  const { data: queue, isLoading, refetch } = useModerationQueue(
    selectedStatus,
    selectedType === 'all' ? undefined : selectedType
  )
  const { data: counts } = useModerationQueueCounts()
  const { data: appeals } = useAppealsQueue('pending')
  const { data: auditLog } = useModerationAuditLog(50)
  
  const { mutate: claimForReview, isPending: isClaiming } = useClaimForReview()
  const { mutate: reviewContent, isPending: isReviewing } = useReviewContent()
  const { mutate: reviewAppeal } = useReviewAppeal()

  const handleClaim = (flagId: string) => {
    claimForReview(flagId)
  }

  const handleOpenReview = (item: any) => {
    setReviewDialog({ open: true, flagId: item.id, content: item })
    setReviewNotes('')
    setSelectedAction('none')
  }

  const handleReview = (action: 'approve' | 'reject') => {
    if (!reviewDialog.flagId) return
    
    reviewContent({
      flagId: reviewDialog.flagId,
      action,
      actionTaken: selectedAction,
      notes: reviewNotes,
    }, {
      onSuccess: () => {
        setReviewDialog({ open: false, flagId: null, content: null })
        refetch()
      }
    })
  }

  const getReasonBadgeVariant = (reason: string) => {
    switch (reason) {
      case 'illegal': return 'destructive'
      case 'scam': return 'destructive'
      case 'hate': return 'destructive'
      case 'adult': return 'secondary'
      case 'spam': return 'outline'
      default: return 'secondary'
    }
  }

  const getContentTypeIcon = (type: string) => {
    switch (type) {
      case 'product': return <FileText className="h-4 w-4" />
      case 'post': return <MessageSquare className="h-4 w-4" />
      case 'profile': return <User className="h-4 w-4" />
      default: return <FileText className="h-4 w-4" />
    }
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Shield className="h-8 w-8" />
            Content Moderation
          </h1>
          <p className="text-muted-foreground">
            Review flagged content and manage user reports
          </p>
        </div>
        
        <Button variant="outline" onClick={() => refetch()}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Queue Stats */}
      <div className="grid gap-4 md:grid-cols-5">
        <Card className={selectedStatus === 'pending' ? 'ring-2 ring-primary' : ''}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Clock className="h-4 w-4 text-yellow-500" />
              Pending
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{counts?.pending || 0}</div>
          </CardContent>
        </Card>
        
        <Card className={selectedStatus === 'reviewing' ? 'ring-2 ring-primary' : ''}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Eye className="h-4 w-4 text-blue-500" />
              Reviewing
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{counts?.reviewing || 0}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              Approved
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{counts?.approved || 0}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <XCircle className="h-4 w-4 text-red-500" />
              Rejected
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{counts?.rejected || 0}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-orange-500" />
              Appeals
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{appeals?.length || 0}</div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="queue" className="space-y-4">
        <TabsList>
          <TabsTrigger value="queue">Review Queue</TabsTrigger>
          <TabsTrigger value="appeals">Appeals ({appeals?.length || 0})</TabsTrigger>
          <TabsTrigger value="audit">Audit Log</TabsTrigger>
        </TabsList>

        <TabsContent value="queue" className="space-y-4">
          {/* Filters */}
          <div className="flex items-center gap-4">
            <Select value={selectedStatus} onValueChange={(v) => setSelectedStatus(v as 'pending' | 'reviewing')}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="reviewing">Reviewing</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={selectedType} onValueChange={(v) => setSelectedType(v as ContentType | 'all')}>
              <SelectTrigger className="w-[150px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="product">Products</SelectItem>
                <SelectItem value="post">Posts</SelectItem>
                <SelectItem value="comment">Comments</SelectItem>
                <SelectItem value="profile">Profiles</SelectItem>
                <SelectItem value="auction">Auctions</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Queue List */}
          <Card>
            <CardContent className="p-0">
              <ScrollArea className="h-[600px]">
                {isLoading ? (
                  <div className="flex items-center justify-center h-32">
                    <RefreshCw className="h-6 w-6 animate-spin" />
                  </div>
                ) : queue && queue.length > 0 ? (
                  <div className="divide-y">
                    {queue.map((item: any) => (
                      <div
                        key={item.id}
                        className="flex items-start gap-4 p-4 hover:bg-muted/50"
                      >
                        {/* Priority indicator */}
                        <div className={`w-1 h-16 rounded-full ${
                          item.priority >= 80 ? 'bg-red-500' :
                          item.priority >= 50 ? 'bg-orange-500' :
                          'bg-yellow-500'
                        }`} />
                        
                        {/* Content info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            {getContentTypeIcon(item.content_type)}
                            <span className="font-medium capitalize">{item.content_type}</span>
                            <Badge variant={getReasonBadgeVariant(item.flag_reason)}>
                              {item.flag_reason}
                            </Badge>
                            <Badge variant="outline">{item.flag_source}</Badge>
                          </div>
                          
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {item.content_snapshot?.title || 
                             item.content_snapshot?.content || 
                             item.content_snapshot?.description ||
                             'No preview available'}
                          </p>
                          
                          <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                            <span>By: {item.content_owner_username || 'Unknown'}</span>
                            {item.reporter_username && (
                              <span>Reported by: {item.reporter_username}</span>
                            )}
                            {item.auto_detection_score && (
                              <span>Score: {(item.auto_detection_score * 100).toFixed(0)}%</span>
                            )}
                            <span>{new Date(item.created_at).toLocaleString()}</span>
                          </div>
                        </div>
                        
                        {/* Actions */}
                        <div className="flex items-center gap-2">
                          {selectedStatus === 'pending' ? (
                            <Button
                              size="sm"
                              onClick={() => handleClaim(item.id)}
                              disabled={isClaiming}
                            >
                              Claim
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              onClick={() => handleOpenReview(item)}
                            >
                              Review
                            </Button>
                          )}
                          
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>
                                <ExternalLink className="h-4 w-4 mr-2" />
                                View Content
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <User className="h-4 w-4 mr-2" />
                                View User Profile
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-destructive">
                                <Ban className="h-4 w-4 mr-2" />
                                Quick Ban User
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-32 text-muted-foreground">
                    <CheckCircle className="h-12 w-12 mb-2 opacity-50" />
                    <p>No items in queue</p>
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appeals" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Pending Appeals</CardTitle>
              <CardDescription>User appeals awaiting review</CardDescription>
            </CardHeader>
            <CardContent>
              {appeals && appeals.length > 0 ? (
                <div className="space-y-4">
                  {appeals.map((appeal: any) => (
                    <div
                      key={appeal.id}
                      className="flex items-start justify-between p-4 border rounded-lg"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Badge>{appeal.appeal_type}</Badge>
                          <span className="text-sm text-muted-foreground">
                            by {appeal.user?.username || 'Unknown'}
                          </span>
                        </div>
                        <p className="text-sm">{appeal.appeal_reason}</p>
                        <p className="text-xs text-muted-foreground">
                          Submitted: {new Date(appeal.created_at).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => reviewAppeal({ appealId: appeal.id, action: 'denied' })}
                        >
                          Deny
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => reviewAppeal({ appealId: appeal.id, action: 'approved' })}
                        >
                          Approve
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <MessageSquare className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No pending appeals</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audit" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Audit Log</CardTitle>
              <CardDescription>Recent moderation actions</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px]">
                {auditLog && auditLog.length > 0 ? (
                  <div className="space-y-2">
                    {auditLog.map((entry: any) => (
                      <div
                        key={entry.id}
                        className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50"
                      >
                        <div className="flex items-center gap-3">
                          <Badge variant="outline">{entry.action}</Badge>
                          <span className="text-sm">
                            {entry.actor?.username || entry.actor_type} • {entry.target_type}
                          </span>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {new Date(entry.created_at).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <FileText className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>No audit entries yet</p>
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Review Dialog */}
      <Dialog open={reviewDialog.open} onOpenChange={(open) => setReviewDialog({ ...reviewDialog, open })}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Review Flagged Content</DialogTitle>
            <DialogDescription>
              Review the content and take appropriate action
            </DialogDescription>
          </DialogHeader>
          
          {reviewDialog.content && (
            <div className="space-y-4">
              {/* Content Preview */}
              <div className="p-4 bg-muted rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Badge>{reviewDialog.content.content_type}</Badge>
                  <Badge variant={getReasonBadgeVariant(reviewDialog.content.flag_reason)}>
                    {reviewDialog.content.flag_reason}
                  </Badge>
                </div>
                <pre className="text-sm whitespace-pre-wrap">
                  {JSON.stringify(reviewDialog.content.content_snapshot, null, 2)}
                </pre>
              </div>
              
              {/* Action Selection */}
              <div className="space-y-2">
                <Label>Action to take</Label>
                <Select value={selectedAction} onValueChange={(v) => setSelectedAction(v as ActionType)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select action" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No action</SelectItem>
                    <SelectItem value="warning">Issue warning</SelectItem>
                    <SelectItem value="hide">Hide content</SelectItem>
                    <SelectItem value="delete">Delete content</SelectItem>
                    <SelectItem value="ban_temp">Temporary ban (7 days)</SelectItem>
                    <SelectItem value="ban_perm">Permanent ban</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              {/* Notes */}
              <div className="space-y-2">
                <Label>Review notes</Label>
                <Textarea
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  placeholder="Add notes about your decision..."
                  rows={3}
                />
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => handleReview('reject')}
              disabled={isReviewing}
            >
              <XCircle className="h-4 w-4 mr-2" />
              Reject Report
            </Button>
            <Button
              onClick={() => handleReview('approve')}
              disabled={isReviewing}
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Approve & Take Action
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

