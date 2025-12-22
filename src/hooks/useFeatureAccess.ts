import { useSubscription } from '@/contexts/SubscriptionContext';

export const useFeatureAccess = () => {
  const { checkFeatureAccess, getPlanLimits, currentSubscription } = useSubscription();

  const canCreateProduct = () => {
    if (!currentSubscription) {
      // Free plan allows up to 50 products
      return true; // We'll check the count in the component
    }

    // Pro and Enterprise allow unlimited
    return currentSubscription.plan.name !== 'free' || checkFeatureAccess('unlimited_products');
  };

  const getMaxProducts = () => {
    return getPlanLimits().maxProducts;
  };

  const canAccessAnalytics = () => {
    return checkFeatureAccess('analytics_dashboard') || checkFeatureAccess('advanced_analytics') || checkFeatureAccess('enterprise_analytics');
  };

  const canAccessAPI = () => {
    return checkFeatureAccess('api_access');
  };

  const canUseCustomDomain = () => {
    return checkFeatureAccess('custom_domain');
  };

  const getStorageLimit = () => {
    return getPlanLimits().storageGb;
  };

  const getAnalyticsLevel = () => {
    return getPlanLimits().analyticsLevel;
  };

  const canCreateAuction = () => {
    // All plans can create auctions, but Pro/Enterprise get better features
    return true;
  };

  const canCreateService = () => {
    // All plans can create services
    return true;
  };

  return {
    canCreateProduct,
    getMaxProducts,
    canAccessAnalytics,
    canAccessAPI,
    canUseCustomDomain,
    getStorageLimit,
    getAnalyticsLevel,
    canCreateAuction,
    canCreateService,
    checkFeatureAccess,
    currentSubscription
  };
};