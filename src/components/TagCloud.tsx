import { Link } from 'react-router-dom'
import { TrendingUp, Hash } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { useTags, useEntityTags } from '@/hooks/useCategories'
import type { Tag, EntityType } from '@/lib/categories'

interface TagCloudProps {
  limit?: number
  trending?: boolean
  onTagClick?: (tag: Tag) => void
  className?: string
}

export function TagCloud({ limit = 20, trending = false, onTagClick, className }: TagCloudProps) {
  const { tags, loading } = useTags({ trending, limit })

  if (loading) {
    return (
      <div className={cn('flex flex-wrap gap-2', className)}>
        {[...Array(limit)].map((_, i) => (
          <Skeleton key={i} className="h-6 w-16 rounded-full" />
        ))}
      </div>
    )
  }

  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {tags.map(tag => (
        <Badge
          key={tag.id}
          variant={tag.is_trending ? 'default' : 'secondary'}
          className={cn(
            'cursor-pointer transition-transform hover:scale-105',
            tag.is_trending && 'bg-gradient-to-r from-primary to-primary/80'
          )}
          onClick={() => onTagClick?.(tag)}
        >
          {tag.is_trending && <TrendingUp className="h-3 w-3 mr-1" />}
          #{tag.name}
        </Badge>
      ))}
    </div>
  )
}

// Trending tags section
export function TrendingTags({ className }: { className?: string }) {
  const { tags, loading } = useTags({ trending: true, limit: 10 })

  if (loading) {
    return (
      <Card className={className}>
        <CardHeader className="pb-3">
          <Skeleton className="h-5 w-32" />
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {[...Array(8)].map((_, i) => (
              <Skeleton key={i} className="h-6 w-20 rounded-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-primary" />
          Trending Tags
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          {tags.map(tag => (
            <Link key={tag.id} to={`/search?tag=${tag.slug}`}>
              <Badge 
                variant="secondary" 
                className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                #{tag.name}
                <span className="ml-1 text-xs opacity-60">{tag.usage_count}</span>
              </Badge>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

// Inline tag display for products/services
interface EntityTagsProps {
  entityId: string
  entityType: EntityType
  editable?: boolean
  className?: string
}

export function EntityTags({ entityId, entityType, editable = false, className }: EntityTagsProps) {
  const { tags, loading, addTag, removeTag } = useEntityTags(entityId, entityType)
  const { tags: allTags } = useTags({ limit: 50 })

  if (loading) {
    return (
      <div className={cn('flex flex-wrap gap-1', className)}>
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-5 w-14 rounded-full" />
        ))}
      </div>
    )
  }

  if (tags.length === 0 && !editable) return null

  return (
    <div className={cn('flex flex-wrap gap-1', className)}>
      {tags.map(tag => (
        <Badge key={tag.id} variant="outline" className="text-xs">
          <Hash className="h-3 w-3 mr-0.5 opacity-50" />
          {tag.name}
          {editable && (
            <button
              onClick={() => removeTag(tag.id)}
              className="ml-1 hover:text-destructive"
            >
              ×
            </button>
          )}
        </Badge>
      ))}
      {editable && (
        <div className="relative group">
          <Badge 
            variant="outline" 
            className="text-xs cursor-pointer hover:bg-muted"
          >
            + Add Tag
          </Badge>
          <div className="absolute top-full left-0 mt-1 p-2 bg-popover border rounded-md shadow-lg hidden group-hover:block z-10 max-h-48 overflow-y-auto w-48">
            {allTags
              .filter(t => !tags.find(et => et.id === t.id))
              .slice(0, 10)
              .map(tag => (
                <Button
                  key={tag.id}
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start text-xs h-7"
                  onClick={() => addTag(tag.id)}
                >
                  #{tag.name}
                </Button>
              ))}
          </div>
        </div>
      )}
    </div>
  )
}

// Tag input for forms
interface TagInputProps {
  value: string[]
  onChange: (tags: string[]) => void
  suggestions?: string[]
  maxTags?: number
  className?: string
}

export function TagInput({ 
  value, 
  onChange, 
  suggestions = [], 
  maxTags = 10,
  className 
}: TagInputProps) {
  const removeTag = (tagToRemove: string) => {
    onChange(value.filter(t => t !== tagToRemove))
  }

  const addTag = (tag: string) => {
    if (value.length >= maxTags) return
    if (!value.includes(tag)) {
      onChange([...value, tag])
    }
  }

  const availableSuggestions = suggestions.filter(s => !value.includes(s))

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex flex-wrap gap-2 min-h-[2.5rem] p-2 border rounded-md bg-background">
        {value.map(tag => (
          <Badge key={tag} variant="secondary" className="gap-1">
            #{tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              className="ml-1 hover:text-destructive rounded-full"
            >
              ×
            </button>
          </Badge>
        ))}
        {value.length === 0 && (
          <span className="text-muted-foreground text-sm">
            Click suggestions below to add tags
          </span>
        )}
      </div>
      
      {availableSuggestions.length > 0 && value.length < maxTags && (
        <div className="flex flex-wrap gap-1">
          <span className="text-xs text-muted-foreground mr-2">Suggestions:</span>
          {availableSuggestions.slice(0, 8).map(tag => (
            <Badge
              key={tag}
              variant="outline"
              className="cursor-pointer hover:bg-primary hover:text-primary-foreground text-xs"
              onClick={() => addTag(tag)}
            >
              + {tag}
            </Badge>
          ))}
        </div>
      )}
      
      <p className="text-xs text-muted-foreground">
        {value.length}/{maxTags} tags
      </p>
    </div>
  )
}

