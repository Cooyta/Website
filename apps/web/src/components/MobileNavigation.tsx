import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Search, ShoppingCart, User, MessageCircle, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { useResolution } from '@/contexts/ResolutionContext';

export const MobileNavigation = () => {
  const location = useLocation();
  const { totalItems } = useCart();
  const { user } = useAuth();
  const { isMobile } = useResolution();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Only show on mobile
  if (!isMobile) return null;

  const mainTabs = [
    { title: 'Home', url: '/', icon: Home },
    { title: 'Search', url: '/search', icon: Search },
    { title: 'Cart', url: '/cart', icon: ShoppingCart, badge: totalItems > 0 ? totalItems : undefined },
    { title: 'Messages', url: '/messages', icon: MessageCircle },
    { title: 'Profile', url: user ? '/profile' : '/auth', icon: User },
  ];

  const menuItems = [
    { title: 'Feed', url: '/feed', icon: Home },
    { title: 'Explore', url: '/explore', icon: Search },
    { title: 'Sell', url: '/seller', icon: ShoppingCart },
    { title: 'Wishlist', url: '/wishlist', icon: MessageCircle },
    { title: 'Orders', url: '/order-tracking-and-history', icon: User },
    { title: 'Community', url: '/community-forum', icon: MessageCircle },
    { title: 'Settings', url: '/profile', icon: User },
  ];

  return (
    <>
      {/* Bottom Tab Navigation */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border">
        <div className="flex items-center justify-around h-16 px-2">
          {mainTabs.map((tab) => {
            const isActive = location.pathname === tab.url ||
                           (tab.url === '/profile' && location.pathname.startsWith('/profile')) ||
                           (tab.url === '/auth' && !user && location.pathname === '/auth');

            return (
              <Link
                key={tab.title}
                to={tab.url}
                className="flex-1 flex flex-col items-center justify-center py-2 px-1 relative"
              >
                <div className="relative">
                  <tab.icon className={`h-6 w-6 ${isActive ? 'text-primary' : 'text-muted-foreground'}`} />
                  {tab.badge && (
                    <Badge
                      className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs"
                      variant="destructive"
                    >
                      {tab.badge}
                    </Badge>
                  )}
                </div>
                <span className={`text-xs mt-1 ${isActive ? 'text-primary font-medium' : 'text-muted-foreground'}`}>
                  {tab.title}
                </span>
                {isActive && (
                  <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-8 h-0.5 bg-primary rounded-full" />
                )}
              </Link>
            );
          })}

          {/* Menu Button */}
          <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="flex-1 flex flex-col items-center justify-center py-2 px-1 h-auto"
              >
                <Menu className="h-6 w-6 text-muted-foreground" />
                <span className="text-xs mt-1 text-muted-foreground">More</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="h-[60vh]">
              <div className="grid grid-cols-2 gap-4 py-4">
                {menuItems.map((item) => (
                  <Link
                    key={item.title}
                    to={item.url}
                    onClick={() => setIsMenuOpen(false)}
                    className="flex flex-col items-center justify-center p-4 rounded-lg hover:bg-muted transition-colors"
                  >
                    <item.icon className="h-8 w-8 text-muted-foreground mb-2" />
                    <span className="text-sm font-medium">{item.title}</span>
                  </Link>
                ))}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Add padding to body to account for fixed navigation */}
      <style jsx global>{`
        body {
          padding-bottom: 4rem;
        }
      `}</style>
    </>
  );
};