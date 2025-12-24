export interface ProductDimensions {
  width: number
  height: number
  depth?: number
}

export interface ProductSeller {
  id?: string
  name?: string
  username?: string
  avatar_url?: string
}

export interface BaseProduct {
  id: string
  seller_id: string
  title: string
  description?: string

  price: number
  currency: string

  images: string[]
  image_urls?: string[]
  video_url?: string
  videos?: string[]

  category?: string
  category_id?: string
  category_path: string // ltree path as string

  tags?: string[]
  material?: string
  color?: string
  weight?: number
  attributes?: Record<string, unknown>
  seo_title?: string
  seo_description?: string
  featured_until?: string

  stock_quantity?: number
  is_available?: boolean

  rating?: number
  reviews?: number
  reviews_count?: number
  average_rating?: number

  trending_score?: number
  type?: 'physical' | 'digital' | 'service'
  condition?: 'new' | 'used' | 'refurbished' | 'handmade'
  status?: 'draft' | 'active' | 'paused' | 'archived'

  discount?: number

  // Auction fields (from joined auctions table)
  auction?: {
    id: string
    starting_price: number
    current_price: number
    min_increment: number
    start_time: string
    end_time: string
    status: 'upcoming' | 'active' | 'ended' | 'cancelled'
    winner_id?: string
    final_price?: number
    reserve_price?: number
  }
  // Legacy auction fields for backward compatibility
  auction_end?: string
  auctionEndDate?: string
  starting_bid?: number
  current_bid?: number
  min_bid?: number

  // Dimensions
  dimensions?: ProductDimensions

  // Seller object (from joined profiles table)
  seller?: ProductSeller
  sellerUsername?: string
  profiles?: ProductSeller // Supabase join format

  created_at?: string
  updated_at?: string
}

export type Product = BaseProduct

export interface ProductCardProps extends BaseProduct {
  image: string
  saleType?: string
  inStock: boolean
  stockQuantity?: number
}

export interface FeaturedProduct extends BaseProduct {
  featured_score?: number
}

export interface TrendingProduct extends BaseProduct {
  trending_score: number
  qty_sold?: number
  inStock?: boolean
}

export interface CategoryData {
  id: string
  name: string
  slug: string
  description?: string
  parent_id?: string
  level: number
  materials?: string[]
  minPrice?: number
  maxPrice?: number
  products?: unknown[]
}
