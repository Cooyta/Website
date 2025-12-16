import { loadStripe } from '@stripe/stripe-js';

export const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '');

export const createPaymentIntent = async (amount: number, currency: string, orderId: string, options?: Record<string, unknown>) => {
  // TODO: Implement payment intent creation
  return { clientSecret: '' };
};

export const confirmPayment = async (clientSecret: string) => {
  // TODO: Implement payment confirmation
  return { success: true };
};