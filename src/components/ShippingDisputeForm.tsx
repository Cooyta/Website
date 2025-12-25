// src/components/ShippingDisputeForm.tsx
// Form for buyers to open shipping disputes

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { 
  AlertTriangle, Package, Truck, MapPin, HelpCircle, 
  Camera, Upload, Loader2, CheckCircle
} from 'lucide-react'
import { toast } from 'sonner'
import { useCreateDispute, ShippingDispute } from '@/hooks/useShipping'

interface ShippingDisputeFormProps {
  shipmentId: string
  orderId: string
  sellerId: string
  onSuccess?: () => void
}

const DISPUTE_TYPES: Array<{
  value: ShippingDispute['dispute_type']
  label: string
  description: string
  icon: typeof Package
}> = [
  {
    value: 'not_received',
    label: 'Item Not Received',
    description: 'Package shows delivered but I never got it',
    icon: Package,
  },
  {
    value: 'damaged',
    label: 'Damaged in Transit',
    description: 'Package arrived damaged or broken',
    icon: AlertTriangle,
  },
  {
    value: 'wrong_item',
    label: 'Wrong Item Sent',
    description: 'I received a different item than ordered',
    icon: HelpCircle,
  },
  {
    value: 'wrong_address',
    label: 'Wrong Address',
    description: 'Package was delivered to wrong address',
    icon: MapPin,
  },
  {
    value: 'lost',
    label: 'Package Lost',
    description: 'Tracking shows no updates for extended period',
    icon: Truck,
  },
  {
    value: 'delayed',
    label: 'Significantly Delayed',
    description: 'Package is very late with no explanation',
    icon: Truck,
  },
]

export function ShippingDisputeForm({ 
  shipmentId, 
  orderId, 
  sellerId, 
  onSuccess 
}: ShippingDisputeFormProps) {
  const createDispute = useCreateDispute()
  
  const [disputeType, setDisputeType] = useState<ShippingDispute['dispute_type'] | ''>('')
  const [description, setDescription] = useState('')
  const [photos, setPhotos] = useState<string[]>([])
  const [uploading, setUploading] = useState(false)

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setUploading(true)
    
    // In production, upload to storage
    // For now, create object URLs
    const newPhotos: string[] = []
    for (let i = 0; i < files.length && i < 5; i++) {
      const file = files[i]
      if (file.type.startsWith('image/')) {
        // Mock URL - in production would upload to storage
        newPhotos.push(URL.createObjectURL(file))
      }
    }
    
    setPhotos(prev => [...prev, ...newPhotos].slice(0, 5))
    setUploading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!disputeType) {
      toast.error('Please select a dispute type')
      return
    }

    if (!description.trim() || description.length < 20) {
      toast.error('Please provide more details about the issue (at least 20 characters)')
      return
    }

    try {
      await createDispute.mutateAsync({
        shipmentId,
        orderId,
        sellerId,
        disputeType,
        description: description.trim(),
        evidenceUrls: photos,
      })

      onSuccess?.()
    } catch {
      // Error handled by mutation
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-yellow-500" />
          Report Shipping Issue
        </CardTitle>
        <CardDescription>
          Let us know what went wrong with your shipment
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Dispute Type Selection */}
          <div className="space-y-4">
            <Label>What happened?</Label>
            <RadioGroup
              value={disputeType}
              onValueChange={(v) => setDisputeType(v as ShippingDispute['dispute_type'])}
              className="grid gap-3"
            >
              {DISPUTE_TYPES.map((type) => (
                <label
                  key={type.value}
                  className={`flex items-start gap-4 p-4 border rounded-lg cursor-pointer transition-colors ${
                    disputeType === type.value 
                      ? 'border-primary bg-primary/5' 
                      : 'hover:bg-muted/50'
                  }`}
                >
                  <RadioGroupItem value={type.value} className="mt-1" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <type.icon className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{type.label}</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {type.description}
                    </p>
                  </div>
                </label>
              ))}
            </RadioGroup>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Describe the issue</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Please provide as much detail as possible about what happened..."
              rows={4}
              required
              minLength={20}
            />
            <p className="text-xs text-muted-foreground">
              Minimum 20 characters. Include dates, tracking info, and any relevant details.
            </p>
          </div>

          {/* Photo Upload */}
          <div className="space-y-2">
            <Label>Evidence Photos (Optional)</Label>
            <p className="text-sm text-muted-foreground">
              Upload photos of damaged items or packaging. Max 5 photos.
            </p>
            
            <div className="flex flex-wrap gap-3 mt-2">
              {photos.map((photo, i) => (
                <div key={i} className="relative h-20 w-20 rounded overflow-hidden border">
                  <img src={photo} alt={`Evidence ${i + 1}`} className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setPhotos(prev => prev.filter((_, idx) => idx !== i))}
                    className="absolute top-1 right-1 p-1 bg-black/50 rounded-full text-white hover:bg-black/70"
                  >
                    ×
                  </button>
                </div>
              ))}
              
              {photos.length < 5 && (
                <label className="h-20 w-20 border-2 border-dashed rounded flex flex-col items-center justify-center cursor-pointer hover:bg-muted/50">
                  {uploading ? (
                    <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                  ) : (
                    <>
                      <Camera className="h-5 w-5 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground mt-1">Add</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={handlePhotoUpload}
                    disabled={uploading}
                  />
                </label>
              )}
            </div>
          </div>

          {/* Submit */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button type="submit" disabled={createDispute.isPending || !disputeType}>
              {createDispute.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                'Submit Dispute'
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

// Dispute status display component
export function DisputeStatusBadge({ status }: { status: ShippingDispute['status'] }) {
  const config: Record<ShippingDispute['status'], { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
    open: { label: 'Open', variant: 'default' },
    pending_proof: { label: 'Awaiting Proof', variant: 'outline' },
    under_review: { label: 'Under Review', variant: 'secondary' },
    resolved: { label: 'Resolved', variant: 'default' },
    escalated: { label: 'Escalated', variant: 'destructive' },
    closed: { label: 'Closed', variant: 'outline' },
  }

  const cfg = config[status] || { label: status, variant: 'outline' as const }

  return (
    <Badge variant={cfg.variant}>
      {cfg.label}
    </Badge>
  )
}

// Resolution display
export function DisputeResolution({ dispute }: { dispute: ShippingDispute }) {
  if (dispute.status !== 'resolved') return null

  const resolutionLabels: Record<string, string> = {
    refund_full: 'Full Refund',
    refund_partial: 'Partial Refund',
    reship: 'Item Reshipped',
    no_action: 'No Action Taken',
  }

  return (
    <Card className="bg-green-50 border-green-200">
      <CardContent className="pt-4">
        <div className="flex items-start gap-3">
          <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
          <div>
            <p className="font-medium text-green-800">
              Resolution: {resolutionLabels[dispute.resolution_type || ''] || 'Resolved'}
            </p>
            {dispute.resolution_amount && dispute.resolution_amount > 0 && (
              <p className="text-sm text-green-700">
                Amount: ${dispute.resolution_amount.toFixed(2)}
              </p>
            )}
            {dispute.resolution_notes && (
              <p className="text-sm text-green-700 mt-1">
                {dispute.resolution_notes}
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
