// src/pages/admin/Categories.tsx
// Complete Admin Category Management System

import { useState, useEffect, useCallback, useMemo } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { useAuth } from '@/contexts/AuthContext'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { SEO } from '@/components/SEO'
import { Separator } from '@/components/ui/separator'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Plus,
  Edit,
  Trash2,
  MoreHorizontal,
  ChevronRight,
  ChevronDown,
  FolderOpen,
  Folder,
  Search,
  RefreshCw,
  Eye,
  EyeOff,
  Star,
  StarOff,
  ArrowUpDown,
  Merge,
  AlertTriangle,
  History,
  Tag,
  Package,
  Wrench,
  FileText,
  ExternalLink,
  GripVertical,
  Home,
  Menu as MenuIcon,
  Globe
} from 'lucide-react'
import { cn } from '@/lib/utils'

// Types
interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  level: number
  parent_id: string | null
  path: string
  icon: string | null
  icon_url: string | null
  image_url: string | null
  is_active: boolean
  is_featured: boolean
  sort_order: number
  product_count: number
  entity_type: string
  seo_title: string | null
  seo_description: string | null
  seo_keywords: string[] | null
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
  children?: Category[]
  // Computed
  items_count?: {
    products: number
    services: number
    auctions: number
    total: number
  }
}

interface AuditLog {
  id: string
  category_id: string | null
  action: string
  actor_id: string | null
  actor_email: string | null
  old_data: Record<string, unknown> | null
  new_data: Record<string, unknown> | null
  metadata: Record<string, unknown>
  created_at: string
}

interface CategoryFormData {
  name: string
  slug: string
  description: string
  icon: string
  parent_id: string | null
  entity_type: string
  is_active: boolean
  is_featured: boolean
  show_on_homepage: boolean
  show_in_menu: boolean
  sort_order: number
  seo_title: string
  seo_description: string
  seo_keywords: string
}

const initialFormData: CategoryFormData = {
  name: '',
  slug: '',
  description: '',
  icon: '',
  parent_id: null,
  entity_type: 'all',
  is_active: true,
  is_featured: false,
  show_on_homepage: false,
  show_in_menu: true,
  sort_order: 0,
  seo_title: '',
  seo_description: '',
  seo_keywords: ''
}

const ENTITY_TYPES = [
  { value: 'all', label: 'All Types' },
  { value: 'product', label: 'Products' },
  { value: 'auction', label: 'Auctions' },
  { value: 'service', label: 'Services' },
  { value: 'content', label: 'Content' },
]

const LEVEL_LABELS = ['', 'Category', 'Subcategory', 'Segment', 'Sub-segment']

export default function AdminCategories() {
  const { user } = useAuth()
  
  // State
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set())
  const [activeTab, setActiveTab] = useState('categories')
  
  // Dialog states
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [showMergeDialog, setShowMergeDialog] = useState(false)
  const [showAuditDialog, setShowAuditDialog] = useState(false)
  
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null)
  const [formData, setFormData] = useState<CategoryFormData>(initialFormData)
  const [mergeTarget, setMergeTarget] = useState<string>('')
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([])
  const [saving, setSaving] = useState(false)
  const [deleteCheck, setDeleteCheck] = useState<{
    canDelete: boolean
    reason?: string
    products?: number
    services?: number
    auctions?: number
    children?: number
  } | null>(null)

  // Fetch categories
  const fetchCategories = useCallback(async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('level', { ascending: true })
        .order('sort_order', { ascending: true })
        .order('name', { ascending: true })

      if (error) throw error

      // Build tree structure
      const categoryMap = new Map<string, Category>()
      const rootCategories: Category[] = []

      data?.forEach(cat => {
        categoryMap.set(cat.id, { ...cat, children: [] })
      })

      data?.forEach(cat => {
        const category = categoryMap.get(cat.id)!
        if (cat.parent_id && categoryMap.has(cat.parent_id)) {
          categoryMap.get(cat.parent_id)!.children!.push(category)
        } else if (!cat.parent_id) {
          rootCategories.push(category)
        }
      })

      setCategories(rootCategories)
    } catch (error) {
      console.error('Error fetching categories:', error)
      toast.error('Failed to load categories')
    } finally {
      setLoading(false)
    }
  }, [])

  // Fetch audit logs
  const fetchAuditLogs = useCallback(async (categoryId?: string) => {
    try {
      let query = supabase
        .from('category_audit_log')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50)

      if (categoryId) {
        query = query.eq('category_id', categoryId)
      }

      const { data, error } = await query

      if (error) throw error
      setAuditLogs(data || [])
    } catch {
      setAuditLogs([])
    }
  }, [])

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  // Generate slug from name
  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
  }

  // Auto-generate SEO fields
  const autoGenerateSEO = (name: string, description: string) => {
    return {
      seo_title: `${name} - Shop Best Products | Bor`,
      seo_description: description 
        ? description.slice(0, 155) + (description.length > 155 ? '...' : '')
        : `Browse our selection of ${name.toLowerCase()}. Find the best deals and quality products.`,
    }
  }

  // Handle name change
  const handleNameChange = (name: string) => {
    const slug = generateSlug(name)
    const seo = autoGenerateSEO(name, formData.description)
    setFormData(prev => ({
      ...prev,
      name,
      slug,
      seo_title: prev.seo_title || seo.seo_title,
      seo_description: prev.seo_description || seo.seo_description,
    }))
  }

  // Toggle category expansion
  const toggleExpand = (categoryId: string) => {
    setExpandedCategories(prev => {
      const next = new Set(prev)
      if (next.has(categoryId)) {
        next.delete(categoryId)
      } else {
        next.add(categoryId)
      }
      return next
    })
  }

  // Expand all
  const expandAll = () => {
    const allIds = new Set<string>()
    const addIds = (cats: Category[]) => {
      cats.forEach(cat => {
        if (cat.children && cat.children.length > 0) {
          allIds.add(cat.id)
          addIds(cat.children)
        }
      })
    }
    addIds(categories)
    setExpandedCategories(allIds)
  }

  // Collapse all
  const collapseAll = () => {
    setExpandedCategories(new Set())
  }

  // Open add dialog
  const openAddDialog = (parentId: string | null = null) => {
    const parent = parentId ? findCategory(categories, parentId) : null
    setFormData({
      ...initialFormData,
      parent_id: parentId,
      entity_type: parent?.entity_type || 'all',
      sort_order: parent ? (parent.children?.length || 0) : categories.length,
    })
    setShowAddDialog(true)
  }

  // Open edit dialog
  const openEditDialog = (category: Category) => {
    setSelectedCategory(category)
    setFormData({
      name: category.name,
      slug: category.slug,
      description: category.description || '',
      icon: category.icon || '',
      parent_id: category.parent_id,
      entity_type: category.entity_type || 'all',
      is_active: category.is_active,
      is_featured: category.is_featured,
      show_on_homepage: category.metadata?.show_on_homepage as boolean || false,
      show_in_menu: category.metadata?.show_in_menu !== false,
      sort_order: category.sort_order,
      seo_title: category.seo_title || '',
      seo_description: category.seo_description || '',
      seo_keywords: category.seo_keywords?.join(', ') || '',
    })
    setShowEditDialog(true)
  }

  // Check if category can be deleted
  const checkCanDelete = async (category: Category) => {
    setSelectedCategory(category)
    setDeleteCheck(null)
    
    try {
      // Count items in category
      const { data: products } = await supabase
        .from('products')
        .select('id', { count: 'exact', head: true })
        .ilike('category_path', `${category.path}%`)

      const childCount = category.children?.length || 0

      if ((products?.length || 0) > 0 || childCount > 0) {
        setDeleteCheck({
          canDelete: false,
          reason: 'Category contains items or has subcategories',
          products: products?.length || 0,
          children: childCount,
        })
      } else {
        setDeleteCheck({ canDelete: true })
      }
    } catch {
      setDeleteCheck({ canDelete: false, reason: 'Error checking category' })
    }
    
    setShowDeleteDialog(true)
  }

  // Open merge dialog
  const openMergeDialog = (category: Category) => {
    setSelectedCategory(category)
    setMergeTarget('')
    setShowMergeDialog(true)
  }

  // Open audit dialog
  const openAuditDialog = (category: Category) => {
    setSelectedCategory(category)
    fetchAuditLogs(category.id)
    setShowAuditDialog(true)
  }

  // Find category by ID
  const findCategory = (cats: Category[], id: string): Category | null => {
    for (const cat of cats) {
      if (cat.id === id) return cat
      if (cat.children) {
        const found = findCategory(cat.children, id)
        if (found) return found
      }
    }
    return null
  }

  // Calculate path
  const calculatePath = async (parentId: string | null, slug: string): Promise<string> => {
    if (!parentId) return slug.replace(/-/g, '_')

    const { data: parent } = await supabase
      .from('categories')
      .select('path')
      .eq('id', parentId)
      .single()

    return parent ? `${parent.path}.${slug.replace(/-/g, '_')}` : slug.replace(/-/g, '_')
  }

  // Calculate level
  const calculateLevel = async (parentId: string | null): Promise<number> => {
    if (!parentId) return 1

    const { data: parent } = await supabase
      .from('categories')
      .select('level')
      .eq('id', parentId)
      .single()

    return parent ? parent.level + 1 : 1
  }

  // Log audit action
  const logAudit = async (
    categoryId: string,
    action: string,
    oldData: Record<string, unknown> | null,
    newData: Record<string, unknown> | null,
    metadata: Record<string, unknown> = {}
  ) => {
    try {
      await supabase.from('category_audit_log').insert({
        category_id: categoryId,
        action,
        actor_id: user?.id,
        actor_email: user?.email,
        old_data: oldData,
        new_data: newData,
        metadata,
      })
    } catch (err) {
      console.error('Failed to log audit:', err)
    }
  }

  // Save category
  const saveCategory = async (isEdit: boolean) => {
    if (!formData.name.trim() || !formData.slug.trim()) {
      toast.error('Name and slug are required')
      return
    }

    setSaving(true)
    try {
      const path = await calculatePath(formData.parent_id, formData.slug)
      const level = await calculateLevel(formData.parent_id)

      if (level > 4) {
        toast.error('Maximum category depth is 4 levels')
        setSaving(false)
        return
      }

      const categoryData = {
        name: formData.name,
        slug: formData.slug,
        description: formData.description || null,
        icon: formData.icon || null,
        parent_id: formData.parent_id,
        entity_type: formData.entity_type,
        path,
        level,
        is_active: formData.is_active,
        is_featured: formData.is_featured,
        sort_order: formData.sort_order,
        seo_title: formData.seo_title || null,
        seo_description: formData.seo_description || null,
        seo_keywords: formData.seo_keywords ? formData.seo_keywords.split(',').map(k => k.trim()) : null,
        metadata: {
          show_on_homepage: formData.show_on_homepage,
          show_in_menu: formData.show_in_menu,
        },
      }

      if (isEdit && selectedCategory) {
        const { error } = await supabase
          .from('categories')
          .update(categoryData)
          .eq('id', selectedCategory.id)

        if (error) throw error

        await logAudit(selectedCategory.id, 'update', selectedCategory as Record<string, unknown>, categoryData as Record<string, unknown>)
        toast.success('Category updated successfully')
      } else {
        const { data, error } = await supabase
          .from('categories')
          .insert(categoryData)
          .select()
          .single()

        if (error) throw error

        if (data) {
          await logAudit(data.id, 'create', null, categoryData as Record<string, unknown>)
        }
        toast.success('Category created successfully')
      }

      setShowAddDialog(false)
      setShowEditDialog(false)
      fetchCategories()
    } catch (error: unknown) {
      console.error('Error saving category:', error)
      const errorCode = (error as { code?: string })?.code
      if (errorCode === '23505') {
        toast.error('A category with this slug already exists')
      } else {
        toast.error('Failed to save category')
      }
    } finally {
      setSaving(false)
    }
  }

  // Delete category
  const deleteCategory = async () => {
    if (!selectedCategory || !deleteCheck?.canDelete) return

    setSaving(true)
    try {
      await logAudit(selectedCategory.id, 'delete', selectedCategory as Record<string, unknown>, null)

      const { error } = await supabase
        .from('categories')
        .delete()
        .eq('id', selectedCategory.id)

      if (error) throw error

      toast.success('Category deleted successfully')
      setShowDeleteDialog(false)
      setSelectedCategory(null)
      fetchCategories()
    } catch (error) {
      console.error('Error deleting category:', error)
      toast.error('Failed to delete category')
    } finally {
      setSaving(false)
    }
  }

  // Merge categories
  const mergeCategories = async () => {
    if (!selectedCategory || !mergeTarget) {
      toast.error('Please select a target category')
      return
    }

    setSaving(true)
    try {
      // Update all products in source category to target
      const { error: updateError } = await supabase
        .from('products')
        .update({ category_path: mergeTarget })
        .ilike('category_path', `${selectedCategory.path}%`)

      if (updateError) throw updateError

      // Log the merge
      await logAudit(selectedCategory.id, 'merge', { target: mergeTarget }, null, {
        merged_to: mergeTarget,
      })

      // Delete the source category
      const { error: deleteError } = await supabase
        .from('categories')
        .delete()
        .eq('id', selectedCategory.id)

      if (deleteError) throw deleteError

      toast.success('Categories merged successfully')
      setShowMergeDialog(false)
      fetchCategories()
    } catch (error) {
      console.error('Error merging categories:', error)
      toast.error('Failed to merge categories')
    } finally {
      setSaving(false)
    }
  }

  // Toggle visibility
  const toggleVisibility = async (category: Category, field: 'is_active' | 'is_featured') => {
    try {
      const newValue = !category[field]
      const { error } = await supabase
        .from('categories')
        .update({ [field]: newValue })
        .eq('id', category.id)

      if (error) throw error

      await logAudit(category.id, field === 'is_active' ? (newValue ? 'enable' : 'disable') : 'update', 
        { [field]: category[field] }, { [field]: newValue })

      toast.success(field === 'is_active' 
        ? (newValue ? 'Category enabled' : 'Category disabled')
        : (newValue ? 'Category featured' : 'Category unfeatured'))
      fetchCategories()
    } catch {
      toast.error('Failed to update category')
    }
  }

  // Move category up/down
  const moveCategory = async (category: Category, direction: 'up' | 'down') => {
    const siblings = category.parent_id 
      ? findCategory(categories, category.parent_id)?.children || []
      : categories

    const currentIndex = siblings.findIndex(c => c.id === category.id)
    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1

    if (targetIndex < 0 || targetIndex >= siblings.length) return

    const targetCategory = siblings[targetIndex]

    try {
      // Swap sort orders
      await supabase.from('categories').update({ sort_order: targetCategory.sort_order }).eq('id', category.id)
      await supabase.from('categories').update({ sort_order: category.sort_order }).eq('id', targetCategory.id)

      fetchCategories()
    } catch {
      toast.error('Failed to reorder category')
    }
  }

  // Get all flat categories for selectors
  const getAllCategories = (cats: Category[], level = 0): { id: string; name: string; level: number; path: string }[] => {
    let result: { id: string; name: string; level: number; path: string }[] = []
    cats.forEach(cat => {
      result.push({ id: cat.id, name: cat.name, level, path: cat.path })
      if (cat.children && cat.children.length > 0) {
        result = result.concat(getAllCategories(cat.children, level + 1))
      }
    })
    return result
  }

  // Filter categories
  const filterCategories = (cats: Category[], query: string, type: string, status: string): Category[] => {
    return cats.reduce((acc: Category[], cat) => {
      const matchesSearch = !query || 
        cat.name.toLowerCase().includes(query.toLowerCase()) ||
        cat.slug.toLowerCase().includes(query.toLowerCase())
      
      const matchesType = type === 'all' || cat.entity_type === type
      const matchesStatus = status === 'all' || 
        (status === 'active' && cat.is_active) ||
        (status === 'inactive' && !cat.is_active) ||
        (status === 'featured' && cat.is_featured)

      const filteredChildren = cat.children ? filterCategories(cat.children, query, type, status) : []

      if ((matchesSearch && matchesType && matchesStatus) || filteredChildren.length > 0) {
        acc.push({
          ...cat,
          children: filteredChildren.length > 0 ? filteredChildren : cat.children
        })
      }

      return acc
    }, [])
  }

  const filteredCategories = useMemo(() => 
    filterCategories(categories, searchQuery, filterType, filterStatus),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [categories, searchQuery, filterType, filterStatus]
  )

  const allCategoriesFlat = useMemo(() => getAllCategories(categories), 
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [categories]
  )

  const totalCategories = useMemo(() => {
    let count = 0
    const countAll = (cats: Category[]) => {
      cats.forEach(cat => {
        count++
        if (cat.children) countAll(cat.children)
      })
    }
    countAll(categories)
    return count
  }, [categories])

  // Format date
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  // Render category row
  const renderCategoryRow = (category: Category, depth = 0) => {
    const hasChildren = category.children && category.children.length > 0
    const isExpanded = expandedCategories.has(category.id)

    return (
      <div key={category.id}>
        <div 
          className={cn(
            "flex items-center gap-2 py-2 px-3 hover:bg-muted/50 rounded-md transition-colors",
            !category.is_active && "opacity-60"
          )}
          style={{ paddingLeft: `${depth * 24 + 12}px` }}
        >
          {/* Expand button */}
          <div className="w-6 flex-shrink-0">
            {hasChildren ? (
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={() => toggleExpand(category.id)}
              >
                {isExpanded ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </Button>
            ) : null}
          </div>

          {/* Icon */}
          <div className="w-8 flex-shrink-0 text-center">
            {category.icon ? (
              <span className="text-lg">{category.icon}</span>
            ) : hasChildren ? (
              <FolderOpen className="h-4 w-4 text-muted-foreground" />
            ) : (
              <Folder className="h-4 w-4 text-muted-foreground" />
            )}
          </div>

          {/* Name & badges */}
          <div className="flex-1 min-w-0 flex items-center gap-2">
            <span className="font-medium truncate">{category.name}</span>
            <Badge variant="outline" className="text-xs">
              L{category.level}
            </Badge>
            {!category.is_active && (
              <Badge variant="secondary" className="text-xs">Hidden</Badge>
            )}
            {category.is_featured && (
              <Badge className="text-xs bg-yellow-500">Featured</Badge>
            )}
          </div>

          {/* Slug */}
          <div className="hidden md:block w-40 text-sm text-muted-foreground truncate">
            /{category.slug}
          </div>

          {/* Item count */}
          <div className="hidden lg:block w-24 text-sm text-muted-foreground text-right">
            {category.product_count} items
          </div>

          {/* Entity type */}
          <div className="hidden lg:block w-24">
            <Badge variant="outline" className="text-xs capitalize">
              {category.entity_type}
            </Badge>
          </div>

          {/* Actions */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => openEditDialog(category)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </DropdownMenuItem>
              {category.level < 4 && (
                <DropdownMenuItem onClick={() => openAddDialog(category.id)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Child
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => toggleVisibility(category, 'is_active')}>
                {category.is_active ? (
                  <>
                    <EyeOff className="h-4 w-4 mr-2" />
                    Hide
                  </>
                ) : (
                  <>
                    <Eye className="h-4 w-4 mr-2" />
                    Show
                  </>
                )}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => toggleVisibility(category, 'is_featured')}>
                {category.is_featured ? (
                  <>
                    <StarOff className="h-4 w-4 mr-2" />
                    Unfeature
                  </>
                ) : (
                  <>
                    <Star className="h-4 w-4 mr-2" />
                    Feature
                  </>
                )}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => moveCategory(category, 'up')}>
                <ArrowUpDown className="h-4 w-4 mr-2" />
                Move Up
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => moveCategory(category, 'down')}>
                <ArrowUpDown className="h-4 w-4 mr-2 rotate-180" />
                Move Down
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => openMergeDialog(category)}>
                <Merge className="h-4 w-4 mr-2" />
                Merge Into...
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => openAuditDialog(category)}>
                <History className="h-4 w-4 mr-2" />
                View History
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                className="text-destructive"
                onClick={() => checkCanDelete(category)}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        
        {/* Children */}
        {hasChildren && isExpanded && (
          <div>
            {category.children!.map(child => renderCategoryRow(child, depth + 1))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <SEO title="Category Management - Admin" description="Manage product categories" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Category Management</h1>
          <p className="text-muted-foreground">
            {totalCategories} categories across {categories.length} top-level groups
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={fetchCategories}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline" size="sm" onClick={expandAll}>
            Expand All
          </Button>
          <Button variant="outline" size="sm" onClick={collapseAll}>
            Collapse
          </Button>
          <Button onClick={() => openAddDialog(null)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Category
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search categories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Entity type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {ENTITY_TYPES.map(t => (
                  <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Hidden</SelectItem>
                <SelectItem value="featured">Featured</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Category Tree */}
      <Card>
        <CardContent className="p-4">
          {loading ? (
            <div className="space-y-3">
              {[...Array(8)].map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              <FolderOpen className="h-12 w-12 mx-auto mb-4 opacity-30" />
              <p className="font-medium">No categories found</p>
              <p className="text-sm mt-1">
                {searchQuery ? 'Try a different search' : 'Create your first category'}
              </p>
              <Button className="mt-4" onClick={() => openAddDialog(null)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Category
              </Button>
            </div>
          ) : (
            <ScrollArea className="h-[600px]">
              {filteredCategories.map(category => renderCategoryRow(category))}
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog 
        open={showAddDialog || showEditDialog} 
        onOpenChange={(open) => {
          if (!open) {
            setShowAddDialog(false)
            setShowEditDialog(false)
          }
        }}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{showEditDialog ? 'Edit Category' : 'Add Category'}</DialogTitle>
            <DialogDescription>
              {showEditDialog ? 'Update category details and SEO settings' : 'Create a new category'}
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="general" className="mt-4">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="general">General</TabsTrigger>
              <TabsTrigger value="visibility">Visibility</TabsTrigger>
              <TabsTrigger value="seo">SEO</TabsTrigger>
            </TabsList>

            <TabsContent value="general" className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder="e.g., Electronics"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="slug">Slug *</Label>
                  <Input
                    id="slug"
                    value={formData.slug}
                    onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                    placeholder="e.g., electronics"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Category description..."
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="parent">Parent Category</Label>
                  <Select
                    value={formData.parent_id || 'none'}
                    onValueChange={(value) => setFormData(prev => ({
                      ...prev,
                      parent_id: value === 'none' ? null : value
                    }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select parent" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None (Root)</SelectItem>
                      {allCategoriesFlat
                        .filter(c => c.id !== selectedCategory?.id && c.level < 4)
                        .map(cat => (
                          <SelectItem key={cat.id} value={cat.id}>
                            {'—'.repeat(cat.level)} {cat.name}
                          </SelectItem>
                        ))
                      }
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="entity_type">Entity Type</Label>
                  <Select
                    value={formData.entity_type}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, entity_type: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ENTITY_TYPES.map(t => (
                        <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="icon">Icon (Emoji)</Label>
                  <Input
                    id="icon"
                    value={formData.icon}
                    onChange={(e) => setFormData(prev => ({ ...prev, icon: e.target.value }))}
                    placeholder="e.g., 📱"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sort_order">Sort Order</Label>
                  <Input
                    id="sort_order"
                    type="number"
                    value={formData.sort_order}
                    onChange={(e) => setFormData(prev => ({ ...prev, sort_order: parseInt(e.target.value) || 0 }))}
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="visibility" className="space-y-4 mt-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Active / Visible</Label>
                    <p className="text-sm text-muted-foreground">Show this category publicly</p>
                  </div>
                  <Switch
                    checked={formData.is_active}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Featured</Label>
                    <p className="text-sm text-muted-foreground">Highlight in featured sections</p>
                  </div>
                  <Switch
                    checked={formData.is_featured}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_featured: checked }))}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Show on Homepage</Label>
                    <p className="text-sm text-muted-foreground">Display in homepage category section</p>
                  </div>
                  <Switch
                    checked={formData.show_on_homepage}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, show_on_homepage: checked }))}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Show in Menu</Label>
                    <p className="text-sm text-muted-foreground">Include in navigation menus</p>
                  </div>
                  <Switch
                    checked={formData.show_in_menu}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, show_in_menu: checked }))}
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="seo" className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="seo_title">SEO Title</Label>
                <Input
                  id="seo_title"
                  value={formData.seo_title}
                  onChange={(e) => setFormData(prev => ({ ...prev, seo_title: e.target.value }))}
                  placeholder="Page title for search engines"
                />
                <p className="text-xs text-muted-foreground">
                  {formData.seo_title.length}/60 characters
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="seo_description">SEO Description</Label>
                <Textarea
                  id="seo_description"
                  value={formData.seo_description}
                  onChange={(e) => setFormData(prev => ({ ...prev, seo_description: e.target.value }))}
                  placeholder="Meta description for search engines"
                  rows={3}
                />
                <p className="text-xs text-muted-foreground">
                  {formData.seo_description.length}/160 characters
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="seo_keywords">SEO Keywords</Label>
                <Input
                  id="seo_keywords"
                  value={formData.seo_keywords}
                  onChange={(e) => setFormData(prev => ({ ...prev, seo_keywords: e.target.value }))}
                  placeholder="keyword1, keyword2, keyword3"
                />
                <p className="text-xs text-muted-foreground">Comma-separated keywords</p>
              </div>
              
              {/* SEO Preview */}
              <div className="mt-4 p-4 bg-muted rounded-lg">
                <p className="text-sm font-medium mb-2">Search Preview</p>
                <div className="space-y-1">
                  <p className="text-blue-600 text-lg truncate">
                    {formData.seo_title || formData.name || 'Category Title'}
                  </p>
                  <p className="text-green-700 text-sm">
                    bor.com/{formData.slug || 'category-slug'}
                  </p>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {formData.seo_description || formData.description || 'Category description will appear here...'}
                  </p>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter className="mt-6">
            <Button variant="outline" onClick={() => {
              setShowAddDialog(false)
              setShowEditDialog(false)
            }}>
              Cancel
            </Button>
            <Button onClick={() => saveCategory(showEditDialog)} disabled={saving}>
              {saving ? 'Saving...' : showEditDialog ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              {deleteCheck?.canDelete ? (
                'Delete Category'
              ) : (
                <>
                  <AlertTriangle className="h-5 w-5 text-yellow-500" />
                  Cannot Delete Category
                </>
              )}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {deleteCheck?.canDelete ? (
                `Are you sure you want to delete "${selectedCategory?.name}"? This action cannot be undone.`
              ) : (
                <div className="space-y-2">
                  <p>{deleteCheck?.reason}</p>
                  {deleteCheck?.products && deleteCheck.products > 0 && (
                    <p>• {deleteCheck.products} products</p>
                  )}
                  {deleteCheck?.services && deleteCheck.services > 0 && (
                    <p>• {deleteCheck.services} services</p>
                  )}
                  {deleteCheck?.children && deleteCheck.children > 0 && (
                    <p>• {deleteCheck.children} subcategories</p>
                  )}
                  <p className="font-medium mt-4">
                    Please migrate items to another category first, or use "Merge Into" to combine categories.
                  </p>
                </div>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            {deleteCheck?.canDelete ? (
              <AlertDialogAction onClick={deleteCategory} className="bg-destructive hover:bg-destructive/90">
                {saving ? 'Deleting...' : 'Delete'}
              </AlertDialogAction>
            ) : (
              <Button onClick={() => {
                setShowDeleteDialog(false)
                openMergeDialog(selectedCategory!)
              }}>
                Merge Instead
              </Button>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Merge Dialog */}
      <Dialog open={showMergeDialog} onOpenChange={setShowMergeDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Merge Category</DialogTitle>
            <DialogDescription>
              Move all items from "{selectedCategory?.name}" to another category, then delete it.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Target Category</Label>
              <Select value={mergeTarget} onValueChange={setMergeTarget}>
                <SelectTrigger>
                  <SelectValue placeholder="Select target category" />
                </SelectTrigger>
                <SelectContent>
                  {allCategoriesFlat
                    .filter(c => c.id !== selectedCategory?.id)
                    .map(cat => (
                      <SelectItem key={cat.id} value={cat.path}>
                        {'—'.repeat(cat.level)} {cat.name}
                      </SelectItem>
                    ))
                  }
                </SelectContent>
              </Select>
            </div>
            <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg text-sm">
              <p className="font-medium text-yellow-800 dark:text-yellow-200">
                ⚠️ This will:
              </p>
              <ul className="list-disc list-inside mt-2 text-yellow-700 dark:text-yellow-300">
                <li>Move all products from this category</li>
                <li>Delete the source category</li>
                <li>This action cannot be undone</li>
              </ul>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowMergeDialog(false)}>
              Cancel
            </Button>
            <Button onClick={mergeCategories} disabled={saving || !mergeTarget}>
              {saving ? 'Merging...' : 'Merge & Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Audit Log Dialog */}
      <Dialog open={showAuditDialog} onOpenChange={setShowAuditDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Category History</DialogTitle>
            <DialogDescription>
              Audit log for "{selectedCategory?.name}"
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="h-80">
            {auditLogs.length === 0 ? (
              <div className="py-8 text-center text-muted-foreground">
                <History className="h-10 w-10 mx-auto mb-2 opacity-30" />
                <p>No history available</p>
              </div>
            ) : (
              <div className="space-y-3">
                {auditLogs.map((log) => (
                  <div key={log.id} className="p-3 border rounded-lg">
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="capitalize">
                        {log.action}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {formatDate(log.created_at)}
                      </span>
                    </div>
                    <p className="text-sm mt-2 text-muted-foreground">
                      By: {log.actor_email || 'System'}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  )
}
