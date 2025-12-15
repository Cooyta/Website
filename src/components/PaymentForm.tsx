import { useState } from 'react';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, CreditCard, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { stripePromise, createPaymentIntent, confirmPayment } from '@/lib/stripe';
import { logger } from '@/lib/logger';
import { PaymentIntent } from '@stripe/stripe-js'; // Import PaymentIntent type

interface PaymentFormProps {
  amount: number;
  currency?: string;
  onSuccess: (paymentIntent: PaymentIntent) => void;
  onCancel: () => void;
  productId?: string;
  productName?: string;
  orderId?: string;
  billingName?: string;
}

const CheckoutForm: React.FC<PaymentFormProps> = ({
  amount,
  currency = 'usd',
  onSuccess,
  onCancel,
  productId,
  productName,
  orderId,
  billingName = 'Customer',
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements) {
      setError('Stripe not loaded');
      return;
    }

    const cardElement = elements.getElement(CardElement);
    if (!cardElement) {
      setError('Card element not found');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Create payment intent with orderId if provided
      const { clientSecret } = await createPaymentIntent(
        amount,
        currency,
        orderId,
        productId ? { productId } : undefined
      );

      // Confirm payment
      const { error: confirmError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
          billing_details: {
            name: billingName,
          },
        },
      });

      if (confirmError) {
        setError(confirmError.message || 'Payment failed');
        logger.error('Payment confirmation failed', confirmError);
      } else if (paymentIntent && paymentIntent.status === 'succeeded') {
        toast.success('Payment successful!');
        onSuccess(paymentIntent);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Payment failed';
      setError(errorMessage);
      logger.error('Payment processing error', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium">
          Card Information
        </label>
        <div className="p-3 border rounded-md bg-muted/50">
          <CardElement
            options={{
              style: {
                base: {
                  fontSize: '16px',
                  color: '#424770',
                  '::placeholder': {
                    color: '#aab7c4',
                  },
                },
              },
            }}
          />
        </div>
      </div>

      {error && (
        <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )}

      <div className="flex gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={loading}
          className="flex-1"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={!stripe || loading}
          className="flex-1"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <Lock className="h-4 w-4 mr-2" />
              Pay ${(amount / 100).toFixed(2)} {currency.toUpperCase() !== 'USD' ? currency.toUpperCase() : ''}
            </>
          )}
        </Button>
      </div>
    </form>
  );
};

export const PaymentForm: React.FC<PaymentFormProps> = (props) => {
  return (
    <Elements stripe={stripePromise}>
      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Secure Payment
          </CardTitle>
          {props.productName && (
            <p className="text-sm text-muted-foreground">
              Purchasing: {props.productName}
            </p>
          )}
        </CardHeader>
        <CardContent>
          <CheckoutForm {...props} />
        </CardContent>
      </Card>
    </Elements>
  );
};