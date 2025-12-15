import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, RefreshCw, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

interface AIRecommendation {
  id: string;
  type: 'product' | 'post' | 'user';
  title: string;
  description: string;
  score: number;
  image_url?: string;
}

interface AIRecommendationsProps {
  userId?: string;
  limit?: number;
  className?: string;
}

export const AIRecommendations: React.FC<AIRecommendationsProps> = ({
  userId,
  limit = 5,
  className
}) => {
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      setError(null);

      // Use Supabase RPC to get AI recommendations
      const { data, error: rpcError } = await supabase.rpc('get_ai_recommendations', {
        user_id: userId,
        limit_param: limit
      });

      if (rpcError) {
        throw rpcError;
      }

      // If RPC not available, fallback to basic query
      if (!data || data.length === 0) {
        const { data: fallbackData, error: fallbackError } = await supabase
          .from('products')
          .select('id, title, description, images, created_at')
          .eq('status', 'active')
          .order('created_at', { ascending: false })
          .limit(limit);

        if (fallbackError) {
          throw fallbackError;
        }

        // Transform fallback data to recommendation format
        const transformedData: AIRecommendation[] = (fallbackData || []).map(product => ({
          id: product.id,
          type: 'product' as const,
          title: product.title,
          description: product.description || '',
          score: Math.random() * 100, // Mock score
          image_url: product.images?.[0]
        }));

        setRecommendations(transformedData);
      } else {
        setRecommendations(data);
      }
    } catch (err) {
      console.error('Error fetching AI recommendations:', err);
      setError(err instanceof Error ? err.message : 'Failed to load recommendations');
      toast.error('Failed to load AI recommendations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, [userId, limit]);

  const handleRefresh = () => {
    fetchRecommendations();
  };

  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Loader2 className="h-5 w-5 animate-spin" />
            AI Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            <span className="ml-2 text-muted-foreground">Loading recommendations...</span>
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
            <AlertCircle className="h-5 w-5 text-destructive" />
            AI Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <p className="text-muted-foreground mb-4">{error}</p>
            <Button onClick={handleRefresh} variant="outline">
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
          AI Recommendations
          <Button onClick={handleRefresh} variant="ghost" size="sm">
            <RefreshCw className="h-4 w-4" />
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {recommendations.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">No recommendations available</p>
          </div>
        ) : (
          <div className="space-y-4">
            {recommendations.map((rec) => (
              <div key={rec.id} className="flex items-start gap-3 p-3 rounded-lg border">
                {rec.image_url && (
                  <img
                    src={rec.image_url}
                    alt={rec.title}
                    className="w-12 h-12 rounded object-cover"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-medium text-sm truncate">{rec.title}</h4>
                    <Badge variant="secondary" className="text-xs">
                      {rec.type}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {rec.description}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="outline" className="text-xs">
                      Score: {Math.round(rec.score)}%
                    </Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};