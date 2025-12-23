import { loadStripe, Stripe, PaymentIntent } from '@stripe/stripe-js';
import { supabase } from '@/integrations/supabase/client';

export const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '');

interface PaymentIntentResponse {
  clientSecret: string;
  paymentIntentId: string;
}

interface PaymentIntentError {
  error: string;
}

export const createPaymentIntent = async (
  amount: number,
  currency: string,
  orderId: string,
  options?: Record<string, unknown>
): Promise<PaymentIntentResponse> => {
  try {
    // Get the current session for authorization
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session?.access_token) {
      throw new Error('User must be authenticated to create payment');
    }

    // Call the Edge Function
    const response = await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-payment-intent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          amount,
          currency,
          orderId,
          metadata: options as Record<string, string>,
        }),
      }
    );

    if (!response.ok) {
      const errorData: PaymentIntentError = await response.json();
      throw new Error(errorData.error || 'Failed to create payment intent');
    }

    const data: PaymentIntentResponse = await response.json();
    return data;
  } catch (error) {
    console.error('Error creating payment intent:', error);
    throw error;
  }
};

export const confirmPayment = async (
  clientSecret: string,
  stripe: Stripe | null
): Promise<{ success: boolean; error?: string; paymentIntent?: PaymentIntent }> => {
  if (!stripe) {
    return { success: false, error: 'Stripe not initialized' };
  }

  try {
    const { error, paymentIntent } = await stripe.confirmPayment({
      clientSecret,
      confirmParams: {
        return_url: `${window.location.origin}/order-confirmation`,
      },
      redirect: 'if_required',
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, paymentIntent: paymentIntent as PaymentIntent };
  } catch (error) {
    console.error('Error confirming payment:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Payment confirmation failed',
    };
  }
};