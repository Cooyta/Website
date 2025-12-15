import { Badge } from '@/components/ui/badge';
import { Shield, Star, Award, CheckCircle, Crown, Leaf, Factory, Users, Heart } from 'lucide-react';

interface SellerBadgeProps {
  sellerType: 'independent' | 'professional' | 'hybrid' | 'reseller';
  badges?: string[];
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const SellerBadge = ({
  sellerType,
  badges = [],
  size = 'sm',
  className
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
    <div className={`flex flex-wrap gap-2 ${className}`}>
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
  );
};

// Helper component for product cards
interface ProductSellerBadgesProps {
  sellerType: 'independent' | 'professional' | 'hybrid' | 'reseller';
  sellerRating?: number;
  isEcoFriendly?: boolean;
  isSmallBusiness?: boolean;
  isVerified?: boolean;
  className?: string;
}

export const ProductSellerBadges = ({
  sellerType,
  sellerRating,
  isEcoFriendly = false,
  isSmallBusiness = false,
  isVerified = false,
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
    />
  );
};