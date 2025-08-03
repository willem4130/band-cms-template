/**
 * API Rate Limiting Middleware
 * Production-ready rate limiting with Redis-like memory store and tenant-aware limits
 */

import { NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';

// In-memory store for rate limiting (replace with Redis in production)
class MemoryStore {
  private store = new Map<string, { count: number; resetTime: number }>();
  private cleanupInterval: NodeJS.Timeout;

  constructor() {
    // Clean up expired entries every minute
    this.cleanupInterval = setInterval(() => {
      const now = Date.now();
      for (const [key, value] of this.store.entries()) {
        if (now > value.resetTime) {
          this.store.delete(key);
        }
      }
    }, 60000);
  }

  get(key: string): { count: number; resetTime: number } | null {
    const entry = this.store.get(key);
    if (!entry) return null;
    
    // Check if expired
    if (Date.now() > entry.resetTime) {
      this.store.delete(key);
      return null;
    }
    
    return entry;
  }

  set(key: string, count: number, windowMs: number): void {
    this.store.set(key, {
      count,
      resetTime: Date.now() + windowMs
    });
  }

  increment(key: string, windowMs: number): { count: number; resetTime: number } {
    const existing = this.get(key);
    
    if (!existing) {
      const entry = { count: 1, resetTime: Date.now() + windowMs };
      this.store.set(key, entry);
      return entry;
    }
    
    existing.count++;
    this.store.set(key, existing);
    return existing;
  }

  cleanup(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
    this.store.clear();
  }
}

// Global rate limit store
const rateLimitStore = new MemoryStore();

// Rate limit configurations by endpoint type
const RATE_LIMIT_CONFIGS = {
  // Authentication endpoints
  auth: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // 5 attempts per window
    message: 'Too many authentication attempts, please try again later'
  },
  
  // File upload endpoints
  upload: {
    windowMs: 5 * 60 * 1000, // 5 minutes
    max: 10, // 10 uploads per window
    message: 'Upload rate limit exceeded, please wait before uploading more files'
  },
  
  // Content creation endpoints
  create: {
    windowMs: 1 * 60 * 1000, // 1 minute
    max: 30, // 30 creates per minute
    message: 'Content creation rate limit exceeded'
  },
  
  // General API endpoints
  api: {
    windowMs: 1 * 60 * 1000, // 1 minute
    max: 100, // 100 requests per minute
    message: 'API rate limit exceeded'
  },
  
  // Public endpoints (more restrictive)
  public: {
    windowMs: 1 * 60 * 1000, // 1 minute
    max: 60, // 60 requests per minute
    message: 'Public API rate limit exceeded'
  }
};

// Subscription-based rate limit multipliers
const SUBSCRIPTION_MULTIPLIERS = {
  BASIC: 1,
  PRO: 3,
  ENTERPRISE: 10
};

/**
 * Get client identifier for rate limiting
 */
function getClientIdentifier(request: NextRequest): string {
  // Try to get IP from various headers (for deployments behind proxies)
  const forwarded = request.headers.get('x-forwarded-for');
  const realIp = request.headers.get('x-real-ip');
  const ip = forwarded?.split(',')[0] || realIp || 'unknown';
  
  // Add user agent for additional uniqueness
  const userAgent = request.headers.get('user-agent') || 'unknown';
  const userAgentHash = Buffer.from(userAgent).toString('base64').substring(0, 10);
  
  return `${ip}_${userAgentHash}`;
}

/**
 * Get rate limit configuration with subscription adjustments
 */
function getRateLimitConfig(
  type: keyof typeof RATE_LIMIT_CONFIGS,
  subscription?: 'BASIC' | 'PRO' | 'ENTERPRISE'
) {
  const baseConfig = RATE_LIMIT_CONFIGS[type];
  const multiplier = subscription ? SUBSCRIPTION_MULTIPLIERS[subscription] : 1;
  
  return {
    ...baseConfig,
    max: Math.floor(baseConfig.max * multiplier)
  };
}

/**
 * Rate limiting middleware factory
 */
export function createRateLimit(options: {
  type: keyof typeof RATE_LIMIT_CONFIGS;
  keyGenerator?: (request: NextRequest) => string;
  skipSuccessfulRequests?: boolean;
  skipFailedRequests?: boolean;
  onLimitReached?: (request: NextRequest, identifier: string) => void;
} = { type: 'api' }) {
  
  const {
    type,
    keyGenerator = getClientIdentifier,
    skipSuccessfulRequests = false,
    skipFailedRequests = false,
    onLimitReached
  } = options;

  return async function rateLimitMiddleware(
    request: NextRequest,
    subscription?: 'BASIC' | 'PRO' | 'ENTERPRISE'
  ): Promise<{
    success: boolean;
    response?: NextResponse;
    rateLimitInfo?: {
      limit: number;
      remaining: number;
      resetTime: number;
    };
  }> {
    try {
      const config = getRateLimitConfig(type, subscription);
      const identifier = keyGenerator(request);
      const key = `ratelimit:${type}:${identifier}`;

      // Get current count
      const current = rateLimitStore.get(key);
      const now = Date.now();

      if (!current) {
        // First request in window
        rateLimitStore.set(key, 1, config.windowMs);
        return {
          success: true,
          rateLimitInfo: {
            limit: config.max,
            remaining: config.max - 1,
            resetTime: now + config.windowMs
          }
        };
      }

      // Check if limit exceeded
      if (current.count >= config.max) {
        // Trigger callback if provided
        if (onLimitReached) {
          onLimitReached(request, identifier);
        }

        return {
          success: false,
          response: NextResponse.json(
            { 
              error: config.message,
              rateLimitExceeded: true,
              limit: config.max,
              resetAt: new Date(current.resetTime).toISOString()
            },
            { 
              status: 429,
              headers: {
                'X-RateLimit-Limit': config.max.toString(),
                'X-RateLimit-Remaining': '0',
                'X-RateLimit-Reset': Math.ceil(current.resetTime / 1000).toString(),
                'Retry-After': Math.ceil((current.resetTime - now) / 1000).toString()
              }
            }
          )
        };
      }

      // Increment counter
      const updated = rateLimitStore.increment(key, config.windowMs);

      return {
        success: true,
        rateLimitInfo: {
          limit: config.max,
          remaining: config.max - updated.count,
          resetTime: updated.resetTime
        }
      };

    } catch (error) {
      console.error('Rate limit middleware error:', error);
      // Allow request to proceed if rate limiting fails
      return { success: true };
    }
  };
}

/**
 * Common rate limit middleware instances
 */
export const authRateLimit = createRateLimit({ 
  type: 'auth',
  onLimitReached: (request, identifier) => {
    console.warn(`Auth rate limit exceeded for ${identifier} from ${request.url}`);
  }
});

export const uploadRateLimit = createRateLimit({ 
  type: 'upload',
  onLimitReached: (request, identifier) => {
    console.warn(`Upload rate limit exceeded for ${identifier}`);
  }
});

export const createContentRateLimit = createRateLimit({ 
  type: 'create',
  onLimitReached: (request, identifier) => {
    console.warn(`Create rate limit exceeded for ${identifier}`);
  }
});

export const apiRateLimit = createRateLimit({ 
  type: 'api'
});

export const publicRateLimit = createRateLimit({ 
  type: 'public',
  onLimitReached: (request, identifier) => {
    console.warn(`Public API rate limit exceeded for ${identifier} from ${request.url}`);
  }
});

/**
 * Apply rate limit headers to response
 */
export function addRateLimitHeaders(
  response: NextResponse,
  rateLimitInfo: {
    limit: number;
    remaining: number;
    resetTime: number;
  }
): NextResponse {
  response.headers.set('X-RateLimit-Limit', rateLimitInfo.limit.toString());
  response.headers.set('X-RateLimit-Remaining', rateLimitInfo.remaining.toString());
  response.headers.set('X-RateLimit-Reset', Math.ceil(rateLimitInfo.resetTime / 1000).toString());
  
  return response;
}

/**
 * Wrapper function to apply rate limiting to API routes
 */
export function withRateLimit(
  handler: (request: NextRequest) => Promise<NextResponse>,
  rateLimitMiddleware = apiRateLimit
) {
  return async function rateLimitedHandler(request: NextRequest): Promise<NextResponse> {
    // Apply rate limiting
    const rateLimitResult = await rateLimitMiddleware(request);
    
    if (!rateLimitResult.success) {
      return rateLimitResult.response!;
    }

    // Execute handler
    const response = await handler(request);

    // Add rate limit headers if available
    if (rateLimitResult.rateLimitInfo) {
      return addRateLimitHeaders(response, rateLimitResult.rateLimitInfo);
    }

    return response;
  };
}

/**
 * Custom rate limit key generators
 */
export const rateLimitKeyGenerators = {
  // By IP only
  byIp: (request: NextRequest) => {
    const forwarded = request.headers.get('x-forwarded-for');
    const realIp = request.headers.get('x-real-ip');
    return forwarded?.split(',')[0] || realIp || 'unknown';
  },

  // By user ID (requires authenticated request)
  byUserId: (request: NextRequest) => {
    const user = (request as any).user;
    return user?.id || getClientIdentifier(request);
  },

  // By tenant ID (for tenant-specific limits)
  byTenantId: (request: NextRequest) => {
    const tenant = (request as any).tenant;
    return tenant?.tenantId || getClientIdentifier(request);
  },

  // Combined IP + User ID
  byIpAndUser: (request: NextRequest) => {
    const ip = rateLimitKeyGenerators.byIp(request);
    const user = (request as any).user;
    return user?.id ? `${ip}_${user.id}` : ip;
  }
};

// Cleanup function for graceful shutdown
export function cleanupRateLimit(): void {
  rateLimitStore.cleanup();
}

// Register cleanup on process exit
if (typeof process !== 'undefined') {
  process.on('SIGTERM', cleanupRateLimit);
  process.on('SIGINT', cleanupRateLimit);
}