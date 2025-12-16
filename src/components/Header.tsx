// src/components/Header.tsx

import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useUser } from "@/contexts/UserContext";
import { useSidebar } from "@/components/ui/sidebar";

export function Header() {
  const { user } = useAuth();
  const { profile } = useUser();
  const { toggle } = useSidebar();
  const location = useLocation();

  return (
    <header className="sticky top-0 z-50 w-full h-16 flex items-center justify-between px-4 border-b bg-background">
      {/* LEFT SIDE */}
      <div className="flex items-center gap-4">
        <button
          onClick={toggle}
          className="p-2 rounded hover:bg-muted transition"
        >
          ☰
        </button>

        <Link to="/" className="font-bold text-xl">
          FINDORA
        </Link>
      </div>

      {/* RIGHT SIDE */}
      <div className="flex items-center gap-4">
        <Link to="/explore" className={`hover:text-primary transition ${location.pathname === '/explore' ? 'text-primary font-semibold' : ''}`}>
          Explore
        </Link>

        <Link to="/categories" className={`hover:text-primary transition ${location.pathname === '/categories' ? 'text-primary font-semibold' : ''}`}>
          Categories
        </Link>

        <Link to="/cart" className={`hover:text-primary transition ${location.pathname === '/cart' ? 'text-primary font-semibold' : ''}`}>
          Cart
        </Link>

        {user ? (
          <Link to="/account" className={`hover:text-primary transition ${location.pathname === '/account' ? 'text-primary font-semibold' : ''}`}>
            {profile?.username ?? "Account"}
          </Link>
        ) : (
          <Link to="/login" className={`hover:text-primary transition ${location.pathname === '/login' ? 'text-primary font-semibold' : ''}`}>
            Login
          </Link>
        )}
      </div>
    </header>
  );
}
