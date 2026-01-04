// src/lib/imageAnalysis.ts
// Image analysis utilities (placeholder for future AI integration)

interface ImageAnalysisResult {
  keywords: string[]
  description: string
  colors?: string[]
  objects?: string[]
}

interface Product {
  id: string
  title?: string
  description?: string
  images?: string[]
  category_path?: string[]
  tags?: string[]
  [key: string]: unknown
}

/**
 * Analyze an image to extract keywords and description
 * Currently returns basic metadata - can be extended with AI services
 * @param file - The image file to analyze
 */
export const analyzeImage = async (file: File): Promise<ImageAnalysisResult> => {
  // Basic analysis from file metadata
  const keywords: string[] = []
  
  // Extract keywords from filename
  const nameWithoutExt = file.name.replace(/\.[^/.]+$/, '')
  const wordsFromName = nameWithoutExt
    .replace(/[-_]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 2)
    .map(word => word.toLowerCase())
  
  keywords.push(...wordsFromName)
  
  // Add file type as keyword
  const fileType = file.type.split('/')[1]
  if (fileType) {
    keywords.push(fileType)
  }

  // Generate basic description
  const description = `Image file: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`

  return {
    keywords: [...new Set(keywords)], // Remove duplicates
    description,
    colors: [],
    objects: []
  }
}

/**
 * Find products similar to given features
 * Currently does basic text matching - can be extended with ML
 * @param features - Features to match against
 * @param products - Products to search through
 */
export const findSimilarProducts = async (
  features: Record<string, unknown>, 
  products: Product[]
): Promise<Product[]> => {
  if (!products || products.length === 0) {
    return []
  }

  const featureKeywords = Object.values(features)
    .filter((v): v is string => typeof v === 'string')
    .join(' ')
    .toLowerCase()
    .split(/\s+/)
    .filter(word => word.length > 2)

  if (featureKeywords.length === 0) {
    return products.slice(0, 6) // Return first 6 if no features
  }

  // Score products by keyword matches
  const scoredProducts = products.map(product => {
    const productText = [
      product.title || '',
      product.description || '',
      ...(product.tags || []),
      ...(product.category_path || [])
    ].join(' ').toLowerCase()

    let score = 0
    for (const keyword of featureKeywords) {
      if (productText.includes(keyword)) {
        score++
      }
    }

    return { product, score }
  })

  // Sort by score descending and return top matches
  return scoredProducts
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
    .map(item => item.product)
}