// src/lib/imageOptimization.ts

export interface ImageOptimizationOptions {
  width?: number;
  height?: number;
  quality?: number;
  format?: 'webp' | 'jpg' | 'png';
  lazy?: boolean;
}

export const optimizeImageUrl = (
  src: string,
  options: ImageOptimizationOptions = {}
): string => {
  const {
    width,
    height,
    quality = 80,
    format = 'webp'
  } = options;

  // For now, return the original URL - in production this would integrate with a CDN like Cloudinary or Vercel
  // Example: return `https://cdn.example.com/${src}?w=${width}&h=${height}&q=${quality}&f=${format}`;

  // For local development, just return the original
  return src;
};

export const getImageProps = (
  src: string,
  alt: string,
  options: ImageOptimizationOptions & {
    sizes?: string;
    loading?: 'lazy' | 'eager';
    priority?: boolean;
  } = {}
) => {
  const {
    width,
    height,
    quality = 80,
    format = 'webp',
    sizes = '100vw',
    loading = 'lazy',
    priority = false,
    ...imgProps
  } = options;

  // Generate multiple sizes for responsive images
  const srcSet = width ? `
    ${optimizeImageUrl(src, { width: width / 2, quality, format })} 480w,
    ${optimizeImageUrl(src, { width: width * 0.75, quality, format })} 768w,
    ${optimizeImageUrl(src, { width, quality, format })} 1024w,
    ${optimizeImageUrl(src, { width: width * 1.5, quality, format })} 1536w
  ` : undefined;

  return {
    src: optimizeImageUrl(src, { width, height, quality, format }),
    srcSet,
    sizes: srcSet ? sizes : undefined,
    alt,
    loading: priority ? 'eager' : loading,
    decoding: 'async' as const,
    ...imgProps
  };
};