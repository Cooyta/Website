import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { expandedSellers, expandedProducts } from '@/data/expandedMockData';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// URL generation utilities
export function getProfileUrl(userIdOrSeller: string | { id: string; username?: string }): string {
  if (typeof userIdOrSeller === 'object') {
    return `/${userIdOrSeller.username || userIdOrSeller.id}`;
  }

  // For Supabase user IDs, we need to get the profile data
  // For now, try to find in expandedSellers, otherwise fallback
  const seller = expandedSellers.find(s => s.id.toString() === userIdOrSeller);
  if (seller) {
    return `/${seller.username}`;
  }

  // If it's a mock user ID, try to find by username pattern
  // This is a temporary solution - in production, you'd query the database
  const mockUser = expandedSellers.find(s => s.username.includes(userIdOrSeller) || userIdOrSeller.includes(s.username));
  if (mockUser) {
    return `/${mockUser.username}`;
  }

  // Fallback to old format if not found
  return `/profile/${userIdOrSeller}`;
}

export function getProductUrl(productId: number): string {
  // For now, keep the old format until we fully implement the new routing
  return `/product/${productId}`;
}

export function getProductUrlBySellerAndTitle(sellerUsername: string, productTitle: string, productId?: number): string {
  // Clean the product title for URL
  const cleanTitle = productTitle
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  // Find the seller
  const seller = expandedSellers.find(s => s.username.toLowerCase() === sellerUsername.toLowerCase());
  if (!seller) return `/product/${productId || 'unknown'}`;

  // Find all products by this seller with similar titles
  const sellerProducts = expandedProducts.filter(p => p.sellerId === seller.id);
  const similarProducts = sellerProducts.filter(p =>
    p.title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') === cleanTitle
  );

  if (similarProducts.length === 1) {
    return `/${sellerUsername}/${cleanTitle}`;
  } else if (similarProducts.length > 1) {
    // Find the index of this product among similar ones
    const sortedProducts = similarProducts.sort((a, b) => a.id - b.id);
    const index = sortedProducts.findIndex(p => p.id === productId);
    if (index > 0) {
      return `/${sellerUsername}/${cleanTitle}-${index + 1}`;
    }
  }

  return `/${sellerUsername}/${cleanTitle}`;
}
