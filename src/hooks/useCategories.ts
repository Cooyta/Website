import { useState, useEffect, useCallback, useMemo } from 'react'
import { supabase } from '@/integrations/supabase/client'
import type { Category, EntityType, Tag } from '@/lib/categories'

// Re-export Category type for backward compatibility
export type { Category } from '@/lib/categories'

interface UseCategoriesOptions {
  entityType?: EntityType | 'all'
  parentPath?: string
  includeChildren?: boolean
}

export function useCategories(options: UseCategoriesOptions = {}) {
  const { entityType = 'all', parentPath, includeChildren = false } = options
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const fetchCategories = useCallback(async () => {
    setLoading(true)
    try {
      let query = supabase
        .from('categories')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true })

      if (entityType !== 'all') {
        query = query.or(`entity_type.eq.${entityType},entity_type.eq.all`)
      }

      if (parentPath) {
        if (includeChildren) {
          // Get all descendants using ltree path matching
          query = query.like('path', `${parentPath}.%`)
        } else {
          // Get direct children only
          query = query.eq('parent_id', parentPath)
        }
      }

      const { data, error: fetchError } = await query

      if (fetchError) throw fetchError
      setCategories(data || [])
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch categories'))
    } finally {
      setLoading(false)
    }
  }, [entityType, parentPath, includeChildren])

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  // Build hierarchical tree from flat categories
  const categoryTree = useMemo(() => {
    const map = new Map<string, Category>()
    const roots: Category[] = []

    // First pass: create map of all categories
    categories.forEach(cat => {
      map.set(cat.id, { ...cat, children: [] })
    })

    // Second pass: build tree structure
    categories.forEach(cat => {
      const category = map.get(cat.id)!
      if (cat.parent_id && map.has(cat.parent_id)) {
        const parent = map.get(cat.parent_id)!
        parent.children = parent.children || []
        parent.children.push(category)
      } else if (cat.level === 1) {
        roots.push(category)
      }
    })

    return roots
  }, [categories])

  // Get top-level categories only
  const topLevelCategories = useMemo(() => {
    return categories.filter(c => c.level === 1)
  }, [categories])

  // Get category by slug
  const getCategoryBySlug = useCallback((slug: string) => {
    return categories.find(c => c.slug === slug)
  }, [categories])

  // Get category by path
  const getCategoryByPath = useCallback((path: string) => {
    return categories.find(c => c.path === path)
  }, [categories])

  // Get subcategories of a category
  const getSubcategories = useCallback((parentId: string) => {
    return categories.filter(c => c.parent_id === parentId)
  }, [categories])

  return {
    categories,
    categoryTree,
    topLevelCategories,
    loading,
    error,
    refetch: fetchCategories,
    getCategoryBySlug,
    getCategoryByPath,
    getSubcategories
  }
}

// Hook for tags
export function useTags(options: { trending?: boolean; limit?: number } = {}) {
  const { trending, limit = 50 } = options
  const [tags, setTags] = useState<Tag[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const fetchTags = useCallback(async () => {
    setLoading(true)
    try {
      let query = supabase
        .from('tags')
        .select('*')
        .order('usage_count', { ascending: false })
        .limit(limit)

      if (trending) {
        query = query.eq('is_trending', true)
      }

      const { data, error: fetchError } = await query

      if (fetchError) throw fetchError
      setTags(data || [])
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch tags'))
    } finally {
      setLoading(false)
    }
  }, [trending, limit])

  useEffect(() => {
    fetchTags()
  }, [fetchTags])

  return { tags, loading, error, refetch: fetchTags }
}

// Hook for entity tags
export function useEntityTags(entityId: string, entityType: EntityType) {
  const [tags, setTags] = useState<Tag[]>([])
  const [loading, setLoading] = useState(true)

  const fetchEntityTags = useCallback(async () => {
    if (!entityId) return
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('entity_tags')
        .select('*, tag:tags(*)')
        .eq('entity_id', entityId)
        .eq('entity_type', entityType)

      if (error) throw error
      setTags(data?.map(et => et.tag).filter(Boolean) || [])
    } catch {
      // Silently fail for missing tags
    } finally {
      setLoading(false)
    }
  }, [entityId, entityType])

  useEffect(() => {
    fetchEntityTags()
  }, [fetchEntityTags])

  const addTag = async (tagId: string) => {
    const { error } = await supabase
      .from('entity_tags')
      .insert({ entity_id: entityId, entity_type: entityType, tag_id: tagId })
    
    if (!error) fetchEntityTags()
    return !error
  }

  const removeTag = async (tagId: string) => {
    const { error } = await supabase
      .from('entity_tags')
      .delete()
      .eq('entity_id', entityId)
      .eq('entity_type', entityType)
      .eq('tag_id', tagId)
    
    if (!error) fetchEntityTags()
    return !error
  }

  return { tags, loading, addTag, removeTag, refetch: fetchEntityTags }
}

// Hook for category breadcrumbs
export function useCategoryBreadcrumbs(path: string) {
  const [breadcrumbs, setBreadcrumbs] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!path) {
      setBreadcrumbs([])
      setLoading(false)
      return
    }

    const fetchBreadcrumbs = async () => {
      setLoading(true)
      const segments = path.split('.')
      const paths = segments.map((_, idx) => segments.slice(0, idx + 1).join('.'))

      const { data } = await supabase
        .from('categories')
        .select('*')
        .in('path', paths)
        .order('level', { ascending: true })

      setBreadcrumbs(data || [])
      setLoading(false)
    }

    fetchBreadcrumbs()
  }, [path])

  return { breadcrumbs, loading }
}

// Legacy hook for backward compatibility
export function useRootCategories() {
  const { topLevelCategories, loading, error } = useCategories({ entityType: 'product' })
  
  // Transform to legacy format
  const categories = topLevelCategories.map(cat => ({
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
    path: cat.path,
    subcategories: []
  }))

  return { categories, loading, error }
}

// Legacy: Get category by path
export function useCategoryByPath(path: string) {
  const [category, setCategory] = useState<Category | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!path) {
      setCategory(null)
      setLoading(false)
      return
    }

    const fetchCategory = async () => {
      setLoading(true)
      const { data } = await supabase
        .from('categories')
        .select('*')
        .eq('path', path)
        .single()
      
      setCategory(data)
      setLoading(false)
    }

    fetchCategory()
  }, [path])

  return { category, loading }
}

// Legacy: Get category children
export function useCategoryChildren(parentPath: string) {
  const [children, setChildren] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!parentPath) {
      setChildren([])
      setLoading(false)
      return
    }

    const fetchChildren = async () => {
      setLoading(true)
      const { data } = await supabase
        .from('categories')
        .select('*')
        .like('path', `${parentPath}.%`)
        .order('sort_order')
      
      // Filter to direct children only
      const directChildren = (data || []).filter(cat => {
        const pathParts = cat.path.split('.')
        const parentParts = parentPath.split('.')
        return pathParts.length === parentParts.length + 1
      })
      
      setChildren(directChildren)
      setLoading(false)
    }

    fetchChildren()
  }, [parentPath])

  return { children, loading }
}

// Legacy: Convert slugs to category path
export function getCategoryPathFromSlugs(...slugs: (string | undefined)[]): string {
  return slugs.filter(Boolean).join('.')
}

// Legacy: Get category levels from path
export function useCategoryLevelsFromPath(path: string) {
  const [levels, setLevels] = useState<{
    category?: Category
    subcategory?: Category
    segment?: Category
    subsegment?: Category
  }>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!path) {
      setLevels({})
      setLoading(false)
      return
    }

    const fetchLevels = async () => {
      setLoading(true)
      const segments = path.split('.')
      const paths = segments.map((_, idx) => segments.slice(0, idx + 1).join('.'))

      const { data } = await supabase
        .from('categories')
        .select('*')
        .in('path', paths)
        .order('level')

      const result: typeof levels = {}
      data?.forEach(cat => {
        if (cat.level === 1) result.category = cat
        else if (cat.level === 2) result.subcategory = cat
        else if (cat.level === 3) result.segment = cat
        else if (cat.level === 4) result.subsegment = cat
      })

      setLevels(result)
      setLoading(false)
    }

    fetchLevels()
  }, [path])

  return { ...levels, loading }
}
