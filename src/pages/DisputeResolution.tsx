import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/integrations/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'

interface Dispute {
  id: string
  order_id: string
  type: string
  status: string
  title: string
  description: string
  created_at: string
  initiator_id: string
  respondent_id: string
}

export default function DisputeResolution() {
  const { user } = useAuth()
  const [disputes, setDisputes] = useState<Dispute[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState('')
  const [disputeType, setDisputeType] = useState('')
  const [disputeTitle, setDisputeTitle] = useState('')
  const [disputeDescription, setDisputeDescription] = useState('')
  const fetchDisputes = useCallback(async () => {
    if (!user) return

    const { data, error } = await supabase
      .from('disputes')
      .select('*')
      .or('initiator_id.eq.' + user.id + ',respondent_id.eq.' + user.id)
      .order('created_at', { ascending: false })

    if (error) {
      toast.error('Failed to load disputes')
    } else {
      setDisputes(data || [])
    }
    setLoading(false)
  }, [user])

  useEffect(() => {
    fetchDisputes()
  }, [user, fetchDisputes])

  const createDispute = async () => {
    if (!user || !selectedOrder || !disputeType || !disputeTitle || !disputeDescription) {
      toast.error('Please fill all fields')
      return
    }

    // Get order details to set respondent
    const { data: order } = await supabase
      .from('orders')
      .select('buyer_id, seller_id')
      .eq('id', selectedOrder)
      .single()

    if (!order) {
      toast.error('Order not found')
      return
    }

    const respondentId = order.buyer_id === user.id ? order.seller_id : order.buyer_id

    const insertResponse = await supabase
      .from('disputes')
      .insert({
        order_id: selectedOrder,
        initiator_id: user.id,
        respondent_id: respondentId,
        type: disputeType,
        title: disputeTitle,
        description: disputeDescription,
      })

    const error = 'error' in insertResponse ? insertResponse.error : null

    if (error) {
      toast.error('Failed to create dispute')
    } else {
      toast.success('Dispute created successfully')
      setShowCreateDialog(false)
      fetchDisputes()
      // Reset form
      setSelectedOrder('')
      setDisputeType('')
      setDisputeTitle('')
      setDisputeDescription('')
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-yellow-500'
      case 'under_review': return 'bg-blue-500'
      case 'resolved': return 'bg-green-500'
      case 'closed': return 'bg-gray-500'
      default: return 'bg-gray-500'
    }
  }

  if (loading) {
    return <div className="flex justify-center p-8">Loading disputes...</div>
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Dispute Resolution</h1>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button>Create Dispute</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Dispute</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Order ID</label>
                <input
                  type="text"
                  value={selectedOrder}
                  onChange={(e) => setSelectedOrder(e.target.value)}
                  placeholder="Enter order ID"
                  className="w-full p-2 border rounded"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Dispute Type</label>
                <Select value={disputeType} onValueChange={setDisputeType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select dispute type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="item_not_received">Item Not Received</SelectItem>
                    <SelectItem value="item_damaged">Item Damaged</SelectItem>
                    <SelectItem value="wrong_item">Wrong Item</SelectItem>
                    <SelectItem value="seller_no_response">Seller No Response</SelectItem>
                    <SelectItem value="payment_issue">Payment Issue</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Title</label>
                <input
                  type="text"
                  value={disputeTitle}
                  onChange={(e) => setDisputeTitle(e.target.value)}
                  placeholder="Brief title"
                  className="w-full p-2 border rounded"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <Textarea
                  value={disputeDescription}
                  onChange={(e) => setDisputeDescription(e.target.value)}
                  placeholder="Detailed description of the issue"
                  rows={4}
                />
              </div>
              <Button onClick={createDispute} className="w-full">
                Submit Dispute
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {disputes.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-muted-foreground">No disputes found.</p>
            </CardContent>
          </Card>
        ) : (
          disputes.map((dispute) => (
            <Card key={dispute.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">{dispute.title}</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      Order: {dispute.order_id} • Type: {dispute.type.replace('_', ' ')}
                    </p>
                  </div>
                  <Badge className={`${getStatusColor(dispute.status)} text-white`}>
                    {dispute.status.replace('_', ' ')}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="mb-4">{dispute.description}</p>
                <p className="text-sm text-muted-foreground">
                  Created: {new Date(dispute.created_at).toLocaleDateString()}
                </p>
                <Button variant="outline" size="sm" className="mt-2">
                  View Details
                </Button>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
