import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { useCart } from '@/contexts/CartContext'
import { useAuth } from '@/contexts/AuthContext'
import { useNotifications } from '@/contexts/NotificationsContext'
import { useCurrency } from '@/contexts/CurrencyContext'
import { PaymentForm } from '@/components/PaymentForm'
import { supabase } from '@/integrations/supabase/client'
import { toast } from 'sonner'
import { Loader2, CreditCard, Truck, Shield } from 'lucide-react'
import { PaymentIntent } from '@stripe/stripe-js'

interface ShippingAddress {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

interface PaymentMethod {
  type: 'card';
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  nameOnCard: string;
}

const Checkout = () => {
  const { items, totalPrice, totalItems, clearCart, validateCartForCheckout } = useCart();
  const { user } = useAuth();
  const { addOrderNotification } = useNotifications();
  const { formatPrice } = useCurrency();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [shippingAddress, setShippingAddress] = useState<ShippingAddress>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'US'
  });
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>({
    type: 'card',
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    nameOnCard: ''
  });
  const [billingSameAsShipping, setBillingSameAsShipping] = useState(true);
  const [billingAddress, setBillingAddress] = useState<ShippingAddress>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'US'
  });
  const [discountCode, setDiscountCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<{
    id: string;
    amount: number;
    code: string;
  } | null>(null);
  const [discountError, setDiscountError] = useState('')
  const [showPaymentDialog, setShowPaymentDialog] = useState(false)
  const [createdOrderId, setCreatedOrderId] = useState<string | null>(null)

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    if (items.length === 0) {
      navigate('/cart');
      return;
    }
  }, [user, items, navigate]);

  const calculateTotals = () => {
    const subtotal = totalPrice;
    const discount = appliedDiscount?.amount || 0;
    const shipping = calculateShipping(subtotal - discount);
    const tax = calculateTax(subtotal - discount, shippingAddress.state);
    const total = subtotal - discount + shipping + tax;

    return { subtotal, shipping, tax, discount, total };
  };

  const applyDiscountCode = async () => {
    if (!discountCode.trim()) return;

    try {
      const { data, error } = await supabase.rpc('validate_discount_code', {
        p_code: discountCode.trim(),
        p_user_id: user?.id,
        p_subtotal: totalPrice
      });

      if (error) throw error;

      if (data.valid) {
        setAppliedDiscount({
          id: data.discount_id,
          amount: data.discount_amount,
          code: discountCode.trim()
        });
        setDiscountError('');
        toast.success(`Discount applied: $${data.discount_amount.toFixed(2)} off`);
      } else {
        setDiscountError(data.message);
        setAppliedDiscount(null);
      }
    } catch (error) {
      console.error('Error applying discount:', error);
      setDiscountError('Failed to apply discount code');
      setAppliedDiscount(null);
    }
  };

  const removeDiscount = () => {
    setAppliedDiscount(null);
    setDiscountCode('');
    setDiscountError('');
  };

  const calculateShipping = (subtotal: number): number => {
    // Free shipping over $50
    if (subtotal >= 50) return 0;

    // Standard shipping rates
    if (shippingAddress.country === 'US') {
      return 9.99;
    } else {
      return 19.99; // International shipping
    }
  };

  const calculateTax = (subtotal: number, state: string): number => {
    // Simple tax calculation - in real app, use proper tax service
    const taxRates: { [key: string]: number } = {
      'CA': 0.085, // California
      'NY': 0.04,  // New York
      'TX': 0.0625, // Texas
      'FL': 0.06,  // Florida
    };

    const rate = taxRates[state] || 0.08; // Default 8%
    return subtotal * rate;
  };

  const validateStock = async () => {
    const validation = await validateCartForCheckout();
    if (!validation.valid) {
      validation.errors.forEach(error => toast.error(error));
    }
    return validation.valid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setLoading(true)

    try {
      // Validate stock availability
      const stockValid = await validateStock()
      if (!stockValid) {
        setLoading(false)
        return
      }

      // Validate shipping address
      if (!shippingAddress.firstName || !shippingAddress.lastName || 
          !shippingAddress.address || !shippingAddress.city || 
          !shippingAddress.state || !shippingAddress.zipCode) {
        toast.error('Please complete all required shipping address fields')
        setLoading(false)
        return
      }

      const { subtotal, shipping, tax, discount, total } = calculateTotals()

      // Group items by seller for multi-seller support
      const sellerGroups = items.reduce((acc, item) => {
        const sellerId = item.product?.seller_id || 'unknown';
        if (!acc[sellerId]) acc[sellerId] = [];
        acc[sellerId].push(item);
        return acc;
      }, {} as Record<string, typeof items>);

      // For simplicity, create one order per seller (or one order if all same seller)
      const sellerIds = Object.keys(sellerGroups).filter(id => id !== 'unknown');
      const primarySellerId = sellerIds[0] || user.id; // Fallback to buyer if no seller

      // Create order (status: pending - will be updated by webhook on payment success)
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          buyer_id: user.id,
          seller_id: primarySellerId,
          total_amount: total,
          currency: 'USD',
          shipping_amount: shipping,
          tax_amount: tax,
          discount_amount: discount,
          shipping_address: shippingAddress,
          billing_address: billingSameAsShipping ? shippingAddress : billingAddress,
          payment_method: 'card',
          status: 'pending'
        })
        .select()
        .single()

      if (orderError) throw orderError

      // Create order items with price snapshots
      const orderItems = items.map(item => ({
        order_id: order.id,
        product_id: item.id,
        quantity: item.quantity,
        unit_price: item.price,
        currency: 'USD'
      }))

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems)

      if (itemsError) throw itemsError

      // Record discount usage if applied
      if (appliedDiscount) {
        const { error: discountError } = await supabase
          .from('user_discount_usage')
          .insert({
            user_id: user.id,
            discount_code_id: appliedDiscount.id,
            order_id: order.id,
            discount_amount: appliedDiscount.amount
          })

        if (discountError) {
          console.warn('Failed to record discount usage:', discountError)
          // Don't fail the order for this
        }
      }

      // Store order ID and show payment dialog
      setCreatedOrderId(order.id)
      setShowPaymentDialog(true)
      setLoading(false)

    } catch (error) {
      console.error('Checkout error:', error)
      toast.error('Failed to create order. Please try again.')
      setLoading(false)
    }
  }

  const handlePaymentSuccess = async (paymentIntent: PaymentIntent) => {
    if (!createdOrderId) return

    try {
      // Payment is processed - webhook will handle:
      // - Updating order status to 'paid'
      // - Decrementing stock
      // - Creating seller notifications
      
      // Add notification for order confirmation
      addOrderNotification(createdOrderId, 'confirmed')

      // Clear cart
      clearCart()

      // Close payment dialog
      setShowPaymentDialog(false)

      toast.success('Payment successful! Order confirmed.')
      navigate(`/order-confirmation/${createdOrderId}`)
    } catch (error) {
      console.error('Error handling payment success:', error)
      toast.error('Payment successful but failed to update order. Please contact support.')
    }
  }

  const handlePaymentCancel = () => {
    setShowPaymentDialog(false)
    if (createdOrderId) {
      // Optionally cancel the order or keep it as pending
      toast.info('Payment cancelled. Order saved as pending.')
    }
  }

  const { subtotal, shipping, tax, discount, total } = calculateTotals();

  // Redirect to cart if empty, but show message instead of blank screen
  if (!user) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-8">
        <Card className="max-w-md mx-auto">
          <CardContent className="py-12 text-center">
            <h2 className="text-xl font-semibold mb-2">Sign In Required</h2>
            <p className="text-muted-foreground mb-4">Please sign in to complete your purchase</p>
            <Button onClick={() => navigate('/login', { state: { from: '/checkout' } })}>
              Sign In
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-8">
        <Card className="max-w-md mx-auto">
          <CardContent className="py-12 text-center">
            <h2 className="text-xl font-semibold mb-2">Your cart is empty</h2>
            <p className="text-muted-foreground mb-4">Add some items to your cart to checkout</p>
            <Button onClick={() => navigate('/explore')}>
              Browse Products
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column - Forms */}
        <div className="space-y-6">
          {/* Shipping Address */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="h-5 w-5" />
                Shipping Address
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">First Name</Label>
                  <Input
                    id="firstName"
                    value={shippingAddress.firstName}
                    onChange={(e) => setShippingAddress(prev => ({ ...prev, firstName: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    value={shippingAddress.lastName}
                    onChange={(e) => setShippingAddress(prev => ({ ...prev, lastName: e.target.value }))}
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={shippingAddress.email}
                  onChange={(e) => setShippingAddress(prev => ({ ...prev, email: e.target.value }))}
                  required
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={shippingAddress.phone}
                  onChange={(e) => setShippingAddress(prev => ({ ...prev, phone: e.target.value }))}
                  required
                />
              </div>
              <div>
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={shippingAddress.address}
                  onChange={(e) => setShippingAddress(prev => ({ ...prev, address: e.target.value }))}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={shippingAddress.city}
                    onChange={(e) => setShippingAddress(prev => ({ ...prev, city: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="state">State</Label>
                  <Input
                    id="state"
                    value={shippingAddress.state}
                    onChange={(e) => setShippingAddress(prev => ({ ...prev, state: e.target.value }))}
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="zipCode">ZIP Code</Label>
                  <Input
                    id="zipCode"
                    value={shippingAddress.zipCode}
                    onChange={(e) => setShippingAddress(prev => ({ ...prev, zipCode: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="country">Country</Label>
                  <Input
                    id="country"
                    value={shippingAddress.country}
                    onChange={(e) => setShippingAddress(prev => ({ ...prev, country: e.target.value }))}
                    required
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Billing Address */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Billing Address
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="billingSame"
                  checked={billingSameAsShipping}
                  onCheckedChange={(checked) => setBillingSameAsShipping(checked as boolean)}
                />
                <Label htmlFor="billingSame">Same as shipping address</Label>
              </div>

              {!billingSameAsShipping && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="billingFirstName">First Name</Label>
                      <Input
                        id="billingFirstName"
                        value={billingAddress.firstName}
                        onChange={(e) => setBillingAddress(prev => ({ ...prev, firstName: e.target.value }))}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="billingLastName">Last Name</Label>
                      <Input
                        id="billingLastName"
                        value={billingAddress.lastName}
                        onChange={(e) => setBillingAddress(prev => ({ ...prev, lastName: e.target.value }))}
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="billingAddress">Address</Label>
                    <Input
                      id="billingAddress"
                      value={billingAddress.address}
                      onChange={(e) => setBillingAddress(prev => ({ ...prev, address: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="billingCity">City</Label>
                      <Input
                        id="billingCity"
                        value={billingAddress.city}
                        onChange={(e) => setBillingAddress(prev => ({ ...prev, city: e.target.value }))}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="billingState">State</Label>
                      <Input
                        id="billingState"
                        value={billingAddress.state}
                        onChange={(e) => setBillingAddress(prev => ({ ...prev, state: e.target.value }))}
                        required
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="billingZipCode">ZIP Code</Label>
                      <Input
                        id="billingZipCode"
                        value={billingAddress.zipCode}
                        onChange={(e) => setBillingAddress(prev => ({ ...prev, zipCode: e.target.value }))}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="billingCountry">Country</Label>
                      <Input
                        id="billingCountry"
                        value={billingAddress.country}
                        onChange={(e) => setBillingAddress(prev => ({ ...prev, country: e.target.value }))}
                        required
                      />
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Payment Method Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Payment Method
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <RadioGroup value={paymentMethod.type} onValueChange={(value) => setPaymentMethod(prev => ({ ...prev, type: value as 'card' }))}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="card" id="card" />
                  <Label htmlFor="card">Credit/Debit Card (Stripe Secure Payment)</Label>
                </div>
              </RadioGroup>
              <p className="text-sm text-muted-foreground">
                You will be redirected to a secure payment form after clicking "Place Order"
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Order Summary */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-4">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-16 h-16 object-cover rounded"
                  />
                  <div className="flex-1">
                    <h4 className="font-medium">{item.title}</h4>
                    <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatPrice(item.price * item.quantity)}</p>
                  </div>
                </div>
              ))}

              <Separator />

              {/* Discount Code */}
              <div>
                <Label htmlFor="discountCode">Discount Code</Label>
                <div className="flex gap-2 mt-1">
                  <Input
                    id="discountCode"
                    placeholder="Enter discount code"
                    value={discountCode}
                    onChange={(e) => setDiscountCode(e.target.value)}
                    className={discountError ? 'border-red-500' : ''}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={applyDiscountCode}
                    disabled={!discountCode.trim()}
                  >
                    Apply
                  </Button>
                </div>
                {discountError && (
                  <p className="text-sm text-red-600 mt-1">{discountError}</p>
                )}
                {appliedDiscount && (
                  <div className="flex items-center justify-between mt-2 p-2 bg-green-50 rounded">
                    <span className="text-sm text-green-700">
                      Code {appliedDiscount.code} applied
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={removeDiscount}
                      className="text-green-700 hover:text-green-800"
                    >
                      Remove
                    </Button>
                  </div>
                )}
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount ({appliedDiscount?.code})</span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Button
            type="submit"
            className="w-full"
            size="lg"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Processing...
              </>
            ) : (
              `Place Order - ${formatPrice(total)}`
            )}
          </Button>

          <p className="text-sm text-muted-foreground text-center">
            Your payment information is secure and encrypted.
          </p>
        </div>
      </form>

      {/* Payment Dialog */}
      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <DialogContent className="max-w-md">
          {createdOrderId && (
            <PaymentForm
              amount={calculateTotals().total * 100} // Convert to cents
              currency="usd"
              orderId={createdOrderId}
              billingName={`${shippingAddress.firstName} ${shippingAddress.lastName}`}
              onSuccess={handlePaymentSuccess}
              onCancel={handlePaymentCancel}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default Checkout;