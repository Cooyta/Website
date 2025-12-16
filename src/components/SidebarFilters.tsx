import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Star, SlidersHorizontal, X } from 'lucide-react'
import { supabase } from '@/integrations/supabase/client'
import { useResolution } from '@/contexts/ResolutionContext'
import { useRootCategories } from '@/hooks/useCategories'
import type { CategoryData } from '@/types/product'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface SidebarFiltersProps {
  onFiltersChange?: (filters: Record<string, unknown>) => void;
  className?: string;
}

export const SidebarFilters = ({ onFiltersChange, className }: SidebarFiltersProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isMobile } = useResolution();

  // Parse URL parameters for initial state
  const urlParams = new URLSearchParams(location.search);
  const initialCategory = urlParams.get('category') || 'all';
  const initialQuery = urlParams.get('q') || '';

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedMaterial, setSelectedMaterial] = useState<string>('all');
  const [priceRange, setPriceRange] = useState<number[]>([0, 200]);
  const [itemRating, setItemRating] = useState<number>(0);
  const [sellerRating, setSellerRating] = useState<number>(0);
  const [isExpanded, setIsExpanded] = useState(!isMobile);

  const { categories: rootCategories } = useRootCategories();

  const [categoryData, setCategoryData] = useState<CategoryData>({
    id: '',
    name: '',
    slug: '',
    level: 0,
    materials: [],
    minPrice: 0,
    maxPrice: 1000,
    products: []
  })

  useEffect(() => {
    const fetchCategoryData = async () => {
      let query = supabase
        .from('products')
        .select('material, price, category_path')
        .eq('status', 'active')

      if (selectedCategory !== 'all') {
        // Use ltree containment for hierarchical filtering
        query = query.filter('category_path', '@>', selectedCategory)
      }

      const { data } = await query.limit(1000)

      if (data) {
        const materials = Array.from(new Set(data.map(p => p.material).filter(Boolean))).sort() as string[]
        const prices = data.map(p => Number(p.price)).filter(p => p > 0)
        const minPrice = prices.length > 0 ? Math.min(...prices) : 0
        const maxPrice = prices.length > 0 ? Math.max(...prices) : 200

        setCategoryData(prev => ({
          ...prev,
          materials,
          minPrice,
          maxPrice,
          products: data
        }))
      }
    }
    fetchCategoryData()
  }, [selectedCategory])

  // Update price range when category changes
  useEffect(() => {
    setPriceRange([categoryData.minPrice, categoryData.maxPrice]);
  }, [categoryData.minPrice, categoryData.maxPrice]);

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();

    if (initialQuery) params.set('q', initialQuery);
    if (selectedCategory !== 'all') params.set('category', selectedCategory);
    if (selectedType !== 'all') params.set('type', selectedType);
    if (selectedMaterial !== 'all') params.set('material', selectedMaterial);
    if (priceRange[0] !== categoryData.minPrice || priceRange[1] !== categoryData.maxPrice) {
      params.set('minPrice', priceRange[0].toString());
      params.set('maxPrice', priceRange[1].toString());
    }
    if (itemRating > 0) params.set('itemRating', itemRating.toString());
    if (sellerRating > 0) params.set('sellerRating', sellerRating.toString());

    const newSearch = params.toString();
    if (newSearch !== location.search.slice(1)) {
      navigate(`${location.pathname}?${newSearch}`, { replace: true });
    }

    // Notify parent component of filter changes
    if (onFiltersChange) {
      onFiltersChange({
        category: selectedCategory,
        type: selectedType,
        material: selectedMaterial,
        priceRange,
        itemRating,
        sellerRating
      });
    }
  }, [selectedCategory, selectedType, selectedMaterial, priceRange, itemRating, sellerRating, navigate, location, initialQuery, categoryData, onFiltersChange]);

  const resetFilters = () => {
    setSelectedCategory('all');
    setSelectedType('all');
    setSelectedMaterial('all');
    setPriceRange([categoryData.minPrice, categoryData.maxPrice]);
    setItemRating(0);
    setSellerRating(0);
  };

  const hasActiveFilters = selectedCategory !== 'all' || selectedType !== 'all' ||
                          selectedMaterial !== 'all' || itemRating > 0 || sellerRating > 0 ||
                          priceRange[0] !== categoryData.minPrice || priceRange[1] !== categoryData.maxPrice;

  return (
    <div className={className}>
      {/* Filter Toggle Button (Mobile) */}
      {isMobile && (
        <Button
          variant="outline"
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full mb-4 flex items-center gap-2"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters
          {hasActiveFilters && (
            <Badge variant="secondary" className="ml-auto">
              Active
            </Badge>
          )}
        </Button>
      )}

      {/* Filters Panel */}
      {(!isMobile || isExpanded) && (
        <div className="space-y-4">
          {/* Category */}
          <div>
            <Label className="text-sm font-medium mb-2 block">Category</Label>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {rootCategories.map((category) => (
                  <SelectItem key={category.id} value={category.path}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Type */}
          <div>
            <Label className="text-sm font-medium mb-2 block">Type</Label>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="type-all"
                  checked={selectedType === 'all'}
                  onCheckedChange={() => setSelectedType('all')}
                />
                <label htmlFor="type-all" className="text-sm cursor-pointer">
                  All Types
                </label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="type-handmade"
                  checked={selectedType === 'Handmade'}
                  onCheckedChange={() => setSelectedType('Handmade')}
                />
                <label htmlFor="type-handmade" className="text-sm cursor-pointer">
                  Handmade
                </label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="type-professional"
                  checked={selectedType === 'Professional'}
                  onCheckedChange={() => setSelectedType('Professional')}
                />
                <label htmlFor="type-professional" className="text-sm cursor-pointer">
                  Professional
                </label>
              </div>
            </div>
          </div>

          {/* Material */}
          {categoryData.materials.length > 0 && (
            <div>
              <Label className="text-sm font-medium mb-2 block">Material</Label>
              <Select value={selectedMaterial} onValueChange={setSelectedMaterial}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Materials</SelectItem>
                  {categoryData.materials.map(material => (
                    <SelectItem key={material} value={material}>{material}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Price Range */}
          <div>
            <Label className="text-sm font-medium mb-2 block">
              Price: ${priceRange[0]} - ${priceRange[1]}
            </Label>
            <Slider
              value={priceRange}
              onValueChange={setPriceRange}
              min={categoryData.minPrice}
              max={categoryData.maxPrice}
              step={5}
              className="mb-2"
            />
          </div>

          {/* Item Rating */}
          <div>
            <Label className="text-sm font-medium mb-2 block">Item Rating</Label>
            <div className="flex gap-1">
              {[0, 1, 2, 3, 4, 5].map(rating => (
                <Button
                  key={rating}
                  variant={itemRating === rating ? "default" : "outline"}
                  size="sm"
                  onClick={() => setItemRating(rating)}
                  className="flex-1 text-xs"
                >
                  {rating === 0 ? 'All' : `${rating}+`}
                  {rating > 0 && <Star className="h-3 w-3 ml-1 fill-current" />}
                </Button>
              ))}
            </div>
          </div>

          {/* Seller Rating */}
          <div>
            <Label className="text-sm font-medium mb-2 block">Seller Rating</Label>
            <div className="flex gap-1">
              {[0, 1, 2, 3, 4, 5].map(rating => (
                <Button
                  key={rating}
                  variant={sellerRating === rating ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSellerRating(rating)}
                  className="flex-1 text-xs"
                >
                  {rating === 0 ? 'All' : `${rating}+`}
                  {rating > 0 && <Star className="h-3 w-3 ml-1 fill-current" />}
                </Button>
              ))}
            </div>
          </div>

          {/* Reset Filters */}
          {hasActiveFilters && (
            <Button
              variant="outline"
              size="sm"
              onClick={resetFilters}
              className="w-full flex items-center gap-2"
            >
              <X className="h-4 w-4" />
              Reset Filters
            </Button>
          )}
        </div>
      )}
    </div>
  );
};
