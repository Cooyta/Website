// src/components/LeftSidebar.tsx

import { Link } from "react-router-dom";
import { useSidebar } from "@/components/ui/sidebar/sidebar-context";
import { useAuth } from "@/contexts/AuthContext";

export function LeftSidebar() {
  const { isOpen, close } = useSidebar();
  const { user } = useAuth();

  return (
    <aside
      className={`fixed top-0 left-0 h-full w-64 bg-background border-r shadow-lg transform transition-transform duration-200 z-40
      ${isOpen ? "translate-x-0" : "-translate-x-full"}`}
    >
      <nav className="flex flex-col gap-4 p-4">

        <Link to="/feed" onClick={close} className="hover:text-primary">
          Feed
        </Link>

        <Link to="/explore" onClick={close} className="hover:text-primary">
          Explore
        </Link>

        <Link to="/categories" onClick={close} className="hover:text-primary">
          Categories
        </Link>

        <Link to="/wishlist" onClick={close} className="hover:text-primary">
          Wishlist
        </Link>

        <Link to="/cart" onClick={close} className="hover:text-primary">
          Cart
        </Link>

        {user ? (
          <Link to="/account" onClick={close} className="hover:text-primary">
            Account
          </Link>
        ) : (
          <Link to="/login" onClick={close} className="hover:text-primary">
            Login
          </Link>
        )}
      </nav>
    </aside>
  );
}
