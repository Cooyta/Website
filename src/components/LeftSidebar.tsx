// src/components/LeftSidebar.tsx
// Main navigation sidebar with conditional rendering for auth state

import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useUser } from "@/contexts/UserContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { 
  Plus, 
  MessageSquare, 
  Users, 
  TrendingUp, 
  Store, 
  Package, 
  Heart, 
  ShoppingCart, 
  User,
  Compass,
  Home,
  Bell,
  Settings,
  HelpCircle,
  LogIn
} from 'lucide-react';

export function LeftSidebar() {
  const { user } = useAuth();
  const { profile } = useUser();
  const location = useLocation();

  // Personalized categories (only for logged-in users)
  const personalizedCategories = [
    { name: "Art & Crafts", path: "art-crafts", icon: "🎨" },
    { name: "Electronics", path: "electronics", icon: "📱" },
    { name: "Home & Living", path: "home-living", icon: "🏠" },
    { name: "Fashion", path: "fashion", icon: "👕" },
  ];

  // Main navigation items (always visible)
  const publicNavItems = [
    { to: "/", label: "Home", icon: Home },
    { to: "/explore", label: "Explore", icon: Compass },
    { to: "/categories", label: "Categories", icon: Store },
  ];

  // Auth-only navigation items
  const authNavItems = [
    { to: "/feed", label: "Feed", icon: TrendingUp },
    { to: "/wishlist", label: "Wishlist", icon: Heart },
    { to: "/cart", label: "Cart", icon: ShoppingCart },
    { to: "/messages", label: "Messages", icon: MessageSquare },
    { to: "/notifications", label: "Notifications", icon: Bell },
    { to: "/services", label: "Services", icon: Package },
    { to: "/groups", label: "Groups", icon: Users },
  ];

  // Bottom navigation items
  const bottomItems = user 
    ? [
        { to: "/settings", label: "Settings", icon: Settings },
        { to: "/help", label: "Help", icon: HelpCircle },
      ]
    : [
        { to: "/help", label: "Help", icon: HelpCircle },
        { to: "/about", label: "About", icon: Store },
      ];

  const NavButton = ({ to, label, icon: Icon }: { to: string; label: string; icon: React.ComponentType<{ className?: string }> }) => (
    <Button
      asChild
      variant={location.pathname === to ? "default" : "ghost"}
      className="w-full justify-start h-10"
    >
      <Link to={to}>
        <Icon className="h-4 w-4 mr-3" />
        <span>{label}</span>
      </Link>
    </Button>
  );

  return (
    <div className="h-full flex flex-col bg-background">
      <ScrollArea className="flex-1 px-3 py-4">
        {/* Personalized Categories - Only for logged-in users */}
        {user && (
          <>
            <Card className="mb-4 border-none shadow-none bg-muted/50">
              <CardHeader className="pb-2 px-3 pt-3">
                <CardTitle className="text-sm font-medium">Your Categories</CardTitle>
              </CardHeader>
              <CardContent className="px-3 pb-3 pt-0">
                <div className="space-y-1">
                  {personalizedCategories.map((category) => (
                    <Link
                      key={category.path}
                      to={`/categories/${category.path}`}
                      className="flex items-center gap-2 text-sm py-1.5 px-2 rounded-md hover:bg-background transition-colors"
                    >
                      <span>{category.icon}</span>
                      <span className="truncate">{category.name}</span>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
            <Separator className="mb-4" />
          </>
        )}

        {/* Main Navigation */}
        <nav className="space-y-1">
          {publicNavItems.map((item) => (
            <NavButton key={item.to} {...item} />
          ))}

          {/* Auth-only items */}
          {user && (
            <>
              <Separator className="my-3" />
              {authNavItems.map((item) => (
                <NavButton key={item.to} {...item} />
              ))}
            </>
          )}

          {/* Account button for logged-in users */}
          {user && (
            <>
              <Separator className="my-3" />
              <Button
                asChild
                variant={location.pathname === '/account' || location.pathname === '/profile' ? "default" : "ghost"}
                className="w-full justify-start h-10"
              >
                <Link to="/profile">
                  <div className="h-5 w-5 mr-3 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium">
                    {profile?.display_name?.[0] || profile?.username?.[0] || "U"}
                  </div>
                  <span>Account</span>
                </Link>
              </Button>
            </>
          )}
        </nav>

        {/* Bottom items */}
        <div className="mt-auto pt-4">
          <Separator className="mb-4" />
          {bottomItems.map((item) => (
            <NavButton key={item.to} {...item} />
          ))}
        </div>
      </ScrollArea>

      {/* Quick Actions - Bottom */}
      <div className="p-3 border-t space-y-2">
        {user ? (
          <>
            <Button asChild variant="outline" size="sm" className="w-full justify-start">
              <Link to="/create-post">
                <Plus className="h-4 w-4 mr-2" />
                Create Post
              </Link>
            </Button>
            <Button asChild size="sm" className="w-full justify-start">
              <Link to="/create-product">
                <Package className="h-4 w-4 mr-2" />
                List Product
              </Link>
            </Button>
          </>
        ) : (
          <div className="text-center space-y-2">
            <p className="text-xs text-muted-foreground">
              Sign in for the full experience
            </p>
            <Button asChild size="sm" className="w-full">
              <Link to="/login">
                <LogIn className="h-4 w-4 mr-2" />
                Sign In
              </Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
