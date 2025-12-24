// src/components/VirtualizedList.tsx
// Performance-optimized virtualized list for rendering large datasets

import { 
  useState, 
  useRef, 
  useEffect, 
  useCallback, 
  memo, 
  ReactNode,
  CSSProperties
} from 'react'
import { cn } from '@/lib/utils'

interface VirtualizedListProps<T> {
  items: T[]
  itemHeight: number // Fixed height for each item
  renderItem: (item: T, index: number) => ReactNode
  keyExtractor: (item: T, index: number) => string
  overscan?: number // Number of items to render outside viewport
  className?: string
  containerHeight?: number | string
  loadMore?: () => void
  hasMore?: boolean
  loadingComponent?: ReactNode
  emptyComponent?: ReactNode
  gap?: number
}

function VirtualizedListComponent<T>({
  items,
  itemHeight,
  renderItem,
  keyExtractor,
  overscan = 3,
  className,
  containerHeight = '100%',
  loadMore,
  hasMore = false,
  loadingComponent,
  emptyComponent,
  gap = 0,
}: VirtualizedListProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [scrollTop, setScrollTop] = useState(0)
  const [containerHeightPx, setContainerHeightPx] = useState(0)
  const [isLoading, setIsLoading] = useState(false)

  // Calculate container height on mount and resize
  useEffect(() => {
    const updateHeight = () => {
      if (containerRef.current) {
        setContainerHeightPx(containerRef.current.clientHeight)
      }
    }

    updateHeight()
    
    const resizeObserver = new ResizeObserver(updateHeight)
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current)
    }

    return () => resizeObserver.disconnect()
  }, [])

  // Handle scroll
  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget
    setScrollTop(target.scrollTop)

    // Check if near bottom for infinite scroll
    if (loadMore && hasMore && !isLoading) {
      const scrollBottom = target.scrollHeight - target.scrollTop - target.clientHeight
      if (scrollBottom < itemHeight * 3) {
        setIsLoading(true)
        loadMore()
        // Reset loading after a timeout (parent should manage actual loading state)
        setTimeout(() => setIsLoading(false), 1000)
      }
    }
  }, [loadMore, hasMore, isLoading, itemHeight])

  // Calculate visible range
  const totalHeight = items.length * (itemHeight + gap) - gap
  const startIndex = Math.max(0, Math.floor(scrollTop / (itemHeight + gap)) - overscan)
  const visibleCount = Math.ceil(containerHeightPx / (itemHeight + gap)) + 2 * overscan
  const endIndex = Math.min(items.length - 1, startIndex + visibleCount)

  // Get visible items
  const visibleItems = items.slice(startIndex, endIndex + 1)

  // Empty state
  if (items.length === 0 && emptyComponent) {
    return (
      <div 
        ref={containerRef}
        className={cn('overflow-auto', className)}
        style={{ height: containerHeight }}
      >
        {emptyComponent}
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className={cn('overflow-auto', className)}
      style={{ height: containerHeight }}
      onScroll={handleScroll}
    >
      {/* Spacer for total content height */}
      <div 
        style={{ 
          height: totalHeight, 
          position: 'relative' 
        }}
      >
        {/* Rendered items */}
        {visibleItems.map((item, localIndex) => {
          const actualIndex = startIndex + localIndex
          const top = actualIndex * (itemHeight + gap)
          
          return (
            <div
              key={keyExtractor(item, actualIndex)}
              style={{
                position: 'absolute',
                top,
                left: 0,
                right: 0,
                height: itemHeight,
              }}
            >
              {renderItem(item, actualIndex)}
            </div>
          )
        })}
      </div>

      {/* Loading indicator */}
      {isLoading && loadingComponent && (
        <div className="py-4 flex justify-center">
          {loadingComponent}
        </div>
      )}
    </div>
  )
}

// Grid virtualization for product cards
interface VirtualizedGridProps<T> {
  items: T[]
  renderItem: (item: T, index: number) => ReactNode
  keyExtractor: (item: T, index: number) => string
  columns?: { sm: number; md: number; lg: number; xl: number }
  itemHeight: number
  gap?: number
  className?: string
  containerHeight?: number | string
  loadMore?: () => void
  hasMore?: boolean
  emptyComponent?: ReactNode
}

function VirtualizedGridComponent<T>({
  items,
  renderItem,
  keyExtractor,
  columns = { sm: 2, md: 3, lg: 4, xl: 5 },
  itemHeight,
  gap = 16,
  className,
  containerHeight = '100%',
  loadMore,
  hasMore = false,
  emptyComponent,
}: VirtualizedGridProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [scrollTop, setScrollTop] = useState(0)
  const [containerHeightPx, setContainerHeightPx] = useState(0)
  const [currentColumns, setCurrentColumns] = useState(4)

  // Calculate columns based on container width
  useEffect(() => {
    const updateLayout = () => {
      if (containerRef.current) {
        const width = containerRef.current.clientWidth
        setContainerHeightPx(containerRef.current.clientHeight)
        
        // Determine columns based on width
        if (width >= 1280) setCurrentColumns(columns.xl)
        else if (width >= 1024) setCurrentColumns(columns.lg)
        else if (width >= 768) setCurrentColumns(columns.md)
        else setCurrentColumns(columns.sm)
      }
    }

    updateLayout()
    
    const resizeObserver = new ResizeObserver(updateLayout)
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current)
    }

    return () => resizeObserver.disconnect()
  }, [columns])

  // Handle scroll
  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop)

    // Infinite scroll
    if (loadMore && hasMore) {
      const target = e.currentTarget
      const scrollBottom = target.scrollHeight - target.scrollTop - target.clientHeight
      if (scrollBottom < itemHeight * 2) {
        loadMore()
      }
    }
  }, [loadMore, hasMore, itemHeight])

  // Calculate rows
  const rowCount = Math.ceil(items.length / currentColumns)
  const rowHeight = itemHeight + gap
  const totalHeight = rowCount * rowHeight

  // Calculate visible rows
  const overscan = 2
  const startRow = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan)
  const visibleRows = Math.ceil(containerHeightPx / rowHeight) + 2 * overscan
  const endRow = Math.min(rowCount - 1, startRow + visibleRows)

  // Empty state
  if (items.length === 0 && emptyComponent) {
    return (
      <div 
        ref={containerRef}
        className={cn('overflow-auto', className)}
        style={{ height: containerHeight }}
      >
        {emptyComponent}
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className={cn('overflow-auto', className)}
      style={{ height: containerHeight }}
      onScroll={handleScroll}
    >
      <div style={{ height: totalHeight, position: 'relative' }}>
        {Array.from({ length: endRow - startRow + 1 }, (_, i) => {
          const rowIndex = startRow + i
          const startItemIndex = rowIndex * currentColumns
          const rowItems = items.slice(
            startItemIndex, 
            Math.min(startItemIndex + currentColumns, items.length)
          )

          return (
            <div
              key={`row-${rowIndex}`}
              style={{
                position: 'absolute',
                top: rowIndex * rowHeight,
                left: 0,
                right: 0,
                height: itemHeight,
                display: 'grid',
                gridTemplateColumns: `repeat(${currentColumns}, 1fr)`,
                gap: `${gap}px`,
                padding: `0 ${gap / 2}px`,
              }}
            >
              {rowItems.map((item, colIndex) => (
                <div key={keyExtractor(item, startItemIndex + colIndex)}>
                  {renderItem(item, startItemIndex + colIndex)}
                </div>
              ))}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// Memoized exports
export const VirtualizedList = memo(VirtualizedListComponent) as typeof VirtualizedListComponent
export const VirtualizedGrid = memo(VirtualizedGridComponent) as typeof VirtualizedGridComponent

// Simple windowed list for smaller datasets (< 100 items)
// Uses CSS containment for better performance
export function WindowedList<T>({
  items,
  renderItem,
  keyExtractor,
  className,
}: {
  items: T[]
  renderItem: (item: T, index: number) => ReactNode
  keyExtractor: (item: T, index: number) => string
  className?: string
}) {
  return (
    <div className={cn('space-y-2', className)}>
      {items.map((item, index) => (
        <div 
          key={keyExtractor(item, index)}
          style={{ contain: 'layout style paint' }}
        >
          {renderItem(item, index)}
        </div>
      ))}
    </div>
  )
}

