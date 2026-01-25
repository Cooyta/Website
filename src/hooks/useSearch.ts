// src/hooks/useSearch.ts
// Smart search hook with debouncing, suggestions, and ranking

import { useState, useEffect, useCallback, useMemo } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/integrations/supabase/client'
import { useAuth } from '@/contexts/AuthContext'

// Types
export interface SearchResult {
  type: 'product' | 'service' | 'seller' | 'auction'
  id: string
  title?: string
  name?: string
  image?: string
  avatar?: string
  price?: number
  currency?: string
  slug?: string
  seller_id?: string
  seller_name?: string
  seller_username?: string
  provider_id?: string
  provider_name?: string
  username?: string
  rating?: number
  sales?: number
  verified?: boolean
  relevance?: number
}

export interface SearchSuggestion {
  suggestion: string
  suggestion_type: 'product' | 'category' | 'seller'
  relevance: number
}

export interface SearchFilters {
  type?: 'all' | 'products' | 'services' | 'sellers' | 'auctions'
  minPrice?: number
  maxPrice?: number
  category?: string
  sortBy?: 'relevance' | 'newest' | 'popular' | 'price_low' | 'price_high'
}

export interface SearchState {
  query: string
  results: SearchResult[]
  suggestions: SearchSuggestion[]
  isLoading: boolean
  isLoadingSuggestions: boolean
  error: Error | null
  totalResults: number
  page: number
  hasMore: boolean
  recentSearches: string[]
}

// Debounce hook
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => {
      clearTimeout(timer)
    }
  }, [value, delay])

  return debouncedValue
}

// Main search hook
export function useSearch(
  initialQuery: string = '',
  filters: SearchFilters = {}
) {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [query, setQuery] = useState(initialQuery)
  const [page, setPage] = useState(1)
  const pageSize = 20

  // Debounce search query (300ms for typing)
  const debouncedQuery = useDebounce(query, 300)
  
  // Debounce suggestions (150ms for faster feedback)
  const debouncedSuggestionQuery = useDebounce(query, 150)

  // Normalize query
  const normalizedQuery = useMemo(() => 
    debouncedQuery.trim().toLowerCase(),
    [debouncedQuery]
  )

  // Search results query
  const {
    data: searchData,
    isLoading: isLoadingResults,
    error: searchError,
    refetch: refetchSearch,
  } = useQuery({
    queryKey: ['search', normalizedQuery, filters, page],
    queryFn: async () => {
      if (!normalizedQuery || normalizedQuery.length < 2) {
        return { results: [], totalResults: 0 }
      }

      // Use RPC function for optimized search
      const { data, error } = await supabase.rpc('search_all', {
        query_text: normalizedQuery,
        search_type: filters.type || 'all',
        page_num: page,
        page_size: pageSize,
        sort_by: filters.sortBy || 'relevance',
        min_price: filters.minPrice || null,
        max_price: filters.maxPrice || null,
        category_path: filters.category || null,
      })

      if (error) {
        console.error('Search error:', error)
        // Fall back to simple search if RPC fails
        return fallbackSearch(normalizedQuery, filters, page, pageSize)
      }

      // Log search for personalization (if logged in)
      if (user) {
        logSearch(normalizedQuery, data?.total_results || 0)
      }

      return {
        results: data?.results || [],
        totalResults: data?.total_results || 0,
      }
    },
    enabled: normalizedQuery.length >= 2,
    staleTime: 60000, // Cache for 1 minute
    gcTime: 5 * 60 * 1000, // Keep in cache for 5 minutes
    placeholderData: (previousData) => previousData,
  })

  // Search suggestions query
  const {
    data: suggestions = [],
    isLoading: isLoadingSuggestions,
  } = useQuery({
    queryKey: ['search-suggestions', debouncedSuggestionQuery],
    queryFn: async () => {
      if (!debouncedSuggestionQuery || debouncedSuggestionQuery.length < 2) {
        return []
      }

      const { data, error } = await supabase.rpc('get_search_suggestions', {
        partial_query: debouncedSuggestionQuery,
        max_results: 10,
      })

      if (error) {
        console.error('Suggestions error:', error)
        return []
      }

      return data || []
    },
    enabled: debouncedSuggestionQuery.length >= 2,
    staleTime: 30000,
  })

  // Recent searches (from localStorage)
  const [recentSearches, setRecentSearches] = useState<string[]>([])

  useEffect(() => {
    const stored = localStorage.getItem('bor_recent_searches')
    if (stored) {
      try {
        setRecentSearches(JSON.parse(stored))
      } catch {
        setRecentSearches([])
      }
    }
  }, [])

  // Log search to history
  const logSearch = useCallback(async (searchQuery: string, resultCount: number) => {
    if (!user) return

    try {
      await supabase.from('search_history').insert({
        user_id: user.id,
        query: searchQuery,
        result_count: resultCount,
      })
    } catch {
      // Silently fail - non-critical
    }
  }, [user])

  // Add to recent searches
  const addToRecentSearches = useCallback((searchQuery: string) => {
    setRecentSearches(prev => {
      const filtered = prev.filter(s => s !== searchQuery)
      const updated = [searchQuery, ...filtered].slice(0, 10)
      localStorage.setItem('bor_recent_searches', JSON.stringify(updated))
      return updated
    })
  }, [])

  // Clear recent searches
  const clearRecentSearches = useCallback(() => {
    localStorage.removeItem('bor_recent_searches')
    setRecentSearches([])
  }, [])

  // Execute search
  const executeSearch = useCallback((searchQuery: string) => {
    setQuery(searchQuery)
    setPage(1)
    if (searchQuery.trim()) {
      addToRecentSearches(searchQuery.trim())
    }
  }, [addToRecentSearches])

  // Load more results
  const loadMore = useCallback(() => {
    if (searchData && searchData.results.length >= pageSize) {
      setPage(p => p + 1)
    }
  }, [searchData])

  // Reset search
  const resetSearch = useCallback(() => {
    setQuery('')
    setPage(1)
    queryClient.removeQueries({ queryKey: ['search'] })
  }, [queryClient])

  return {
    // State
    query,
    setQuery,
    results: searchData?.results || [],
    suggestions,
    isLoading: isLoadingResults,
    isLoadingSuggestions,
    error: searchError,
    totalResults: searchData?.totalResults || 0,
    page,
    hasMore: (searchData?.results?.length || 0) >= pageSize,
    recentSearches,

    // Actions
    executeSearch,
    loadMore,
    resetSearch,
    clearRecentSearches,
    refetch: refetchSearch,
  }
}

// Fallback search when RPC is not available
async function fallbackSearch(
  query: string,
  filters: SearchFilters,
  page: number,
  pageSize: number
): Promise<{ results: SearchResult[], totalResults: number }> {
  const results: SearchResult[] = []
  const offset = (page - 1) * pageSize

  // Search products
  if (filters.type === 'all' || filters.type === 'products') {
    const { data: products } = await supabase
      .from('products')
      .select(`
        id, title, images, price, currency, slug, seller_id,
        profiles!products_seller_id_fkey (username, display_name)
      `)
      .eq('status', 'active')
      .eq('is_available', true)
      .or(`title.ilike.%${query}%,brand.ilike.%${query}%,description.ilike.%${query}%`)
      .range(offset, offset + pageSize - 1)
      .limit(pageSize)

    if (products) {
      interface ProductResult {
        id: string
        title: string
        images?: string[]
        price?: number
        currency?: string
        slug?: string
        seller_id?: string
        profiles?: { display_name?: string; username?: string }
      }
      products.forEach((p: ProductResult) => {
        results.push({
          type: 'product',
          id: p.id,
          title: p.title,
          image: p.images?.[0],
          price: p.price,
          currency: p.currency,
          slug: p.slug,
          seller_id: p.seller_id,
          seller_name: p.profiles?.display_name || p.profiles?.username,
          seller_username: p.profiles?.username,
        })
      })
    }
  }

  // Search sellers
  if (filters.type === 'all' || filters.type === 'sellers') {
    const { data: sellers } = await supabase
      .from('profiles')
      .select('id, username, display_name, avatar_url, store_name, seller_rating, seller_verified')
      .eq('is_seller', true)
      .or(`username.ilike.%${query}%,display_name.ilike.%${query}%,store_name.ilike.%${query}%`)
      .limit(pageSize / 2)

    if (sellers) {
      interface SellerResult {
        id: string
        username?: string
        display_name?: string
        avatar_url?: string
        store_name?: string
        seller_rating?: number
        seller_verified?: boolean
      }
      sellers.forEach((s: SellerResult) => {
        results.push({
          type: 'seller',
          id: s.id,
          name: s.store_name || s.display_name || s.username,
          username: s.username,
          avatar: s.avatar_url,
          rating: s.seller_rating,
          verified: s.seller_verified,
        })
      })
    }
  }

  return {
    results,
    totalResults: results.length,
  }
}

// Voice search hook
// Web Speech API types
interface SpeechRecognitionResult {
  readonly length: number
  item(index: number): SpeechRecognitionAlternative
  [index: number]: SpeechRecognitionAlternative
}

interface SpeechRecognitionAlternative {
  readonly transcript: string
  readonly confidence: number
}

interface SpeechRecognitionResultList {
  readonly length: number
  item(index: number): SpeechRecognitionResult
  [index: number]: SpeechRecognitionResult
}

interface SpeechRecognitionEvent {
  readonly results: SpeechRecognitionResultList
}

interface SpeechRecognitionErrorEvent {
  readonly error: string
}

interface SpeechRecognitionInstance {
  continuous: boolean
  interimResults: boolean
  lang: string
  onstart: (() => void) | null
  onresult: ((event: SpeechRecognitionEvent) => void) | null
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null
  onend: (() => void) | null
  start(): void
  stop(): void
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance

export function useVoiceSearch() {
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSupported, setIsSupported] = useState(false)

  useEffect(() => {
    // Check if speech recognition is supported
    const win = window as Window & { SpeechRecognition?: SpeechRecognitionConstructor; webkitSpeechRecognition?: SpeechRecognitionConstructor }
    const SpeechRecognition = win.SpeechRecognition || win.webkitSpeechRecognition
    setIsSupported(!!SpeechRecognition)
  }, [])

  const startListening = useCallback(() => {
    const win = window as Window & { SpeechRecognition?: SpeechRecognitionConstructor; webkitSpeechRecognition?: SpeechRecognitionConstructor }
    const SpeechRecognition = win.SpeechRecognition || win.webkitSpeechRecognition
    
    if (!SpeechRecognition) {
      setError('Speech recognition is not supported in this browser')
      return
    }

    const recognition = new SpeechRecognition()
    recognition.continuous = false
    recognition.interimResults = true
    recognition.lang = 'en-US'

    recognition.onstart = () => {
      setIsListening(true)
      setError(null)
    }

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = Array.from(event.results)
        .map((result: SpeechRecognitionResult) => result[0])
        .map((result: SpeechRecognitionAlternative) => result.transcript)
        .join('')
      
      setTranscript(transcript)
    }

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      setError(event.error)
      setIsListening(false)
    }

    recognition.onend = () => {
      setIsListening(false)
    }

    recognition.start()
  }, [])

  const stopListening = useCallback(() => {
    setIsListening(false)
  }, [])

  const resetTranscript = useCallback(() => {
    setTranscript('')
  }, [])

  return {
    isListening,
    transcript,
    error,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
  }
}

// Image search hook (architecture ready for future implementation)
export function useImageSearch() {
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const processImage = useCallback(async (file: File): Promise<string | null> => {
    setIsProcessing(true)
    setError(null)

    try {
      // Future implementation:
      // 1. Upload image to storage
      // 2. Send to image recognition API (Google Vision, AWS Rekognition, etc.)
      // 3. Extract text (OCR) or identify objects
      // 4. Return search query based on recognized content

      // For now, return null and show "coming soon" message
      console.log('Image search not yet implemented:', file.name)
      setError('Image search coming soon!')
      return null
    } catch (err) {
      setError('Failed to process image')
      return null
    } finally {
      setIsProcessing(false)
    }
  }, [])

  return {
    isProcessing,
    error,
    processImage,
  }
}
