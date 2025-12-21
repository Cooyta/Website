import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  BarChart3,
  Target,
  Users,
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  Calculator,
  Zap
} from 'lucide-react';
import { toast } from 'sonner';

interface PricingInsight {
  currentPrice: number;
  suggestedPrice: number;
  confidence: number;
  reasoning: string;
  marketPosition: 'low' | 'optimal' | 'high';
}

interface MarketData {
  averagePrice: number;
  priceRange: { min: number; max: number };
  competitorCount: number;
  demandLevel: 'low' | 'medium' | 'high';
  trend: 'up' | 'down' | 'stable';
  trendPercentage: number;
}

interface HistoricalData {
  dates: string[];
  prices: number[];
  sales: number[];
}

interface DynamicPricingInsightsProps {
  productId: string;
  currentPrice: number;
  className?: string;
}

export const DynamicPricingInsights: React.FC<DynamicPricingInsightsProps> = ({
  productId,
  currentPrice,
  className
}) => {
  const [insights, setInsights] = useState<PricingInsight | null>(null);
  const [marketData, setMarketData] = useState<MarketData | null>(null);
  const [historicalData, setHistoricalData] = useState<HistoricalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchPricingInsights = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // TODO: Fix RPC function when database functions are updated
      // Fetch AI pricing insights via RPC
      // const { data: insightData, error: insightError } = await supabase.rpc('get_pricing_insights', {
      //   product_id_param: productId,
      //   current_price_param: currentPrice
      // });

      // if (insightError) {
        console.warn('RPC not available, using fallback data');
        // Fallback: Generate mock insights
        const mockInsights: PricingInsight = {
          currentPrice,
          suggestedPrice: currentPrice * (0.9 + Math.random() * 0.2), // ±10% variation
          confidence: Math.random() * 30 + 70, // 70-100% confidence
          reasoning: 'Market analysis based on competitor pricing and demand trends',
          marketPosition: 'optimal' as const
        };
        setInsights(mockInsights);
      // } else {
      //   setInsights(insightData);
      // }

      // Fetch market data
      const { data: productData } = await supabase
        .from('products')
        .select('category_path')
        .eq('id', productId)
        .single();

      const categoryPath = productData?.category_path as string | undefined;

      const { data: market, error: marketError } = await supabase
        .from('products')
        .select('price, category_path')
        .eq('category_path', categoryPath || '')
        .neq('id', productId)
        .not('price', 'is', null);

      if (!marketError && market) {
        const prices = market.map(p => p.price).filter(p => p > 0);
        const avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length;
        const minPrice = Math.min(...prices);
        const maxPrice = Math.max(...prices);

        const mockMarketData: MarketData = {
          averagePrice: avgPrice,
          priceRange: { min: minPrice, max: maxPrice },
          competitorCount: prices.length,
          demandLevel: Math.random() > 0.6 ? 'high' : Math.random() > 0.5 ? 'medium' : 'low',
          trend: Math.random() > 0.6 ? 'up' : Math.random() > 0.5 ? 'stable' : 'down',
          trendPercentage: (Math.random() - 0.5) * 20 // -10% to +10%
        };
        setMarketData(mockMarketData);
      }

      // Fetch historical data (mock for now)
      const mockHistorical: HistoricalData = {
        dates: Array.from({ length: 30 }, (_, i) => {
          const date = new Date();
          date.setDate(date.getDate() - (29 - i));
          return date.toISOString().split('T')[0];
        }),
        prices: Array.from({ length: 30 }, () => currentPrice * (0.9 + Math.random() * 0.2)),
        sales: Array.from({ length: 30 }, () => Math.floor(Math.random() * 50))
      };
      setHistoricalData(mockHistorical);

      setLastUpdated(new Date());
    } catch (err) {
      console.error('Error fetching pricing insights:', err);
      setError(err instanceof Error ? err.message : 'Failed to load pricing insights');
      toast.error('Failed to load pricing insights');
    } finally {
      setLoading(false);
    }
  }, [productId, currentPrice]);

  useEffect(() => {
    fetchPricingInsights();
  }, [fetchPricingInsights]);

  const formatPrice = (price: number) => `$${price.toFixed(2)}`;
  const formatPercentage = (value: number) => `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;

  const getPositionColor = (position: string) => {
    switch (position) {
      case 'low': return 'text-green-600 bg-green-50';
      case 'optimal': return 'text-blue-600 bg-blue-50';
      case 'high': return 'text-orange-600 bg-orange-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'down': return <TrendingDown className="h-4 w-4 text-red-600" />;
      default: return <BarChart3 className="h-4 w-4 text-gray-600" />;
    }
  };

  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Dynamic Pricing Insights
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <RefreshCw className="h-6 w-6 animate-spin mr-2" />
            <span>Analyzing pricing data...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            Dynamic Pricing Insights
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <AlertTriangle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <p className="text-muted-foreground mb-4">{error}</p>
            <Button onClick={fetchPricingInsights} variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Dynamic Pricing Insights
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              <Zap className="h-3 w-3 mr-1" />
              AI Powered
            </Badge>
            <Button onClick={fetchPricingInsights} variant="ghost" size="sm">
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </CardTitle>
        {lastUpdated && (
          <p className="text-xs text-muted-foreground">
            Last updated: {lastUpdated.toLocaleString()}
          </p>
        )}
      </CardHeader>

      <CardContent>
        <Tabs defaultValue="insights" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="insights">AI Insights</TabsTrigger>
            <TabsTrigger value="market">Market Data</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
          </TabsList>

          <TabsContent value="insights" className="space-y-4">
            {insights && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Current Price</span>
                    </div>
                    <p className="text-2xl font-bold">{formatPrice(insights.currentPrice)}</p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Target className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Suggested Price</span>
                    </div>
                    <p className="text-2xl font-bold text-primary">{formatPrice(insights.suggestedPrice)}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">AI Confidence</span>
                    <span className="text-sm text-muted-foreground">{insights.confidence}%</span>
                  </div>
                  <Progress value={insights.confidence} className="h-2" />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Market Position</span>
                  </div>
                  <Badge className={getPositionColor(insights.marketPosition)}>
                    {insights.marketPosition.charAt(0).toUpperCase() + insights.marketPosition.slice(1)}
                  </Badge>
                </div>

                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-sm">{insights.reasoning}</p>
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="market" className="space-y-4">
            {marketData && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <BarChart3 className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Market Average</span>
                    </div>
                    <p className="text-lg font-semibold">{formatPrice(marketData.averagePrice)}</p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Competitors</span>
                    </div>
                    <p className="text-lg font-semibold">{marketData.competitorCount}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-sm font-medium">Price Range</span>
                  <div className="flex items-center justify-between text-sm">
                    <span>{formatPrice(marketData.priceRange.min)}</span>
                    <span>{formatPrice(marketData.priceRange.max)}</span>
                  </div>
                  <Progress
                    value={((currentPrice - marketData.priceRange.min) / (marketData.priceRange.max - marketData.priceRange.min)) * 100}
                    className="h-2"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <span className="text-sm font-medium">Demand Level</span>
                    <Badge variant={marketData.demandLevel === 'high' ? 'default' : 'secondary'}>
                      {marketData.demandLevel.charAt(0).toUpperCase() + marketData.demandLevel.slice(1)}
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <span className="text-sm font-medium">Price Trend</span>
                    <div className="flex items-center gap-2">
                      {getTrendIcon(marketData.trend)}
                      <span className="text-sm">{formatPercentage(marketData.trendPercentage)}</span>
                    </div>
                  </div>
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="history" className="space-y-4">
            {historicalData && (
              <>
                <div className="space-y-2">
                  <span className="text-sm font-medium">Price History (Last 30 Days)</span>
                  <div className="h-32 flex items-end gap-1">
                    {historicalData.prices.slice(-14).map((price, index) => (
                      <div
                        key={index}
                        className="bg-primary/20 rounded-sm flex-1"
                        style={{
                          height: `${(price / Math.max(...historicalData.prices)) * 100}%`,
                          minHeight: '4px'
                        }}
                      />
                    ))}
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>2 weeks ago</span>
                    <span>Today</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <span className="text-sm font-medium">Price Volatility</span>
                    <p className="text-lg font-semibold">
                      {formatPercentage(
                        (Math.max(...historicalData.prices) - Math.min(...historicalData.prices)) /
                        historicalData.prices[0] * 100
                      )}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <span className="text-sm font-medium">Avg Daily Sales</span>
                    <p className="text-lg font-semibold">
                      {Math.round(historicalData.sales.reduce((a, b) => a + b, 0) / historicalData.sales.length)}
                    </p>
                  </div>
                </div>
              </>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};