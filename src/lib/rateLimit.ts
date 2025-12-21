// src/lib/rateLimit.ts

interface RateLimitRule {
  windowMs: number; // Time window in milliseconds
  maxRequests: number; // Maximum requests per window
  skipSuccessfulRequests?: boolean; // Don't count successful requests
  skipFailedRequests?: boolean; // Don't count failed requests
}

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

class RateLimiter {
  private store = new Map<string, RateLimitEntry>();
  private rules: Map<string, RateLimitRule> = new Map();

  constructor() {
    // Clean up expired entries every minute
    setInterval(() => this.cleanup(), 60000);
  }

  // Add a rate limit rule for a specific endpoint or user action
  addRule(identifier: string, rule: RateLimitRule) {
    this.rules.set(identifier, rule);
  }

  // Check if request should be allowed
  async check(identifier: string, userId?: string): Promise<{
    allowed: boolean;
    remaining: number;
    resetTime: number;
    totalRequests: number;
  }> {
    const key = userId ? `${identifier}:${userId}` : identifier;
    const rule = this.rules.get(identifier);

    if (!rule) {
      // No rule defined, allow request
      return { allowed: true, remaining: -1, resetTime: 0, totalRequests: 0 };
    }

    const now = Date.now();
    const entry = this.store.get(key);

    if (!entry || now > entry.resetTime) {
      // First request or window expired
      const newEntry: RateLimitEntry = {
        count: 1,
        resetTime: now + rule.windowMs,
      };
      this.store.set(key, newEntry);
      return {
        allowed: true,
        remaining: rule.maxRequests - 1,
        resetTime: newEntry.resetTime,
        totalRequests: 1,
      };
    }

    // Check if limit exceeded
    if (entry.count >= rule.maxRequests) {
      return {
        allowed: false,
        remaining: 0,
        resetTime: entry.resetTime,
        totalRequests: entry.count,
      };
    }

    // Increment counter
    entry.count++;
    return {
      allowed: true,
      remaining: rule.maxRequests - entry.count,
      resetTime: entry.resetTime,
      totalRequests: entry.count,
    };
  }

  // Record a request (for post-processing rate limiting)
  record(identifier: string, userId?: string, success: boolean = true) {
    const rule = this.rules.get(identifier);
    if (!rule) return;

    // Skip based on rule configuration
    if ((success && rule.skipSuccessfulRequests) || (!success && rule.skipFailedRequests)) {
      return;
    }

    const key = userId ? `${identifier}:${userId}` : identifier;
    const entry = this.store.get(key);
    if (entry) {
      entry.count++;
    }
  }

  // Clean up expired entries
  private cleanup() {
    const now = Date.now();
    for (const [key, entry] of this.store.entries()) {
      if (now > entry.resetTime) {
        this.store.delete(key);
      }
    }
  }

  // Get current status for debugging
  getStatus(identifier: string, userId?: string) {
    const key = userId ? `${identifier}:${userId}` : identifier;
    return this.store.get(key);
  }

  // Reset rate limit for a specific identifier
  reset(identifier: string, userId?: string) {
    const key = userId ? `${identifier}:${userId}` : identifier;
    this.store.delete(key);
  }
}

// Global rate limiter instance
export const rateLimiter = new RateLimiter();

// Configure default rate limit rules
rateLimiter.addRule('auth_login', {
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 5,
  skipSuccessfulRequests: true, // Don't count successful logins
});

rateLimiter.addRule('auth_register', {
  windowMs: 60 * 60 * 1000, // 1 hour
  maxRequests: 3,
});

rateLimiter.addRule('api_general', {
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 100,
});

rateLimiter.addRule('api_search', {
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 30,
});

rateLimiter.addRule('api_create', {
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 20,
});

rateLimiter.addRule('email_send', {
  windowMs: 60 * 60 * 1000, // 1 hour
  maxRequests: 10,
});

export default rateLimiter;