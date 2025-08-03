/**
 * Band Data CRUD API
 * Manages band information, members, albums, tours, and social media
 * Now with JWT authentication and tenant isolation
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { withAuth, requireEditor } from '@/lib/auth/jwt-middleware';
import { withTenant, requireContentAccess, createTenantQuery } from '@/lib/auth/tenant-middleware';
import { db } from '@/lib/db/client';

// Validation schemas
const BandUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  genre: z.array(z.string()).optional(),
  location: z.string().optional(),
  description: z.string().optional(),
  bio: z.string().optional(),
  logoUrl: z.string().url().optional().nullable(),
  bannerUrl: z.string().url().optional().nullable(),
  heroVideoUrl: z.string().url().optional().nullable(),
  email: z.string().email().optional().nullable(),
  phone: z.string().optional().nullable(),
  website: z.string().url().optional().nullable(),
  isActive: z.boolean().optional()
});

// GET - Fetch band data (with authentication and tenant isolation)
export const GET = withAuth(async (request) => {
  try {
    const { searchParams } = new URL(request.url);
    const tenantSlug = searchParams.get('tenantSlug');
    const include = searchParams.get('include')?.split(',') || [];

    if (!tenantSlug) {
      return NextResponse.json(
        { error: 'tenantSlug query parameter is required' },
        { status: 400 }
      );
    }

    // Use tenant middleware for access control
    const tenantResult = await withTenant(async (tenantRequest) => {
      const { tenant } = tenantRequest;
      
      // Build include object based on query params
      const includeOptions: Record<string, unknown> = {};
      if (include.includes('members')) includeOptions.members = { where: { isActive: true }, orderBy: { sortOrder: 'asc' } };
      if (include.includes('albums')) {
        includeOptions.albums = {
          where: { isPublished: true },
          orderBy: { sortOrder: 'asc' },
          include: include.includes('tracks') ? { tracks: { orderBy: { trackNumber: 'asc' } } } : undefined
        };
      }
      if (include.includes('tours')) {
        includeOptions.tours = {
          where: { isActive: true },
          orderBy: { startDate: 'desc' },
          include: include.includes('shows') ? { shows: { orderBy: { date: 'asc' } } } : undefined
        };
      }
      if (include.includes('social')) includeOptions.socialMedia = { where: { isActive: true } };

      // Find band with tenant isolation
      const band = await db.band.findUnique({
        where: { tenantId: tenant.tenantId },
        include: includeOptions
      });

      if (!band) {
        return NextResponse.json(
          { error: 'Band not found for this tenant' },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        data: band,
        tenant: {
          slug: tenant.tenantSlug,
          subscription: tenant.subscription
        }
      });

    })(request, request.user, tenantSlug);

    return tenantResult;

  } catch (error) {
    console.error('Get band error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch band data', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
});

// PUT - Update band data (with authentication and tenant isolation)
export const PUT = withAuth(async (request) => {
  try {
    const { searchParams } = new URL(request.url);
    const tenantSlug = searchParams.get('tenantSlug');
    
    if (!tenantSlug) {
      return NextResponse.json(
        { error: 'tenantSlug query parameter is required' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const validatedData = BandUpdateSchema.parse(body);

    // Use tenant middleware with content access requirement
    const tenantResult = await withTenant(async (tenantRequest) => {
      const { tenant } = tenantRequest;

      // Convert genre array to string if present
      const updateData: any = {
        ...validatedData,
        updatedAt: new Date()
      };
      
      if (validatedData.genre) {
        updateData.genre = validatedData.genre.join(', ');
      }

      // Update band with tenant isolation
      const updatedBand = await db.band.update({
        where: { tenantId: tenant.tenantId },
        data: updateData,
        include: {
          members: { where: { isActive: true }, orderBy: { sortOrder: 'asc' } },
          albums: { where: { isPublished: true }, orderBy: { sortOrder: 'asc' } },
          tours: { where: { isActive: true }, orderBy: { startDate: 'desc' } },
          socialMedia: { where: { isActive: true } }
        }
      });

      return NextResponse.json({
        success: true,
        message: 'Band updated successfully',
        data: updatedBand,
        tenant: {
          slug: tenant.tenantSlug,
          subscription: tenant.subscription
        }
      });

    }, requireContentAccess)(request, request.user, tenantSlug);

    return tenantResult;

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Update band error:', error);
    return NextResponse.json(
      { error: 'Failed to update band', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}, requireEditor);