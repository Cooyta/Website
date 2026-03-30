// src/lib/security.ts
// Comprehensive security utilities for the platform

import { supabase } from '@/integrations/supabase/client'

// ============================================================================
// AUTHORIZATION HELPERS
// ============================================================================

/**
 * Check if current user owns a resource
 * Prevents IDOR attacks by verifying ownership
 */
export async function checkResourceOwnership(
  table: string,
  resourceId: string,
  userId: string,
  ownerColumn: string = 'user_id'
): Promise<boolean> {
  if (!resourceId || !userId) return false
  
  try {
    const { data, error } = await supabase
      .from(table)
      .select(ownerColumn)
      .eq('id', resourceId)
      .single()
    
    if (error || !data) return false
    return data[ownerColumn] === userId
  } catch {
    return false
  }
}

/**
 * Check if user has permission to perform action
 */
export async function checkPermission(
  userId: string,
  action: 'read' | 'write' | 'delete' | 'admin',
  resource: string,
  resourceId?: string
): Promise<boolean> {
  if (!userId) return false
  
  try {
    // Get user role
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', userId)
      .single()
    
    if (!profile) return false
    
    const role = profile.role || 'user'
    
    // Admin can do anything
    if (role === 'admin') return true
    
    // Role-based permissions
    switch (action) {
      case 'read':
        return true // Most reads are public
      case 'write':
        // Users can only write their own resources
        if (resourceId) {
          return await checkResourceOwnership(resource, resourceId, userId)
        }
        return true // Creating new resources is allowed
      case 'delete':
        // Users can only delete their own resources
        if (resourceId) {
          return await checkResourceOwnership(resource, resourceId, userId)
        }
        return false
      case 'admin':
        return role === 'admin'
      default:
        return false
    }
  } catch {
    return false
  }
}

// ============================================================================
// RATE LIMITING
// ============================================================================

interface RateLimitConfig {
  maxRequests: number
  windowMs: number
}

const RATE_LIMITS: Record<string, RateLimitConfig> = {
  login: { maxRequests: 5, windowMs: 15 * 60 * 1000 }, // 5 per 15 min
  register: { maxRequests: 3, windowMs: 60 * 60 * 1000 }, // 3 per hour
  post: { maxRequests: 10, windowMs: 60 * 1000 }, // 10 per minute
  comment: { maxRequests: 20, windowMs: 60 * 1000 }, // 20 per minute
  message: { maxRequests: 30, windowMs: 60 * 1000 }, // 30 per minute
  search: { maxRequests: 60, windowMs: 60 * 1000 }, // 60 per minute
  upload: { maxRequests: 10, windowMs: 60 * 1000 }, // 10 per minute
  bid: { maxRequests: 10, windowMs: 60 * 1000 }, // 10 per minute
  api: { maxRequests: 100, windowMs: 60 * 1000 }, // 100 per minute
}

// In-memory rate limit tracking (for client-side)
const rateLimitStore = new Map<string, { count: number; resetAt: number }>()

/**
 * Check if action is rate limited
 */
export function isRateLimited(
  action: keyof typeof RATE_LIMITS,
  identifier: string
): { limited: boolean; retryAfter?: number } {
  const config = RATE_LIMITS[action]
  if (!config) return { limited: false }
  
  const key = `${action}:${identifier}`
  const now = Date.now()
  const record = rateLimitStore.get(key)
  
  if (!record || now > record.resetAt) {
    rateLimitStore.set(key, { count: 1, resetAt: now + config.windowMs })
    return { limited: false }
  }
  
  if (record.count >= config.maxRequests) {
    return { 
      limited: true, 
      retryAfter: Math.ceil((record.resetAt - now) / 1000)
    }
  }
  
  record.count++
  return { limited: false }
}

/**
 * Track rate limit hit
 */
export function trackRateLimit(action: keyof typeof RATE_LIMITS, identifier: string): void {
  const config = RATE_LIMITS[action]
  if (!config) return
  
  const key = `${action}:${identifier}`
  const now = Date.now()
  const record = rateLimitStore.get(key)
  
  if (!record || now > record.resetAt) {
    rateLimitStore.set(key, { count: 1, resetAt: now + config.windowMs })
  } else {
    record.count++
  }
}

// ============================================================================
// FILE UPLOAD SECURITY
// ============================================================================

const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/svg+xml',
]

const ALLOWED_VIDEO_TYPES = [
  'video/mp4',
  'video/webm',
  'video/ogg',
]

const ALLOWED_DOCUMENT_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]

const MAX_FILE_SIZES = {
  image: 10 * 1024 * 1024, // 10MB
  video: 100 * 1024 * 1024, // 100MB
  document: 25 * 1024 * 1024, // 25MB
  avatar: 5 * 1024 * 1024, // 5MB
}

/**
 * Validate file for upload
 */
export function validateFileUpload(
  file: File,
  type: 'image' | 'video' | 'document' | 'avatar'
): { valid: boolean; error?: string } {
  // Check file size
  const maxSize = MAX_FILE_SIZES[type]
  if (file.size > maxSize) {
    return { 
      valid: false, 
      error: `File too large. Maximum size is ${Math.round(maxSize / 1024 / 1024)}MB`
    }
  }
  
  // Check file type
  let allowedTypes: string[]
  switch (type) {
    case 'image':
    case 'avatar':
      allowedTypes = ALLOWED_IMAGE_TYPES
      break
    case 'video':
      allowedTypes = ALLOWED_VIDEO_TYPES
      break
    case 'document':
      allowedTypes = ALLOWED_DOCUMENT_TYPES
      break
    default:
      return { valid: false, error: 'Invalid file type category' }
  }
  
  if (!allowedTypes.includes(file.type)) {
    return { 
      valid: false, 
      error: `Invalid file type. Allowed types: ${allowedTypes.join(', ')}`
    }
  }
  
  // Check for suspicious file extensions
  const fileName = file.name.toLowerCase()
  const suspiciousExtensions = ['.exe', '.bat', '.cmd', '.sh', '.php', '.js', '.html', '.htm']
  if (suspiciousExtensions.some(ext => fileName.endsWith(ext))) {
    return { valid: false, error: 'File type not allowed for security reasons' }
  }
  
  return { valid: true }
}

/**
 * Generate safe file path for upload
 */
export function generateSafeFilePath(
  userId: string,
  originalName: string,
  folder: string = 'uploads'
): string {
  const ext = originalName.split('.').pop()?.toLowerCase() || 'bin'
  const safeExt = ext.replace(/[^a-z0-9]/g, '')
  const timestamp = Date.now()
  const random = crypto.randomUUID().replace(/-/g, '').slice(0, 12)
  
  return `${folder}/${userId}/${timestamp}-${random}.${safeExt}`
}

// ============================================================================
// CSRF PROTECTION
// ============================================================================

/**
 * Generate CSRF token (for forms that need it)
 */
export function generateCSRFToken(): string {
  const array = new Uint8Array(32)
  crypto.getRandomValues(array)
  return Array.from(array, b => b.toString(16).padStart(2, '0')).join('')
}

/**
 * Store CSRF token in session storage
 */
export function storeCSRFToken(token: string): void {
  try {
    sessionStorage.setItem('csrf_token', token)
  } catch {
    // Session storage not available
  }
}

/**
 * Validate CSRF token
 */
export function validateCSRFToken(token: string): boolean {
  try {
    const storedToken = sessionStorage.getItem('csrf_token')
    return storedToken === token && token.length === 64
  } catch {
    return false
  }
}

// ============================================================================
// SESSION SECURITY
// ============================================================================

/**
 * Check if session is valid and not expired
 */
export async function isSessionValid(): Promise<boolean> {
  try {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return false
    
    // Check if session expires soon (within 5 minutes)
    const expiresAt = session.expires_at
    if (expiresAt) {
      const expiresAtMs = expiresAt * 1000
      const fiveMinutesFromNow = Date.now() + 5 * 60 * 1000
      
      if (expiresAtMs < fiveMinutesFromNow) {
        // Refresh session
        await supabase.auth.refreshSession()
      }
    }
    
    return true
  } catch {
    return false
  }
}

/**
 * Secure logout - clear all session data
 */
export async function secureLogout(): Promise<void> {
  try {
    await supabase.auth.signOut()
    
    // Clear local storage items
    const keysToRemove = [
      'sb-',
      'supabase',
      'csrf_token',
      'bor_',
    ]
    
    for (const key of Object.keys(localStorage)) {
      if (keysToRemove.some(prefix => key.startsWith(prefix))) {
        localStorage.removeItem(key)
      }
    }
    
    // Clear session storage
    sessionStorage.clear()
  } catch (error) {
    console.error('Logout error:', error)
  }
}

// ============================================================================
// CONTENT SECURITY
// ============================================================================

/**
 * Check if URL is safe (not malicious)
 */
export function isSafeUrl(url: string): boolean {
  if (!url) return false
  
  try {
    const parsed = new URL(url)
    
    // Block dangerous protocols
    const dangerousProtocols = ['javascript:', 'data:', 'vbscript:', 'file:']
    if (dangerousProtocols.some(p => parsed.protocol.toLowerCase() === p)) {
      return false
    }
    
    // Only allow http and https
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return false
    }
    
    return true
  } catch {
    return false
  }
}

/**
 * Check if image URL is from trusted source
 */
export function isTrustedImageSource(url: string): boolean {
  if (!url) return false
  
  const trustedDomains = [
    // Supabase storage
    'supabase.co',
    'supabase.com',
    // Common CDNs
    'cloudflare.com',
    'cloudinary.com',
    'imgix.net',
    'unsplash.com',
    // Our own domain
    'bor.com',
    'localhost',
  ]
  
  try {
    const parsed = new URL(url)
    return trustedDomains.some(domain => 
      parsed.hostname.endsWith(domain) || parsed.hostname === domain
    )
  } catch {
    return false
  }
}

// ============================================================================
// AUDIT LOGGING
// ============================================================================

interface AuditLogEntry {
  action: string
  resource: string
  resourceId?: string
  userId?: string
  details?: Record<string, unknown>
  ip?: string
}

/**
 * Log security-relevant action
 */
export async function logSecurityEvent(entry: AuditLogEntry): Promise<void> {
  try {
    await supabase.from('security_audit_log').insert({
      action: entry.action,
      resource_type: entry.resource,
      resource_id: entry.resourceId,
      user_id: entry.userId,
      details: entry.details,
      ip_address: entry.ip,
      created_at: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Failed to log security event:', error)
  }
}

// ============================================================================
// PRIVACY HELPERS
// ============================================================================

/**
 * Mask sensitive data for logging/display
 */
export function maskSensitiveData(value: string, type: 'email' | 'phone' | 'card'): string {
  if (!value) return ''
  
  switch (type) {
    case 'email': {
      const [local, domain] = value.split('@')
      if (!domain) return '***'
      const maskedLocal = local.length > 2 
        ? local[0] + '***' + local[local.length - 1]
        : '***'
      return `${maskedLocal}@${domain}`
    }
    case 'phone': {
      if (value.length < 4) return '***'
      return '***' + value.slice(-4)
    }
    case 'card': {
      if (value.length < 4) return '***'
      return '**** **** **** ' + value.slice(-4)
    }
    default:
      return '***'
  }
}

/**
 * Remove sensitive fields from object before logging
 */
export function sanitizeForLogging<T extends Record<string, unknown>>(
  obj: T,
  sensitiveFields: string[] = ['password', 'token', 'secret', 'key', 'credit_card', 'ssn']
): Partial<T> {
  const result = { ...obj }
  
  for (const field of sensitiveFields) {
    if (field in result) {
      delete result[field]
    }
  }
  
  return result
}

