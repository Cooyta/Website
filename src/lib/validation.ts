// src/lib/validation.ts
// Input validation and sanitization utilities

import { z } from 'zod'

// ============================================================================
// SANITIZATION FUNCTIONS
// ============================================================================

/**
 * Sanitize user input to prevent XSS attacks
 * Escapes HTML special characters
 */
export const sanitizeInput = (input: string): string => {
  if (!input || typeof input !== 'string') return ''
  
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
    .replace(/`/g, '&#x60;')
    .trim()
}

/**
 * Sanitize input for use in URLs (slugs)
 */
export const sanitizeSlug = (input: string): string => {
  if (!input || typeof input !== 'string') return ''
  
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single
    .replace(/^-|-$/g, '') // Remove leading/trailing hyphens
}

/**
 * Sanitize rich text content (allows safe HTML)
 */
export const sanitizeRichText = (input: string): string => {
  if (!input || typeof input !== 'string') return ''
  
  // Remove script tags and event handlers
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/on\w+="[^"]*"/gi, '')
    .replace(/on\w+='[^']*'/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/data:/gi, 'data-blocked:')
    .trim()
}

/**
 * Sanitize SQL-like input (prevent injection patterns)
 */
export const sanitizeForSearch = (input: string): string => {
  if (!input || typeof input !== 'string') return ''
  
  return input
    .replace(/[;'"\\]/g, '') // Remove SQL injection characters
    .replace(/--/g, '') // Remove SQL comments
    .replace(/\/\*/g, '') // Remove multi-line comments
    .replace(/\*\//g, '')
    .trim()
    .slice(0, 200) // Limit length
}

/**
 * Validate and sanitize email
 */
export const sanitizeEmail = (input: string): string | null => {
  if (!input || typeof input !== 'string') return null
  
  const email = input.toLowerCase().trim()
  const emailRegex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/
  
  if (!emailRegex.test(email)) return null
  return email
}

/**
 * Validate and sanitize URL
 */
export const sanitizeUrl = (input: string): string | null => {
  if (!input || typeof input !== 'string') return null
  
  const url = input.trim()
  
  // Only allow http, https protocols
  if (!url.match(/^https?:\/\//i)) {
    return null
  }
  
  // Block javascript and data URLs
  if (url.match(/^(javascript|data|vbscript):/i)) {
    return null
  }
  
  try {
    new URL(url)
    return url
  } catch {
    return null
  }
}

// ============================================================================
// VALIDATION SCHEMAS
// ============================================================================

export const createCommentSchema = {
  validate: (data: Record<string, unknown>) => {
    const content = data.content as string
    
    if (!content || typeof content !== 'string') {
      return { isValid: false, errors: ['Comment is required'] }
    }
    
    const sanitized = sanitizeInput(content)
    
    if (sanitized.length < 1) {
      return { isValid: false, errors: ['Comment cannot be empty'] }
    }
    
    if (sanitized.length > 500) {
      return { isValid: false, errors: ['Comment must be 500 characters or less'] }
    }
    
    return { isValid: true, errors: [], data: { content: sanitized } }
  }
}

export const createReviewSchema = {
  validate: (data: Record<string, unknown>) => {
    const rating = data.rating as number
    const title = data.title as string
    const content = data.content as string
    
    if (!rating || typeof rating !== 'number' || rating < 1 || rating > 5) {
      return { isValid: false, errors: ['Rating must be between 1 and 5'] }
    }
    
    const sanitizedTitle = title ? sanitizeInput(title) : ''
    const sanitizedContent = content ? sanitizeInput(content) : ''
    
    if (sanitizedTitle && sanitizedTitle.length > 100) {
      return { isValid: false, errors: ['Title must be 100 characters or less'] }
    }
    
    if (sanitizedContent.length > 1000) {
      return { isValid: false, errors: ['Review must be 1000 characters or less'] }
    }
    
    return { 
      isValid: true, 
      errors: [],
      data: {
        rating,
        title: sanitizedTitle,
        content: sanitizedContent,
        verified_purchase: data.verified_purchase || false
      }
    }
  }
}

export const createPostSchema = {
  validate: (data: Record<string, unknown>) => {
    const content = data.content as string
    
    if (!content || typeof content !== 'string') {
      return { isValid: false, errors: ['Content is required'] }
    }
    
    const sanitized = sanitizeInput(content)
    
    if (sanitized.length > 5000) {
      return { isValid: false, errors: ['Post must be 5000 characters or less'] }
    }
    
    return { isValid: true, errors: [], data: { content: sanitized } }
  }
}

export const createProductSchema = z.object({
  title: z.string().min(1).max(200).transform(sanitizeInput),
  description: z.string().max(5000).transform(sanitizeInput).optional(),
  price: z.number().min(0).max(1000000),
  category_path: z.string().optional(),
  stock_quantity: z.number().int().min(0).optional(),
  condition: z.enum(['new', 'like-new', 'good', 'fair', 'poor']).optional(),
  brand: z.string().max(100).transform(sanitizeInput).optional(),
  tags: z.array(z.string().max(50).transform(sanitizeInput)).max(20).optional(),
})

export const createMessageSchema = {
  validate: (data: Record<string, unknown>) => {
    const content = data.content as string
    
    if (!content || typeof content !== 'string') {
      return { isValid: false, errors: ['Message is required'] }
    }
    
    const sanitized = sanitizeInput(content)
    
    if (sanitized.length < 1) {
      return { isValid: false, errors: ['Message cannot be empty'] }
    }
    
    if (sanitized.length > 2000) {
      return { isValid: false, errors: ['Message must be 2000 characters or less'] }
    }
    
    return { isValid: true, errors: [], data: { content: sanitized } }
  }
}

export const usernameSchema = z.string()
  .min(3, 'Username must be at least 3 characters')
  .max(30, 'Username must be 30 characters or less')
  .regex(/^[a-zA-Z][a-zA-Z0-9_]*$/, 'Username must start with a letter and contain only letters, numbers, and underscores')
  .transform(val => val.toLowerCase())

export const passwordSchema = z.string()
  .min(8, 'Password must be at least 8 characters')
  .max(100, 'Password must be 100 characters or less')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')

// ============================================================================
// VALIDATION UTILITY
// ============================================================================

export const validateData = (
  schema: { validate: (data: Record<string, unknown>) => { isValid: boolean; errors: string[]; data?: Record<string, unknown> } },
  data: Record<string, unknown>
) => {
  const result = schema.validate(data)
  return {
    success: result.isValid,
    data: result.data || (result.isValid ? data : null),
    errors: { issues: result.errors.map(e => ({ message: e })) },
  }
}

// ============================================================================
// RATE LIMITING HELPERS
// ============================================================================

const rateLimitStore = new Map<string, { count: number; resetAt: number }>()

/**
 * Simple client-side rate limiting helper
 * For real rate limiting, use server-side implementation
 */
export const checkRateLimit = (
  key: string,
  limit: number,
  windowMs: number
): { allowed: boolean; remaining: number; resetAt: number } => {
  const now = Date.now()
  const record = rateLimitStore.get(key)
  
  if (!record || now > record.resetAt) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs })
    return { allowed: true, remaining: limit - 1, resetAt: now + windowMs }
  }
  
  if (record.count >= limit) {
    return { allowed: false, remaining: 0, resetAt: record.resetAt }
  }
  
  record.count++
  return { allowed: true, remaining: limit - record.count, resetAt: record.resetAt }
}

/**
 * Clear rate limit for a key
 */
export const clearRateLimit = (key: string): void => {
  rateLimitStore.delete(key)
}
