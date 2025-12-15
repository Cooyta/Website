import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { expandedProducts } from '@/data/expandedMockData';
import { getProductUrlBySellerAndTitle } from '@/lib/utils';
import { expandedSellers } from '@/data/expandedMockData';

export function Trending() {
  const trendingProducts = expandedProducts
    .sort((a, b) => b.qtySold - a.qtySold)
    .slice(0, 10); // Get more products for the slider

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  // Auto-play functionality
  useEffect(() => {
    if (!isAutoPlaying) return;

    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) =>
        prevIndex === trendingProducts.length - 1 ? 0 : prevIndex + 1
      );
    }, 5000); // Change every 5 seconds

    return () => clearInterval(interval);
  }, [isAutoPlaying, trendingProducts.length]);

  const goToPrevious = () => {
    setCurrentIndex(currentIndex === 0 ? trendingProducts.length - 1 : currentIndex - 1);
    setIsAutoPlaying(false);
  };

  const goToNext = () => {
    setCurrentIndex(currentIndex === trendingProducts.length - 1 ? 0 : currentIndex + 1);
    setIsAutoPlaying(false);
  };

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
    setIsAutoPlaying(false);
  };

  const currentProduct = trendingProducts[currentIndex];
  const sellerData = expandedSellers.find(s => s.id === currentProduct.sellerId);
  const sellerUsername = sellerData?.username || 'unknown';

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Hot Right Now 🔥</h2>

      <div className="relative overflow-hidden rounded-lg bg-gradient-to-r from-primary/10 to-secondary/10 p-6">
        {/* Main Featured Product */}
        <div className="relative">
          <Link to={getProductUrlBySellerAndTitle(sellerUsername, currentProduct.title, currentProduct.id)}>
            <div className="flex gap-6 items-center">
              <div className="relative flex-shrink-0">
                <img
                  src={currentProduct.image}
                  alt={currentProduct.title}
                  className="h-48 w-48 rounded-lg object-cover shadow-lg"
                />
                <Badge
                  variant="secondary"
                  className="absolute -top-2 -left-2 h-8 w-8 rounded-full p-0 flex items-center justify-center bg-primary text-primary-foreground font-bold"
                >
                  {currentIndex + 1}
                </Badge>
              </div>
              <div className="flex-1">
                <h3 className="text-2xl font-bold mb-2">{currentProduct.title}</h3>
                <p className="text-muted-foreground mb-4 line-clamp-2">{currentProduct.description}</p>
                <div className="flex items-center gap-4 mb-4">
                  <span className="text-3xl font-bold text-primary">${currentProduct.price}</span>
                  <Badge variant="secondary">
                    {currentProduct.qtySold} sold
                  </Badge>
                  <Badge variant="outline">
                    {currentProduct.category}
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <span
                        key={i}
                        className={`text-sm ${
                          i < Math.floor(currentProduct.rating)
                            ? 'text-yellow-400'
                            : 'text-muted-foreground'
                        }`}
                      >
                        ★
                      </span>
                    ))}
                  </div>
                  <span className="text-sm text-muted-foreground">
                    ({currentProduct.reviews} reviews)
                  </span>
                </div>
              </div>
            </div>
          </Link>

          {/* Navigation Arrows */}
          <Button
            variant="secondary"
            size="icon"
            className="absolute left-4 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full shadow-lg hover:shadow-xl transition-shadow"
            onClick={goToPrevious}
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <Button
            variant="secondary"
            size="icon"
            className="absolute right-4 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full shadow-lg hover:shadow-xl transition-shadow"
            onClick={goToNext}
          >
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>

        {/* Thumbnail Navigation */}
        <div className="flex justify-center gap-2 mt-6">
          {trendingProducts.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`h-2 rounded-full transition-all duration-300 ${
                index === currentIndex
                  ? 'w-8 bg-primary'
                  : 'w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
