import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Search, ShoppingCart, User, MessageCircle, Menu, Bell, Heart, Package, Settings, Store, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { useUser } from '@/contexts/UserContext';
import { useResolution } from '@/contexts/ResolutionContext';

export const MobileNavigation = () => {
  const location = useLocation();
  const { totalItems } = useCart();
  const { user } = useAuth();
  const { profile } = useUser();
  const { isMobile } = useResolution();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  // Determine profile URL - use username if available
  const profileUrl = profile?.username ? `/${profile.username}` : '/profile';

  // Only show on mobile
  if (!isMobile) return null;

  // Base tabs shown to all users
  const mainTabs = [
    { title: 'Home', url: '/', icon: Home },
    { title: 'Search', url: '/search', icon: Search },
    { title: 'Cart', url: '/cart', icon: ShoppingCart, badge: totalItems > 0 ? totalItems : undefined },
    // Conditionally show Messages or Login
    ...(user 
      ? [{ title: 'Messages', url: '/messages', icon: MessageCircle }]
      : []),
    { title: user ? 'Profile' : 'Login', url: user ? profileUrl : '/login', icon: User },
  ];

  // Menu items for logged-in users
  const authMenuItems = [
    { title: 'Feed', url: '/feed', icon: Home },
    { title: 'Explore', url: '/explore', icon: Search },
    { title: 'Sell', url: '/seller', icon: Store },
    { title: 'Wishlist', url: '/wishlist', icon: Heart },
    { title: 'Orders', url: '/orders', icon: Package },
    { title: 'Notifications', url: '/notifications', icon: Bell },
    { title: 'Community', url: '/forum', icon: Users },
    { title: 'Settings', url: '/settings', icon: Settings },
  ];

  // Menu items for logged-out users (public pages only)
  const publicMenuItems = [
    { title: 'Explore', url: '/explore', icon: Search },
    { title: 'Categories', url: '/categories', icon: Package },
    { title: 'Community', url: '/forum', icon: Users },
    { title: 'About', url: '/about', icon: Home },
    { title: 'Help', url: '/help', icon: Bell },
  ];

  const menuItems = user ? authMenuItems : publicMenuItems;

  return (
    <>
      {/* Bottom Tab Navigation */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border safe-area-inset-bottom">
        <div className="flex items-center justify-around h-16 px-2">
          {mainTabs.map((tab) => {
            const isActive = location.pathname === tab.url ||
                           (tab.url === '/profile' && location.pathname.startsWith('/profile')) ||
                           (tab.url === '/login' && location.pathname === '/login');

            return (
              <Link
                key={tab.title}
                to={tab.url}
                className="flex-1 flex flex-col items-center justify-center py-2 px-1 relative min-w-0"
              >
                <div className="relative">
                  <tab.icon className={`h-5 w-5 ${isActive ? 'text-primary' : 'text-muted-foreground'}`} />
                  {tab.badge && (
                    <Badge
                      className="absolute -top-2 -right-2 h-4 w-4 flex items-center justify-center p-0 text-[10px]"
                      variant="destructive"
                    >
                      {tab.badge > 9 ? '9+' : tab.badge}
                    </Badge>
                  )}
                </div>
                <span className={`text-[10px] mt-1 truncate ${isActive ? 'text-primary font-medium' : 'text-muted-foreground'}`}>
                  {tab.title}
                </span>
                {isActive && (
                  <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-6 h-0.5 bg-primary rounded-full" />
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
                className="flex-1 flex flex-col items-center justify-center py-2 px-1 h-auto min-w-0"
              >
                <Menu className="h-5 w-5 text-muted-foreground" />
                <span className="text-[10px] mt-1 text-muted-foreground">More</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="h-auto max-h-[60vh] rounded-t-xl">
              <div className="py-4">
                {/* Auth prompt for logged-out users */}
                {!user && (
                  <div className="mb-4 p-4 bg-muted rounded-lg text-center">
                    <p className="text-sm text-muted-foreground mb-2">
                      Sign in for the full experience
                    </p>
                    <Link
                      to="/login"
                      onClick={() => setIsMenuOpen(false)}
                      className="inline-flex items-center justify-center rounded-md text-sm font-medium bg-primary text-primary-foreground h-9 px-4"
                    >
                      Sign In
                    </Link>
                  </div>
                )}

                {/* Menu Grid */}
                <div className="grid grid-cols-4 gap-2">
                  {menuItems.map((item) => (
                    <Link
                      key={item.title}
                      to={item.url}
                      onClick={() => setIsMenuOpen(false)}
                      className="flex flex-col items-center justify-center p-3 rounded-lg hover:bg-muted transition-colors"
                    >
                      <item.icon className="h-6 w-6 text-muted-foreground mb-1" />
                      <span className="text-xs font-medium text-center">{item.title}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Spacer for fixed navigation - prevents content from being hidden */}
      <div className="h-16 lg:hidden" />
    </>
  );
};
