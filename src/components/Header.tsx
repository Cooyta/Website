// src/components/Header.tsx
// Enterprise header with animated search, notifications, and responsive design

import { Link, useNavigate } from "react-router-dom"
import { useAuth } from "@/contexts/AuthContext"
import { useUser } from "@/contexts/UserContext"
import { useTheme } from "@/contexts/ThemeContext"
import { useCart } from "@/contexts/CartContext"
import { useNotifications } from "@/contexts/NotificationsContext"
import { useState, useRef, useCallback } from "react"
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
  Check,
  Clock,
  X,
  Loader2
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { CurrencySwitcher } from "@/components/CurrencySwitcher"
import { LanguageSwitcher } from "@/components/LanguageSwitcher"
import { useVoiceSearch } from "@/hooks/useSearch"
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
  const [showVoiceModal, setShowVoiceModal] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)
  
  const voiceSearch = useVoiceSearch()

  const cartItemCount = cartItems?.reduce((sum: number, item: { quantity: number }) => sum + item.quantity, 0) || 0

  const handleSearch = useCallback((e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
      setSearchQuery("")
      searchInputRef.current?.blur()
    }
  }, [searchQuery, navigate])

  const handleVoiceSearch = useCallback(() => {
    if (voiceSearch.isSupported) {
      setShowVoiceModal(true)
      voiceSearch.startListening()
    } else {
      alert("Voice search is not supported in this browser. Try Chrome or Edge.")
    }
  }, [voiceSearch])

  const handleVoiceResult = useCallback(() => {
    if (voiceSearch.transcript) {
      setSearchQuery(voiceSearch.transcript)
      setShowVoiceModal(false)
      voiceSearch.resetTranscript()
      // Auto-submit after getting voice result
      navigate(`/search?q=${encodeURIComponent(voiceSearch.transcript)}`)
    }
  }, [voiceSearch, navigate])

  const handleImageSearch = useCallback(() => {
    // Open file picker for image search
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.capture = 'environment' // Use camera on mobile
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (file) {
        // For now, show coming soon message
        alert("Image search coming soon! We're working on visual search capabilities.")
      }
    }
    input.click()
  }, [])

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
    <>
      <header
        className="h-14 sm:h-16 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60"
        role="banner"
        aria-label="Site header"
      >
        <div className="flex items-center justify-between h-full px-3 sm:px-4 md:px-6 gap-2 sm:gap-4">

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

          {/* CENTER - Search Bar with animated border */}
          <div className="flex-1 max-w-xl lg:max-w-2xl mx-2 sm:mx-4">
            <form
              onSubmit={handleSearch}
              className="relative group"
              role="search"
              aria-label="Site search"
            >
              {/* Animated gradient border on hover/focus */}
              <div 
                className={cn(
                  "absolute -inset-0.5 rounded-full opacity-0 blur-sm transition-all duration-500",
                  "bg-gradient-to-r from-primary via-purple-500 to-pink-500",
                  (isSearchFocused || searchQuery) && "opacity-70",
                  "group-hover:opacity-50"
                )}
                aria-hidden="true"
              />
              
              {/* Search container */}
              <div className={cn(
                "relative flex items-center rounded-full border-2 bg-background transition-all duration-300",
                isSearchFocused 
                  ? "border-primary shadow-lg" 
                  : "border-input hover:border-muted-foreground/50"
              )}>
                <Search
                  className="absolute left-3 sm:left-4 h-4 w-4 text-muted-foreground pointer-events-none"
                  aria-hidden="true"
                />
                <Input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setIsSearchFocused(false)}
                  className="h-9 sm:h-10 pl-9 sm:pl-11 pr-20 sm:pr-24 rounded-full border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 text-sm sm:text-base"
                  aria-label="Search products, sellers, and more"
                />
                
                {/* Right side action icons */}
                <div className="absolute right-1 sm:right-2 flex items-center">
                  {/* Clear button when there's text */}
                  {searchQuery && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 rounded-full text-muted-foreground hover:text-foreground"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  )}
                  
                  {/* Voice search */}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 rounded-full text-muted-foreground hover:text-foreground hidden sm:flex"
                    onClick={handleVoiceSearch}
                    aria-label="Voice search"
                  >
                    <Mic className="h-4 w-4" />
                  </Button>
                  
                  {/* Image search */}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 rounded-full text-muted-foreground hover:text-foreground hidden sm:flex"
                    onClick={handleImageSearch}
                    aria-label="Search by image"
                  >
                    <Camera className="h-4 w-4" />
                  </Button>
                  
                  {/* Submit button (visible on mobile) */}
                  <Button
                    type="submit"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 rounded-full text-primary sm:hidden"
                    aria-label="Submit search"
                  >
                    <Search className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </form>
          </div>

          {/* RIGHT - Actions */}
          <nav className="flex items-center gap-0.5 sm:gap-1 shrink-0" role="navigation" aria-label="User actions">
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
            <div className="hidden md:block">
              <CurrencySwitcher />
            </div>

            {/* Theme Switcher - Hidden on mobile */}
            <div className="hidden lg:block">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-9 w-9">
                    {theme === 'light' && <Sun className="h-5 w-5" />}
                    {theme === 'dark' && <Moon className="h-5 w-5" />}
                    {theme === 'system' && <Monitor className="h-5 w-5" />}
                    <span className="sr-only">Toggle theme</span>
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

            {/* Language Switcher - Hidden on smaller screens */}
            <div className="hidden xl:block">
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
                      <AvatarFallback className="text-sm">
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
                    <Link to={profile?.username ? `/${profile.username}` : '/profile'}>My Profile</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/profile">Account Settings</Link>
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
              <Button asChild variant="default" size="sm" className="h-9 px-3 sm:px-4">
                <Link to="/login">
                  <User className="h-4 w-4 sm:mr-2" aria-hidden="true" />
                  <span className="hidden sm:inline">Sign In</span>
                </Link>
              </Button>
            )}
          </nav>
        </div>
      </header>

      {/* Voice Search Modal */}
      <Dialog open={showVoiceModal} onOpenChange={setShowVoiceModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center">Voice Search</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center py-8 space-y-6">
            {/* Animated microphone */}
            <div className={cn(
              "relative h-24 w-24 rounded-full flex items-center justify-center",
              voiceSearch.isListening 
                ? "bg-primary/10 animate-pulse" 
                : "bg-muted"
            )}>
              {voiceSearch.isListening && (
                <>
                  <div className="absolute inset-0 rounded-full bg-primary/20 animate-ping" />
                  <div className="absolute inset-2 rounded-full bg-primary/30 animate-pulse" />
                </>
              )}
              <Mic className={cn(
                "h-12 w-12 z-10",
                voiceSearch.isListening ? "text-primary" : "text-muted-foreground"
              )} />
            </div>

            {/* Status text */}
            <div className="text-center space-y-2">
              {voiceSearch.isListening ? (
                <p className="text-lg font-medium">Listening...</p>
              ) : voiceSearch.transcript ? (
                <p className="text-lg font-medium">Got it!</p>
              ) : (
                <p className="text-muted-foreground">Tap to start speaking</p>
              )}
              
              {voiceSearch.transcript && (
                <p className="text-xl font-semibold text-primary">
                  "{voiceSearch.transcript}"
                </p>
              )}
              
              {voiceSearch.error && (
                <p className="text-destructive text-sm">
                  Error: {voiceSearch.error}
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              {voiceSearch.transcript && (
                <Button onClick={handleVoiceResult}>
                  <Search className="h-4 w-4 mr-2" />
                  Search
                </Button>
              )}
              <Button 
                variant="outline" 
                onClick={() => {
                  voiceSearch.stopListening()
                  voiceSearch.resetTranscript()
                  setShowVoiceModal(false)
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
