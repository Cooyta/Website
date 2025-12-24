import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ChevronRight, ChevronDown, Menu } from 'lucide-react'
import * as Icons from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { cn } from '@/lib/utils'
import { useCategories } from '@/hooks/useCategories'
import type { Category, EntityType } from '@/lib/categories'

interface CategoryNavigationProps {
  entityType: EntityType
  className?: string
  showIcon?: boolean
  collapsible?: boolean
}

// Dynamic icon component
const DynamicIcon = ({ name, className }: { name?: string; className?: string }) => {
  if (!name) return null
  const IconComponent = (Icons as Record<string, React.ComponentType<{ className?: string }>>)[name]
  if (!IconComponent) return null
  return <IconComponent className={className} />
}

export function CategoryNavigation({ 
  entityType, 
  className,
  showIcon = true,
  collapsible = true 
}: CategoryNavigationProps) {
  const location = useLocation()
  const { categoryTree, loading } = useCategories({ entityType })
  const [openCategories, setOpenCategories] = useState<Set<string>>(new Set())

  const toggleCategory = (id: string) => {
    setOpenCategories(prev => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const getBaseUrl = () => {
    switch (entityType) {
      case 'product':
      case 'auction':
        return `/${entityType}s`
      case 'service':
        return '/services'
      case 'content':
        return '/content'
      default:
        return '/products'
    }
  }

  const isActive = (category: Category) => {
    const url = `${getBaseUrl()}/${category.slug}`
    return location.pathname === url || location.pathname.startsWith(`${url}/`)
  }

  const renderCategory = (category: Category, depth = 0) => {
    const hasChildren = category.children && category.children.length > 0
    const isOpen = openCategories.has(category.id)
    const active = isActive(category)

    if (!collapsible || !hasChildren) {
      return (
        <Link
          key={category.id}
          to={`${getBaseUrl()}/${category.slug}`}
          className={cn(
            'flex items-center gap-2 px-3 py-2 text-sm rounded-md transition-colors',
            'hover:bg-accent hover:text-accent-foreground',
            active && 'bg-accent text-accent-foreground font-medium',
            depth > 0 && 'ml-4'
          )}
        >
          {showIcon && depth === 0 && <DynamicIcon name={category.icon} className="h-4 w-4" />}
          <span className="truncate">{category.name}</span>
        </Link>
      )
    }

    return (
      <Collapsible key={category.id} open={isOpen} onOpenChange={() => toggleCategory(category.id)}>
        <div className={cn('flex items-center', depth > 0 && 'ml-4')}>
          <Link
            to={`${getBaseUrl()}/${category.slug}`}
            className={cn(
              'flex-1 flex items-center gap-2 px-3 py-2 text-sm rounded-l-md transition-colors',
              'hover:bg-accent hover:text-accent-foreground',
              active && 'bg-accent text-accent-foreground font-medium'
            )}
          >
            {showIcon && depth === 0 && <DynamicIcon name={category.icon} className="h-4 w-4" />}
            <span className="truncate">{category.name}</span>
          </Link>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="sm" className="h-9 w-9 p-0 rounded-l-none">
              {isOpen ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </Button>
          </CollapsibleTrigger>
        </div>
        <CollapsibleContent>
          <div className="space-y-1 mt-1">
            {category.children?.map(child => renderCategory(child, depth + 1))}
          </div>
        </CollapsibleContent>
      </Collapsible>
    )
  }

  if (loading) {
    return (
      <div className={cn('space-y-2', className)}>
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-9 bg-muted animate-pulse rounded-md" />
        ))}
      </div>
    )
  }

  return (
    <nav className={cn('space-y-1', className)}>
      {categoryTree.map(category => renderCategory(category))}
    </nav>
  )
}

// Mobile category navigation in a sheet
export function MobileCategoryNav({ entityType }: { entityType: EntityType }) {
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="md:hidden">
          <Menu className="h-4 w-4 mr-2" />
          Categories
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-80">
        <SheetHeader>
          <SheetTitle>Categories</SheetTitle>
        </SheetHeader>
        <ScrollArea className="h-[calc(100vh-6rem)] mt-4">
          <CategoryNavigation entityType={entityType} />
        </ScrollArea>
      </SheetContent>
    </Sheet>
  )
}

// Horizontal category bar for top-level categories
export function CategoryBar({ entityType }: { entityType: EntityType }) {
  const location = useLocation()
  const { topLevelCategories, loading } = useCategories({ entityType })

  const getBaseUrl = () => {
    switch (entityType) {
      case 'product':
      case 'auction':
        return `/${entityType}s`
      case 'service':
        return '/services'
      case 'content':
        return '/content'
      default:
        return '/products'
    }
  }

  if (loading) {
    return (
      <div className="flex gap-2 overflow-x-auto pb-2">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="h-9 w-24 bg-muted animate-pulse rounded-full shrink-0" />
        ))}
      </div>
    )
  }

  return (
    <ScrollArea className="w-full">
      <div className="flex gap-2 pb-2">
        <Link to={getBaseUrl()}>
          <Button
            variant={location.pathname === getBaseUrl() ? 'default' : 'outline'}
            size="sm"
            className="rounded-full whitespace-nowrap"
          >
            All
          </Button>
        </Link>
        {topLevelCategories.map(category => {
          const url = `${getBaseUrl()}/${category.slug}`
          const active = location.pathname === url || location.pathname.startsWith(`${url}/`)
          
          return (
            <Link key={category.id} to={url}>
              <Button
                variant={active ? 'default' : 'outline'}
                size="sm"
                className="rounded-full whitespace-nowrap"
              >
                <DynamicIcon name={category.icon} className="h-4 w-4 mr-1" />
                {category.name}
              </Button>
            </Link>
          )
        })}
      </div>
    </ScrollArea>
  )
}

