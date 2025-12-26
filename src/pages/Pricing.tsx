import React, { useState } from 'react';
import { Check, Star, Zap, Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useSubscription } from '@/contexts/SubscriptionContext';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

const Pricing = () => {
  const { plans, currentSubscription, subscribeToPlan, loading } = useSubscription();
  const { user } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [subscribing, setSubscribing] = useState(false);

  const handleSubscribe = async (planId: string) => {
    if (!user) {
      toast.error('Please log in to subscribe');
      return;
    }

    setSelectedPlan(planId);
    setSubscribing(true);

    try {
      const { error } = await subscribeToPlan(planId);
      if (error) {
        toast.error('Failed to subscribe. Please try again.');
      } else {
        toast.success('Successfully subscribed!');
      }
    } catch (err) {
      toast.error('An error occurred. Please try again.');
    } finally {
      setSubscribing(false);
      setSelectedPlan(null);
    }
  };

  const getPlanIcon = (planName: string) => {
    switch (planName) {
      case 'free':
        return <Star className="h-6 w-6 text-gray-500" />;
      case 'pro':
        return <Zap className="h-6 w-6 text-blue-500" />;
      case 'enterprise':
        return <Crown className="h-6 w-6 text-purple-500" />;
      default:
        return <Star className="h-6 w-6" />;
    }
  };

  const getPlanColor = (planName: string) => {
    switch (planName) {
      case 'free':
        return 'border-gray-200';
      case 'pro':
        return 'border-blue-200 bg-blue-50';
      case 'enterprise':
        return 'border-purple-200 bg-purple-50';
      default:
        return 'border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8">
      <header className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Choose Your Plan</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Start free and upgrade as your business grows. All plans include our core marketplace features.
        </p>
      </header>

      {currentSubscription && (
        <div className="mb-8 text-center">
          <Badge variant="secondary" className="px-4 py-2 text-sm">
            Current Plan: {currentSubscription.plan.display_name}
            {currentSubscription.status === 'active' && (
              <span className="ml-2 text-green-600">✓ Active</span>
            )}
          </Badge>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto" role="tablist" aria-label="Subscription plans">
        {plans.map((plan) => (
          <Card
            key={plan.id}
            className={`relative ${getPlanColor(plan.name)} ${
              currentSubscription?.plan_id === plan.id ? 'ring-2 ring-primary' : ''
            }`}
            role="tabpanel"
            aria-labelledby={`plan-${plan.id}-title`}
            aria-describedby={`plan-${plan.id}-description`}
          >
            {plan.name === 'pro' && (
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <Badge className="bg-blue-500 hover:bg-blue-600">Most Popular</Badge>
              </div>
            )}

            <CardHeader className="text-center">
              <div className="flex items-center justify-center mb-4" aria-hidden="true">
                {getPlanIcon(plan.name)}
              </div>
              <CardTitle id={`plan-${plan.id}-title`} className="text-2xl">{plan.display_name}</CardTitle>
              <CardDescription id={`plan-${plan.id}-description`} className="text-base">{plan.description}</CardDescription>
              <div className="mt-4">
                <span className="text-4xl font-bold">
                  {plan.price_monthly === 0 ? 'Free' : `$${plan.price_monthly}`}
                </span>
                {plan.price_monthly > 0 && (
                  <span className="text-muted-foreground">/month</span>
                )}
                {plan.price_yearly > 0 && (
                  <div className="text-sm text-muted-foreground mt-1">
                    or ${plan.price_yearly}/year (save ${plan.price_monthly * 12 - plan.price_yearly})
                  </div>
                )}
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Check className="h-5 w-5 text-green-500 flex-shrink-0" />
                  <span>{plan.max_products ? `${plan.max_products} products` : 'Unlimited products'}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="h-5 w-5 text-green-500 flex-shrink-0" />
                  <span>{plan.max_storage_gb}GB storage</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="h-5 w-5 text-green-500 flex-shrink-0" />
                  <span>{plan.analytics_level} analytics</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Check className="h-5 w-5 text-green-500 flex-shrink-0" />
                  <span>{plan.support_level} support</span>
                </div>
                {plan.api_access && (
                  <div className="flex items-center space-x-3">
                    <Check className="h-5 w-5 text-green-500 flex-shrink-0" />
                    <span>API access</span>
                  </div>
                )}
                {plan.custom_domain && (
                  <div className="flex items-center space-x-3">
                    <Check className="h-5 w-5 text-green-500 flex-shrink-0" />
                    <span>Custom domain</span>
                  </div>
                )}
                {plan.team_accounts && plan.team_accounts > 1 && (
                  <div className="flex items-center space-x-3">
                    <Check className="h-5 w-5 text-green-500 flex-shrink-0" />
                    <span>{plan.team_accounts} team accounts</span>
                  </div>
                )}
              </div>
            </CardContent>

            <CardFooter>
              <Button
                className="w-full"
                variant={plan.name === 'pro' ? 'default' : 'outline'}
                onClick={() => handleSubscribe(plan.id)}
                disabled={
                  subscribing ||
                  (currentSubscription?.plan_id === plan.id && currentSubscription.status === 'active')
                }
              >
                {currentSubscription?.plan_id === plan.id && currentSubscription.status === 'active'
                  ? 'Current Plan'
                  : subscribing && selectedPlan === plan.id
                  ? 'Subscribing...'
                  : plan.price_monthly === 0
                  ? 'Get Started'
                  : 'Subscribe'
                }
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      <section className="mt-16" aria-labelledby="faq-heading">
        <h2 id="faq-heading" className="text-2xl font-bold mb-4 text-center">Frequently Asked Questions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto text-left">
          <div>
            <h3 className="font-semibold mb-2">Can I change plans anytime?</h3>
            <p className="text-muted-foreground">Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately.</p>
          </div>
          <div>
            <h3 className="font-semibold mb-2">What payment methods do you accept?</h3>
            <p className="text-muted-foreground">We accept all major credit cards, PayPal, and bank transfers for Enterprise plans.</p>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Is there a free trial?</h3>
            <p className="text-muted-foreground">Yes! Start with our Free plan to explore all features. Upgrade anytime without losing your data.</p>
          </div>
          <div>
            <h3 className="font-semibold mb-2">What happens to my data if I cancel?</h3>
            <p className="text-muted-foreground">Your data is preserved for 30 days after cancellation. You can reactivate your account anytime.</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Pricing;