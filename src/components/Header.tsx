// src/components/Header.tsx

import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useUser } from "@/contexts/UserContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useState } from "react";
import { Search, ShoppingCart, User, Sun, Moon, Monitor, ChevronDown, Mic, Image as ImageIcon, Type } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CurrencySwitcher } from "@/components/CurrencySwitcher";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/contexts/CartContext";

type SearchType = 'text' | 'image' | 'voice';

interface CartItem {
  quantity: number;
  [key: string]: unknown;
}

export function Header() {
  const { user, signOut } = useAuth();
  const { profile, loading: profileLoading } = useUser();
  const { theme, setTheme } = useTheme();
  const { items: cartItems } = useCart();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchType, setSearchType] = useState<SearchType>('text');

  const cartItemCount = cartItems?.reduce((sum: number, item: { quantity: number }) => sum + item.quantity, 0) || 0;

  const getThemeIcon = () => {
    switch (theme) {
      case "light": return <Sun className="h-4 w-4" />;
      case "dark": return <Moon className="h-4 w-4" />;
      default: return <Monitor className="h-4 w-4" />;
    }
  };

  const getSearchTypeIcon = () => {
    switch (searchType) {
      case 'text': return <Type className="h-4 w-4" />;
      case 'image': return <ImageIcon className="h-4 w-4" />;
      case 'voice': return <Mic className="h-4 w-4" />;
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}&type=${searchType}`);
    }
  };

  return (
    <header
      className="h-16 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60"
      role="banner"
      aria-label="Site header"
    >
      <div className="flex items-center justify-between h-full px-6">

        {/* FAR LEFT - BOR Logo */}
        <div className="flex items-center">
          <Link
            to="/"
            className="font-bold text-2xl hover:text-primary transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-sm px-1"
            aria-label="BOR homepage"
          >
            BOR
          </Link>
        </div>

        {/* CENTER - Enhanced Search with Type Selector */}
        <div className="flex-1 max-w-2xl mx-8">
          <form
            onSubmit={handleSearch}
            className="flex"
            role="search"
            aria-label="Site search"
          >
            {/* Search Type Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-r-none border-r-0 px-3 h-10"
                  aria-label={`Current search type: ${searchType}. Click to change search type`}
                  aria-haspopup="menu"
                  aria-expanded="false"
                >
                  {getSearchTypeIcon()}
                  <ChevronDown className="ml-1 h-3 w-3" aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" role="menu" aria-label="Search type options">
                <DropdownMenuLabel>Search Type</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => setSearchType('text')}
                  role="menuitem"
                  aria-selected={searchType === 'text'}
                >
                  <Type className="mr-2 h-4 w-4" aria-hidden="true" />
                  Text Search
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setSearchType('image')}
                  role="menuitem"
                  aria-selected={searchType === 'image'}
                >
                  <ImageIcon className="mr-2 h-4 w-4" aria-hidden="true" />
                  Image Search
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setSearchType('voice')}
                  role="menuitem"
                  aria-selected={searchType === 'voice'}
                >
                  <Mic className="mr-2 h-4 w-4" aria-hidden="true" />
                  Voice Search
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Search Input */}
            <div className="relative flex-1">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="text"
                placeholder={`Search by ${searchType}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 rounded-l-none h-10"
                aria-label={`Search input for ${searchType} search`}
                aria-describedby="search-help"
              />
              <span id="search-help" className="sr-only">
                Press Enter to search or use the dropdown to change search type
              </span>
            </div>
          </form>
        </div>

        {/* RIGHT SIDE - Cart + Currency + Theme + Language + User/Auth (far right) */}
        <nav className="flex items-center gap-2" role="navigation" aria-label="User actions">
          {/* Cart */}
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="relative"
            aria-label={`Shopping cart${cartItemCount > 0 ? ` with ${cartItemCount} items` : ', empty'}`}
          >
            <Link to="/cart">
              <ShoppingCart className="h-4 w-4" aria-hidden="true" />
              {cartItemCount > 0 && (
                <Badge
                  variant="destructive"
                  className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-xs"
                  aria-label={`${cartItemCount} items in cart`}
                >
                  {cartItemCount}
                </Badge>
              )}
            </Link>
          </Button>

          {/* Enhanced Currency Switcher */}
          <CurrencySwitcher />

          {/* Theme Switcher */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="w-9 px-0"
                aria-label={`Current theme: ${theme}. Click to change theme`}
                aria-haspopup="menu"
                aria-expanded="false"
              >
                {getThemeIcon()}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" role="menu" aria-label="Theme options">
              <DropdownMenuLabel>Theme</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => setTheme("light")}
                role="menuitem"
                aria-selected={theme === "light"}
              >
                <Sun className="mr-2 h-4 w-4" aria-hidden="true" />
                Light
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setTheme("dark")}
                role="menuitem"
                aria-selected={theme === "dark"}
              >
                <Moon className="mr-2 h-4 w-4" aria-hidden="true" />
                Dark
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setTheme("system")}
                role="menuitem"
                aria-selected={theme === "system"}
              >
                <Monitor className="mr-2 h-4 w-4" aria-hidden="true" />
                System
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Language Switcher */}
          <LanguageSwitcher />

          {/* User Authentication / Avatar (FAR RIGHT) */}
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-9 w-9 rounded-full ml-2">
                  <Avatar className="h-9 w-9">
                    <AvatarImage src={profile?.avatar_url || user.user_metadata?.avatar_url || user.user_metadata?.picture || undefined} alt={profile?.full_name || profile?.display_name || user.user_metadata?.full_name || user.user_metadata?.name || "User"} />
                    <AvatarFallback>
                      {(profile?.full_name || profile?.display_name || user.user_metadata?.full_name || user.user_metadata?.name || profile?.username || "U")[0]}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {profileLoading ? 'Loading...' : (profile?.full_name || profile?.display_name || user.user_metadata?.full_name || user.user_metadata?.name || profile?.username || "User")}
                    </p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/profile">Profile</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/settings">Settings</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/notifications">Notifications</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/orders">My Orders</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/seller/dashboard">Seller Dashboard</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={signOut}>
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link to="/login" className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-3 ml-2">
              <User className="h-4 w-4" />
              Login
            </Link>
          )}

        </nav>
      </div>
    </header>
  );
}