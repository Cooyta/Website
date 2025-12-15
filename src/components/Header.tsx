// src/components/Header.tsx

import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useUser } from "@/contexts/UserContext";
import { useSidebar } from "@/components/ui/sidebar/sidebar-context";

export function Header() {
  const { user } = useAuth();
  const { profile } = useUser();
  const { toggle } = useSidebar();

  return (
    <header className="w-full h-16 flex items-center justify-between px-4 border-b bg-background">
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
        <Link to="/explore" className="hover:text-primary transition">
          Explore
        </Link>

        <Link to="/categories" className="hover:text-primary transition">
          Categories
        </Link>

        <Link to="/cart" className="hover:text-primary transition">
          Cart
        </Link>

        {user ? (
          <Link to="/account" className="hover:text-primary transition">
            {profile?.username ?? "Account"}
          </Link>
        ) : (
          <Link to="/login" className="hover:text-primary transition">
            Login
          </Link>
        )}
      </div>
    </header>
  );
}
