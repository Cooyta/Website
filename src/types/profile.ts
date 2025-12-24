export interface UserProfile {
  id: string;
  username: string;
  display_name?: string;
  full_name?: string;
  name?: string;

  avatar?: string;
  avatar_url?: string;

  bio?: string;
  location?: string;
  website?: string;

  followers?: number;
  following?: number;

  badges?: string[];

  // User type and role
  user_type?: 'buyer' | 'seller' | 'admin';
  role?: 'user' | 'seller' | 'admin';

  // Seller-specific fields
  seller_verified?: boolean;
  seller_rating?: number;
  seller_level?: number;
  seller_tier?: 'new' | 'rising' | 'trusted' | 'star' | 'premium';
  trust_score?: number;

  // Verification status
  email_verified?: boolean;
  phone_verified?: boolean;

  // Account status
  banned_at?: string;
  ban_reason?: string;

  // Optional extra fields from components
  email?: string;
  phone?: string;

  created_at?: string;
  updated_at?: string;
}

export interface UserPost {
  id: string;
  user_id: string;
  content?: string;
  images?: string[];
  image_urls?: string[];
  video_url?: string;
  tags?: string[];

  type: string; // text, image, video, etc.
}

export interface PurchaseItem {
  id: string;
  title: string;
  price: number;
  images: string[];
}

export interface WishlistItem {
  id: string;
  title: string;
  price: number;
  images: string[];
  products?: unknown; // UI expects nested products
}

export interface UserProduct {
  id: string;
  title: string;
  price: number;
  images: string[];
  rating?: number;
  reviews?: number;
  type?: string;
  auctionEndDate?: string;
}

export interface UserProfileData {
  profile: UserProfile;
  posts: UserPost[];
  products: UserProduct[];
  wishlist: WishlistItem[];
  purchases: PurchaseItem[];
}
