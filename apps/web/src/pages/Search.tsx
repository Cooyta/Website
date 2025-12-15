import { useState, useEffect, useMemo } from 'react';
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
  X
} from 'lucide-react';
import { useSearch, SearchOptions, SearchFilters } from '@/hooks/useSearch';
import { useResolution } from '@/contexts/ResolutionContext';
import { EmptyState } from '@/components/EmptyState';

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const mode = searchParams.get('mode') || 'all';
  const { isMobile } = useResolution();

  const [activeTab, setActiveTab] = useState<'all' | 'products' | 'posts' | 'users'>((mode as 'all' | 'products' | 'posts' | 'users') || 'all');
  const [searchQuery, setSearchQuery] = useState(query);
  const [showFilters, setShowFilters] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  // Filters state
  const [filters, setFilters] = useState<SearchFilters>({
    minPrice: 0,
    maxPrice: 1000,
    inStock: false,
    ecoCertified: false,
    madeToOrder: false
  });

  const [sortBy, setSortBy] = useState<'relevance' | 'newest' | 'oldest' | 'price_low' | 'price_high' | 'trending'>('relevance');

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
    sortBy,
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

    const materials = [...new Set(categoryProducts.map(p => p.material))].filter(Boolean).sort();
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
        case 'rating':
          return b.rating - a.rating;
        case 'date':
        default:
          return b.id - a.id; // Newer products have higher IDs
      }
    });
  }, [query, selectedCategory, selectedType, selectedMaterial, priceRange, itemRating, sellerRating, sortBy]);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6">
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
                className="pl-10"
              />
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
            <aside className={`lg:block ${showFilters ? 'block' : 'hidden'} space-y-6`}>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Filter className="h-4 w-4" />
                    Filters
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={clearFilters}
                      className="ml-auto"
                    >
                      <X className="h-4 w-4" />
                      Clear
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Price Range */}
                  <div>
                    <Label className="text-sm font-medium">Price Range</Label>
                    <div className="mt-2">
                      <Slider
                        value={[filters.minPrice || 0, filters.maxPrice || 1000]}
                        onValueChange={([min, max]) => setFilters(prev => ({ ...prev, minPrice: min, maxPrice: max }))}
                        max={1000}
                        min={0}
                        step={10}
                        className="w-full"
                      />
                      <div className="flex justify-between text-sm text-muted-foreground mt-1">
                        <span>${filters.minPrice || 0}</span>
                        <span>${filters.maxPrice || 1000}</span>
                      </div>
                    </div>
                  </div>

                  {/* In Stock */}
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="inStock"
                      checked={filters.inStock || false}
                      onCheckedChange={(checked) => setFilters(prev => ({ ...prev, inStock: checked as boolean }))}
                    />
                    <Label htmlFor="inStock" className="text-sm">In Stock Only</Label>
                  </div>

                  {/* Made to Order */}
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="madeToOrder"
                      checked={filters.madeToOrder || false}
                      onCheckedChange={(checked) => setFilters(prev => ({ ...prev, madeToOrder: checked as boolean }))}
                    />
                    <Label htmlFor="madeToOrder" className="text-sm">Made to Order</Label>
                  </div>
                </CardContent>
              </Card>

              {/* Sort Options */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ArrowUpDown className="h-4 w-4" />
                    Sort By
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Select value={sortBy} onValueChange={(value) => setSortBy(value as 'relevance' | 'newest' | 'oldest' | 'price_low' | 'price_high' | 'trending')}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="relevance">Relevance</SelectItem>
                      <SelectItem value="newest">Newest</SelectItem>
                      <SelectItem value="oldest">Oldest</SelectItem>
                      <SelectItem value="price_low">Price: Low to High</SelectItem>
                      <SelectItem value="price_high">Price: High to Low</SelectItem>
                      <SelectItem value="trending">Trending</SelectItem>
                    </SelectContent>
                  </Select>
                 </CardContent>
               </Card>

               {/* Additional Filters */}
               <Card>
                 <CardHeader>
                   <CardTitle>Additional Filters</CardTitle>
                 </CardHeader>
                 <CardContent className="space-y-6">
                   {/* Category */}
                   <div className="mb-6">
                     <Label className="mb-2 block">Category</Label>
                     <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                       <SelectTrigger>
                         <SelectValue />
                       </SelectTrigger>
                       <SelectContent>
                         <SelectItem value="all">All Categories</SelectItem>
                         <SelectItem value="Tech">Tech</SelectItem>
                         <SelectItem value="Fashion">Fashion</SelectItem>
                         <SelectItem value="Home">Home</SelectItem>
                         <SelectItem value="Beauty">Beauty</SelectItem>
                       </SelectContent>
                     </Select>
                   </div>

                   {/* Type */}
                   <div className="mb-6">
                     <Label className="mb-2 block">Type</Label>
                     <div className="space-y-2">
                       <div className="flex items-center space-x-2">
                         <Checkbox
                           id="all-type"
                           checked={selectedType === 'all'}
                           onCheckedChange={() => setSelectedType('all')}
                         />
                         <Label htmlFor="all-type" className="text-sm">All Types</Label>
                       </div>
                       <div className="flex items-center space-x-2">
                         <Checkbox
                           id="handmade"
                           checked={selectedType === 'Handmade'}
                           onCheckedChange={() => setSelectedType('Handmade')}
                         />
                         <Label htmlFor="handmade" className="text-sm">Handmade</Label>
                       </div>
                       <div className="flex items-center space-x-2">
                         <Checkbox
                           id="professional"
                           checked={selectedType === 'Professional'}
                           onCheckedChange={() => setSelectedType('Professional')}
                         />
                         <Label htmlFor="professional" className="text-sm">Professional</Label>
                       </div>
                     </div>
                   </div>

                   {/* Material */}
                   <div className="mb-6">
                     <Label className="mb-2 block">Material</Label>
                     <Select value={selectedMaterial} onValueChange={setSelectedMaterial}>
                       <SelectTrigger>
                         <SelectValue />
                       </SelectTrigger>
                       <SelectContent>
                         <SelectItem value="all">All Materials</SelectItem>
                         {categoryData.materials.map(material => (
                           <SelectItem key={material} value={material}>{material}</SelectItem>
                         ))}
                       </SelectContent>
                     </Select>
                   </div>

                   {/* Price Range */}
                   <div className="mb-6">
                     <Label className="mb-3 block">
                       Price Range: ${priceRange[0]} - ${priceRange[1]}
                     </Label>
                     <Slider
                       value={priceRange}
                       onValueChange={setPriceRange}
                       min={categoryData.minPrice}
                       max={categoryData.maxPrice}
                       step={5}
                       className="mb-2"
                     />
                   </div>

                   {/* Item Rating */}
                   <div className="mb-6">
                     <Label className="mb-2 block">Item Rating</Label>
                     <div className="flex gap-1">
                       {[0, 1, 2, 3, 4, 5].map(rating => (
                         <Button
                           key={rating}
                           variant={itemRating === rating ? "default" : "outline"}
                           size="sm"
                           onClick={() => setItemRating(rating)}
                           className="flex-1"
                         >
                           {rating === 0 ? 'All' : `${rating}+`}
                           {rating > 0 && <Star className="h-3 w-3 ml-1 fill-current" />}
                         </Button>
                       ))}
                     </div>
                   </div>

                   {/* Seller Rating */}
                   <div className="mb-6">
                     <Label className="mb-2 block">Seller Rating</Label>
                     <div className="flex gap-1">
                       {[0, 1, 2, 3, 4, 5].map(rating => (
                         <Button
                           key={rating}
                           variant={sellerRating === rating ? "default" : "outline"}
                           size="sm"
                           onClick={() => setSellerRating(rating)}
                           className="flex-1"
                         >
                           {rating === 0 ? 'All' : `${rating}+`}
                           {rating > 0 && <Star className="h-3 w-3 ml-1 fill-current" />}
                         </Button>
                       ))}
                     </div>
                   </div>

                   <Button
                     variant="outline"
                     className="w-full"
                     onClick={() => {
                       setSelectedCategory('all');
                       setSelectedType('all');
                       setSelectedMaterial('all');
                       setPriceRange([categoryData.minPrice, categoryData.maxPrice]);
                       setItemRating(0);
                       setSellerRating(0);
                     }}
                   >
                     Reset Filters
                   </Button>
                 </CardContent>
               </Card>
             </aside>
           )}

           {/* Products Grid */}
           <main className="lg:col-span-3">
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
                <Select value={sortBy} onValueChange={(value) => setSortBy(value)}>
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
              <>
                <div className="flex items-center gap-2 mb-4">
                  <Badge variant="secondary" className="gap-1">
                    <Sparkles className="h-3 w-3" />
                    AI Match Results
                  </Badge>
                </div>
                 <div className={`grid grid-cols-1 ${isMobile ? 'sm:grid-cols-2' : isTablet ? 'sm:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2 lg:grid-cols-3'} gap-4`}>
                  {filteredProducts.map(product => (
                    <ProductCard key={product.id} {...product} />
                  ))}
                </div>
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default Search;
