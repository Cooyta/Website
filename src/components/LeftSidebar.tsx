// src/components/LeftSidebar.tsx

import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";

export function LeftSidebar() {
  const { user } = useAuth();
  const location = useLocation();
  const isMobile = useIsMobile();

  const navContent = (
    <nav className="flex flex-col gap-4 p-4">
      <Link to="/feed" className={`hover:text-primary ${location.pathname === '/feed' ? 'text-primary font-semibold' : ''}`}>
        Feed
      </Link>

      <Link to="/explore" className={`hover:text-primary ${location.pathname === '/explore' ? 'text-primary font-semibold' : ''}`}>
        Explore
      </Link>

      <Link to="/categories" className={`hover:text-primary ${location.pathname === '/categories' ? 'text-primary font-semibold' : ''}`}>
        Categories
      </Link>

      <Link to="/wishlist" className={`hover:text-primary ${location.pathname === '/wishlist' ? 'text-primary font-semibold' : ''}`}>
        Wishlist
      </Link>

      <Link to="/cart" className={`hover:text-primary ${location.pathname === '/cart' ? 'text-primary font-semibold' : ''}`}>
        Cart
      </Link>

      {user ? (
        <Link to="/account" className={`hover:text-primary ${location.pathname === '/account' ? 'text-primary font-semibold' : ''}`}>
          Account
        </Link>
      ) : (
        <Link to="/login" className={`hover:text-primary ${location.pathname === '/login' ? 'text-primary font-semibold' : ''}`}>
          Login
        </Link>
      )}
    </nav>
  );

  if (isMobile) {
    return (
      <Sheet>
        <SheetTrigger asChild>
          {/* The trigger is in Header */}
        </SheetTrigger>
        <SheetContent side="left" className="w-60">
          {navContent}
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <aside className="w-60 bg-background border-r">
      {navContent}
    </aside>
  );
}
