// src/lib/spamDetection.ts
// Client-side spam detection utilities

export interface SpamCheckResult {
  isSpam: boolean
  score: number
  reasons: string[]
  action: 'allow' | 'flag' | 'block'
}

// Spam patterns
const SPAM_PATTERNS = {
  urls: /https?:\/\/[^\s]+/gi,
  emails: /[\w.-]+@[\w.-]+\.\w+/gi,
  phones: /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g,
  repeatedChars: /(.)\1{4,}/g,
  allCaps: /^[A-Z\s]{20,}$/,
  excessivePunctuation: /[!?]{3,}/g,
  commonSpamWords: /\b(free money|earn fast|click here|act now|limited offer|winner|lottery|prize|casino|viagra|crypto airdrop)\b/gi,
}

// Rate limiting state (per session)
const rateLimitState = new Map<string, { count: number; firstTime: number }>()

/**
 * Check content for spam indicators
 */
export function checkContentForSpam(
  content: string,
  context: {
    userId?: string
    contentType: 'message' | 'post' | 'comment' | 'listing'
    isNewUser?: boolean
  }
): SpamCheckResult {
  const reasons: string[] = []
  let score = 0

  // Empty content
  if (!content.trim()) {
    return { isSpam: false, score: 0, reasons: [], action: 'allow' }
  }

  // Check for excessive URLs
  const urls = content.match(SPAM_PATTERNS.urls) || []
  if (urls.length > 3) {
    score += 30
    reasons.push('Excessive URLs')
  } else if (urls.length > 0 && context.isNewUser) {
    score += 15
    reasons.push('New user posting links')
  }

  // Check for emails in content
  const emails = content.match(SPAM_PATTERNS.emails) || []
  if (emails.length > 0) {
    score += 20
    reasons.push('Contains email addresses')
  }

  // Check for phone numbers
  const phones = content.match(SPAM_PATTERNS.phones) || []
  if (phones.length > 1) {
    score += 15
    reasons.push('Multiple phone numbers')
  }

  // Check for repeated characters
  if (SPAM_PATTERNS.repeatedChars.test(content)) {
    score += 10
    reasons.push('Repeated characters')
  }

  // Check for all caps
  if (SPAM_PATTERNS.allCaps.test(content)) {
    score += 15
    reasons.push('Excessive capitalization')
  }

  // Check for excessive punctuation
  if (SPAM_PATTERNS.excessivePunctuation.test(content)) {
    score += 10
    reasons.push('Excessive punctuation')
  }

  // Check for common spam words
  const spamWords = content.match(SPAM_PATTERNS.commonSpamWords) || []
  if (spamWords.length > 0) {
    score += spamWords.length * 10
    reasons.push(`Spam keywords: ${spamWords.join(', ')}`)
  }

  // Very short content with links
  if (content.length < 50 && urls.length > 0) {
    score += 20
    reasons.push('Short content with links')
  }

  // Determine action
  let action: 'allow' | 'flag' | 'block' = 'allow'
  if (score >= 70) {
    action = 'block'
  } else if (score >= 40) {
    action = 'flag'
  }

  return {
    isSpam: score >= 40,
    score,
    reasons,
    action,
  }
}

/**
 * Check rate limit for a user action
 */
export function checkRateLimit(
  userId: string,
  actionType: string,
  maxActions: number,
  windowSeconds: number
): { allowed: boolean; remaining: number; resetIn: number } {
  const key = `${userId}:${actionType}`
  const now = Date.now()
  const state = rateLimitState.get(key)

  if (!state) {
    rateLimitState.set(key, { count: 1, firstTime: now })
    return { allowed: true, remaining: maxActions - 1, resetIn: windowSeconds }
  }

  const elapsed = (now - state.firstTime) / 1000

  if (elapsed > windowSeconds) {
    // Reset window
    rateLimitState.set(key, { count: 1, firstTime: now })
    return { allowed: true, remaining: maxActions - 1, resetIn: windowSeconds }
  }

  if (state.count >= maxActions) {
    return {
      allowed: false,
      remaining: 0,
      resetIn: Math.ceil(windowSeconds - elapsed),
    }
  }

  state.count++
  return {
    allowed: true,
    remaining: maxActions - state.count,
    resetIn: Math.ceil(windowSeconds - elapsed),
  }
}

/**
 * Sanitize user input
 */
export function sanitizeInput(input: string): string {
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<[^>]*>/g, '')
    .trim()
}

/**
 * Check if content appears to be duplicate/copy-paste spam
 */
export function checkDuplicateContent(
  content: string,
  recentContents: string[]
): { isDuplicate: boolean; similarity: number } {
  const normalizedContent = content.toLowerCase().replace(/\s+/g, ' ').trim()
  
  for (const recent of recentContents) {
    const normalizedRecent = recent.toLowerCase().replace(/\s+/g, ' ').trim()
    
    // Exact match
    if (normalizedContent === normalizedRecent) {
      return { isDuplicate: true, similarity: 1 }
    }
    
    // Check similarity using simple ratio
    const similarity = calculateSimilarity(normalizedContent, normalizedRecent)
    if (similarity > 0.8) {
      return { isDuplicate: true, similarity }
    }
  }
  
  return { isDuplicate: false, similarity: 0 }
}

/**
 * Simple similarity calculation (Jaccard similarity on words)
 */
function calculateSimilarity(a: string, b: string): number {
  const wordsA = new Set(a.split(/\s+/))
  const wordsB = new Set(b.split(/\s+/))
  
  const intersection = new Set([...wordsA].filter(x => wordsB.has(x)))
  const union = new Set([...wordsA, ...wordsB])
  
  return intersection.size / union.size
}

/**
 * Check for suspicious behavior patterns
 */
export function checkBehaviorPatterns(
  userId: string,
  actions: Array<{ type: string; timestamp: number }>
): { suspicious: boolean; patterns: string[] } {
  const patterns: string[] = []
  const now = Date.now()
  const recentActions = actions.filter(a => now - a.timestamp < 60000) // Last minute

  // Too many actions in short time
  if (recentActions.length > 30) {
    patterns.push('High activity rate')
  }

  // Rapid-fire identical actions
  const actionCounts = new Map<string, number>()
  for (const action of recentActions) {
    actionCounts.set(action.type, (actionCounts.get(action.type) || 0) + 1)
  }
  
  for (const [type, count] of actionCounts) {
    if (count > 10) {
      patterns.push(`Repeated ${type} actions`)
    }
  }

  return {
    suspicious: patterns.length > 0,
    patterns,
  }
}
