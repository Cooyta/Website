// Stripe configuration and utilities
import { loadStripe } from '@stripe/stripe-js';

// Initialize Stripe with publishable key
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '');

export { stripePromise };

// Utility functions for payment processing
export const createPaymentIntent = async (amount: number, currency = 'usd') => {
  // This would typically call your backend API
  // For now, we'll simulate the response
  const response = await fetch('/api/create-payment-intent', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ amount, currency }),
  });

  if (!response.ok) {
    throw new Error('Failed to create payment intent');
  }

  return response.json();
};

export const confirmPayment = async (clientSecret: string, paymentMethod: string | unknown) => {
  const stripe = await stripePromise;
  if (!stripe) throw new Error('Stripe not loaded');

  return stripe.confirmCardPayment(clientSecret, {
    payment_method: paymentMethod,
  });
};