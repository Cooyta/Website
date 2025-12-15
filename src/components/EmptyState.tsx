import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Package, Search, RefreshCw, Home } from 'lucide-react';
import { Link } from 'react-router-dom';

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: React.ComponentType<{ className?: string }>;
  action?: {
    label: string;
    href?: string;
    onClick?: () => void;
  };
  secondaryAction?: {
    label: string;
    href?: string;
    onClick?: () => void;
  };
  variant?: 'default' | 'search' | 'error' | 'wishlist';
}

export const EmptyState = ({
  title,
  description,
  icon: Icon = Package,
  action,
  secondaryAction,
  variant = 'default'
}: EmptyStateProps) => {
  const getDefaultContent = () => {
    switch (variant) {
      case 'search':
        return {
          title: title || 'No products found',
          description: description || 'Try adjusting your search criteria or browse our categories.',
          icon: Search,
          action: action || { label: 'Browse All Products', href: '/explore' }
        };
      case 'error':
        return {
          title: title || 'Something went wrong',
          description: description || 'We encountered an error while loading the content.',
          icon: RefreshCw,
          action: action || { label: 'Try Again', onClick: () => window.location.reload() }
        };
      case 'wishlist':
        return {
          title: title || 'Your wishlist is empty',
          description: description || 'Save items you love to find them easily later.',
          icon: Package,
          action: action || { label: 'Start Shopping', href: '/explore' }
        };
      default:
        return {
          title: title || 'No items found',
          description: description || 'There are no items to display at the moment.',
          icon: Icon,
          action: action || { label: 'Go Home', href: '/' }
        };
    }
  };

  const content = getDefaultContent();

  return (
    <Card className="p-8 sm:p-12 text-center max-w-md mx-auto">
      <div className="flex flex-col items-center space-y-4">
        <div className="rounded-full bg-muted p-4">
          <content.icon className="h-8 w-8 text-muted-foreground" />
        </div>

        <div className="space-y-2">
          <h3 className="text-lg font-semibold">{content.title}</h3>
          <p className="text-sm text-muted-foreground max-w-sm">
            {content.description}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xs">
          {content.action && (
            <Button
              asChild={!!content.action.href}
              onClick={content.action.onClick}
              className="flex-1"
            >
              {content.action.href ? (
                <Link to={content.action.href}>
                  {content.action.label}
                </Link>
              ) : (
                content.action.label
              )}
            </Button>
          )}

          {secondaryAction && (
            <Button
              variant="outline"
              asChild={!!secondaryAction.href}
              onClick={secondaryAction.onClick}
              className="flex-1"
            >
              {secondaryAction.href ? (
                <Link to={secondaryAction.href}>
                  {secondaryAction.label}
                </Link>
              ) : (
                secondaryAction.label
              )}
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
};