// src/components/TrackingTimeline.tsx
// Display shipment tracking timeline for buyers and sellers

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { 
  Package, Truck, MapPin, CheckCircle, Clock, AlertTriangle, 
  XCircle, RotateCcw, Search, ExternalLink
} from 'lucide-react'
import { useState } from 'react'
import { useTrackingEvents, useTrackByNumber, TrackingEvent, Shipment, ShipmentStatus } from '@/hooks/useShipping'
import { cn } from '@/lib/utils'

interface TrackingTimelineProps {
  shipmentId?: string
  trackingNumber?: string
  showSearch?: boolean
}

const STATUS_CONFIG: Record<ShipmentStatus, { 
  icon: typeof Package
  color: string
  bgColor: string
  label: string 
}> = {
  pending: { icon: Clock, color: 'text-gray-500', bgColor: 'bg-gray-100', label: 'Pending' },
  label_created: { icon: Package, color: 'text-blue-500', bgColor: 'bg-blue-100', label: 'Label Created' },
  picked_up: { icon: Truck, color: 'text-blue-600', bgColor: 'bg-blue-100', label: 'Picked Up' },
  in_transit: { icon: Truck, color: 'text-indigo-500', bgColor: 'bg-indigo-100', label: 'In Transit' },
  out_for_delivery: { icon: MapPin, color: 'text-orange-500', bgColor: 'bg-orange-100', label: 'Out for Delivery' },
  delivered: { icon: CheckCircle, color: 'text-green-500', bgColor: 'bg-green-100', label: 'Delivered' },
  delayed: { icon: AlertTriangle, color: 'text-yellow-500', bgColor: 'bg-yellow-100', label: 'Delayed' },
  failed_attempt: { icon: XCircle, color: 'text-red-500', bgColor: 'bg-red-100', label: 'Failed Attempt' },
  returned: { icon: RotateCcw, color: 'text-purple-500', bgColor: 'bg-purple-100', label: 'Returned' },
  cancelled: { icon: XCircle, color: 'text-gray-500', bgColor: 'bg-gray-100', label: 'Cancelled' },
  exception: { icon: AlertTriangle, color: 'text-red-600', bgColor: 'bg-red-100', label: 'Exception' },
}

function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function getStatusProgress(status: ShipmentStatus): number {
  const progressMap: Record<ShipmentStatus, number> = {
    pending: 0,
    label_created: 15,
    picked_up: 30,
    in_transit: 50,
    out_for_delivery: 80,
    delivered: 100,
    delayed: 50,
    failed_attempt: 75,
    returned: 100,
    cancelled: 0,
    exception: 50,
  }
  return progressMap[status] || 0
}

export function TrackingTimeline({ shipmentId, trackingNumber, showSearch = false }: TrackingTimelineProps) {
  const [searchNumber, setSearchNumber] = useState(trackingNumber || '')
  const [activeSearch, setActiveSearch] = useState(trackingNumber || '')

  // Use either direct shipment lookup or tracking number search
  const { data: events, isLoading: eventsLoading } = useTrackingEvents(shipmentId)
  const { data: trackData, isLoading: trackLoading, error: trackError } = useTrackByNumber(
    shipmentId ? undefined : activeSearch
  )

  const isLoading = eventsLoading || trackLoading
  const displayEvents = shipmentId ? events : trackData?.events
  const shipment = trackData?.shipment

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchNumber.trim()) {
      setActiveSearch(searchNumber.trim())
    }
  }

  const currentStatus = shipment?.status || (displayEvents?.[0]?.status as ShipmentStatus) || 'pending'
  const statusConfig = STATUS_CONFIG[currentStatus] || STATUS_CONFIG.pending
  const StatusIcon = statusConfig.icon

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Truck className="h-5 w-5" />
          Shipment Tracking
        </CardTitle>
        {shipment && (
          <CardDescription>
            Tracking: {shipment.tracking_number}
          </CardDescription>
        )}
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Search Bar */}
        {showSearch && (
          <form onSubmit={handleSearch} className="flex gap-2">
            <Input
              placeholder="Enter tracking number"
              value={searchNumber}
              onChange={(e) => setSearchNumber(e.target.value)}
            />
            <Button type="submit" disabled={!searchNumber.trim()}>
              <Search className="h-4 w-4 mr-2" />
              Track
            </Button>
          </form>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="py-8 text-center text-muted-foreground">
            <Truck className="h-8 w-8 mx-auto mb-2 animate-pulse" />
            Loading tracking information...
          </div>
        )}

        {/* Error State */}
        {trackError && (
          <div className="py-8 text-center">
            <XCircle className="h-8 w-8 mx-auto mb-2 text-red-500" />
            <p className="text-sm text-muted-foreground">
              Could not find tracking information for this number
            </p>
          </div>
        )}

        {/* Status Overview */}
        {!isLoading && displayEvents && displayEvents.length > 0 && (
          <>
            {/* Current Status Card */}
            <div className={cn(
              'p-4 rounded-lg flex items-center gap-4',
              statusConfig.bgColor
            )}>
              <div className={cn('p-3 rounded-full bg-white', statusConfig.color)}>
                <StatusIcon className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <p className="font-semibold">{statusConfig.label}</p>
                <p className="text-sm text-muted-foreground">
                  {displayEvents[0]?.description || 'Status updated'}
                </p>
              </div>
              <Badge variant="outline">
                {formatDate(displayEvents[0]?.event_time || new Date().toISOString())}
              </Badge>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Label Created</span>
                <span>In Transit</span>
                <span>Delivered</span>
              </div>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary transition-all duration-500"
                  style={{ width: `${getStatusProgress(currentStatus)}%` }}
                />
              </div>
            </div>

            {/* Shipment Details */}
            {shipment && (
              <div className="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg text-sm">
                <div>
                  <p className="text-muted-foreground">Carrier</p>
                  <p className="font-medium">{shipment.carrier_code?.toUpperCase() || 'Standard'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Estimated Delivery</p>
                  <p className="font-medium">
                    {shipment.estimated_delivery_date 
                      ? new Date(shipment.estimated_delivery_date).toLocaleDateString()
                      : 'Calculating...'}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Shipping Method</p>
                  <p className="font-medium">{shipment.shipping_method_name || 'Standard'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Cost</p>
                  <p className="font-medium">${shipment.total_cost?.toFixed(2) || '0.00'}</p>
                </div>
              </div>
            )}

            <Separator />

            {/* Timeline */}
            <div className="space-y-4">
              <h4 className="font-medium">Tracking History</h4>
              <div className="relative">
                {/* Timeline line */}
                <div className="absolute left-3 top-3 bottom-3 w-0.5 bg-gray-200" />
                
                {/* Events */}
                <div className="space-y-6">
                  {displayEvents.map((event, index) => {
                    const eventStatus = event.status as ShipmentStatus
                    const config = STATUS_CONFIG[eventStatus] || STATUS_CONFIG.pending
                    const EventIcon = config.icon

                    return (
                      <div key={event.id || index} className="relative flex gap-4 pl-8">
                        {/* Icon */}
                        <div className={cn(
                          'absolute left-0 p-1.5 rounded-full bg-white border-2',
                          index === 0 ? 'border-primary' : 'border-gray-200'
                        )}>
                          <EventIcon className={cn('h-3 w-3', config.color)} />
                        </div>
                        
                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-medium text-sm">{event.description}</p>
                            <span className="text-xs text-muted-foreground whitespace-nowrap">
                              {formatDate(event.event_time)}
                            </span>
                          </div>
                          {event.location && (
                            <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                              <MapPin className="h-3 w-3" />
                              {event.location}
                            </p>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </>
        )}

        {/* Empty State */}
        {!isLoading && !trackError && (!displayEvents || displayEvents.length === 0) && !showSearch && (
          <div className="py-8 text-center text-muted-foreground">
            <Package className="h-8 w-8 mx-auto mb-2" />
            <p>No tracking information available yet</p>
          </div>
        )}

        {!isLoading && showSearch && !activeSearch && (
          <div className="py-8 text-center text-muted-foreground">
            <Search className="h-8 w-8 mx-auto mb-2" />
            <p>Enter a tracking number above to see shipment status</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// Compact inline tracking display
export function TrackingBadge({ status }: { status: ShipmentStatus }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.pending
  const Icon = config.icon

  return (
    <Badge variant="outline" className={cn('gap-1', config.color)}>
      <Icon className="h-3 w-3" />
      {config.label}
    </Badge>
  )
}
