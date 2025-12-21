// src/components/LeftSidebar.tsx

import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useUser } from "@/contexts/UserContext";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, MessageSquare, Users, TrendingUp, Store, Package, Heart, ShoppingCart } from 'lucide-react';

export function LeftSidebar() {
  const { user } = useAuth();
  const { profile } = useUser();
  const location = useLocation();
  const isMobile = useIsMobile();

  // Mock personalized categories - in production, this would come from user behavior analysis
  const personalizedCategories = [
    { name: "Art & Crafts", path: "art-crafts", icon: "🎨" },
    { name: "Electronics", path: "electronics", icon: "📱" },
    { name: "Home & Living", path: "home-living", icon: "🏠" },
    { name: "Fashion", path: "fashion", icon: "👕" },
  ];

  const navItems = [
    { to: "/feed", label: "Feed", icon: MessageSquare },
    { to: "/explore", label: "Explore", icon: TrendingUp },
    { to: "/categories", label: "Categories", icon: Store },
    { to: "/wishlist", label: "Wishlist", icon: Heart },
    { to: "/cart", label: "Cart", icon: ShoppingCart },
    { to: "/services", label: "Services", icon: Package },
    { to: "/groups", label: "Groups", icon: Users },
  ];

  const navContent = (
    <div className="flex flex-col h-full flex-1">
      {/* Personalized Categories - Top */}
      {user && (
        <Card className="mb-4">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Your Categories</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-2">
              {personalizedCategories.map((category) => (
                <Link
                  key={category.path}
                  to={`/categories/${category.path}`}
                  className="flex items-center gap-2 text-sm hover:text-primary transition-colors"
                >
                  <span>{category.icon}</span>
                  <span className="truncate">{category.name}</span>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Navigation */}
      <nav className="flex flex-col gap-1 mb-4">
        {navItems.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className={`flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent transition-colors ${
              location.pathname === to ? 'bg-accent text-primary font-semibold' : ''
            }`}
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
          </Link>
        ))}

        {user && (
          <Link
            to="/account"
            className={`flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent transition-colors ${
              location.pathname === '/account' ? 'bg-accent text-primary font-semibold' : ''
            }`}
          >
            <div className="h-4 w-4 rounded-full bg-muted flex items-center justify-center text-xs">
              {profile?.full_name?.[0] || profile?.username?.[0] || "U"}
            </div>
            <span>Account</span>
          </Link>
        )}
      </nav>

      {/* Quick Actions - Bottom */}
      <div className="mt-auto space-y-2">
        {user ? (
          <>
            <Button asChild variant="outline" size="sm" className="w-full justify-start">
              <Link to="/create-post">
                <Plus className="h-4 w-4 mr-2" />
                Create Post
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm" className="w-full justify-start">
              <Link to="/create-product">
                <Package className="h-4 w-4 mr-2" />
                List Product
              </Link>
            </Button>
          </>
        ) : (
          <Button asChild variant="default" size="sm" className="w-full">
            <Link to="/login">Sign In</Link>
          </Button>
        )}
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <Sheet>
        <SheetTrigger asChild>
          {/* The trigger is in Header */}
        </SheetTrigger>
        <SheetContent side="left" className="w-64 p-0">
          <div className="p-4 h-full">
            {navContent}
          </div>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <aside className="w-64 bg-background border-r p-4 flex flex-col h-full overflow-y-auto">
      {navContent}
    </aside>
  );
}
