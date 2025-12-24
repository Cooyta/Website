import { useState } from 'react'
import { Filter, X, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import { 
  CONDITION_OPTIONS, 
  PRICE_RANGES, 
  RATING_OPTIONS, 
  AVAILABILITY_OPTIONS,
  SELLER_TYPE_OPTIONS,
  SHIPPING_OPTIONS
} from '@/lib/categories'

export interface FilterState {
  conditions: string[]
  priceRange: [number, number]
  minRating: number | null
  availability: string[]
  sellerType: string[]
  shipping: string[]
  brands: string[]
}

interface ProductFiltersProps {
  filters: FilterState
  onFiltersChange: (filters: FilterState) => void
  brands?: string[]
  className?: string
}

const initialFilters: FilterState = {
  conditions: [],
  priceRange: [0, 1000],
  minRating: null,
  availability: [],
  sellerType: [],
  shipping: [],
  brands: []
}

export function ProductFilters({ 
  filters, 
  onFiltersChange, 
  brands = [],
  className 
}: ProductFiltersProps) {
  const [openSections, setOpenSections] = useState<Set<string>>(
    new Set(['condition', 'price', 'rating'])
  )

  const toggleSection = (section: string) => {
    setOpenSections(prev => {
      const next = new Set(prev)
      if (next.has(section)) {
        next.delete(section)
      } else {
        next.add(section)
      }
      return next
    })
  }

  const toggleCondition = (condition: string) => {
    const newConditions = filters.conditions.includes(condition)
      ? filters.conditions.filter(c => c !== condition)
      : [...filters.conditions, condition]
    onFiltersChange({ ...filters, conditions: newConditions })
  }

  const toggleAvailability = (value: string) => {
    const newAvailability = filters.availability.includes(value)
      ? filters.availability.filter(a => a !== value)
      : [...filters.availability, value]
    onFiltersChange({ ...filters, availability: newAvailability })
  }

  const toggleSellerType = (value: string) => {
    const newSellerType = filters.sellerType.includes(value)
      ? filters.sellerType.filter(s => s !== value)
      : [...filters.sellerType, value]
    onFiltersChange({ ...filters, sellerType: newSellerType })
  }

  const toggleShipping = (value: string) => {
    const newShipping = filters.shipping.includes(value)
      ? filters.shipping.filter(s => s !== value)
      : [...filters.shipping, value]
    onFiltersChange({ ...filters, shipping: newShipping })
  }

  const toggleBrand = (brand: string) => {
    const newBrands = filters.brands.includes(brand)
      ? filters.brands.filter(b => b !== brand)
      : [...filters.brands, brand]
    onFiltersChange({ ...filters, brands: newBrands })
  }

  const clearFilters = () => {
    onFiltersChange(initialFilters)
  }

  const activeFilterCount = 
    filters.conditions.length +
    filters.availability.length +
    filters.sellerType.length +
    filters.shipping.length +
    filters.brands.length +
    (filters.minRating ? 1 : 0) +
    (filters.priceRange[0] > 0 || filters.priceRange[1] < 1000 ? 1 : 0)

  const FilterSection = ({ 
    id, 
    title, 
    children 
  }: { 
    id: string
    title: string
    children: React.ReactNode 
  }) => (
    <Collapsible 
      open={openSections.has(id)} 
      onOpenChange={() => toggleSection(id)}
    >
      <CollapsibleTrigger className="flex items-center justify-between w-full py-3 font-medium hover:text-primary">
        {title}
        <ChevronDown className={cn(
          'h-4 w-4 transition-transform',
          openSections.has(id) && 'rotate-180'
        )} />
      </CollapsibleTrigger>
      <CollapsibleContent className="pb-4">
        {children}
      </CollapsibleContent>
    </Collapsible>
  )

  const filterContent = (
    <div className={cn('space-y-2', className)}>
      {/* Clear Filters */}
      {activeFilterCount > 0 && (
        <div className="flex items-center justify-between pb-4">
          <span className="text-sm text-muted-foreground">
            {activeFilterCount} filter{activeFilterCount !== 1 ? 's' : ''} applied
          </span>
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            Clear all
          </Button>
        </div>
      )}

      <Separator />

      {/* Condition */}
      <FilterSection id="condition" title="Condition">
        <div className="space-y-2">
          {CONDITION_OPTIONS.map(option => (
            <div key={option.value} className="flex items-center space-x-2">
              <Checkbox
                id={`condition-${option.value}`}
                checked={filters.conditions.includes(option.value)}
                onCheckedChange={() => toggleCondition(option.value)}
              />
              <Label 
                htmlFor={`condition-${option.value}`}
                className="text-sm font-normal cursor-pointer"
              >
                {option.label}
              </Label>
            </div>
          ))}
        </div>
      </FilterSection>

      <Separator />

      {/* Price Range */}
      <FilterSection id="price" title="Price">
        <div className="space-y-4">
          <Slider
            value={filters.priceRange}
            min={0}
            max={1000}
            step={10}
            onValueChange={(value) => onFiltersChange({ 
              ...filters, 
              priceRange: value as [number, number] 
            })}
          />
          <div className="flex items-center justify-between text-sm">
            <span>${filters.priceRange[0]}</span>
            <span>${filters.priceRange[1]}+</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {PRICE_RANGES.map(range => (
              <Badge
                key={range.label}
                variant={
                  filters.priceRange[0] === range.min && 
                  filters.priceRange[1] === (range.max || 1000)
                    ? 'default'
                    : 'outline'
                }
                className="cursor-pointer"
                onClick={() => onFiltersChange({
                  ...filters,
                  priceRange: [range.min, range.max || 1000]
                })}
              >
                {range.label}
              </Badge>
            ))}
          </div>
        </div>
      </FilterSection>

      <Separator />

      {/* Rating */}
      <FilterSection id="rating" title="Rating">
        <div className="space-y-2">
          {RATING_OPTIONS.map(option => (
            <div key={option.value} className="flex items-center space-x-2">
              <Checkbox
                id={`rating-${option.value}`}
                checked={filters.minRating === option.value}
                onCheckedChange={(checked) => onFiltersChange({
                  ...filters,
                  minRating: checked ? option.value : null
                })}
              />
              <Label 
                htmlFor={`rating-${option.value}`}
                className="text-sm font-normal cursor-pointer flex items-center gap-1"
              >
                <span className="text-yellow-500">{'★'.repeat(option.value)}</span>
                <span className="text-muted-foreground">{'★'.repeat(5 - option.value)}</span>
                <span className="ml-1">{option.label}</span>
              </Label>
            </div>
          ))}
        </div>
      </FilterSection>

      <Separator />

      {/* Availability */}
      <FilterSection id="availability" title="Availability">
        <div className="space-y-2">
          {AVAILABILITY_OPTIONS.map(option => (
            <div key={option.value} className="flex items-center space-x-2">
              <Checkbox
                id={`availability-${option.value}`}
                checked={filters.availability.includes(option.value)}
                onCheckedChange={() => toggleAvailability(option.value)}
              />
              <Label 
                htmlFor={`availability-${option.value}`}
                className="text-sm font-normal cursor-pointer"
              >
                {option.label}
              </Label>
            </div>
          ))}
        </div>
      </FilterSection>

      <Separator />

      {/* Shipping */}
      <FilterSection id="shipping" title="Shipping">
        <div className="space-y-2">
          {SHIPPING_OPTIONS.map(option => (
            <div key={option.value} className="flex items-center space-x-2">
              <Checkbox
                id={`shipping-${option.value}`}
                checked={filters.shipping.includes(option.value)}
                onCheckedChange={() => toggleShipping(option.value)}
              />
              <Label 
                htmlFor={`shipping-${option.value}`}
                className="text-sm font-normal cursor-pointer"
              >
                {option.label}
              </Label>
            </div>
          ))}
        </div>
      </FilterSection>

      <Separator />

      {/* Seller Type */}
      <FilterSection id="seller" title="Seller Type">
        <div className="space-y-2">
          {SELLER_TYPE_OPTIONS.map(option => (
            <div key={option.value} className="flex items-center space-x-2">
              <Checkbox
                id={`seller-${option.value}`}
                checked={filters.sellerType.includes(option.value)}
                onCheckedChange={() => toggleSellerType(option.value)}
              />
              <Label 
                htmlFor={`seller-${option.value}`}
                className="text-sm font-normal cursor-pointer"
              >
                {option.label}
              </Label>
            </div>
          ))}
        </div>
      </FilterSection>

      {/* Brands */}
      {brands.length > 0 && (
        <>
          <Separator />
          <FilterSection id="brand" title="Brand">
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {brands.map(brand => (
                <div key={brand} className="flex items-center space-x-2">
                  <Checkbox
                    id={`brand-${brand}`}
                    checked={filters.brands.includes(brand)}
                    onCheckedChange={() => toggleBrand(brand)}
                  />
                  <Label 
                    htmlFor={`brand-${brand}`}
                    className="text-sm font-normal cursor-pointer"
                  >
                    {brand}
                  </Label>
                </div>
              ))}
            </div>
          </FilterSection>
        </>
      )}
    </div>
  )

  return filterContent
}

// Mobile filters in a sheet
export function MobileProductFilters(props: ProductFiltersProps) {
  const [open, setOpen] = useState(false)

  const activeCount = 
    props.filters.conditions.length +
    props.filters.availability.length +
    props.filters.sellerType.length +
    props.filters.shipping.length +
    props.filters.brands.length +
    (props.filters.minRating ? 1 : 0)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="md:hidden relative">
          <Filter className="h-4 w-4 mr-2" />
          Filters
          {activeCount > 0 && (
            <Badge className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center">
              {activeCount}
            </Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-80">
        <SheetHeader>
          <SheetTitle>Filters</SheetTitle>
        </SheetHeader>
        <ScrollArea className="h-[calc(100vh-6rem)] mt-4 pr-4">
          <ProductFilters {...props} />
        </ScrollArea>
      </SheetContent>
    </Sheet>
  )
}

// Export initial filters for use in pages
export { initialFilters }

