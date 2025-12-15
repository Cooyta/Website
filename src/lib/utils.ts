import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(text: string): string {
  return text
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-');
}

export function unslugify(slug: string): string {
  return slug
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (l) => l.toUpperCase());
}

// URL generation utilities
export function getProfileUrl(userIdOrSeller: string | { id: string; username?: string }): string {
  if (typeof userIdOrSeller === 'object') {
    return `/${userIdOrSeller.username || userIdOrSeller.id}`;
  }

  // For now, use the user ID directly - in production, this should query the database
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

  // For now, use a simple format - in production, this should query the database
  return `/${sellerUsername}/${cleanTitle}`;
}
