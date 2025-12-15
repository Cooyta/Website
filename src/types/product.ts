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

  category?: string
  category_id?: string
  category_path?: string[]

   tags?: string[]
   material?: string
   color?: string

  stock_quantity?: number
  is_available?: boolean

  rating?: number
  reviews?: number
  reviews_count?: number
  average_rating?: number

  trending_score?: number
  type?: string // physical | digital | service | auction

  discount?: number

  // Auction fields
  auction_end?: string
  auctionEndDate?: string
  starting_bid?: number
  current_bid?: number
  min_bid?: number

  // Dimensions
  dimensions?: ProductDimensions

  // Seller object
  seller?: ProductSeller
  sellerUsername?: string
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
  products?: any[]
}
