import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';

interface ServiceRequest {
  id: string;
  title: string;
  description: string;
  budget_min?: number;
  budget_max?: number;
  deadline?: string;
  attachments: string[];
  status: string;
  created_at: string;
  buyer_id: string;
  offers: ServiceOffer[];
}

interface ServiceOffer {
  id: string;
  proposed_price: number;
  delivery_days: number;
  description?: string;
  created_at: string;
  seller_id: string;
  status: string;
  profiles: {
    username: string;
    display_name: string;
  };
}

const ServiceRequests = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('my-requests');
  const [selectedRequest, setSelectedRequest] = useState<ServiceRequest | null>(null);
  const [showOfferDialog, setShowOfferDialog] = useState(false);
  const [offerForm, setOfferForm] = useState({
    proposed_price: '',
    delivery_days: '',
    description: ''
  });

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    let query;

    if (activeTab === 'my-requests') {
      // Buyer's requests
      query = supabase
        .from('custom_orders')
        .select(`
          *,
          service_offers (
            id,
            proposed_price,
            delivery_days,
            description,
            status,
            created_at,
            seller_id,
            profiles!service_offers_seller_id_fkey (
              username,
              display_name
            )
          )
        `)
        .eq('buyer_id', user?.id)
        .order('created_at', { ascending: false });
    } else {
      // Seller's offers
      query = supabase
        .from('service_offers')
        .select(`
          *,
          custom_orders (
            id,
            title,
            description,
            budget_min,
            budget_max,
            deadline,
            status,
            created_at,
            buyer_id,
            profiles!custom_orders_buyer_id_fkey (
              username,
              display_name
            )
          )
        `)
        .eq('seller_id', user?.id)
        .order('created_at', { ascending: false });
    }

    const { data, error } = await query;

    if (error) {
      toast.error('Failed to load service requests');
    } else {
      setRequests(data || []);
    }
    setLoading(false);
  }, [activeTab, user]);

  useEffect(() => {
    fetchRequests();
  }, [activeTab, fetchRequests]);

  const handleSubmitOffer = async () => {
    if (!selectedRequest) return;

    if (!offerForm.proposed_price || !offerForm.delivery_days) {
      toast.error('Please fill in price and delivery time');
      return;
    }

    try {
      const { error } = await supabase
        .from('service_offers')
        .insert({
          custom_order_id: selectedRequest.id,
          seller_id: user.id,
          proposed_price: parseFloat(offerForm.proposed_price),
          delivery_days: parseInt(offerForm.delivery_days),
          description: offerForm.description || null
        });

      if (error) throw error;

      toast.success('Offer submitted successfully!');
      setShowOfferDialog(false);
      setOfferForm({ proposed_price: '', delivery_days: '', description: '' });
      setSelectedRequest(null);
      fetchRequests();
    } catch (error: unknown) {
      toast.error((error as Error).message || 'Failed to submit offer');
    }
  };

  const handleAcceptOffer = async (offerId: string) => {
    try {
      // Update offer status to accepted
      const { error: offerError } = await supabase
        .from('service_offers')
        .update({ status: 'accepted' })
        .eq('id', offerId);

      if (offerError) throw offerError;

      // Update custom order status to in_progress
      const offer = selectedRequest?.offers.find(o => o.id === offerId);
      if (offer && selectedRequest) {
        // Create order for the accepted service offer
        const { data: order, error: orderError } = await supabase
          .from('orders')
          .insert({
            buyer_id: selectedRequest.buyer_id,
            seller_id: offer.seller_id,
            total_amount: offer.proposed_price,
            currency: 'USD',
            status: 'paid', // Service orders are considered paid when accepted
            notes: `Service: ${selectedRequest.description}`
          })
          .select()
          .single();

        if (orderError) throw orderError;

        // Update custom order status to in_progress
        const { error: customOrderError } = await supabase
          .from('custom_orders')
          .update({ status: 'in_progress' })
          .eq('id', selectedRequest.id);

        if (customOrderError) throw customOrderError;

        // Create order item
        await supabase
          .from('order_items')
          .insert({
            order_id: order.id,
            product_id: selectedRequest.id, // Reference to custom order
            quantity: 1,
            unit_price: offer.proposed_price,
            currency: 'USD'
          });
      }

      toast.success('Offer accepted! The service will begin soon.');
      fetchRequests();
    } catch (error: unknown) {
      toast.error((error as Error).message || 'Failed to accept offer');
    }
  };

  const handleCompleteRequest = async (requestId: string) => {
    try {
      const { error } = await supabase
        .from('custom_orders')
        .update({ status: 'completed' })
        .eq('id', requestId);

      if (error) throw error;

      toast.success('Service marked as completed!');
      fetchRequests();
    } catch (error: unknown) {
      toast.error((error as Error).message || 'Failed to complete service');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-blue-500';
      case 'pending': return 'bg-yellow-500';
      case 'accepted': return 'bg-green-500';
      case 'completed': return 'bg-purple-500';
      case 'rejected': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Service Requests</h1>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="my-requests">My Requests</TabsTrigger>
          <TabsTrigger value="opportunities">Opportunities</TabsTrigger>
        </TabsList>

        <TabsContent value="my-requests" className="mt-6">
          {loading ? (
            <div className="grid gap-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardHeader>
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-6 bg-gray-200 rounded"></div>
                  </CardHeader>
                  <CardContent>
                    <div className="h-16 bg-gray-200 rounded"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : requests.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No service requests yet.</p>
              <Button className="mt-4" onClick={() => window.location.href = '/services'}>
                Browse Services
              </Button>
            </div>
          ) : (
            <div className="grid gap-4">
              {requests.map((request) => (
                <Card key={request.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg mb-2">{request.description}</CardTitle>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>Budget: {request.budget_min && request.budget_max ? `${request.budget_min} - ${request.budget_max}` : request.budget_min ? `From ${request.budget_min}` : request.budget_max ? `Up to ${request.budget_max}` : 'Not specified'}</span>
                          {request.deadline && (
                            <span>Deadline: {new Date(request.deadline).toLocaleDateString()}</span>
                          )}
                          <span>{formatDistanceToNow(new Date(request.created_at), { addSuffix: true })}</span>
                        </div>
                      </div>
                      <Badge className={`${getStatusColor(request.status)} text-white`}>
                        {request.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {request.offers && request.offers.length > 0 && (
                      <div className="space-y-3">
                        <h4 className="font-semibold">Offers ({request.offers.length})</h4>
                        {request.offers.map((offer) => (
                          <div key={offer.id} className="border rounded-lg p-3 bg-muted/50">
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-medium">
                                {offer.profiles?.display_name || offer.profiles?.username}
                              </span>
                              <div className="flex items-center gap-2">
                                <span className="text-lg font-bold text-primary">
                                  ${offer.proposed_price}
                                </span>
                                <span className="text-sm text-muted-foreground">
                                  {offer.delivery_days} days
                                </span>
                              </div>
                            </div>
                            {offer.description && (
                              <p className="text-sm text-muted-foreground mb-2">{offer.description}</p>
                            )}
                            {request.status === 'open' && (
                              <Button
                                size="sm"
                                onClick={() => handleAcceptOffer(offer.id)}
                              >
                                Accept Offer
                              </Button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {request.status === 'accepted' && (
                      <Button
                        onClick={() => handleCompleteRequest(request.id)}
                        className="mt-4"
                      >
                        Mark as Completed
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="opportunities" className="mt-6">
          {loading ? (
            <div className="grid gap-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardHeader>
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-6 bg-gray-200 rounded"></div>
                  </CardHeader>
                  <CardContent>
                    <div className="h-16 bg-gray-200 rounded"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : requests.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No opportunities available right now.</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {requests.map((request) => (
                <Card key={request.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg mb-2">{request.description}</CardTitle>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>Budget: {request.budget_min && request.budget_max ? `${request.budget_min} - ${request.budget_max}` : request.budget_min ? `From ${request.budget_min}` : request.budget_max ? `Up to ${request.budget_max}` : 'Not specified'}</span>
                          {request.deadline && (
                            <span>Deadline: {new Date(request.deadline).toLocaleDateString()}</span>
                          )}
                          <span>{formatDistanceToNow(new Date(request.created_at), { addSuffix: true })}</span>
                        </div>
                      </div>
                      <Badge className={`${getStatusColor(request.status)} text-white`}>
                        {request.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Dialog
                      open={showOfferDialog && selectedRequest?.id === request.id}
                      onOpenChange={(open) => {
                        setShowOfferDialog(open);
                        if (!open) setSelectedRequest(null);
                      }}
                    >
                      <DialogTrigger asChild>
                        <Button
                          onClick={() => {
                            setSelectedRequest(request);
                            setShowOfferDialog(true);
                          }}
                        >
                          Submit Offer
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Submit Offer</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label htmlFor="price">Your Price ($)</Label>
                              <Input
                                id="price"
                                type="number"
                                step="0.01"
                                value={offerForm.proposed_price}
                                onChange={(e) => setOfferForm(prev => ({ ...prev, proposed_price: e.target.value }))}
                              />
                            </div>
                            <div>
                              <Label htmlFor="days">Delivery Days</Label>
                              <Input
                                id="days"
                                type="number"
                                value={offerForm.delivery_days}
                                onChange={(e) => setOfferForm(prev => ({ ...prev, delivery_days: e.target.value }))}
                              />
                            </div>
                          </div>
                          <div>
                            <Label htmlFor="description">Description (optional)</Label>
                            <Textarea
                              id="description"
                              placeholder="Describe your offer..."
                              value={offerForm.description}
                              onChange={(e) => setOfferForm(prev => ({ ...prev, description: e.target.value }))}
                            />
                          </div>
                          <div className="flex justify-end gap-2">
                            <Button variant="outline" onClick={() => setShowOfferDialog(false)}>
                              Cancel
                            </Button>
                            <Button onClick={handleSubmitOffer}>
                              Submit Offer
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ServiceRequests;