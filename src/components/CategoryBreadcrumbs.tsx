import { Link } from 'react-router-dom'
import { ChevronRight, Home } from 'lucide-react'
import { useCategoryBreadcrumbs } from '@/hooks/useCategories'
import type { EntityType } from '@/lib/categories'

interface CategoryBreadcrumbsProps {
  categoryPath: string
  entityType: EntityType
  showHome?: boolean
  className?: string
}

export function CategoryBreadcrumbs({ 
  categoryPath, 
  entityType,
  showHome = true,
  className 
}: CategoryBreadcrumbsProps) {
  const { breadcrumbs, loading } = useCategoryBreadcrumbs(categoryPath)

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

  const getEntityLabel = () => {
    switch (entityType) {
      case 'product': return 'Products'
      case 'auction': return 'Auctions'
      case 'service': return 'Services'
      case 'content': return 'Content'
      default: return 'Products'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 h-5">
        <div className="h-4 w-16 bg-muted animate-pulse rounded" />
        <div className="h-4 w-4 bg-muted animate-pulse rounded" />
        <div className="h-4 w-24 bg-muted animate-pulse rounded" />
      </div>
    )
  }

  return (
    <nav className={className} aria-label="Breadcrumb">
      <ol className="flex items-center gap-1 text-sm text-muted-foreground flex-wrap">
        {showHome && (
          <li className="flex items-center">
            <Link 
              to="/" 
              className="hover:text-foreground transition-colors flex items-center"
            >
              <Home className="h-4 w-4" />
              <span className="sr-only">Home</span>
            </Link>
            <ChevronRight className="h-4 w-4 mx-1" />
          </li>
        )}
        
        <li className="flex items-center">
          <Link 
            to={getBaseUrl()} 
            className="hover:text-foreground transition-colors"
          >
            {getEntityLabel()}
          </Link>
          {breadcrumbs.length > 0 && <ChevronRight className="h-4 w-4 mx-1" />}
        </li>

        {breadcrumbs.map((category, index) => {
          const isLast = index === breadcrumbs.length - 1
          const url = `${getBaseUrl()}/${category.slug}`

          return (
            <li key={category.id} className="flex items-center">
              {isLast ? (
                <span className="text-foreground font-medium">{category.name}</span>
              ) : (
                <>
                  <Link 
                    to={url} 
                    className="hover:text-foreground transition-colors"
                  >
                    {category.name}
                  </Link>
                  <ChevronRight className="h-4 w-4 mx-1" />
                </>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

