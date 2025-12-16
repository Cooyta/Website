// src/components/LeftSidebar.tsx

import { Link, useLocation } from "react-router-dom";
import { useSidebar } from "@/components/ui/sidebar";
import { useAuth } from "@/contexts/AuthContext";

export function LeftSidebar() {
  const { isOpen, close } = useSidebar();
  const { user } = useAuth();
  const location = useLocation();

  return (
    <aside
      className={`hidden md:block fixed top-16 left-0 h-[calc(100vh-4rem)] w-60 bg-background border-r shadow-lg transform transition-transform duration-200 z-40
      ${isOpen ? "translate-x-0" : "-translate-x-full"} md:relative md:translate-x-0 md:top-auto md:h-full md:shadow-none md:border-0 md:z-auto`}
    >
      <nav className="flex flex-col gap-4 p-4">

        <Link to="/feed" onClick={close} className={`hover:text-primary ${location.pathname === '/feed' ? 'text-primary font-semibold' : ''}`}>
          Feed
        </Link>

        <Link to="/explore" onClick={close} className={`hover:text-primary ${location.pathname === '/explore' ? 'text-primary font-semibold' : ''}`}>
          Explore
        </Link>

        <Link to="/categories" onClick={close} className={`hover:text-primary ${location.pathname === '/categories' ? 'text-primary font-semibold' : ''}`}>
          Categories
        </Link>

        <Link to="/wishlist" onClick={close} className={`hover:text-primary ${location.pathname === '/wishlist' ? 'text-primary font-semibold' : ''}`}>
          Wishlist
        </Link>

        <Link to="/cart" onClick={close} className={`hover:text-primary ${location.pathname === '/cart' ? 'text-primary font-semibold' : ''}`}>
          Cart
        </Link>

        {user ? (
          <Link to="/account" onClick={close} className={`hover:text-primary ${location.pathname === '/account' ? 'text-primary font-semibold' : ''}`}>
            Account
          </Link>
        ) : (
          <Link to="/login" onClick={close} className={`hover:text-primary ${location.pathname === '/login' ? 'text-primary font-semibold' : ''}`}>
            Login
          </Link>
        )}
      </nav>
    </aside>
  );
}
