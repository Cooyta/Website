// ===============================
// UNIFIED CATEGORY SYSTEM
// ===============================
// TypeScript types and utilities for the category system

export type EntityType = 'product' | 'auction' | 'service' | 'content'

export interface Category {
  id: string
  name: string
  slug: string
  description?: string
  path: string
  level: number
  parent_id?: string
  sort_order: number
  is_active: boolean
  entity_type: EntityType | 'all'
  icon?: string
  seo_title?: string
  seo_description?: string
  seo_keywords?: string[]
  created_at?: string
  updated_at?: string
  children?: Category[]
}

export interface Tag {
  id: string
  name: string
  slug: string
  description?: string
  usage_count: number
  is_trending: boolean
  created_at?: string
  updated_at?: string
}

export interface EntityTag {
  id: string
  entity_id: string
  entity_type: EntityType
  tag_id: string
  created_at?: string
  tag?: Tag
}

// Product filter types
export type FilterType = 
  | 'condition'
  | 'price_range'
  | 'brand'
  | 'size'
  | 'color'
  | 'material'
  | 'shipping'
  | 'location'
  | 'rating'
  | 'availability'
  | 'seller_type'

export interface ProductFilter {
  id: string
  category_path?: string
  filter_type: FilterType
  filter_values: Record<string, unknown>
  display_order: number
  is_active: boolean
}

// Condition options for products
export const CONDITION_OPTIONS = [
  { value: 'new', label: 'New' },
  { value: 'used', label: 'Used' },
  { value: 'refurbished', label: 'Refurbished' },
  { value: 'handmade', label: 'Handmade' },
] as const

// Price range presets
export const PRICE_RANGES = [
  { min: 0, max: 25, label: 'Under $25' },
  { min: 25, max: 50, label: '$25 - $50' },
  { min: 50, max: 100, label: '$50 - $100' },
  { min: 100, max: 250, label: '$100 - $250' },
  { min: 250, max: 500, label: '$250 - $500' },
  { min: 500, max: null, label: '$500+' },
] as const

// Rating filter options
export const RATING_OPTIONS = [
  { value: 4, label: '4 Stars & Up' },
  { value: 3, label: '3 Stars & Up' },
  { value: 2, label: '2 Stars & Up' },
  { value: 1, label: '1 Star & Up' },
] as const

// Availability options
export const AVAILABILITY_OPTIONS = [
  { value: 'in_stock', label: 'In Stock' },
  { value: 'preorder', label: 'Pre-Order' },
  { value: 'made_to_order', label: 'Made to Order' },
] as const

// Seller type options
export const SELLER_TYPE_OPTIONS = [
  { value: 'store', label: 'Store' },
  { value: 'individual', label: 'Individual' },
  { value: 'verified', label: 'Verified Seller' },
] as const

// Shipping options
export const SHIPPING_OPTIONS = [
  { value: 'free', label: 'Free Shipping' },
  { value: 'express', label: 'Express Shipping' },
  { value: 'local_pickup', label: 'Local Pickup' },
  { value: 'international', label: 'Ships Internationally' },
] as const

// ===============================
// PRODUCT CATEGORIES (static reference)
// ===============================
export const PRODUCT_CATEGORIES = {
  electronics: {
    name: 'Electronics',
    slug: 'electronics',
    icon: 'Cpu',
    subcategories: ['smartphones', 'laptops-computers', 'tvs-home-theater', 'cameras-photography', 'audio-headphones', 'wearables']
  },
  'fashion-apparel': {
    name: 'Fashion & Apparel',
    slug: 'fashion-apparel',
    icon: 'Shirt',
    subcategories: ['men', 'women', 'kids', 'shoes', 'fashion-accessories']
  },
  'home-living': {
    name: 'Home & Living',
    slug: 'home-living',
    icon: 'Home',
    subcategories: ['furniture', 'kitchen-dining', 'decor', 'bedding-bath', 'garden-outdoor']
  },
  'beauty-health': {
    name: 'Beauty & Health',
    slug: 'beauty-health',
    icon: 'Sparkles',
    subcategories: ['skincare', 'haircare', 'makeup', 'personal-care']
  },
  'sports-outdoors': {
    name: 'Sports & Outdoors',
    slug: 'sports-outdoors',
    icon: 'Dumbbell',
    subcategories: ['fitness-equipment', 'outdoor-gear', 'sportswear']
  },
  gaming: {
    name: 'Gaming',
    slug: 'gaming',
    icon: 'Gamepad2',
    subcategories: ['consoles', 'games', 'gaming-accessories']
  },
  collectibles: {
    name: 'Collectibles',
    slug: 'collectibles',
    icon: 'Trophy',
    subcategories: ['trading-cards', 'figurines', 'memorabilia']
  },
  automotive: {
    name: 'Automotive',
    slug: 'automotive',
    icon: 'Car',
    subcategories: ['car-accessories', 'motorcycle-accessories', 'auto-tools-parts']
  },
  'tools-diy': {
    name: 'Tools & DIY',
    slug: 'tools-diy',
    icon: 'Wrench',
    subcategories: ['power-tools', 'hand-tools', 'home-improvement']
  },
  'kids-toys': {
    name: 'Kids & Toys',
    slug: 'kids-toys',
    icon: 'Baby',
    subcategories: ['toys', 'baby-toddler', 'kids-games']
  },
  pets: {
    name: 'Pets',
    slug: 'pets',
    icon: 'PawPrint',
    subcategories: ['pet-supplies', 'pet-food']
  },
  'digital-goods': {
    name: 'Digital Goods',
    slug: 'digital-goods',
    icon: 'Download',
    subcategories: ['software', 'ebooks', 'music-media']
  }
} as const

// ===============================
// SERVICE CATEGORIES (static reference)
// ===============================
export const SERVICE_CATEGORIES = {
  'design-branding': {
    name: 'Design & Branding',
    slug: 'design-branding',
    icon: 'Palette',
    subcategories: ['logo-design', 'ui-ux-design', 'graphic-design']
  },
  'programming-tech': {
    name: 'Programming & Tech',
    slug: 'programming-tech',
    icon: 'Code',
    subcategories: ['web-development', 'mobile-apps', 'ai-ml-data']
  },
  'marketing-seo': {
    name: 'Marketing & SEO',
    slug: 'marketing-seo',
    icon: 'TrendingUp',
    subcategories: ['social-media', 'ads-campaigns', 'seo-optimization']
  },
  'writing-translation': {
    name: 'Writing & Translation',
    slug: 'writing-translation',
    icon: 'PenTool',
    subcategories: ['articles-blogs', 'copywriting', 'translation']
  },
  'video-animation': {
    name: 'Video & Animation',
    slug: 'video-animation',
    icon: 'Video',
    subcategories: ['video-editing', 'animation', 'motion-graphics']
  },
  'music-audio': {
    name: 'Music & Audio',
    slug: 'music-audio',
    icon: 'Music',
    subcategories: ['music-production', 'voice-over', 'audio-editing']
  },
  'lifestyle-services': {
    name: 'Lifestyle',
    slug: 'lifestyle-services',
    icon: 'Heart',
    subcategories: ['fitness-coaching', 'cooking', 'personal-growth']
  },
  'business-support': {
    name: 'Business Support',
    slug: 'business-support',
    icon: 'Briefcase',
    subcategories: ['virtual-assistant', 'data-entry', 'admin-tasks']
  },
  'consulting-coaching': {
    name: 'Consulting & Coaching',
    slug: 'consulting-coaching',
    icon: 'Users',
    subcategories: ['business-consulting', 'career-coaching']
  },
  'repair-installation': {
    name: 'Repair & Installation',
    slug: 'repair-installation',
    icon: 'Tool',
    subcategories: ['electronics-repair', 'home-repair', 'appliance-installation']
  },
  'local-services': {
    name: 'Local Services',
    slug: 'local-services',
    icon: 'MapPin',
    subcategories: ['cleaning', 'moving', 'events']
  }
} as const

// ===============================
// CONTENT CATEGORIES (static reference)
// ===============================
export const CONTENT_CATEGORIES = {
  reviews: { name: 'Reviews', slug: 'reviews', icon: 'Star' },
  tutorials: { name: 'Tutorials', slug: 'tutorials', icon: 'BookOpen' },
  'behind-the-scenes': { name: 'Behind the Scenes', slug: 'behind-the-scenes', icon: 'Eye' },
  unboxing: { name: 'Unboxing', slug: 'unboxing', icon: 'Package' },
  'deals-announcements': { name: 'Deals & Announcements', slug: 'deals-announcements', icon: 'Megaphone' },
  'tips-hacks': { name: 'Tips & Hacks', slug: 'tips-hacks', icon: 'Lightbulb' },
  'build-logs-diy': { name: 'Build Logs & DIY', slug: 'build-logs-diy', icon: 'Hammer' },
  comparisons: { name: 'Comparisons', slug: 'comparisons', icon: 'Scale' },
  'auction-highlights': { name: 'Auction Highlights', slug: 'auction-highlights', icon: 'Gavel' },
  'service-showcases': { name: 'Service Showcases', slug: 'service-showcases', icon: 'Presentation' }
} as const

// ===============================
// UTILITY FUNCTIONS
// ===============================

/**
 * Convert a category path to breadcrumb segments
 */
export function pathToBreadcrumbs(path: string): string[] {
  return path.split('.')
}

/**
 * Get parent path from a category path
 */
export function getParentPath(path: string): string | null {
  const segments = path.split('.')
  if (segments.length <= 1) return null
  return segments.slice(0, -1).join('.')
}

/**
 * Build full URL for category page
 */
export function getCategoryUrl(entityType: EntityType, path: string): string {
  const segments = path.split('.')
  const baseUrl = entityType === 'product' || entityType === 'auction' 
    ? `/${entityType}s` 
    : entityType === 'service' 
      ? '/services' 
      : '/content'
  
  return `${baseUrl}/${segments.join('/')}`
}

/**
 * Generate SEO-friendly title from category
 */
export function generateCategoryTitle(category: Category): string {
  if (category.seo_title) return category.seo_title
  return `${category.name} - Shop Now`
}

/**
 * Generate SEO-friendly description from category
 */
export function generateCategoryDescription(category: Category): string {
  if (category.seo_description) return category.seo_description
  return `Browse our ${category.name.toLowerCase()} collection. ${category.description || ''}`
}

