export interface SortOption {
  value: string;
  label: string;
  direction?: 'asc' | 'desc';
}

// Predefined sort options for common use cases
export const PRODUCT_SORT_OPTIONS: SortOption[] = [
  { value: 'created_at', label: 'Newest First', direction: 'desc' },
  { value: 'created_at', label: 'Oldest First', direction: 'asc' },
  { value: 'price', label: 'Price: Low to High', direction: 'asc' },
  { value: 'price', label: 'Price: High to Low', direction: 'desc' },
  { value: 'title', label: 'Name A-Z', direction: 'asc' },
  { value: 'title', label: 'Name Z-A', direction: 'desc' },
  { value: 'rating', label: 'Highest Rated', direction: 'desc' },
  { value: 'stock_quantity', label: 'Most Available', direction: 'desc' },
];

export const POST_SORT_OPTIONS: SortOption[] = [
  { value: 'created_at', label: 'Latest Posts', direction: 'desc' },
  { value: 'created_at', label: 'Oldest Posts', direction: 'asc' },
  { value: 'likes_count', label: 'Most Liked', direction: 'desc' },
  { value: 'comments_count', label: 'Most Discussed', direction: 'desc' },
  { value: 'shares_count', label: 'Most Shared', direction: 'desc' },
];

export const USER_SORT_OPTIONS: SortOption[] = [
  { value: 'created_at', label: 'Recently Joined', direction: 'desc' },
  { value: 'display_name', label: 'Name A-Z', direction: 'asc' },
  { value: 'display_name', label: 'Name Z-A', direction: 'desc' },
  { value: 'seller_rating', label: 'Highest Rated', direction: 'desc' },
];