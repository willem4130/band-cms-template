/**
 * JWT Authentication Middleware
 * Production-ready JWT token validation for API routes
 */

import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { db } from '@/lib/db/client';
import { config } from '@/lib/config/env';

export interface AuthenticatedUser {
  id: string;
  email: string;
  name?: string;
  tenantAccess: {
    tenantId: string;
    role: 'OWNER' | 'ADMIN' | 'EDITOR' | 'MEMBER' | 'VIEWER';
    permissions?: unknown;
  }[];
}

export interface AuthenticatedRequest extends NextRequest {
  user: AuthenticatedUser;
  tenantId?: string;
}

// JWT payload interface
interface JWTPayload {
  userId: string;
  email: string;
  iat: number;
  exp: number;
}

/**
 * Validates JWT token and extracts user information
 */
async function validateJWTToken(token: string): Promise<AuthenticatedUser | null> {
  try {
    // Verify JWT token
    const decoded = jwt.verify(
      token,
      process.env.NEXTAUTH_SECRET || 'fallback-secret'
    ) as JWTPayload;

    if (!decoded.userId) {
      return null;
    }

    // Fetch user with tenant access from database
    const user = await db.user.findUnique({
      where: { 
        id: decoded.userId,
        isActive: true 
      },
      include: {
        tenantAccess: {
          where: { isActive: true },
          include: {
            tenant: {
              select: {
                id: true,
                slug: true,
                status: true
              }
            }
          }
        }
      }
    });

    if (!user) {
      return null;
    }

    // Filter out inactive tenants
    const activeTenantAccess = user.tenantAccess.filter(
      access => access.tenant.status === 'ACTIVE'
    );

    return {
      id: user.id,
      email: user.email,
      name: user.name || undefined,
      tenantAccess: activeTenantAccess.map(access => ({
        tenantId: access.tenantId,
        role: access.role,
        permissions: access.permissions
      }))
    };

  } catch (error) {
    console.error('JWT validation error:', error);
    return null;
  }
}

/**
 * Extract JWT token from request headers
 */
function extractTokenFromRequest(request: NextRequest): string | null {
  // Check Authorization header (Bearer token)
  const authHeader = request.headers.get('Authorization');
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }

  // Check cookies for token
  const cookieToken = request.cookies.get('auth-token')?.value;
  if (cookieToken) {
    return cookieToken;
  }

  return null;
}

/**
 * Authentication middleware factory
 * @param options Configuration options for the middleware
 */
export function createAuthMiddleware(options: {
  required?: boolean;
  roles?: ('OWNER' | 'ADMIN' | 'EDITOR' | 'MEMBER' | 'VIEWER')[];
  requireTenantAccess?: boolean;
} = {}) {
  const { 
    required = true, 
    roles = [], 
    requireTenantAccess = true 
  } = options;

  return async function authMiddleware(
    request: NextRequest,
    tenantSlug?: string
  ): Promise<{ 
    success: boolean; 
    user?: AuthenticatedUser; 
    tenantId?: string;
    error?: string; 
    response?: NextResponse 
  }> {
    try {
      // Extract token from request
      const token = extractTokenFromRequest(request);

      if (!token) {
        if (required) {
          return {
            success: false,
            error: 'Authentication token required',
            response: NextResponse.json(
              { error: 'Authentication required' },
              { status: 401 }
            )
          };
        }
        return { success: true };
      }

      // Validate token and get user
      const user = await validateJWTToken(token);

      if (!user) {
        return {
          success: false,
          error: 'Invalid or expired token',
          response: NextResponse.json(
            { error: 'Invalid or expired authentication token' },
            { status: 401 }
          )
        };
      }

      // Check tenant access if required
      let tenantId: string | undefined;
      if (requireTenantAccess && tenantSlug) {
        const tenantAccess = user.tenantAccess.find(access => 
          // Find tenant by slug through additional lookup if needed
          // For now, we'll need to fetch tenant info
          access.tenantId
        );

        if (!tenantAccess) {
          // Need to look up tenant by slug to get tenantId
          const tenant = await db.tenant.findUnique({
            where: { slug: tenantSlug, status: 'ACTIVE' }
          });

          if (!tenant) {
            return {
              success: false,
              error: 'Tenant not found',
              response: NextResponse.json(
                { error: 'Tenant not found or inactive' },
                { status: 404 }
              )
            };
          }

          // Check if user has access to this tenant
          const hasAccess = user.tenantAccess.some(access => 
            access.tenantId === tenant.id
          );

          if (!hasAccess) {
            return {
              success: false,
              error: 'Insufficient tenant access',
              response: NextResponse.json(
                { error: 'Access denied for this tenant' },
                { status: 403 }
              )
            };
          }

          tenantId = tenant.id;
        } else {
          tenantId = tenantAccess.tenantId;
        }

        // Check role permissions if specified
        if (roles.length > 0) {
          const userAccess = user.tenantAccess.find(access => 
            access.tenantId === tenantId
          );

          if (!userAccess || !roles.includes(userAccess.role)) {
            return {
              success: false,
              error: 'Insufficient role permissions',
              response: NextResponse.json(
                { error: 'Insufficient permissions for this action' },
                { status: 403 }
              )
            };
          }
        }
      }

      return {
        success: true,
        user,
        tenantId
      };

    } catch (error) {
      console.error('Auth middleware error:', error);
      return {
        success: false,
        error: 'Authentication error',
        response: NextResponse.json(
          { error: 'Internal authentication error' },
          { status: 500 }
        )
      };
    }
  };
}

/**
 * Default authentication middleware for API routes
 */
export const requireAuth = createAuthMiddleware({
  required: true,
  requireTenantAccess: true
});

/**
 * Optional authentication middleware
 */
export const optionalAuth = createAuthMiddleware({
  required: false,
  requireTenantAccess: false
});

/**
 * Admin-only authentication middleware
 */
export const requireAdmin = createAuthMiddleware({
  required: true,
  roles: ['OWNER', 'ADMIN'],
  requireTenantAccess: true
});

/**
 * Editor or higher authentication middleware
 */
export const requireEditor = createAuthMiddleware({
  required: true,
  roles: ['OWNER', 'ADMIN', 'EDITOR'],
  requireTenantAccess: true
});

/**
 * Utility function to add authenticated user to request
 * For use in API route handlers
 */
export function withAuth(
  handler: (request: AuthenticatedRequest) => Promise<NextResponse>,
  middleware = requireAuth
) {
  return async function authenticatedHandler(request: NextRequest): Promise<NextResponse> {
    const url = new URL(request.url);
    const tenantSlug = url.searchParams.get('tenantSlug') || 
                      url.pathname.split('/')[1]; // Extract from URL path

    const authResult = await middleware(request, tenantSlug);

    if (!authResult.success) {
      return authResult.response!;
    }

    // Add auth info to request object
    const authenticatedRequest = request as AuthenticatedRequest;
    if (authResult.user) {
      authenticatedRequest.user = authResult.user;
    }
    if (authResult.tenantId) {
      authenticatedRequest.tenantId = authResult.tenantId;
    }

    return handler(authenticatedRequest);
  };
}