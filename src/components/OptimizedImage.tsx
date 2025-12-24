// src/components/OptimizedImage.tsx
// Performance-optimized image component with lazy loading and WebP support

import { useState, useRef, useEffect, memo, ImgHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

interface OptimizedImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src: string | null | undefined
  alt: string
  width?: number
  height?: number
  priority?: boolean // Load immediately without lazy loading
  placeholder?: 'blur' | 'empty' | 'skeleton'
  fallback?: string
  aspectRatio?: '1:1' | '4:3' | '16:9' | '3:4' | 'auto'
}

const PLACEHOLDER_IMAGE = '/placeholder.svg'

// Blur placeholder SVG data URL
const blurDataURL = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZTVlN2ViIi8+PC9zdmc+'

function OptimizedImageComponent({
  src,
  alt,
  width,
  height,
  priority = false,
  placeholder = 'skeleton',
  fallback = PLACEHOLDER_IMAGE,
  aspectRatio = 'auto',
  className,
  style,
  ...props
}: OptimizedImageProps) {
  const [isLoaded, setIsLoaded] = useState(false)
  const [hasError, setHasError] = useState(false)
  const [isInView, setIsInView] = useState(priority)
  const imgRef = useRef<HTMLImageElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  // Intersection Observer for lazy loading
  useEffect(() => {
    if (priority || !containerRef.current) {
      setIsInView(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true)
            observer.disconnect()
          }
        })
      },
      {
        rootMargin: '50px', // Start loading 50px before entering viewport
        threshold: 0.01,
      }
    )

    observer.observe(containerRef.current)

    return () => observer.disconnect()
  }, [priority])

  // Handle image load
  const handleLoad = () => {
    setIsLoaded(true)
  }

  // Handle image error
  const handleError = () => {
    setHasError(true)
    setIsLoaded(true)
  }

  // Get image source
  const imageSrc = hasError ? fallback : (src || fallback)

  // Calculate aspect ratio padding
  const getAspectRatioPadding = () => {
    switch (aspectRatio) {
      case '1:1': return '100%'
      case '4:3': return '75%'
      case '16:9': return '56.25%'
      case '3:4': return '133.33%'
      default: return undefined
    }
  }

  const aspectRatioPadding = getAspectRatioPadding()

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative overflow-hidden bg-muted',
        aspectRatio !== 'auto' && 'w-full',
        className
      )}
      style={{
        paddingBottom: aspectRatioPadding,
        width: width ? `${width}px` : undefined,
        height: aspectRatio === 'auto' && height ? `${height}px` : undefined,
        ...style,
      }}
    >
      {/* Placeholder/Skeleton */}
      {!isLoaded && placeholder === 'skeleton' && (
        <div 
          className="absolute inset-0 bg-muted animate-pulse"
          aria-hidden="true"
        />
      )}

      {/* Blur placeholder */}
      {!isLoaded && placeholder === 'blur' && (
        <img
          src={blurDataURL}
          alt=""
          className="absolute inset-0 w-full h-full object-cover filter blur-sm scale-110"
          aria-hidden="true"
        />
      )}

      {/* Actual image - only load when in view */}
      {isInView && (
        <img
          ref={imgRef}
          src={imageSrc}
          alt={alt}
          width={width}
          height={height}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          onLoad={handleLoad}
          onError={handleError}
          className={cn(
            'transition-opacity duration-300',
            aspectRatio !== 'auto' && 'absolute inset-0 w-full h-full object-cover',
            !isLoaded && 'opacity-0',
            isLoaded && 'opacity-100'
          )}
          {...props}
        />
      )}
    </div>
  )
}

// Memoize to prevent unnecessary re-renders
export const OptimizedImage = memo(OptimizedImageComponent)

// Simple image for static/known images with native lazy loading
export const SimpleImage = memo(function SimpleImage({
  src,
  alt,
  className,
  ...props
}: ImgHTMLAttributes<HTMLImageElement>) {
  return (
    <img
      src={src || PLACEHOLDER_IMAGE}
      alt={alt || ''}
      loading="lazy"
      decoding="async"
      className={className}
      {...props}
    />
  )
})

// Avatar-specific optimized image
export const OptimizedAvatar = memo(function OptimizedAvatar({
  src,
  alt,
  size = 40,
  className,
}: {
  src: string | null | undefined
  alt: string
  size?: number
  className?: string
}) {
  const [hasError, setHasError] = useState(false)
  
  const initials = alt
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  if (!src || hasError) {
    return (
      <div
        className={cn(
          'flex items-center justify-center bg-muted text-muted-foreground font-medium rounded-full',
          className
        )}
        style={{ width: size, height: size, fontSize: size * 0.4 }}
      >
        {initials || '?'}
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      onError={() => setHasError(true)}
      className={cn('rounded-full object-cover', className)}
      style={{ width: size, height: size }}
    />
  )
})

