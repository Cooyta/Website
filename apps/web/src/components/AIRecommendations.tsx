import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ProductCard } from '@/components/ProductCard';
import { Sparkles, TrendingUp, Heart, ShoppingBag, RefreshCw } from 'lucide-react';
import { mockProducts } from '@/data/mockData';
import { useAuth } from '@/contexts/AuthContext';
import { useResolution } from '@/contexts/ResolutionContext';

interface AIRecommendationsProps {
  userId?: string;
  limit?: number;
  showRefresh?: boolean;
  className?: string;
}

export const AIRecommendations = ({
  userId,
  limit = 6,
  showRefresh = true,
  className
}: AIRecommendationsProps) => {
  const { user } = useAuth();
  const { isMobile } = useResolution();
  const [recommendations, setRecommendations] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  // AI-powered recommendation algorithm
  const generateRecommendations = useMemo(() => {
    const allProducts = [...mockProducts];

    // Simulate user behavior analysis
    const userPreferences = {
      categories: ['Fashion', 'Home', 'Tech'], // Would come from user history
      priceRange: { min: 20, max: 150 }, // Would come from purchase history
      ratingThreshold: 4.0, // Would come from user preferences
      favoriteMaterials: ['Wood', 'Cotton', 'Metal'], // Would come from viewed items
    };

    // Score products based on AI algorithm
    const scoredProducts = allProducts.map(product => {
      let score = 0;

      // Category preference (30% weight)
      if (userPreferences.categories.includes(product.category)) {
        score += 30;
      }

      // Price range match (25% weight)
      const priceScore = Math.max(0, 25 - Math.abs(product.price - 75) / 10);
      score += priceScore;

      // Rating quality (20% weight)
      if (product.rating >= userPreferences.ratingThreshold) {
        score += 20 * (product.rating / 5);
      }

      // Material preference (15% weight)
      if (userPreferences.favoriteMaterials.includes(product.material)) {
        score += 15;
      }

      // Seller rating (10% weight)
      if (product.sellerRating && product.sellerRating >= 4.5) {
        score += 10;
      }

      return { ...product, aiScore: score };
    });

    // Sort by AI score and add some randomization for discovery
    return scoredProducts
      .sort((a, b) => b.aiScore - a.aiScore)
      .slice(0, limit * 2) // Get more for randomization
      .sort(() => Math.random() - 0.5) // Add randomness
      .slice(0, limit);
  }, [limit]);

  useEffect(() => {
    // Simulate API call delay
    const timer = setTimeout(() => {
      setRecommendations(generateRecommendations);
      setLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, [generateRecommendations]);

  const refreshRecommendations = () => {
    setLoading(true);
    setLastRefresh(new Date());
  };

  const getRecommendationReason = (product: Record<string, unknown>) => {
    const reasons = [];

    if (product.rating >= 4.5) reasons.push('Highly rated');
    if (product.discount && product.discount > 0) reasons.push('On sale');
    if (product.qtySold && product.qtySold > 50) reasons.push('Popular choice');
    if (product.type === 'Handmade') reasons.push('Handmade quality');

    return reasons.length > 0 ? reasons[0] : 'Recommended for you';
  };

  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary animate-pulse" />
            AI Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: limit }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-square bg-muted rounded-lg mb-3"></div>
                <div className="space-y-2">
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                  <div className="h-5 bg-muted rounded w-1/4"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            AI Recommendations
            <Badge variant="secondary" className="text-xs">
              Personalized
            </Badge>
          </CardTitle>
          {showRefresh && (
            <Button
              variant="ghost"
              size="sm"
              onClick={refreshRecommendations}
              className="text-muted-foreground hover:text-foreground"
            >
              <RefreshCw className="h-4 w-4 mr-1" />
              Refresh
            </Button>
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          Curated just for you based on your interests and browsing history
        </p>
      </CardHeader>
      <CardContent>
        <div className={`grid ${isMobile ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'} gap-4`}>
          {recommendations.map((product) => (
            <div key={product.id} className="relative group">
              <ProductCard
                id={product.id}
                title={product.title}
                price={product.price}
                image={product.image}
                rating={product.rating}
                reviews={product.reviews}
                type={product.type}
                inStock={product.inStock}
                seller={product.seller}
                sellerId={product.sellerId}
                category={product.category}
                discount={product.discount}
                qtySold={product.qtySold}
                saleType={product.saleType}
                variant="default"
                showQuickActions={true}
              />

              {/* AI Recommendation Badge */}
              <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Badge className="bg-gradient-to-r from-primary to-accent text-white border-0 text-xs">
                  <Sparkles className="h-3 w-3 mr-1" />
                  {getRecommendationReason(product)}
                </Badge>
              </div>
            </div>
          ))}
        </div>

        {/* View More Recommendations */}
        <div className="mt-6 text-center">
          <Button variant="outline" asChild>
            <Link to="/search?sort=ai-recommended">
              <TrendingUp className="h-4 w-4 mr-2" />
              View More AI Recommendations
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};