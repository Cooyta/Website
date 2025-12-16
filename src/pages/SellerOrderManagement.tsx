import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import {
  Package,
  Truck,
  CheckCircle,
  Clock,
  AlertCircle,
  Search,
  Filter,
  RefreshCw,
  Eye,
  MapPin
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useNotifications } from '@/contexts/NotificationsContext';
import { toast } from 'sonner';

interface Address {
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

interface Order {
  id: string;
  status: string;
  total_amount: number;
  currency: string;
  shipping_amount: number;
  tax_amount: number;
  shipping_address: Address;
  created_at: string;
  updated_at: string;
  profiles: {
    username: string;
    display_name: string;
    avatar_url: string;
  };
  order_items: OrderItem[];
  shipments?: Shipment[];
}

interface OrderItem {
  id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  currency: string;
  products: {
    title: string;
    images: string[];
  };
}

interface Shipment {
  id: string;
  tracking_number: string;
  carrier: string;
  status: string;
  estimated_delivery: string;
  actual_delivery: string;
  notes: string;
}

const SellerOrderManagement = () => {
  const { user } = useAuth();
  const { addOrderNotification } = useNotifications();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  interface FetchedOrder extends Order {
    profiles: {
      username: string;
      display_name: string;
      avatar_url: string;
    };
    order_items: OrderItem[];
    shipments: Shipment[];
  }

  const fetchOrders = useCallback(async () => {
    if (!user) return;

    try {
      setRefreshing(true);

      // Get all products by this seller
      const { data: products } = await supabase
        .from('products')
        .select('id')
        .eq('user_id', user.id);

      if (!products || products.length === 0) {
        setOrders([]);
        setLoading(false);
        setRefreshing(false);
        return;
      }

      const productIds = products.map(p => p.id);

      // Get orders containing seller's products
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          profiles!orders_account_id_fkey (
            username,
            display_name,
            avatar_url
          ),
          order_items!inner (
            id,
            product_id,
            quantity,
            unit_price,
            currency,
            products (
              title,
              images
            )
          ),
          shipments (
            id,
            tracking_number,
            carrier,
            status,
            estimated_delivery,
            actual_delivery,
            notes
          )
        `)
        .in('order_items.product_id', productIds)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Group by order and aggregate seller's items
      const orderMap = new Map<string, Order>();

      data?.forEach((order: FetchedOrder) => {
        if (!orderMap.has(order.id)) {
          orderMap.set(order.id, {
            ...order,
            order_items: []
          });
        }

        // Add items that belong to this seller
        const sellerItems = order.order_items.filter((item: OrderItem) =>
          productIds.includes(item.product_id)
        );

        orderMap.get(order.id)!.order_items.push(...sellerItems);
      });

      setOrders(Array.from(orderMap.values()));
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchOrders();
    }
  }, [user, fetchOrders]);

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({
          status: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', orderId);

      if (error) throw error;

      // Update local state
      setOrders(prev => prev.map(order =>
        order.id === orderId
          ? { ...order, status: newStatus, updated_at: new Date().toISOString() }
          : order
      ));

      // Add notification for customer
      const order = orders.find(o => o.id === orderId);
      if (order) {
        addOrderNotification(orderId, newStatus, order.profiles?.display_name || order.profiles?.username);
      }

      toast.success(`Order status updated to ${newStatus}`);
    } catch (error) {
      console.error('Error updating order status:', error);
      toast.error('Failed to update order status');
    }
  };

  const addShipment = async (orderId: string, trackingNumber: string, carrier: string) => {
    try {
      const { error } = await supabase
        .from('shipments')
        .insert({
          order_id: orderId,
          tracking_number: trackingNumber,
          carrier: carrier,
          status: 'shipped',
          estimated_delivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 7 days from now
        });

      if (error) throw error;

      // Update order status to shipped
      await updateOrderStatus(orderId, 'shipped');

      // Refresh orders to show new shipment
      fetchOrders();

      toast.success('Shipment added successfully');
    } catch (error) {
      console.error('Error adding shipment:', error);
      toast.error('Failed to add shipment');
    }
  };

  const handleRefund = async (orderId: string) => {
    const reason = prompt('Enter refund reason (customer_request, defective, wrong_item, not_as_described, late_delivery, duplicate, other):');
    if (!reason) return;

    const amount = prompt('Enter refund amount:');
    if (!amount) return;

    try {
      // Get payment info for the order
      const { data: payment } = await supabase
        .from('payments')
        .select('id')
        .eq('order_id', orderId)
        .single();

      if (!payment) {
        toast.error('No payment found for this order');
        return;
      }

      // Create refund record
      const { error } = await supabase
        .from('refunds')
        .insert({
          payment_id: payment.id,
          order_id: orderId,
          buyer_id: '', // Will be set by trigger
          amount: parseFloat(amount),
          reason: reason as 'customer_request' | 'defective' | 'wrong_item' | 'not_as_described' | 'late_delivery' | 'duplicate' | 'other',
          status: 'pending'
        });

      if (error) throw error;

      // Update order status
      await supabase
        .from('orders')
        .update({ status: 'refunded' })
        .eq('id', orderId);

      toast.success('Refund request submitted successfully');
      fetchOrders();
    } catch (error: unknown) {
      console.error('Error processing refund:', error);
      toast.error((error as Error).message || 'Failed to process refund');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'paid':
        return 'bg-green-100 text-green-800';
      case 'processing':
        return 'bg-blue-100 text-blue-800';
      case 'shipped':
        return 'bg-blue-100 text-blue-800';
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'canceled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.profiles?.display_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.profiles?.username?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">Loading orders...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Order Management</h1>
          <p className="text-muted-foreground">
            Manage orders for your products
          </p>
        </div>
        <Button
          variant="outline"
          onClick={fetchOrders}
          disabled={refreshing}
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search orders by ID, customer name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="shipped">Shipped</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="canceled">Canceled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Orders List */}
      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <Card className="text-center p-12">
            <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-2xl font-semibold mb-2">No Orders Found</h2>
            <p className="text-muted-foreground">
              {orders.length === 0
                ? "You haven't received unknown orders for your products yet."
                : "No orders match your current filters."
              }
            </p>
          </Card>
        ) : (
          filteredOrders.map((order) => (
            <Card key={order.id} className="overflow-hidden">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Avatar>
                      <AvatarImage src={order.profiles?.avatar_url} />
                      <AvatarFallback>
                        {(order.profiles?.display_name || order.profiles?.username || 'U')[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-semibold">
                        {order.profiles?.display_name || order.profiles?.username || 'Unknown Customer'}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Order #{order.id.slice(-8).toUpperCase()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge className={getStatusColor(order.status)}>
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </Badge>
                    <p className="text-lg font-bold mt-2">
                      ${order.total_amount.toFixed(2)}
                    </p>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Order Items */}
                <div className="space-y-2">
                  <h4 className="font-medium">Your Items in This Order</h4>
                  <div className="space-y-2">
                    {order.order_items.map((item) => (
                      <div key={item.id} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                        <img
                          src={item.products?.images?.[0] || '/placeholder.svg'}
                          alt={item.products?.title}
                          className="w-12 h-12 object-cover rounded"
                        />
                        <div className="flex-1">
                          <p className="font-medium">{item.products?.title}</p>
                          <p className="text-sm text-muted-foreground">
                            Qty: {item.quantity} × ${item.unit_price.toFixed(2)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">${(item.unit_price * item.quantity).toFixed(2)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Shipping Address */}
                <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                  <MapPin className="h-5 w-5 mt-0.5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">Shipping Address</p>
                    <p className="text-sm text-muted-foreground">
                      {order.shipping_address.firstName} {order.shipping_address.lastName}<br />
                      {order.shipping_address.address}<br />
                      {order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.zipCode}<br />
                      {order.shipping_address.country}
                    </p>
                  </div>
                </div>

                {/* Shipment Info */}
                {order.shipments && order.shipments.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-medium">Shipping Information</h4>
                    {order.shipments.map((shipment) => (
                      <div key={shipment.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div>
                          <p className="font-medium">{shipment.carrier}</p>
                          <p className="text-sm text-muted-foreground">
                            Tracking: {shipment.tracking_number}
                          </p>
                        </div>
                        <Badge variant="outline" className={getStatusColor(shipment.status)}>
                          {shipment.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}

                {/* Actions */}
                <div className="flex justify-end gap-2 pt-4 border-t">
                  {order.status === 'paid' && (
                    <Button
                      variant="outline"
                      onClick={() => {
                        const trackingNumber = prompt('Enter tracking number:');
                        const carrier = prompt('Enter carrier (e.g., UPS, FedEx):');
                        if (trackingNumber && carrier) {
                          addShipment(order.id, trackingNumber, carrier);
                        }
                      }}
                    >
                      <Truck className="h-4 w-4 mr-2" />
                      Mark as Shipped
                    </Button>
                  )}

                  {order.status === 'processing' && (
                    <Button
                      variant="outline"
                      onClick={() => updateOrderStatus(order.id, 'shipped')}
                    >
                      <Truck className="h-4 w-4 mr-2" />
                      Mark as Shipped
                    </Button>
                  )}

                   {order.status === 'shipped' && (
                     <Button
                       variant="outline"
                       onClick={() => updateOrderStatus(order.id, 'delivered')}
                     >
                       <CheckCircle className="h-4 w-4 mr-2" />
                       Mark as Delivered
                     </Button>
                   )}

                   {(order.status === 'paid' || order.status === 'shipped' || order.status === 'delivered') && (
                     <Button
                       variant="destructive"
                       onClick={() => handleRefund(order.id)}
                     >
                       Refund Order
                     </Button>
                   )}
                 </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default SellerOrderManagement;