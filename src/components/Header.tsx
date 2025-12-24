// src/components/Header.tsx
// Enterprise header with search, notifications, and user menu

import { Link, useNavigate } from "react-router-dom"
import { useAuth } from "@/contexts/AuthContext"
import { useUser } from "@/contexts/UserContext"
import { useTheme } from "@/contexts/ThemeContext"
import { useCart } from "@/contexts/CartContext"
import { useNotifications } from "@/contexts/NotificationsContext"
import { useState, useEffect, useRef } from "react"
import { 
  Search, 
  ShoppingCart, 
  User, 
  Sun, 
  Moon, 
  Monitor, 
  Mic, 
  Camera,
  Bell,
  X,
  Check,
  Clock
} from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { CurrencySwitcher } from "@/components/CurrencySwitcher"
import { LanguageSwitcher } from "@/components/LanguageSwitcher"
import { cn } from "@/lib/utils"

export function Header() {
  const { user, signOut } = useAuth()
  const { profile } = useUser()
  const { theme, setTheme } = useTheme()
  const { items: cartItems } = useCart()
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications()
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState("")
  const [isSearchFocused, setIsSearchFocused] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)

  const cartItemCount = cartItems?.reduce((sum: number, item: { quantity: number }) => sum + item.quantity, 0) || 0

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`)
      setSearchQuery("")
      searchInputRef.current?.blur()
    }
  }

  const handleVoiceSearch = () => {
    // TODO: Implement voice search
    alert("Voice search coming soon!")
  }

  const handleImageSearch = () => {
    // TODO: Implement image search
    alert("Image search coming soon!")
  }

  const formatTimeAgo = (date: string) => {
    const now = new Date()
    const then = new Date(date)
    const diff = now.getTime() - then.getTime()
    const mins = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (mins < 1) return 'Just now'
    if (mins < 60) return `${mins}m ago`
    if (hours < 24) return `${hours}h ago`
    if (days < 7) return `${days}d ago`
    return then.toLocaleDateString()
  }

  return (
    <header
      className="h-14 sm:h-16 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60"
      role="banner"
      aria-label="Site header"
    >
      <div className="flex items-center justify-between h-full px-4 sm:px-6 gap-2 sm:gap-4">

        {/* LEFT - Logo */}
        <div className="flex items-center shrink-0">
          <Link
            to="/"
            className="font-bold text-xl sm:text-2xl hover:text-primary transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-sm"
            aria-label="BOR homepage"
          >
            BOR
          </Link>
        </div>

        {/* CENTER - Search Bar (Redesigned) */}
        <div className="flex-1 max-w-xl lg:max-w-2xl">
          <form
            onSubmit={handleSearch}
            className="relative"
            role="search"
            aria-label="Site search"
          >
            {/* Search Input with animated border on focus */}
            <div className={cn(
              "relative flex items-center rounded-full border-2 transition-all duration-300",
              isSearchFocused 
                ? "border-primary shadow-[0_0_0_3px_hsl(var(--primary)/0.1)]" 
                : "border-input hover:border-muted-foreground/50"
            )}>
              <Search
                className="absolute left-4 h-4 w-4 text-muted-foreground pointer-events-none"
                aria-hidden="true"
              />
              <Input
                ref={searchInputRef}
                type="text"
                placeholder="Search products, sellers, and more..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
                className="h-10 pl-11 pr-24 rounded-full border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
                aria-label="Search"
              />
              
              {/* Right side icons */}
              <div className="absolute right-2 flex items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 rounded-full text-muted-foreground hover:text-foreground"
                  onClick={handleVoiceSearch}
                  aria-label="Voice search"
                >
                  <Mic className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 rounded-full text-muted-foreground hover:text-foreground"
                  onClick={handleImageSearch}
                  aria-label="Image search"
                >
                  <Camera className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </form>
        </div>

        {/* RIGHT - Actions */}
        <nav className="flex items-center gap-1 sm:gap-2 shrink-0" role="navigation" aria-label="User actions">
          {/* Cart */}
          <Button
            variant="ghost"
            size="icon"
            asChild
            className="relative h-9 w-9"
            aria-label={`Cart${cartItemCount > 0 ? ` (${cartItemCount} items)` : ''}`}
          >
            <Link to="/cart">
              <ShoppingCart className="h-5 w-5" aria-hidden="true" />
              {cartItemCount > 0 && (
                <Badge
                  variant="destructive"
                  className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs"
                >
                  {cartItemCount > 9 ? '9+' : cartItemCount}
                </Badge>
              )}
            </Link>
          </Button>

          {/* Currency Switcher - Hidden on mobile */}
          <div className="hidden sm:block">
            <CurrencySwitcher />
          </div>

          {/* Theme Switcher - Hidden on mobile */}
          <div className="hidden md:block">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-9 w-9">
                  {theme === 'light' && <Sun className="h-5 w-5" />}
                  {theme === 'dark' && <Moon className="h-5 w-5" />}
                  {theme === 'system' && <Monitor className="h-5 w-5" />}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setTheme("light")}>
                  <Sun className="mr-2 h-4 w-4" /> Light
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("dark")}>
                  <Moon className="mr-2 h-4 w-4" /> Dark
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("system")}>
                  <Monitor className="mr-2 h-4 w-4" /> System
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Language Switcher - Hidden on mobile */}
          <div className="hidden lg:block">
            <LanguageSwitcher />
          </div>

          {/* Notifications - Only for logged-in users */}
          {user && (
            <Popover>
              <PopoverTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="relative h-9 w-9"
                  aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
                >
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <Badge
                      variant="destructive"
                      className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs"
                    >
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </Badge>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80 p-0" align="end">
                <div className="flex items-center justify-between p-3 border-b">
                  <h4 className="font-semibold">Notifications</h4>
                  {unreadCount > 0 && (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-7 text-xs"
                      onClick={() => markAllAsRead()}
                    >
                      <Check className="h-3 w-3 mr-1" />
                      Mark all read
                    </Button>
                  )}
                </div>
                <ScrollArea className="h-80">
                  {notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
                      <Bell className="h-8 w-8 mb-2 opacity-30" />
                      <p className="text-sm">No notifications</p>
                    </div>
                  ) : (
                    <div className="divide-y">
                      {notifications.slice(0, 10).map((notification) => (
                        <div
                          key={notification.id}
                          className={cn(
                            "p-3 hover:bg-muted/50 cursor-pointer transition-colors",
                            !notification.read_at && "bg-primary/5"
                          )}
                          onClick={() => {
                            if (!notification.read_at) {
                              markAsRead(notification.id)
                            }
                            if (notification.link) {
                              navigate(notification.link)
                            }
                          }}
                        >
                          <p className="text-sm font-medium line-clamp-1">
                            {notification.title}
                          </p>
                          {notification.description && (
                            <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                              {notification.description}
                            </p>
                          )}
                          <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatTimeAgo(notification.created_at)}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>
                <div className="p-2 border-t">
                  <Button variant="ghost" size="sm" className="w-full" asChild>
                    <Link to="/notifications">View all notifications</Link>
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          )}

          {/* User Menu / Login */}
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-9 w-9 rounded-full p-0">
                  <Avatar className="h-9 w-9">
                    <AvatarImage 
                      src={profile?.avatar_url || user.user_metadata?.avatar_url} 
                      alt={profile?.display_name || user.email || 'User'} 
                    />
                    <AvatarFallback>
                      {(profile?.display_name || profile?.username || user.email)?.[0]?.toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {profile?.display_name || profile?.username || 'User'}
                    </p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to={`/${profile?.username || 'profile'}`}>My Profile</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/settings">Settings</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/orders">My Orders</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/seller/dashboard">Seller Dashboard</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={signOut} className="text-destructive">
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild variant="default" size="sm" className="h-9">
              <Link to="/login">
                <User className="h-4 w-4 mr-2" />
                Sign In
              </Link>
            </Button>
          )}
        </nav>
      </div>
    </header>
  )
}
