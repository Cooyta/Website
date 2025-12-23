import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Shield, Star, Award, CheckCircle, Crown, Leaf, Factory, Users, Heart, Sparkles, TrendingUp, Clock, Package } from 'lucide-react';

interface StarSellerMetrics {
  average_rating: number;
  total_orders: number;
  response_rate: number;
  on_time_delivery_rate: number;
}

interface SellerBadgeProps {
  sellerType: 'independent' | 'professional' | 'hybrid' | 'reseller';
  badges?: string[];
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  isStarSeller?: boolean;
  starSellerMetrics?: StarSellerMetrics | null;
}

export const SellerBadge = ({
  sellerType,
  badges = [],
  size = 'sm',
  className,
  isStarSeller = false,
  starSellerMetrics = null
}: SellerBadgeProps) => {
  const getSellerTypeConfig = () => {
    switch (sellerType) {
      case 'independent':
        return {
          label: 'Independent Artisan',
          icon: Heart,
          color: 'bg-purple-500',
          description: 'Handmade by skilled artisans'
        };
      case 'professional':
        return {
          label: 'Professional Brand',
          icon: Crown,
          color: 'bg-blue-500',
          description: 'Established professional manufacturer'
        };
      case 'hybrid':
        return {
          label: 'Hybrid Seller',
          icon: Factory,
          color: 'bg-green-500',
          description: 'Combines handmade and professional quality'
        };
      case 'reseller':
        return {
          label: 'Trusted Reseller',
          icon: Shield,
          color: 'bg-orange-500',
          description: 'Curated selection from trusted sources'
        };
      default:
        return {
          label: 'Seller',
          icon: Users,
          color: 'bg-gray-500',
          description: 'Verified seller'
        };
    }
  };

  const getBadgeConfig = (badge: string) => {
    switch (badge.toLowerCase()) {
      case 'eco-friendly':
        return { icon: Leaf, color: 'bg-green-600', label: 'Eco-Friendly' };
      case 'top-rated':
        return { icon: Star, color: 'bg-yellow-500', label: 'Top Rated' };
      case 'verified':
        return { icon: CheckCircle, color: 'bg-blue-600', label: 'Verified' };
      case 'premium':
        return { icon: Award, color: 'bg-purple-600', label: 'Premium' };
      case 'small-business':
        return { icon: Heart, color: 'bg-pink-500', label: 'Small Business' };
      default:
        return { icon: CheckCircle, color: 'bg-gray-500', label: badge };
    }
  };

  const sellerConfig = getSellerTypeConfig();
  const sizeClasses = {
    sm: 'text-xs px-2 py-1',
    md: 'text-sm px-3 py-1.5',
    lg: 'text-base px-4 py-2'
  };

  return (
    <TooltipProvider>
      <div className={`flex flex-wrap gap-2 ${className}`}>
        {/* Star Seller Badge - Featured prominently if earned */}
        {isStarSeller && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Badge
                className={`bg-gradient-to-r from-amber-500 to-yellow-400 text-white border-0 ${sizeClasses[size]} font-semibold shadow-md hover:shadow-lg transition-shadow cursor-help`}
              >
                <Sparkles className={`${size === 'sm' ? 'h-3 w-3' : size === 'md' ? 'h-4 w-4' : 'h-5 w-5'} mr-1`} />
                Star Seller
              </Badge>
            </TooltipTrigger>
            <TooltipContent className="w-64 p-3">
              <div className="space-y-2">
                <div className="flex items-center gap-2 font-semibold text-amber-600">
                  <Sparkles className="h-4 w-4" />
                  Star Seller Status
                </div>
                <p className="text-xs text-muted-foreground">
                  This seller consistently delivers exceptional service
                </p>
                {starSellerMetrics && (
                  <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t">
                    <div className="flex items-center gap-1 text-xs">
                      <Star className="h-3 w-3 text-yellow-500" />
                      <span>{starSellerMetrics.average_rating.toFixed(1)} rating</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs">
                      <Package className="h-3 w-3 text-blue-500" />
                      <span>{starSellerMetrics.total_orders}+ orders</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs">
                      <TrendingUp className="h-3 w-3 text-green-500" />
                      <span>{Math.round(starSellerMetrics.response_rate * 100)}% response</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs">
                      <Clock className="h-3 w-3 text-purple-500" />
                      <span>{Math.round(starSellerMetrics.on_time_delivery_rate * 100)}% on-time</span>
                    </div>
                  </div>
                )}
              </div>
            </TooltipContent>
          </Tooltip>
        )}

        {/* Main Seller Type Badge */}
        <Badge
          className={`${sellerConfig.color} text-white border-0 ${sizeClasses[size]} font-medium`}
          title={sellerConfig.description}
        >
          <sellerConfig.icon className={`${size === 'sm' ? 'h-3 w-3' : size === 'md' ? 'h-4 w-4' : 'h-5 w-5'} mr-1`} />
          {sellerConfig.label}
        </Badge>

        {/* Additional Badges */}
        {badges.map((badge, index) => {
          const badgeConfig = getBadgeConfig(badge);
          return (
            <Badge
              key={index}
              variant="secondary"
              className={`${sizeClasses[size]} font-medium`}
              title={`${badgeConfig.label} seller`}
            >
              <badgeConfig.icon className={`${size === 'sm' ? 'h-3 w-3' : size === 'md' ? 'h-4 w-4' : 'h-5 w-5'} mr-1`} />
              {badgeConfig.label}
            </Badge>
          );
        })}
      </div>
    </TooltipProvider>
  );
};

// Helper component for product cards
interface ProductSellerBadgesProps {
  sellerType: 'independent' | 'professional' | 'hybrid' | 'reseller';
  sellerRating?: number;
  isEcoFriendly?: boolean;
  isSmallBusiness?: boolean;
  isVerified?: boolean;
  isStarSeller?: boolean;
  starSellerMetrics?: StarSellerMetrics | null;
  className?: string;
}

export const ProductSellerBadges = ({
  sellerType,
  sellerRating,
  isEcoFriendly = false,
  isSmallBusiness = false,
  isVerified = false,
  isStarSeller = false,
  starSellerMetrics = null,
  className
}: ProductSellerBadgesProps) => {
  const badges: string[] = [];

  if (sellerRating && sellerRating >= 4.8) {
    badges.push('top-rated');
  }

  if (isEcoFriendly) {
    badges.push('eco-friendly');
  }

  if (isSmallBusiness) {
    badges.push('small-business');
  }

  if (isVerified) {
    badges.push('verified');
  }

  return (
    <SellerBadge
      sellerType={sellerType}
      badges={badges}
      size="sm"
      className={className}
      isStarSeller={isStarSeller}
      starSellerMetrics={starSellerMetrics}
    />
  );
};

// Standalone Star Seller badge for compact display
interface StarSellerBadgeProps {
  metrics?: StarSellerMetrics | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const StarSellerBadge = ({
  metrics = null,
  size = 'sm',
  className
}: StarSellerBadgeProps) => {
  const sizeClasses = {
    sm: 'text-xs px-2 py-1',
    md: 'text-sm px-3 py-1.5',
    lg: 'text-base px-4 py-2'
  };

  const iconSizes = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5'
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge
            className={`bg-gradient-to-r from-amber-500 to-yellow-400 text-white border-0 ${sizeClasses[size]} font-semibold shadow-md hover:shadow-lg transition-shadow cursor-help ${className}`}
          >
            <Sparkles className={`${iconSizes[size]} mr-1`} />
            Star Seller
          </Badge>
        </TooltipTrigger>
        <TooltipContent className="w-64 p-3">
          <div className="space-y-2">
            <div className="flex items-center gap-2 font-semibold text-amber-600">
              <Sparkles className="h-4 w-4" />
              Star Seller Status
            </div>
            <p className="text-xs text-muted-foreground">
              This seller consistently delivers exceptional service
            </p>
            {metrics && (
              <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t">
                <div className="flex items-center gap-1 text-xs">
                  <Star className="h-3 w-3 text-yellow-500" />
                  <span>{metrics.average_rating.toFixed(1)} rating</span>
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <Package className="h-3 w-3 text-blue-500" />
                  <span>{metrics.total_orders}+ orders</span>
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <TrendingUp className="h-3 w-3 text-green-500" />
                  <span>{Math.round(metrics.response_rate * 100)}% response</span>
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <Clock className="h-3 w-3 text-purple-500" />
                  <span>{Math.round(metrics.on_time_delivery_rate * 100)}% on-time</span>
                </div>
              </div>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};