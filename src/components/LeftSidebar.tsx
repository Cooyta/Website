// src/components/LeftSidebar.tsx
// Main navigation sidebar - enterprise version
// SCROLLABLE - can scroll independently of main content

import { Link, useLocation } from "react-router-dom"
import { useAuth } from "@/contexts/AuthContext"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { 
  Plus, 
  MessageSquare, 
  Users, 
  TrendingUp, 
  Store, 
  Package, 
  Heart, 
  ShoppingCart, 
  Compass,
  Home,
  Settings,
  HelpCircle,
  LogIn,
  Gavel,
  Wrench,
  Briefcase,
  Tag,
  LayoutDashboard
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface NavItem {
  to: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  badge?: string | number
  requiresAuth?: boolean
  isNew?: boolean
}

export function LeftSidebar() {
  const { user } = useAuth()
  const location = useLocation()

  // Main navigation items
  const mainNavItems: NavItem[] = [
    { to: "/", label: "Home", icon: Home },
    { to: "/explore", label: "Explore", icon: Compass },
    { to: "/categories", label: "Categories", icon: Store },
    { to: "/auctions", label: "Auctions", icon: Gavel },
    { to: "/services", label: "Services", icon: Wrench },
  ]

  // Shopping & commerce items (shown to all)
  const commerceItems: NavItem[] = [
    { to: "/cart", label: "Cart", icon: ShoppingCart },
    { to: "/deals", label: "Deals", icon: Tag, isNew: true },
  ]

  // User-specific items (only when logged in)
  const userItems: NavItem[] = [
    { to: "/feed", label: "Feed", icon: TrendingUp, requiresAuth: true },
    { to: "/wishlist", label: "Wishlist", icon: Heart, requiresAuth: true },
    { to: "/messages", label: "Messages", icon: MessageSquare, requiresAuth: true },
    { to: "/groups", label: "Groups", icon: Users, requiresAuth: true },
  ]

  // Seller items (only when logged in)
  const sellerItems: NavItem[] = [
    { to: "/seller/dashboard", label: "Seller Hub", icon: LayoutDashboard, requiresAuth: true },
    { to: "/seller/orders", label: "Orders", icon: Briefcase, requiresAuth: true },
  ]

  // Bottom items
  const bottomItems: NavItem[] = [
    { to: "/help", label: "Help Center", icon: HelpCircle },
    { to: "/settings", label: "Settings", icon: Settings, requiresAuth: true },
  ]

  const NavButton = ({ item }: { item: NavItem }) => {
    const isActive = location.pathname === item.to || 
      (item.to !== '/' && location.pathname.startsWith(item.to))
    
    return (
      <Button
        asChild
        variant={isActive ? "secondary" : "ghost"}
        className={cn(
          "w-full justify-start h-9 px-3",
          isActive && "bg-primary/10 text-primary font-medium"
        )}
      >
        <Link to={item.to}>
          <item.icon className="h-4 w-4 mr-3 shrink-0" />
          <span className="truncate">{item.label}</span>
          {item.badge && (
            <Badge variant="secondary" className="ml-auto h-5 px-1.5 text-xs">
              {item.badge}
            </Badge>
          )}
          {item.isNew && (
            <Badge variant="default" className="ml-auto h-5 px-1.5 text-xs bg-green-500">
              New
            </Badge>
          )}
        </Link>
      </Button>
    )
  }

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Scrollable navigation area */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden px-2 py-3">
        {/* Main Navigation */}
        <nav className="space-y-0.5">
          <p className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Browse
          </p>
          {mainNavItems.map((item) => (
            <NavButton key={item.to} item={item} />
          ))}
        </nav>

        <Separator className="my-3" />

        {/* Commerce */}
        <nav className="space-y-0.5">
          <p className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Shop
          </p>
          {commerceItems.map((item) => (
            <NavButton key={item.to} item={item} />
          ))}
        </nav>

        {/* User Items - Only when logged in */}
        {user && (
          <>
            <Separator className="my-3" />
            <nav className="space-y-0.5">
              <p className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Your Space
              </p>
              {userItems.map((item) => (
                <NavButton key={item.to} item={item} />
              ))}
            </nav>
          </>
        )}

        {/* Seller Items - Only when logged in */}
        {user && (
          <>
            <Separator className="my-3" />
            <nav className="space-y-0.5">
              <p className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Sell
              </p>
              {sellerItems.map((item) => (
                <NavButton key={item.to} item={item} />
              ))}
            </nav>
          </>
        )}

        {/* Bottom Navigation */}
        <Separator className="my-3" />
        <nav className="space-y-0.5">
          {bottomItems
            .filter(item => !item.requiresAuth || user)
            .map((item) => (
              <NavButton key={item.to} item={item} />
            ))}
        </nav>
      </div>

      {/* Quick Actions - Fixed at bottom, does not scroll */}
      <div className="shrink-0 p-3 border-t space-y-2 bg-background">
        {user ? (
          <>
            <Button asChild size="sm" className="w-full justify-start">
              <Link to="/create-product">
                <Package className="h-4 w-4 mr-2" />
                List Product
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm" className="w-full justify-start">
              <Link to="/create-post">
                <Plus className="h-4 w-4 mr-2" />
                Create Post
              </Link>
            </Button>
          </>
        ) : (
          <div className="text-center space-y-2">
            <p className="text-xs text-muted-foreground">
              Join to buy & sell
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
  )
}
