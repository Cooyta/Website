import { useState, useEffect, useMemo } from 'react';
import { Sparkles } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useSearchParams, Link } from 'react-router-dom';

import { ProductCard } from '@/components/ProductCard';
import { PostCard } from '@/components/PostCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Search as SearchIcon,
  SlidersHorizontal,
  ArrowUpDown,
  Star,
  Package,
  MessageSquare,
  Users,
  Filter,
  X,
  Mic,
  MicOff
} from 'lucide-react';
import { useSearch, SearchOptions, SearchFilters } from '@/hooks/useSearch';
import { useResolution } from '@/contexts/ResolutionContext';
import { EmptyState } from '@/components/EmptyState';
import { useTrackInteraction } from '@/hooks/useTrackInteraction';
import { SidebarFilters } from '@/components/SidebarFilters';
import { toast } from 'sonner';

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const mode = searchParams.get('mode') || 'all';
  const { isMobile, isTablet } = useResolution();

  const [activeTab, setActiveTab] = useState<'all' | 'products' | 'posts' | 'users'>(mode as 'all' | 'products' | 'posts' | 'users' || 'all');
  const [searchQuery, setSearchQuery] = useState(query);
  const [showFilters, setShowFilters] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isListening, setIsListening] = useState(false);

  // Filters state
  const [filters, setFilters] = useState<SearchFilters>({
    minPrice: 0,
    maxPrice: 1000,
    inStock: false,
    ecoCertified: false,
    madeToOrder: false
  });

  const [sortBy, setSortBy] = useState<'relevance' | 'newest' | 'oldest' | 'price_low' | 'price_high' | 'trending' | 'price-asc' | 'price-desc'>('relevance');

  // Additional filter states
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedMaterial, setSelectedMaterial] = useState('all');
  const [priceRange, setPriceRange] = useState([0, 1000]);
  const [itemRating, setItemRating] = useState(0);
  const [sellerRating, setSellerRating] = useState(0);

  // Search options
  const searchOptions: SearchOptions = {
    type: activeTab === 'all' ? 'all' : activeTab,
    filters: activeTab === 'products' ? filters : undefined,
    sortBy: sortBy as unknown,
    limit: 20
  };

  if (searchQuery.trim()) {
    searchOptions.query = searchQuery;
  }

  const { results, loading, error } = useSearch(searchOptions);

  useEffect(() => {
    setSearchQuery(query);
  }, [query]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) {
      params.set('q', searchQuery);
      // Track search interaction
      // trackInteraction({
      //   contentType: 'search',
      //   contentId: searchQuery,
      //   interactionType: 'view', // Using view for search
      //   metadata: { searchType: activeTab },
      // });
    }
    params.set('mode', activeTab);
    setSearchParams(params);
  };

  const clearFilters = () => {
    setFilters({
      minPrice: 0,
      maxPrice: 1000,
      inStock: false,
      ecoCertified: false,
      madeToOrder: false
    });
  };

  const startVoiceSearch = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      toast.error('Voice search is not supported in your browser');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setSearchQuery(transcript);
      setIsListening(false);
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
      toast.error('Voice search failed. Please try again.');
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  // Search suggestions
  const fetchSuggestions = async (input: string) => {
    if (input.length < 2) {
      setSuggestions([]);
      return;
    }

    try {
      const { data: products } = await supabase
        .from('products')
        .select('title')
        .ilike('title', `%${input}%`)
        .limit(5);

      const { data: users } = await supabase
        .from('profiles')
        .select('username, display_name')
        .or(`username.ilike.%${input}%,display_name.ilike.%${input}%`)
        .limit(3);

      const productTitles = products?.map(p => p.title) || [];
      const userNames = users?.map(u => u.display_name || u.username) || [];

      setSuggestions([...productTitles, ...userNames].slice(0, 8));
    } catch (error) {
      console.error('Error fetching suggestions:', error);
      setSuggestions([]);
    }
  };

  const handleInputChange = (value: string) => {
    setSearchQuery(value);
    setShowSuggestions(true);
    fetchSuggestions(value);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setSearchQuery(suggestion);
    setShowSuggestions(false);
    // Trigger search
    const params = new URLSearchParams();
    params.set('q', suggestion);
    params.set('mode', activeTab);
    setSearchParams(params);
  };

  // Get dynamic data based on selected category
  const categoryData = useMemo(() => {
    const categoryProducts = selectedCategory === 'all'
      ? results.products
      : results.products.filter(p => p.category_path?.includes(selectedCategory));

    const materials = Array.from(new Set(categoryProducts.map(p => p.material))).filter(Boolean).sort();
    const prices = categoryProducts.map(p => p.price || 0);
    const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
    const maxPrice = prices.length > 0 ? Math.max(...prices) : 1000;

    return {
      materials,
      minPrice,
      maxPrice,
      products: categoryProducts
    };
  }, [selectedCategory, results.products]);

  // Update price range when category changes
  useMemo(() => {
    setPriceRange([categoryData.minPrice, categoryData.maxPrice]);
  }, [categoryData.minPrice, categoryData.maxPrice]);

  const filteredProducts = useMemo(() => {
    const products = categoryData.products.filter(product => {
      const matchesQuery = product.title.toLowerCase().includes(query.toLowerCase()) ||
                          (product.description?.toLowerCase() || '').includes(query.toLowerCase());

      const matchesType = selectedType === 'all' || product.type === selectedType;
      const matchesPrice = (product.price || 0) >= priceRange[0] && (product.price || 0) <= priceRange[1];

      return matchesQuery && matchesType && matchesPrice;
    });

    // Sort products
    return products.sort((a, b) => {
      switch (sortBy) {
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        default:
          return Number(b.id) - Number(a.id); // Newer products have higher IDs
      }
    });
  }, [query, priceRange, sortBy, categoryData.products, selectedType]);

  return (
    <div className="min-h-screen bg-background">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
        {/* Search Header */}
        <div className="mb-6">
          <form onSubmit={handleSearch} className="flex gap-4 mb-4">
            <div className="flex-1 relative">
              <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search products, posts, users..."
                value={searchQuery}
                onChange={(e) => handleInputChange(e.target.value)}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                className="pl-10 pr-10"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-2 top-1/2 transform -translate-y-1/2"
                onClick={startVoiceSearch}
                disabled={isListening}
              >
                {isListening ? <MicOff className="h-4 w-4 text-red-500" /> : <Mic className="h-4 w-4" />}
              </Button>
              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 bg-background border rounded-md shadow-lg z-10 max-h-60 overflow-y-auto">
                  {suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="w-full text-left px-4 py-2 hover:bg-muted transition-colors"
                    >
                      <SearchIcon className="inline h-4 w-4 mr-2" />
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <Button type="submit" disabled={loading}>
              <SearchIcon className="h-4 w-4 mr-2" />
              Search
            </Button>
          </form>

          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'all' | 'products' | 'posts' | 'users')}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all" className="flex items-center gap-2">
                <SearchIcon className="h-4 w-4" />
                All ({results.total.products + results.total.posts + results.total.users})
              </TabsTrigger>
              <TabsTrigger value="products" className="flex items-center gap-2">
                <Package className="h-4 w-4" />
                Products ({results.total.products})
              </TabsTrigger>
              <TabsTrigger value="posts" className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                Posts ({results.total.posts})
              </TabsTrigger>
              <TabsTrigger value="users" className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                Users ({results.total.users})
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Filters Sidebar */}
          {activeTab === 'products' && (
            <aside className={`lg:block ${showFilters ? 'block' : 'hidden'}`}>
              <SidebarFilters onFiltersChange={(newFilters) => setFilters(prev => ({ ...prev, ...newFilters }))} />
            </aside>
          )}

          {/* Results */}
          <div className={`${activeTab === 'products' ? 'lg:col-span-3' : 'lg:col-span-4'}`}>
            {/* Products Grid */}
            <div className="flex items-center justify-between mb-4">
              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
                className="lg:hidden"
              >
                <SlidersHorizontal className="h-4 w-4 mr-2" />
                Filters
              </Button>
              
              <div className="flex items-center gap-2 ml-auto">
                <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
                <Select value={sortBy} onValueChange={(value) => setSortBy(value as unknown)}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="date">Newest First</SelectItem>
                    <SelectItem value="price-asc">Price: Low to High</SelectItem>
                    <SelectItem value="price-desc">Price: High to Low</SelectItem>
                    <SelectItem value="rating">Highest Rated</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {loading ? (
              <p>Loading products...</p>
            ) : filteredProducts.length === 0 ? (
              <EmptyState
                variant="search"
                title="No products found"
                description="Try adjusting your filters or search criteria to find what you're looking for."
                action={{
                  label: "Clear Filters",
                  onClick: () => {
                    setSelectedCategory('all');
                    setSelectedType('all');
                    setSelectedMaterial('all');
                    setPriceRange([categoryData.minPrice, categoryData.maxPrice]);
                    setItemRating(0);
                    setSellerRating(0);
                  }
                }}
                secondaryAction={{
                  label: "Browse All",
                  href: "/explore"
                }}
              />
            ) : (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Badge variant="secondary" className="gap-1">
                    <Sparkles className="h-3 w-3" />
                    AI Match Results
                  </Badge>
                </div>
                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredProducts.map(product => (
                    <ProductCard key={product.id} {...product} image={product.images?.[0] || '/placeholder.svg'} reviews={product.reviews || 0} type={product.type || 'product'} />
                  ))}
                </div>
              </div>
            )}
        </div>
      </div>
    </div>
    </div>
  );
};

export default Search;
