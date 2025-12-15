import { useState, useEffect } from 'react';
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
  description: string;
  budget?: number;
  deadline?: string;
  attachments: string[];
  status: string;
  created_at: string;
  buyer_id: string;
  service_id?: string;
  offers: ServiceOffer[];
}

interface ServiceOffer {
  id: string;
  price_offer: number;
  delivery_days: number;
  message?: string;
  created_at: string;
  seller_id: string;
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
    price_offer: '',
    delivery_days: '',
    message: ''
  });

  useEffect(() => {
    fetchRequests();
  }, [activeTab]);

  const fetchRequests = async () => {
    setLoading(true);
    let query;

    if (activeTab === 'my-requests') {
      // Buyer's requests
      query = supabase
        .from('service_requests')
        .select(`
          *,
          service_offers (
            id,
            price_offer,
            delivery_days,
            message,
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
      // Seller's opportunities (requests they can offer on)
      query = supabase
        .from('service_requests')
        .select(`
          *,
          service_offers!inner (
            seller_id
          )
        `)
        .eq('status', 'open')
        .neq('buyer_id', user?.id)
        .not('service_offers.seller_id', 'eq', user?.id) // Haven't offered yet
        .order('created_at', { ascending: false });
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching requests:', error);
      toast.error('Failed to load service requests');
    } else {
      setRequests(data || []);
    }
    setLoading(false);
  };

  const handleSubmitOffer = async () => {
    if (!selectedRequest) return;

    if (!offerForm.price_offer || !offerForm.delivery_days) {
      toast.error('Please fill in price and delivery time');
      return;
    }

    try {
      const { error } = await supabase.rpc('submit_service_offer', {
        request_id_param: selectedRequest.id,
        price_offer_param: parseFloat(offerForm.price_offer),
        delivery_days_param: parseInt(offerForm.delivery_days),
        message_param: offerForm.message || null
      });

      if (error) throw error;

      toast.success('Offer submitted successfully!');
      setShowOfferDialog(false);
      setOfferForm({ price_offer: '', delivery_days: '', message: '' });
      setSelectedRequest(null);
      fetchRequests();
    } catch (error: unknown) {
      console.error('Error submitting offer:', error);
      toast.error(error.message || 'Failed to submit offer');
    }
  };

  const handleAcceptOffer = async (offerId: string) => {
    try {
      const { error } = await supabase.rpc('accept_service_offer', {
        offer_id_param: offerId
      });

      if (error) throw error;

      toast.success('Offer accepted! The service will begin soon.');
      fetchRequests();
    } catch (error: unknown) {
      console.error('Error accepting offer:', error);
      toast.error(error.message || 'Failed to accept offer');
    }
  };

  const handleCompleteRequest = async (requestId: string) => {
    try {
      const { error } = await supabase.rpc('complete_service_request', {
        request_id_param: requestId
      });

      if (error) throw error;

      toast.success('Service marked as completed!');
      fetchRequests();
    } catch (error: unknown) {
      console.error('Error completing request:', error);
      toast.error(error.message || 'Failed to complete service');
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
    <div className="container mx-auto p-4">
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
                          <span>Budget: {request.budget ? `$${request.budget}` : 'Not specified'}</span>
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
                                  ${offer.price_offer}
                                </span>
                                <span className="text-sm text-muted-foreground">
                                  {offer.delivery_days} days
                                </span>
                              </div>
                            </div>
                            {offer.message && (
                              <p className="text-sm text-muted-foreground mb-2">{offer.message}</p>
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
                          <span>Budget: {request.budget ? `$${request.budget}` : 'Not specified'}</span>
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
                                value={offerForm.price_offer}
                                onChange={(e) => setOfferForm(prev => ({ ...prev, price_offer: e.target.value }))}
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
                            <Label htmlFor="message">Message (optional)</Label>
                            <Textarea
                              id="message"
                              placeholder="Describe your approach and why you're the right fit..."
                              value={offerForm.message}
                              onChange={(e) => setOfferForm(prev => ({ ...prev, message: e.target.value }))}
                              rows={4}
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