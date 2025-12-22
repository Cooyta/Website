import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SortOption, PRODUCT_SORT_OPTIONS, POST_SORT_OPTIONS, USER_SORT_OPTIONS } from './sort-options';

interface SortingControlsProps {
  options: SortOption[];
  currentSort: string;
  currentDirection?: 'asc' | 'desc';
  onSortChange: (sort: string, direction?: 'asc' | 'desc') => void;
  className?: string;
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'default' | 'sm' | 'lg';
}

export function SortingControls({
  options,
  currentSort,
  currentDirection = 'desc',
  onSortChange,
  className,
  variant = 'outline',
  size = 'default'
}: SortingControlsProps) {
  const currentOption = options.find(option => option.value === currentSort);

  const handleSortSelect = (option: SortOption) => {
    const direction = option.direction || (currentSort === option.value ? (currentDirection === 'asc' ? 'desc' : 'asc') : 'desc');
    onSortChange(option.value, direction);
  };

  const getSortIcon = () => {
    if (currentDirection === 'asc') {
      return <ArrowUp className="h-4 w-4" />;
    } else if (currentDirection === 'desc') {
      return <ArrowDown className="h-4 w-4" />;
    }
    return <ArrowUpDown className="h-4 w-4" />;
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant={variant}
          size={size}
          className={cn("flex items-center gap-2", className)}
        >
          {getSortIcon()}
          <span className="hidden sm:inline">
            Sort by: {currentOption?.label || 'Default'}
          </span>
          <span className="sm:hidden">Sort</span>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel>Sort Options</DropdownMenuLabel>
        <DropdownMenuSeparator />

        {options.map((option) => (
          <DropdownMenuItem
            key={option.value}
            onClick={() => handleSortSelect(option)}
            className={cn(
              "flex items-center justify-between cursor-pointer",
              currentSort === option.value && "bg-accent"
            )}
          >
            <span>{option.label}</span>
            {currentSort === option.value && (
              <div className="flex items-center">
                {currentDirection === 'asc' && <ArrowUp className="h-3 w-3" />}
                {currentDirection === 'desc' && <ArrowDown className="h-3 w-3" />}
              </div>
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// Compact version for mobile or small spaces
export function SortingControlsCompact({
  options,
  currentSort,
  currentDirection = 'desc',
  onSortChange,
  className
}: Omit<SortingControlsProps, 'variant' | 'size'>) {
  return (
    <SortingControls
      options={options}
      currentSort={currentSort}
      currentDirection={currentDirection}
      onSortChange={onSortChange}
      variant="ghost"
      size="sm"
      className={cn("h-8 px-2", className)}
    />
  );
}

;