import { Grid3x3, Grid2x2, LayoutGrid, ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

interface SortingControlsProps {
  gridSize: 'small' | 'medium' | 'large';
  setGridSize: (size: 'small' | 'medium' | 'large') => void;
  sortBy: string;
  setSortBy: (sort: string) => void;
  resultsCount: number;
}

export const SortingControls = ({
  gridSize,
  setGridSize,
  sortBy,
  setSortBy,
  resultsCount
}: SortingControlsProps) => {
  return (
    <div className="bg-card border-y border-border sticky top-0 z-10">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          {/* Results count */}
          <Badge variant="secondary" className="text-sm">
            {resultsCount} products
          </Badge>

          <div className="flex items-center gap-3 flex-wrap">
            {/* Sort dropdown */}
            <div className="flex items-center gap-2">
              <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="relevant">Most Relevant</SelectItem>
                  <SelectItem value="price-asc">Price: Low to High</SelectItem>
                  <SelectItem value="price-desc">Price: High to Low</SelectItem>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="discount">Best Discount</SelectItem>
                  <SelectItem value="rating">Seller Rating</SelectItem>
                  <SelectItem value="sold">Most Sold</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Grid size controls */}
            <div className="flex items-center gap-1 border rounded-lg p-1">
              <Button
                variant={gridSize === 'small' ? 'default' : 'ghost'}
                size="icon"
                className="h-8 w-8"
                onClick={() => setGridSize('small')}
              >
                <Grid3x3 className="h-4 w-4" />
              </Button>
              <Button
                variant={gridSize === 'medium' ? 'default' : 'ghost'}
                size="icon"
                className="h-8 w-8"
                onClick={() => setGridSize('medium')}
              >
                <Grid2x2 className="h-4 w-4" />
              </Button>
              <Button
                variant={gridSize === 'large' ? 'default' : 'ghost'}
                size="icon"
                className="h-8 w-8"
                onClick={() => setGridSize('large')}
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
