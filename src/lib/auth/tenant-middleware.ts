/**
 * Tenant Isolation Middleware
 * Ensures complete data isolation between tenants in multi-tenant SaaS
 */

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { AuthenticatedUser } from './jwt-middleware';

export interface TenantContext {
  tenantId: string;
  tenantSlug: string;
  subscription: 'BASIC' | 'PRO' | 'ENTERPRISE';
  status: 'ACTIVE' | 'SUSPENDED' | 'CANCELLED' | 'PENDING';
  userRole: 'OWNER' | 'ADMIN' | 'EDITOR' | 'MEMBER' | 'VIEWER';
  permissions?: any;
}

export interface TenantAwareRequest extends NextRequest {
  tenant: TenantContext;
  user: AuthenticatedUser;
}

/**
 * Validates tenant access and loads tenant context
 */
async function validateTenantAccess(
  user: AuthenticatedUser,
  tenantSlug: string
): Promise<TenantContext | null> {
  try {
    // Find tenant by slug
    const tenant = await db.tenant.findUnique({
      where: { 
        slug: tenantSlug,
        status: { in: ['ACTIVE', 'SUSPENDED'] } // Allow suspended for graceful degradation
      },
      select: {
        id: true,
        slug: true,
        subscription: true,
        status: true
      }
    });

    if (!tenant) {
      return null;
    }

    // Check if user has access to this tenant
    const userAccess = user.tenantAccess.find(access => 
      access.tenantId === tenant.id
    );

    if (!userAccess) {
      return null;
    }

    return {
      tenantId: tenant.id,
      tenantSlug: tenant.slug,
      subscription: tenant.subscription,
      status: tenant.status,
      userRole: userAccess.role,
      permissions: userAccess.permissions
    };

  } catch (error) {
    console.error('Tenant validation error:', error);
    return null;
  }
}

/**
 * Subscription feature limits
 */
const SUBSCRIPTION_LIMITS = {
  BASIC: {
    maxPages: 10,
    maxMediaFiles: 100,
    maxBandMembers: 5,
    maxAlbums: 3,
    customDomain: false,
    analytics: false,
    apiAccess: false
  },
  PRO: {
    maxPages: 50,
    maxMediaFiles: 1000,
    maxBandMembers: 20,
    maxAlbums: 20,
    customDomain: true,
    analytics: true,
    apiAccess: true
  },
  ENTERPRISE: {
    maxPages: -1, // Unlimited
    maxMediaFiles: -1,
    maxBandMembers: -1,
    maxAlbums: -1,
    customDomain: true,
    analytics: true,
    apiAccess: true
  }
};

/**
 * Check if action is allowed based on subscription limits
 */
function checkSubscriptionLimits(
  tenant: TenantContext,
  action: string,
  currentCount?: number
): { allowed: boolean; reason?: string } {
  const limits = SUBSCRIPTION_LIMITS[tenant.subscription];

  switch (action) {
    case 'create_page':
      if (limits.maxPages !== -1 && currentCount && currentCount >= limits.maxPages) {
        return { 
          allowed: false, 
          reason: `Page limit reached for ${tenant.subscription} plan (${limits.maxPages} pages)` 
        };
      }
      break;

    case 'upload_media':
      if (limits.maxMediaFiles !== -1 && currentCount && currentCount >= limits.maxMediaFiles) {
        return { 
          allowed: false, 
          reason: `Media file limit reached for ${tenant.subscription} plan (${limits.maxMediaFiles} files)` 
        };
      }
      break;

    case 'add_member':
      if (limits.maxBandMembers !== -1 && currentCount && currentCount >= limits.maxBandMembers) {
        return { 
          allowed: false, 
          reason: `Band member limit reached for ${tenant.subscription} plan (${limits.maxBandMembers} members)` 
        };
      }
      break;

    case 'create_album':
      if (limits.maxAlbums !== -1 && currentCount && currentCount >= limits.maxAlbums) {
        return { 
          allowed: false, 
          reason: `Album limit reached for ${tenant.subscription} plan (${limits.maxAlbums} albums)` 
        };
      }
      break;

    case 'custom_domain':
      if (!limits.customDomain) {
        return { 
          allowed: false, 
          reason: `Custom domain not available in ${tenant.subscription} plan` 
        };
      }
      break;

    case 'analytics':
      if (!limits.analytics) {
        return { 
          allowed: false, 
          reason: `Analytics not available in ${tenant.subscription} plan` 
        };
      }
      break;

    case 'api_access':
      if (!limits.apiAccess) {
        return { 
          allowed: false, 
          reason: `API access not available in ${tenant.subscription} plan` 
        };
      }
      break;
  }

  return { allowed: true };
}

/**
 * Role-based permission checks
 */
const ROLE_PERMISSIONS = {
  OWNER: ['*'], // All permissions
  ADMIN: [
    'read', 'create', 'update', 'delete',
    'manage_users', 'manage_settings', 'manage_billing'
  ],
  EDITOR: [
    'read', 'create', 'update',
    'manage_content', 'manage_media'
  ],
  MEMBER: [
    'read', 'update_own'
  ],
  VIEWER: [
    'read'
  ]
};

/**
 * Check if user role has permission for action
 */
function checkRolePermission(
  userRole: TenantContext['userRole'],
  action: string
): boolean {
  const permissions = ROLE_PERMISSIONS[userRole];
  return permissions.includes('*') || permissions.includes(action);
}

/**
 * Tenant isolation middleware factory
 */
export function createTenantMiddleware(options: {
  requireActive?: boolean;
  requiredPermissions?: string[];
  checkLimits?: { action: string; getCurrentCount?: () => Promise<number> };
} = {}) {
  const { 
    requireActive = true, 
    requiredPermissions = [],
    checkLimits 
  } = options;

  return async function tenantMiddleware(
    request: NextRequest,
    user: AuthenticatedUser,
    tenantSlug: string
  ): Promise<{
    success: boolean;
    tenant?: TenantContext;
    error?: string;
    response?: NextResponse;
  }> {
    try {
      // Validate tenant access
      const tenant = await validateTenantAccess(user, tenantSlug);

      if (!tenant) {
        return {
          success: false,
          error: 'Tenant not found or access denied',
          response: NextResponse.json(
            { error: 'Tenant not found or access denied' },
            { status: 404 }
          )
        };
      }

      // Check if tenant is active (if required)
      if (requireActive && tenant.status !== 'ACTIVE') {
        let message = 'Tenant is not active';
        let status = 403;

        switch (tenant.status) {
          case 'SUSPENDED':
            message = 'Account suspended. Please contact support.';
            status = 423; // Locked
            break;
          case 'CANCELLED':
            message = 'Account cancelled. Please resubscribe to continue.';
            status = 402; // Payment Required
            break;
          case 'PENDING':
            message = 'Account setup pending. Please complete onboarding.';
            status = 425; // Too Early
            break;
        }

        return {
          success: false,
          error: message,
          response: NextResponse.json(
            { error: message, status: tenant.status },
            { status }
          )
        };
      }

      // Check role permissions
      for (const permission of requiredPermissions) {
        if (!checkRolePermission(tenant.userRole, permission)) {
          return {
            success: false,
            error: 'Insufficient permissions',
            response: NextResponse.json(
              { error: `Insufficient permissions. Required: ${permission}` },
              { status: 403 }
            )
          };
        }
      }

      // Check subscription limits
      if (checkLimits) {
        const currentCount = checkLimits.getCurrentCount 
          ? await checkLimits.getCurrentCount()
          : undefined;

        const limitCheck = checkSubscriptionLimits(
          tenant, 
          checkLimits.action, 
          currentCount
        );

        if (!limitCheck.allowed) {
          return {
            success: false,
            error: limitCheck.reason,
            response: NextResponse.json(
              { 
                error: limitCheck.reason,
                subscription: tenant.subscription,
                upgradeRequired: true
              },
              { status: 402 } // Payment Required
            )
          };
        }
      }

      return {
        success: true,
        tenant
      };

    } catch (error) {
      console.error('Tenant middleware error:', error);
      return {
        success: false,
        error: 'Tenant validation error',
        response: NextResponse.json(
          { error: 'Internal server error' },
          { status: 500 }
        )
      };
    }
  };
}

/**
 * Default tenant middleware for standard operations
 */
export const requireActiveTenant = createTenantMiddleware({
  requireActive: true
});

/**
 * Content management tenant middleware
 */
export const requireContentAccess = createTenantMiddleware({
  requireActive: true,
  requiredPermissions: ['create', 'update']
});

/**
 * Admin-only tenant middleware
 */
export const requireTenantAdmin = createTenantMiddleware({
  requireActive: true,
  requiredPermissions: ['manage_settings']
});

/**
 * Create a tenant-aware database query wrapper
 * Automatically adds tenant isolation to all queries
 */
export function createTenantQuery(tenantId: string) {
  return {
    // Pages with tenant isolation
    page: {
      findMany: (args: any = {}) => db.page.findMany({
        ...args,
        where: { ...args.where, tenantId }
      }),
      findUnique: (args: any) => db.page.findUnique({
        ...args,
        where: { ...args.where, tenantId }
      }),
      create: (args: any) => db.page.create({
        ...args,
        data: { ...args.data, tenantId }
      }),
      update: (args: any) => db.page.update({
        ...args,
        where: { ...args.where, tenantId }
      }),
      delete: (args: any) => db.page.delete({
        ...args,
        where: { ...args.where, tenantId }
      })
    },

    // Media with tenant isolation
    media: {
      findMany: (args: any = {}) => db.media.findMany({
        ...args,
        where: { ...args.where, tenantId }
      }),
      findUnique: (args: any) => db.media.findUnique({
        ...args,
        where: { ...args.where, tenantId }
      }),
      create: (args: any) => db.media.create({
        ...args,
        data: { ...args.data, tenantId }
      }),
      update: (args: any) => db.media.update({
        ...args,
        where: { ...args.where, tenantId }
      }),
      delete: (args: any) => db.media.delete({
        ...args,
        where: { ...args.where, tenantId }
      })
    },

    // Settings with tenant isolation
    setting: {
      findMany: (args: any = {}) => db.setting.findMany({
        ...args,
        where: { ...args.where, tenantId }
      }),
      findUnique: (args: any) => db.setting.findUnique({
        ...args,
        where: { ...args.where, tenantId }
      }),
      upsert: (args: any) => db.setting.upsert({
        ...args,
        where: { ...args.where, tenantId },
        create: { ...args.create, tenantId },
        update: { ...args.update }
      })
    },

    // Analytics with tenant isolation
    analytics: {
      findMany: (args: any = {}) => db.analytics.findMany({
        ...args,
        where: { ...args.where, tenantId }
      }),
      create: (args: any) => db.analytics.create({
        ...args,
        data: { ...args.data, tenantId }
      })
    }
  };
}

/**
 * Utility function to wrap API handlers with tenant middleware
 */
export function withTenant(
  handler: (request: TenantAwareRequest) => Promise<NextResponse>,
  middleware = requireActiveTenant
) {
  return async function tenantAwareHandler(
    request: NextRequest,
    user: AuthenticatedUser,
    tenantSlug: string
  ): Promise<NextResponse> {
    const tenantResult = await middleware(request, user, tenantSlug);

    if (!tenantResult.success) {
      return tenantResult.response!;
    }

    // Add tenant context to request
    const tenantAwareRequest = request as TenantAwareRequest;
    tenantAwareRequest.tenant = tenantResult.tenant!;
    tenantAwareRequest.user = user;

    return handler(tenantAwareRequest);
  };
}