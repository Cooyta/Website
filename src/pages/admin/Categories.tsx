// src/pages/admin/Categories.tsx
// Admin category management page

import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { useAuth } from '@/contexts/AuthContext'
import { useNavigate } from 'react-router-dom'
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
import { SEO } from '@/components/SEO'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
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
  ArrowUpDown,
  Eye,
  EyeOff
} from 'lucide-react'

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
  is_active: boolean
  is_featured: boolean
  sort_order: number
  product_count: number
  seo_title: string | null
  seo_description: string | null
  created_at: string
  children?: Category[]
}

interface CategoryFormData {
  name: string
  slug: string
  description: string
  icon: string
  parent_id: string | null
  is_active: boolean
  is_featured: boolean
  seo_title: string
  seo_description: string
}

const initialFormData: CategoryFormData = {
  name: '',
  slug: '',
  description: '',
  icon: '',
  parent_id: null,
  is_active: true,
  is_featured: false,
  seo_title: '',
  seo_description: ''
}

export default function AdminCategories() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set())
  
  // Dialog states
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null)
  const [formData, setFormData] = useState<CategoryFormData>(initialFormData)
  const [saving, setSaving] = useState(false)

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

      // First pass: create map
      data?.forEach(cat => {
        categoryMap.set(cat.id, { ...cat, children: [] })
      })

      // Second pass: build tree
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

  // Handle name change with auto-slug
  const handleNameChange = (name: string) => {
    setFormData(prev => ({
      ...prev,
      name,
      slug: generateSlug(name)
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

  // Open add dialog
  const openAddDialog = (parentId: string | null = null) => {
    setFormData({
      ...initialFormData,
      parent_id: parentId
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
      is_active: category.is_active,
      is_featured: category.is_featured,
      seo_title: category.seo_title || '',
      seo_description: category.seo_description || ''
    })
    setShowEditDialog(true)
  }

  // Open delete dialog
  const openDeleteDialog = (category: Category) => {
    setSelectedCategory(category)
    setShowDeleteDialog(true)
  }

  // Calculate path for new category
  const calculatePath = async (parentId: string | null, slug: string): Promise<string> => {
    if (!parentId) {
      return slug.replace(/-/g, '_')
    }

    const { data: parent } = await supabase
      .from('categories')
      .select('path, level')
      .eq('id', parentId)
      .single()

    if (parent) {
      return `${parent.path}.${slug.replace(/-/g, '_')}`
    }

    return slug.replace(/-/g, '_')
  }

  // Calculate level for new category
  const calculateLevel = async (parentId: string | null): Promise<number> => {
    if (!parentId) return 1

    const { data: parent } = await supabase
      .from('categories')
      .select('level')
      .eq('id', parentId)
      .single()

    return parent ? parent.level + 1 : 1
  }

  // Save category (create or update)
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
        path,
        level,
        is_active: formData.is_active,
        is_featured: formData.is_featured,
        seo_title: formData.seo_title || null,
        seo_description: formData.seo_description || null
      }

      if (isEdit && selectedCategory) {
        const { error } = await supabase
          .from('categories')
          .update(categoryData)
          .eq('id', selectedCategory.id)

        if (error) throw error
        toast.success('Category updated successfully')
      } else {
        const { error } = await supabase
          .from('categories')
          .insert(categoryData)

        if (error) throw error
        toast.success('Category created successfully')
      }

      setShowAddDialog(false)
      setShowEditDialog(false)
      fetchCategories()
    } catch (error: any) {
      console.error('Error saving category:', error)
      if (error.code === '23505') {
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
    if (!selectedCategory) return

    setSaving(true)
    try {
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

  // Toggle category active status
  const toggleActive = async (category: Category) => {
    try {
      const { error } = await supabase
        .from('categories')
        .update({ is_active: !category.is_active })
        .eq('id', category.id)

      if (error) throw error

      toast.success(category.is_active ? 'Category disabled' : 'Category enabled')
      fetchCategories()
    } catch (error) {
      console.error('Error toggling category:', error)
      toast.error('Failed to update category')
    }
  }

  // Get all flat categories for parent selector
  const getAllCategories = (cats: Category[], level = 0): { id: string; name: string; level: number }[] => {
    let result: { id: string; name: string; level: number }[] = []
    cats.forEach(cat => {
      result.push({ id: cat.id, name: cat.name, level })
      if (cat.children && cat.children.length > 0) {
        result = result.concat(getAllCategories(cat.children, level + 1))
      }
    })
    return result
  }

  // Render category row with children
  const renderCategoryRow = (category: Category, depth = 0) => {
    const hasChildren = category.children && category.children.length > 0
    const isExpanded = expandedCategories.has(category.id)

    return (
      <>
        <TableRow key={category.id} className={depth > 0 ? 'bg-muted/30' : ''}>
          <TableCell className="font-medium">
            <div className="flex items-center gap-2" style={{ paddingLeft: `${depth * 24}px` }}>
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
              ) : (
                <div className="w-6" />
              )}
              {hasChildren ? (
                <FolderOpen className="h-4 w-4 text-muted-foreground" />
              ) : (
                <Folder className="h-4 w-4 text-muted-foreground" />
              )}
              <span className="flex items-center gap-2">
                {category.icon && <span>{category.icon}</span>}
                {category.name}
              </span>
            </div>
          </TableCell>
          <TableCell className="text-muted-foreground text-sm">{category.slug}</TableCell>
          <TableCell>
            <Badge variant="outline">Level {category.level}</Badge>
          </TableCell>
          <TableCell className="text-right">{category.product_count}</TableCell>
          <TableCell>
            <Badge variant={category.is_active ? 'default' : 'secondary'}>
              {category.is_active ? 'Active' : 'Inactive'}
            </Badge>
          </TableCell>
          <TableCell>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => openEditDialog(category)}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </DropdownMenuItem>
                {category.level < 4 && (
                  <DropdownMenuItem onClick={() => openAddDialog(category.id)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Subcategory
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={() => toggleActive(category)}>
                  {category.is_active ? (
                    <>
                      <EyeOff className="h-4 w-4 mr-2" />
                      Disable
                    </>
                  ) : (
                    <>
                      <Eye className="h-4 w-4 mr-2" />
                      Enable
                    </>
                  )}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-destructive"
                  onClick={() => openDeleteDialog(category)}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </TableCell>
        </TableRow>
        {hasChildren && isExpanded && category.children!.map(child => 
          renderCategoryRow(child, depth + 1)
        )}
      </>
    )
  }

  // Filter categories by search
  const filterCategories = (cats: Category[], query: string): Category[] => {
    if (!query) return cats

    return cats.reduce((acc: Category[], cat) => {
      const matchesSearch = cat.name.toLowerCase().includes(query.toLowerCase()) ||
                           cat.slug.toLowerCase().includes(query.toLowerCase())
      
      const filteredChildren = cat.children ? filterCategories(cat.children, query) : []
      
      if (matchesSearch || filteredChildren.length > 0) {
        acc.push({
          ...cat,
          children: filteredChildren.length > 0 ? filteredChildren : cat.children
        })
      }
      
      return acc
    }, [])
  }

  const filteredCategories = filterCategories(categories, searchQuery)
  const allCategoriesFlat = getAllCategories(categories)

  return (
    <div className="space-y-6">
      <SEO title="Category Management - Admin" description="Manage product categories" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Category Management</h1>
          <p className="text-muted-foreground">Manage your product category hierarchy</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchCategories}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={() => openAddDialog(null)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Category
          </Button>
        </div>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search categories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Categories Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-4">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">
              <FolderOpen className="h-12 w-12 mx-auto mb-4 opacity-30" />
              <p>No categories found</p>
              <Button variant="outline" className="mt-4" onClick={() => openAddDialog(null)}>
                <Plus className="h-4 w-4 mr-2" />
                Create First Category
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[300px]">Name</TableHead>
                  <TableHead>Slug</TableHead>
                  <TableHead>Level</TableHead>
                  <TableHead className="text-right">Products</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCategories.map(category => renderCategoryRow(category))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={showAddDialog || showEditDialog} onOpenChange={(open) => {
        if (!open) {
          setShowAddDialog(false)
          setShowEditDialog(false)
        }
      }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{showEditDialog ? 'Edit Category' : 'Add Category'}</DialogTitle>
            <DialogDescription>
              {showEditDialog ? 'Update category details' : 'Create a new category'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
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
                  <SelectValue placeholder="Select parent (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None (Root Category)</SelectItem>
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
              <Label htmlFor="icon">Icon (Emoji)</Label>
              <Input
                id="icon"
                value={formData.icon}
                onChange={(e) => setFormData(prev => ({ ...prev, icon: e.target.value }))}
                placeholder="e.g., 📱"
              />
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
                <Label htmlFor="seo_title">SEO Title</Label>
                <Input
                  id="seo_title"
                  value={formData.seo_title}
                  onChange={(e) => setFormData(prev => ({ ...prev, seo_title: e.target.value }))}
                  placeholder="SEO title..."
                />
              </div>
              <div className="flex items-center gap-4 pt-6">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={formData.is_active}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
                  />
                  <Label>Active</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={formData.is_featured}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_featured: checked }))}
                  />
                  <Label>Featured</Label>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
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
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Category</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{selectedCategory?.name}"?
              {selectedCategory?.children && selectedCategory.children.length > 0 && (
                <span className="block mt-2 text-destructive">
                  Warning: This will also delete all subcategories!
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={deleteCategory} disabled={saving}>
              {saving ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

