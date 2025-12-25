// src/components/ReportDialog.tsx
// Universal report dialog for flagging inappropriate content

import { useState } from 'react'
import { Flag, AlertTriangle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { useReportContent } from '@/hooks/useModeration'
import { useAuth } from '@/contexts/AuthContext'

type ReportReason = 'spam' | 'scam' | 'harassment' | 'hate' | 'illegal' | 'fake' | 'other'
type ContentType = 'product' | 'post' | 'message' | 'profile' | 'auction' | 'review' | 'comment'

interface ReportDialogProps {
  contentType: ContentType
  contentId: string
  contentOwnerId?: string
  trigger?: React.ReactNode
}

const REPORT_REASONS: { value: ReportReason; label: string; description: string }[] = [
  { 
    value: 'spam', 
    label: 'Spam', 
    description: 'Repetitive, misleading, or promotional content' 
  },
  { 
    value: 'scam', 
    label: 'Scam or Fraud', 
    description: 'Attempting to deceive or defraud users' 
  },
  { 
    value: 'harassment', 
    label: 'Harassment or Bullying', 
    description: 'Targeting, threatening, or intimidating behavior' 
  },
  { 
    value: 'hate', 
    label: 'Hate Speech', 
    description: 'Content promoting hatred against protected groups' 
  },
  { 
    value: 'illegal', 
    label: 'Illegal Content', 
    description: 'Prohibited items, services, or activities' 
  },
  { 
    value: 'fake', 
    label: 'Fake or Counterfeit', 
    description: 'Counterfeit products or misleading claims' 
  },
  { 
    value: 'other', 
    label: 'Other', 
    description: 'Something else not listed above' 
  },
]

export function ReportDialog({ 
  contentType, 
  contentId, 
  contentOwnerId,
  trigger 
}: ReportDialogProps) {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState<ReportReason | ''>('')
  const [description, setDescription] = useState('')
  
  const { mutate: reportContent, isPending } = useReportContent()

  const handleSubmit = () => {
    if (!reason) return

    reportContent({
      contentType,
      contentId,
      reportedUserId: contentOwnerId,
      reason,
      description: description || undefined,
    }, {
      onSuccess: () => {
        setOpen(false)
        setReason('')
        setDescription('')
      }
    })
  }

  // Don't show for non-authenticated users
  if (!user) return null

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="ghost" size="sm" className="text-muted-foreground">
            <Flag className="h-4 w-4 mr-1" />
            Report
          </Button>
        )}
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            Report Content
          </DialogTitle>
          <DialogDescription>
            Help us keep the community safe. Reports are confidential and reviewed by our team.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-3">
            <Label>What's the issue?</Label>
            <RadioGroup value={reason} onValueChange={(v) => setReason(v as ReportReason)}>
              {REPORT_REASONS.map((item) => (
                <div
                  key={item.value}
                  className={`flex items-start space-x-3 p-3 rounded-lg border transition-colors ${
                    reason === item.value ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'
                  }`}
                >
                  <RadioGroupItem value={item.value} id={item.value} className="mt-1" />
                  <div className="flex-1">
                    <Label htmlFor={item.value} className="font-medium cursor-pointer">
                      {item.label}
                    </Label>
                    <p className="text-sm text-muted-foreground">{item.description}</p>
                  </div>
                </div>
              ))}
            </RadioGroup>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">Additional details (optional)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide any additional context that might help us review this report..."
              rows={3}
              maxLength={500}
            />
            <p className="text-xs text-muted-foreground text-right">
              {description.length}/500
            </p>
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={!reason || isPending}
            variant="destructive"
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Flag className="h-4 w-4 mr-2" />
                Submit Report
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default ReportDialog

