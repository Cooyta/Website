import { useState, useMemo, useEffect } from 'react';
import { ProductCard } from '@/components/ProductCard';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Percent, ArrowUpDown } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useResolution } from '@/contexts/ResolutionContext';
import { TrendingProduct } from '@/types/product';
import { EmptyState } from '@/components/EmptyState';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const Discounts = () => {
  const { isMobile, isTablet } = useResolution();
  const [sortBy, setSortBy] = useState<'best-discount' | 'high-low' | 'low-high' | 'a-z' | 'z-a'>('best-discount');
  const [products, setProducts] = useState<TrendingProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDiscountedProducts = async () => {
      try {
        const { data, error } = await supabase
          .from('products')
          .select(`
            *,
            profiles!products_account_id_fkey (
              username,
              display_name
            )
          `)
          .gt('discount', 0)
          .limit(100);

        if (error) throw error;

        setProducts(data?.map(product => ({
          id: product.id,
          title: product.title,
          price: product.price,
          image: product.images?.[0] || '/placeholder.svg',
          seller: product.profiles?.display_name || product.profiles?.username || 'Unknown',
          sellerId: product.user_id,
          category: product.category || 'Uncategorized',
          discount: product.discount,
          rating: product.rating || 4.0,
          reviews: product.reviews || 0,
          inStock: product.in_stock,
          qtySold: product.qty_sold || 0
        })) || []);
      } catch (error) {
        console.error('Error fetching discounted products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDiscountedProducts();
  }, []);

  const discountedProducts = useMemo(() => {
    const filteredProducts = products;

    return products.sort((a, b) => {
      switch (sortBy) {
        case 'best-discount':
          return (b.discount || 0) - (a.discount || 0);
        case 'high-low':
          return b.price - a.price;
        case 'low-high':
          return a.price - b.price;
        case 'a-z':
          return a.title.localeCompare(b.title);
        case 'z-a':
          return b.title.localeCompare(a.title);
        default:
          return (b.discount || 0) - (a.discount || 0);
      }
    });
  }, [sortBy, products]);

  const totalSavings = useMemo(() => {
    return discountedProducts.reduce((total, product) => {
      const discountAmount = (product.price * (product.discount || 0)) / 100;
      return total + discountAmount;
    }, 0);
  }, [discountedProducts]);

  return (
    <div className="min-h-screen bg-background">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <Percent className="h-6 w-6 text-primary" />
            <h1 className="text-3xl font-bold">Discounts & Deals</h1>
          </div>
          <div className="flex items-center gap-4 text-muted-foreground">
            <p className="text-lg">
              {discountedProducts.length} products on sale
            </p>
            <Badge variant="secondary" className="gap-1">
              <Sparkles className="h-3 w-3" />
              Save up to ${totalSavings.toFixed(0)} total
            </Badge>
          </div>
        </div>

        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
            <Select value={sortBy} onValueChange={(value) => setSortBy(value as "best-discount" | "high-low" | "low-high" | "a-z" | "z-a")}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="best-discount">Best Discount</SelectItem>
                <SelectItem value="high-low">Price: High to Low</SelectItem>
                <SelectItem value="low-high">Price: Low to High</SelectItem>
                <SelectItem value="a-z">Name: A to Z</SelectItem>
                <SelectItem value="z-a">Name: Z to A</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {discountedProducts.length === 0 ? (
          <EmptyState
            variant="default"
            title="No discounts available"
            description="Check back later for amazing deals and special offers!"
            icon={Percent}
            action={{
              label: "Browse All Products",
              href: "/explore"
            }}
          />
        ) : (
          <div className={`grid grid-cols-1 ${isMobile ? 'sm:grid-cols-2' : isTablet ? 'sm:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'} gap-4`}>
            {discountedProducts.map(product => (
              <div key={product.id} className="relative">
                <ProductCard {...product} image={product.images?.[0] || '/placeholder.svg'} rating={product.rating || 0} type={product.type || 'product'} seller={product.seller?.username || ''} />
                {product.discount && product.discount > 0 && (
                  <Badge className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white border-0">
                    -{product.discount}%
                  </Badge>
                )}
              </div>
            ))}
          </div>
        )}

        {discountedProducts.length > 0 && (
          <Card className="mt-8 p-6 bg-gradient-to-r from-primary/5 to-accent/5 border-primary/20">
            <div className="text-center">
              <h3 className="text-xl font-semibold mb-2">Don't Miss Out!</h3>
              <p className="text-muted-foreground mb-4">
                These deals are limited time offers. Save big on quality products from trusted sellers.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-primary">{discountedProducts.length}</div>
                  <div className="text-sm text-muted-foreground">Products on Sale</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-primary">
                    {Math.max(...discountedProducts.map(p => p.discount || 0))}%
                  </div>
                  <div className="text-sm text-muted-foreground">Best Discount</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-primary">${totalSavings.toFixed(0)}</div>
                  <div className="text-sm text-muted-foreground">Total Savings</div>
                </div>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Discounts;