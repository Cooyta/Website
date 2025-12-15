import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface SearchFilters {
  query?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  ecoCertified?: boolean;
  madeToOrder?: boolean;
  condition?: 'new' | 'used' | 'refurbished';
  segment?: string;
}

export interface SearchOptions {
  query?: string;
  type: 'products' | 'posts' | 'users' | 'all';
  filters?: SearchFilters;
  sortBy?: 'relevance' | 'newest' | 'oldest' | 'price_low' | 'price_high' | 'trending';
  limit?: number;
  offset?: number;
}

export interface SearchResult {
  products: ProductResult[];
  posts: PostResult[];
  users: UserResult[];
  total: {
    products: number;
    posts: number;
    users: number;
  };
}

export interface ProductResult {
  id: string;
  title: string;
  description: string;
  price: number;
  images: string[];
  category_path: string[];
  stock_quantity: number;
  status: string;
  user_id: string;
  material?: string;
  type?: string;
  rating?: number;
  reviews?: number;
  profiles: {
    username: string;
    display_name: string;
    avatar_url: string;
  };
  relevance_score?: number;
}

export interface PostResult {
  id: string;
  content: string;
  images: string[];
  visibility: string;
  created_at: string;
  user_id: string;
  profiles: {
    username: string;
    display_name: string;
    avatar_url: string;
  };
  relevance_score?: number;
}

export interface UserResult {
  id: string;
  username: string;
  display_name: string;
  bio: string;
  avatar_url: string;
  relevance_score?: number;
}

export function useSearch(options: SearchOptions) {
  const { user } = useAuth();
  const [results, setResults] = useState<SearchResult>({
    products: [],
    posts: [],
    users: [],
    total: { products: 0, posts: 0, users: 0 }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const searchProducts = useCallback(async (options: SearchOptions) => {
    try {
      let query = supabase
        .from('products')
        .select(`
          *,
          profiles!products_account_id_fkey (
            username,
            display_name,
            avatar_url
          )
        `, { count: 'exact' })
        .eq('status', 'active');

    // Full-text search
    if (options.query) {
      query = query.filter('title', 'ilike', `%${options.query}%`);
    }

    // Filters
    if (options.filters) {
      const { category, minPrice, maxPrice, inStock, ecoCertified, madeToOrder, condition, segment } = options.filters;

      if (category) {
        query = query.contains('category_path', [category]);
      }

      if (minPrice !== undefined) {
        query = query.gte('price', minPrice);
      }

      if (maxPrice !== undefined) {
        query = query.lte('price', maxPrice);
      }

      if (inStock) {
        query = query.gt('stock_quantity', 0);
      }

      if (ecoCertified !== undefined) {
        // Note: eco_certified field not implemented yet
        // query = query.eq('eco_certified', ecoCertified);
      }

      if (madeToOrder !== undefined) {
        query = query.eq('is_made_to_order', madeToOrder);
      }

      if (condition) {
        // Note: condition field not implemented yet
        // query = query.eq('condition', condition);
      }

      if (segment) {
        // Note: segment field not implemented yet
        // query = query.eq('segment', segment);
      }
    }

    // Sorting
    switch (options.sortBy) {
      case 'newest':
        query = query.order('created_at', { ascending: false });
        break;
      case 'oldest':
        query = query.order('created_at', { ascending: true });
        break;
      case 'price_low':
        query = query.order('price', { ascending: true });
        break;
      case 'price_high':
        query = query.order('price', { ascending: false });
        break;
      case 'trending':
        // For now, just sort by created_at for relevance
        if (options.query) {
          query = query.order('created_at', { ascending: false });
        } else {
          query = query.order('created_at', { ascending: false });
        }
        break;
      default: // relevance
        if (options.query) {
          // For now, just sort by created_at for relevance
          query = query.order('created_at', { ascending: false });
        } else {
          query = query.order('created_at', { ascending: false });
        }
    }

    // Pagination
    if (options.limit) {
      query = query.limit(options.limit);
    }
    if (options.offset) {
      query = query.range(options.offset, (options.offset + (options.limit || 20)) - 1);
    }

    const { data, error, count } = await query;
    return { data: data || [], error, count };
    } catch (err) {
      console.error('Search products error:', err);
      return { data: [], error: err as Error, count: 0 };
    }
  }, []);

  const searchPosts = useCallback(async (options: SearchOptions) => {
    try {
      let query = supabase
        .from('posts')
        .select(`
          *,
          profiles!posts_account_id_fkey (
            username,
            display_name,
            avatar_url
          )
        `, { count: 'exact' })
        .eq('visibility', 'public');

      // Full-text search
      if (options.query) {
        query = query.filter('content', 'ilike', `%${options.query}%`);
      }

      // Sorting
      switch (options.sortBy) {
        case 'newest':
          query = query.order('created_at', { ascending: false });
          break;
        case 'oldest':
          query = query.order('created_at', { ascending: true });
          break;
        default: // relevance
          query = query.order('created_at', { ascending: false });
      }

      // Pagination
      if (options.limit) {
        query = query.limit(options.limit);
      }
      if (options.offset) {
        query = query.range(options.offset, (options.offset + (options.limit || 20)) - 1);
      }

      const { data, error, count } = await query;
      return { data: data || [], error, count };
    } catch (err) {
      console.error('Search posts error:', err);
      return { data: [], error: err as Error, count: 0 };
    }
  }, []);

  const searchUsers = useCallback(async (options: SearchOptions) => {
    try {
      let query = supabase
        .from('profiles')
        .select('*', { count: 'exact' });

    // Full-text search
    if (options.query) {
      query = query.or(`username.ilike.%${options.query}%,display_name.ilike.%${options.query}%,bio.ilike.%${options.query}%`);
    }

    // Sorting
    switch (options.sortBy) {
      case 'newest':
        query = query.order('created_at', { ascending: false });
        break;
      case 'oldest':
        query = query.order('created_at', { ascending: true });
        break;
      default: // relevance
        query = query.order('created_at', { ascending: false });
    }

    // Pagination
    if (options.limit) {
      query = query.limit(options.limit);
    }
    if (options.offset) {
      query = query.range(options.offset, (options.offset + (options.limit || 20)) - 1);
    }

    const { data, error, count } = await query;
    return { data: data || [], error, count };
    } catch (err) {
      console.error('Search users error:', err);
      return { data: [], error: err as Error, count: 0 };
    }
  }, []);

  const performSearch = useCallback(async () => {
    // Don't search if no query and no meaningful filters
    if (!options.query?.trim() && !options.filters) {
      setResults({
        products: [],
        posts: [],
        users: [],
        total: { products: 0, posts: 0, users: 0 }
      });
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Add timeout to prevent infinite loading
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Search timeout')), 10000)
      );
      const searchPromises = [];

      // Search products
      if (options.type === 'products' || options.type === 'all') {
        searchPromises.push(searchProducts(options));
      }

      // Search posts
      if (options.type === 'posts' || options.type === 'all') {
        searchPromises.push(searchPosts(options));
      }

      // Search users
      if (options.type === 'users' || options.type === 'all') {
        searchPromises.push(searchUsers(options));
      }

      const [productsResult, postsResult, usersResult] = await Promise.race([
        Promise.all(searchPromises),
        timeoutPromise
      ]);

      const searchResults = {
        products: productsResult?.data || [],
        posts: postsResult?.data || [],
        users: usersResult?.data || [],
        total: {
          products: productsResult?.count || 0,
          posts: postsResult?.count || 0,
          users: usersResult?.count || 0
        }
      };

      setResults(searchResults);

      // Track search analytics
      if (options.query && options.query.trim()) {
        try {
          await supabase
            .from('search_queries')
            .insert({
              query: options.query.trim(),
              search_type: options.type,
              results_count: searchResults.total.products + searchResults.total.posts + searchResults.total.users,
              user_id: user?.id
            });
        } catch (analyticsError) {
          // Silently fail analytics - don't break search
          console.warn('Search analytics tracking failed:', analyticsError);
        }
      }
    } catch (err) {
      console.error('Search error:', err);
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setLoading(false);
    }
  }, [user, options, setLoading, setError, setResults, searchProducts, searchPosts, searchUsers]);

  useEffect(() => {
    performSearch();
  }, [options, performSearch]);

  return { results, loading, error, performSearch };
}