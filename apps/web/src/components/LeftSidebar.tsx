import { FolderTree, Home, TrendingUp, Sparkles, ChevronRight, Star, Gavel, Factory, Users, Calendar, Heart, UserRound, MessageCircle, Package, Search, ShoppingBag, Settings, HelpCircle } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { categoryTree } from '@/data/mockData';
import { cn } from '@/lib/utils';
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';

interface CategoryItem {
  name: string;
  subcategories?: CategoryItem[];
}

interface HoverCategoryTreeProps {
  items: CategoryItem[];
  level: number;
}

interface CategoryAccordionProps {
  items: CategoryItem[];
  level: number;
}

const HoverCategoryTree = ({ items, level }: HoverCategoryTreeProps) => {
  const location = useLocation();

  return (
    <div className="space-y-1">
      {items.map((item) => (
        <div key={item.name}>
          {item.subcategories && item.subcategories.length > 0 ? (
            <HoverCard openDelay={100} closeDelay={50}>
              <HoverCardTrigger asChild>
                <div className={cn(
                  "flex items-center justify-between px-2 py-1.5 text-sm rounded-md hover:bg-muted transition-colors cursor-pointer",
                  level > 0 && "pl-4"
                )}>
                  <span>{item.name}</span>
                  <ChevronRight className="h-4 w-4" />
                </div>
              </HoverCardTrigger>
              <HoverCardContent
                side="right"
                align="start"
                className="w-64 p-2 bg-background/95 backdrop-blur-sm border shadow-lg z-50"
              >
                <HoverCategoryTree items={item.subcategories} level={level + 1} />
              </HoverCardContent>
            </HoverCard>
          ) : (
            <Link
              to={`/search?category=${encodeURIComponent(item.name)}`}
              className={cn(
                "block px-2 py-1.5 text-sm rounded-md hover:bg-muted transition-colors",
                location.search.includes(encodeURIComponent(item.name)) && "bg-muted font-medium",
                level > 0 && "pl-4"
              )}
            >
              {item.name}
            </Link>
          )}
        </div>
      ))}
    </div>
  );
};

const CategoryAccordion = ({ items, level }: CategoryAccordionProps) => {
  const location = useLocation();

  return (
    <Accordion type="multiple" className="w-full">
      {items.map((item) => (
        <AccordionItem key={item.name} value={item.name}>
          <AccordionTrigger className={cn(
            "text-sm",
            level === 0 ? "font-semibold" : "font-normal",
            level > 0 && "pl-4"
          )}>
            {item.name}
          </AccordionTrigger>
          <AccordionContent>
            {item.subcategories && item.subcategories.length > 0 ? (
              <div className="space-y-2 pl-2">
                <CategoryAccordion items={item.subcategories} level={level + 1} />
              </div>
            ) : (
              <Link
                to={`/search?category=${encodeURIComponent(item.name)}`}
                className={cn(
                  "block px-2 py-1.5 text-sm rounded-md hover:bg-muted transition-colors",
                  location.search.includes(encodeURIComponent(item.name)) && "bg-muted font-medium"
                )}
              >
                {item.name}
              </Link>
            )}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
};

export function LeftSidebar() {
  const location = useLocation();
  const isCollapsed = false;

  const browseMenuItems = [
    { title: 'Home', url: '/', icon: Home },
    { title: 'Feed', url: '/feed', icon: Sparkles },
    { title: 'Explore', url: '/explore', icon: TrendingUp },
    { title: 'Search', url: '/search', icon: Search },
  ];

  const sellMenuItems = [
    { title: 'Sell on Findora', url: '/seller', icon: ShoppingBag },
    { title: 'My Orders', url: '/order-tracking-and-history', icon: Package },
  ];

  const communityMenuItems = [
    { title: 'Community Forum', url: '/community-forum', icon: MessageCircle },
    { title: 'Events', url: '/events', icon: Calendar },
    { title: 'Artisans', url: '/artisans', icon: UserRound },
  ];

  return (
    <div className="w-full h-full flex flex-col">
      <div className="flex-1 overflow-y-auto p-4">
        {/* Browse */}
        <SidebarGroup>
          <SidebarGroupLabel>Browse</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {browseMenuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location.pathname === item.url}>
                    <Link to={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Categories */}
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <HoverCard openDelay={100} closeDelay={50}>
                  <HoverCardTrigger asChild>
                    <SidebarMenuButton className="w-full">
                      <FolderTree className="h-4 w-4" />
                      <>
                        <span className="flex-1 text-left">Categories</span>
                        <ChevronRight className="h-4 w-4" />
                      </>
                    </SidebarMenuButton>
                  </HoverCardTrigger>
                  <HoverCardContent
                    side="right"
                    align="start"
                    className="w-64 p-2 bg-background/95 backdrop-blur-sm border shadow-lg z-50"
                  >
                    {categoryTree.map((tree) => (
                      <HoverCategoryTree key={tree.name} items={tree.categories} level={0} />
                    ))}
                  </HoverCardContent>
                </HoverCard>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Dynamic Filters */}
        <SidebarGroup>
          <SidebarGroupLabel>Filters</SidebarGroupLabel>
          <SidebarGroupContent>
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">Filters will be implemented here.</p>
            </div>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Sell */}
        <SidebarGroup>
          <SidebarGroupLabel>Sell</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {sellMenuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location.pathname === item.url}>
                    <Link to={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Community */}
        <SidebarGroup>
          <SidebarGroupLabel>Community</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {communityMenuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location.pathname === item.url}>
                    <Link to={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Categories - Hover Dropdown */}
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <HoverCard openDelay={100} closeDelay={50}>
                  <HoverCardTrigger asChild>
                    <SidebarMenuButton className="w-full">
                      <FolderTree className="h-4 w-4" />
                      <>
                        <span className="flex-1 text-left">Categories</span>
                        <ChevronRight className="h-4 w-4" />
                      </>
                    </SidebarMenuButton>
                  </HoverCardTrigger>
                  <HoverCardContent
                    side="right"
                    align="start"
                    className="w-64 p-2 bg-background/95 backdrop-blur-sm border shadow-lg z-50"
                  >
                    {categoryTree.map((tree) => (
                      <HoverCategoryTree key={tree.name} items={tree.categories} level={0} />
                    ))}
                  </HoverCardContent>
                </HoverCard>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>



        {/* Quick Links */}
        <SidebarGroup>
          <SidebarGroupLabel>Quick Links</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <Link to="/search?sort=auctions">
                    <Gavel className="h-4 w-4" />
                    <span>Auctions</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <Link to="/industries">
                    <Factory className="h-4 w-4" />
                    <span>Industries</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <Link to="/wishlist">
                    <Heart className="h-4 w-4" />
                    <span>Wishlist</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <Link to="/onsite-currency-and-rewards">
                    <Star className="h-4 w-4" />
                    <span>Rewards</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <Link to="/blog">
                    <Sparkles className="h-4 w-4" />
                    <span>Blog</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Footer */}
        <div className="p-4 border-t mt-auto flex-shrink-0">
          <div className="space-y-2">
            <div className="flex flex-wrap gap-x-2 gap-y-1 text-xs text-muted-foreground">
              <Link to="/about-us" className="hover:underline">About</Link>
              <span>·</span>
              <Link to="/help-and-support-center" className="hover:underline">Help</Link>
              <span>·</span>
              <Link to="/terms-of-service" className="hover:underline">Terms</Link>
              <span>·</span>
              <Link to="/privacy-policy" className="hover:underline">Privacy</Link>
            </div>
            <div className="text-xs text-muted-foreground">
              &copy; {new Date().getFullYear()} Findora
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
