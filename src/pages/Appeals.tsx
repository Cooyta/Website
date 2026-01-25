// src/pages/Appeals.tsx
// User appeals page for submitting and tracking moderation appeals

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter 
} from '@/components/ui/dialog'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
  Scale, 
  Plus, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  FileText,
  MessageSquare,
  Loader2
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useMyAppeals, useSubmitAppeal, useMyModerationStatus, useMyModerationHistory } from '@/hooks/useModeration'
import { formatDistanceToNow } from 'date-fns'

export default function AppealsPage() {
  const { user } = useAuth()
  const [showNewAppeal, setShowNewAppeal] = useState(false)
  const [appealType, setAppealType] = useState<'content_removal' | 'warning' | 'ban' | 'strike'>('content_removal')
  const [appealReason, setAppealReason] = useState('')
  const [supportingEvidence, setSupportingEvidence] = useState('')

  // Queries
  const { data: appeals, isLoading: appealsLoading } = useMyAppeals()
  const { data: moderationStatus } = useMyModerationStatus()
  const { data: moderationHistory } = useMyModerationHistory()

  // Mutations
  const submitAppealMutation = useSubmitAppeal()

  const handleSubmitAppeal = async () => {
    if (!appealReason.trim()) return

    await submitAppealMutation.mutateAsync({
      appealType,
      appealReason,
      supportingEvidence: supportingEvidence || undefined,
    })

    setShowNewAppeal(false)
    setAppealReason('')
    setSupportingEvidence('')
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />Pending</Badge>
      case 'reviewing':
        return <Badge className="bg-blue-500"><MessageSquare className="h-3 w-3 mr-1" />Under Review</Badge>
      case 'approved':
        return <Badge className="bg-green-500"><CheckCircle className="h-3 w-3 mr-1" />Approved</Badge>
      case 'denied':
        return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />Denied</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const getAppealTypeLabel = (type: string) => {
    switch (type) {
      case 'content_removal':
        return 'Content Removal'
      case 'warning':
        return 'Warning'
      case 'ban':
        return 'Account Suspension'
      case 'strike':
        return 'Strike'
      default:
        return type
    }
  }

  if (!user) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
        <Card className="text-center py-12">
          <CardContent>
            <Scale className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-xl font-semibold mb-2">Sign in Required</h2>
            <p className="text-muted-foreground">Please sign in to view and submit appeals.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Scale className="h-8 w-8" />
            Appeals Center
          </h1>
          <p className="text-muted-foreground mt-1">
            Submit and track appeals for moderation decisions
          </p>
        </div>
        <Button onClick={() => setShowNewAppeal(true)}>
          <Plus className="h-4 w-4 mr-2" />
          New Appeal
        </Button>
      </div>

      {/* Moderation Status Alert */}
      {moderationStatus && (moderationStatus.is_suspended || moderationStatus.strikes > 0) && (
        <Alert className="mb-6" variant={moderationStatus.is_suspended ? 'destructive' : 'default'}>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            {moderationStatus.is_suspended ? (
              <span>Your account is currently suspended. You may submit an appeal below.</span>
            ) : (
              <span>You have {moderationStatus.strikes} strike(s) on your account.</span>
            )}
          </AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="appeals">
        <TabsList className="mb-4">
          <TabsTrigger value="appeals">
            My Appeals
            {appeals && appeals.length > 0 && (
              <Badge variant="secondary" className="ml-2">{appeals.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="history">Moderation History</TabsTrigger>
          <TabsTrigger value="guidelines">Guidelines</TabsTrigger>
        </TabsList>

        {/* Appeals Tab */}
        <TabsContent value="appeals">
          <Card>
            <CardHeader>
              <CardTitle>Your Appeals</CardTitle>
              <CardDescription>
                Track the status of your submitted appeals
              </CardDescription>
            </CardHeader>
            <CardContent>
              {appealsLoading ? (
                <div className="text-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
                </div>
              ) : !appeals || appeals.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
                  <p className="text-muted-foreground">No appeals submitted</p>
                  <Button variant="outline" className="mt-4" onClick={() => setShowNewAppeal(true)}>
                    Submit Your First Appeal
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {appeals.map((appeal: { id: string; appeal_type: string; status: string; appeal_reason: string; created_at: string }) => (
                    <div key={appeal.id} className="p-4 border rounded-lg">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline">{getAppealTypeLabel(appeal.appeal_type)}</Badge>
                            {getStatusBadge(appeal.status)}
                          </div>
                          <p className="text-sm line-clamp-2">{appeal.appeal_reason}</p>
                          <p className="text-xs text-muted-foreground mt-2">
                            Submitted {formatDistanceToNow(new Date(appeal.created_at), { addSuffix: true })}
                          </p>
                        </div>
                      </div>

                      {/* Review Response */}
                      {appeal.review_notes && (
                        <div className="mt-4 p-3 bg-muted rounded-lg">
                          <p className="text-sm font-medium mb-1">Moderator Response:</p>
                          <p className="text-sm text-muted-foreground">{appeal.review_notes}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle>Moderation History</CardTitle>
              <CardDescription>
                Past moderation actions on your account
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!moderationHistory || moderationHistory.length === 0 ? (
                <div className="text-center py-12">
                  <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-500/50" />
                  <p className="text-muted-foreground">No moderation actions on your account</p>
                  <p className="text-sm text-muted-foreground mt-1">Keep up the good work!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {moderationHistory.map((item: { id: string; is_active: boolean; action: string; reason: string; expires_at?: string; created_at: string }) => (
                    <div 
                      key={item.id} 
                      className={`p-4 border rounded-lg ${item.is_active ? 'border-orange-500/50 bg-orange-500/5' : ''}`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant={item.is_active ? 'destructive' : 'secondary'}>
                              {item.action}
                            </Badge>
                            {item.is_active && <Badge variant="outline">Active</Badge>}
                          </div>
                          <p className="text-sm">{item.reason}</p>
                          {item.expires_at && (
                            <p className="text-xs text-muted-foreground mt-1">
                              Expires: {new Date(item.expires_at).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(item.created_at), { addSuffix: true })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Guidelines Tab */}
        <TabsContent value="guidelines">
          <Card>
            <CardHeader>
              <CardTitle>Appeal Guidelines</CardTitle>
              <CardDescription>
                Understanding the appeals process
              </CardDescription>
            </CardHeader>
            <CardContent className="prose prose-sm max-w-none dark:prose-invert">
              <h3>When to Submit an Appeal</h3>
              <ul>
                <li>If you believe content was removed in error</li>
                <li>If you received a warning or strike you feel is unjustified</li>
                <li>If your account was suspended and you want to contest it</li>
              </ul>

              <h3>How to Write an Effective Appeal</h3>
              <ul>
                <li><strong>Be specific:</strong> Clearly explain why you believe the decision was incorrect</li>
                <li><strong>Provide context:</strong> Include any relevant information that moderators may have missed</li>
                <li><strong>Stay professional:</strong> Appeals are reviewed by humans; be respectful</li>
                <li><strong>Include evidence:</strong> If you have supporting evidence, include links or descriptions</li>
              </ul>

              <h3>What to Expect</h3>
              <ul>
                <li>Appeals are typically reviewed within 3-5 business days</li>
                <li>You will receive a notification when your appeal is reviewed</li>
                <li>Decisions are final unless new evidence is provided</li>
                <li>Repeated frivolous appeals may result in appeal privileges being limited</li>
              </ul>

              <h3>What We Cannot Appeal</h3>
              <ul>
                <li>Content that clearly violates our terms of service</li>
                <li>Actions taken based on law enforcement requests</li>
                <li>Decisions that have already been appealed and reviewed</li>
              </ul>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* New Appeal Dialog */}
      <Dialog open={showNewAppeal} onOpenChange={setShowNewAppeal}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Submit an Appeal</DialogTitle>
            <DialogDescription>
              Explain why you believe the moderation decision was incorrect
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>Appeal Type</Label>
              <Select value={appealType} onValueChange={(v: 'content_removal' | 'warning' | 'ban' | 'strike') => setAppealType(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="content_removal">Content Removal</SelectItem>
                  <SelectItem value="warning">Warning</SelectItem>
                  <SelectItem value="strike">Strike</SelectItem>
                  <SelectItem value="ban">Account Suspension</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Reason for Appeal *</Label>
              <Textarea
                placeholder="Explain why you believe this decision was incorrect..."
                value={appealReason}
                onChange={(e) => setAppealReason(e.target.value)}
                rows={4}
                maxLength={1000}
              />
              <p className="text-xs text-muted-foreground text-right mt-1">
                {appealReason.length}/1000
              </p>
            </div>

            <div>
              <Label>Supporting Evidence (optional)</Label>
              <Textarea
                placeholder="Include links, screenshots descriptions, or other evidence..."
                value={supportingEvidence}
                onChange={(e) => setSupportingEvidence(e.target.value)}
                rows={3}
                maxLength={500}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNewAppeal(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmitAppeal}
              disabled={!appealReason.trim() || submitAppealMutation.isPending}
            >
              {submitAppealMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                'Submit Appeal'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
