import { useEffect } from 'react'

interface SEOProps {
  title?: string
  description?: string
  image?: string
  url?: string
  type?: 'website' | 'article' | 'product' | 'profile'
  noIndex?: boolean
}

/**
 * SEO Component for managing document head meta tags
 * Usage: <SEO title="Page Title" description="Page description" />
 */
export const SEO = ({
  title,
  description = 'Bor - The Social Commerce Marketplace for unique products, artisan goods, and creative services',
  image = '/icon-512.png',
  url,
  type = 'website',
  noIndex = false,
}: SEOProps) => {
  const siteTitle = 'Bor'
  const fullTitle = title ? `${title} | ${siteTitle}` : siteTitle
  const currentUrl = url || (typeof window !== 'undefined' ? window.location.href : '')

  useEffect(() => {
    // Update document title
    document.title = fullTitle

    // Helper to update or create meta tag
    const setMetaTag = (name: string, content: string, isProperty = false) => {
      const attr = isProperty ? 'property' : 'name'
      let meta = document.querySelector(`meta[${attr}="${name}"]`)
      if (!meta) {
        meta = document.createElement('meta')
        meta.setAttribute(attr, name)
        document.head.appendChild(meta)
      }
      meta.setAttribute('content', content)
    }

    // Basic meta tags
    setMetaTag('description', description)

    // Open Graph tags
    setMetaTag('og:title', fullTitle, true)
    setMetaTag('og:description', description, true)
    setMetaTag('og:image', image.startsWith('http') ? image : `${window.location.origin}${image}`, true)
    setMetaTag('og:url', currentUrl, true)
    setMetaTag('og:type', type, true)
    setMetaTag('og:site_name', siteTitle, true)

    // Twitter Card tags
    setMetaTag('twitter:card', 'summary_large_image')
    setMetaTag('twitter:title', fullTitle)
    setMetaTag('twitter:description', description)
    setMetaTag('twitter:image', image.startsWith('http') ? image : `${window.location.origin}${image}`)

    // Robots
    if (noIndex) {
      setMetaTag('robots', 'noindex, nofollow')
    } else {
      setMetaTag('robots', 'index, follow')
    }

    // Canonical URL
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    canonical.href = currentUrl

    // Cleanup function to reset title on unmount
    return () => {
      document.title = siteTitle
    }
  }, [fullTitle, description, image, currentUrl, type, noIndex])

  return null
}

export default SEO

