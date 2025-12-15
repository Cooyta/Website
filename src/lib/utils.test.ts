import { describe, it, expect } from 'vitest'
import { cn, slugify, unslugify, getProfileUrl, getProductUrl, getProductUrlBySellerAndTitle } from '../lib/utils'

describe('cn utility', () => {
  it('should merge Tailwind classes correctly', () => {
    expect(cn('bg-red-500', 'bg-blue-500')).toBe('bg-blue-500')
    expect(cn('text-sm', 'text-lg')).toBe('text-lg')
    expect(cn('p-4', 'px-2')).toContain('p-4')
    expect(cn('p-4', 'px-2')).toContain('px-2')
  })

  it('should handle conditional classes', () => {
    const isActive = true
    expect(cn('base-class', isActive && 'active-class')).toBe('base-class active-class')
    expect(cn('base-class', !isActive && 'inactive-class')).toBe('base-class')
  })
})

describe('slugify', () => {
  it('should convert text to URL-friendly slug', () => {
    expect(slugify('Hello World')).toBe('hello-world')
    expect(slugify('Special Characters!@#$%')).toBe('special-characters')
    expect(slugify('Multiple   Spaces')).toBe('multiple-spaces')
    expect(slugify('Café & Restaurant')).toBe('cafe-restaurant')
  })

  it('should handle edge cases', () => {
    expect(slugify('')).toBe('')
    expect(slugify('---')).toBe('-') // Multiple dashes become single dash
    expect(slugify('a')).toBe('a')
  })
})

describe('unslugify', () => {
  it('should convert slug back to title case', () => {
    expect(unslugify('hello-world')).toBe('Hello World')
    expect(unslugify('special-characters')).toBe('Special Characters')
    expect(unslugify('multiple-spaces')).toBe('Multiple Spaces')
  })
})

describe('URL generation utilities', () => {
  describe('getProfileUrl', () => {
    it('should generate profile URL from string', () => {
      expect(getProfileUrl('user123')).toBe('/profile/user123')
    })

    it('should generate profile URL from object', () => {
      expect(getProfileUrl({ id: 'user123', username: 'john_doe' })).toBe('/john_doe')
      expect(getProfileUrl({ id: 'user123' })).toBe('/user123')
    })
  })

  describe('getProductUrl', () => {
    it('should generate product URL', () => {
      expect(getProductUrl(123)).toBe('/product/123')
    })
  })

  describe('getProductUrlBySellerAndTitle', () => {
    it('should generate product URL with seller and title', () => {
      expect(getProductUrlBySellerAndTitle('john_doe', 'Amazing Product')).toBe('/john_doe/amazing-product')
      expect(getProductUrlBySellerAndTitle('seller', 'Special!@#$%Item')).toBe('/seller/specialitem')
    })
  })
})