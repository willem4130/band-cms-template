/**
 * Band Data CRUD API
 * Manages band information, members, albums, tours, and social media
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@/generated/prisma';
import { z } from 'zod';

const prisma = new PrismaClient();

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

// GET - Fetch band data
export async function GET(request: NextRequest) {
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

    const tenant = await prisma.tenant.findUnique({
      where: { slug: tenantSlug },
      include: {
        band: {
          include: includeOptions
        }
      }
    });

    if (!tenant?.band) {
      return NextResponse.json(
        { error: 'Band not found for this tenant' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: tenant.band
    });

  } catch (error) {
    console.error('Get band error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch band data', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// PUT - Update band data
export async function PUT(request: NextRequest) {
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

    // Find tenant and band
    const tenant = await prisma.tenant.findUnique({
      where: { slug: tenantSlug },
      include: { band: true }
    });

    if (!tenant?.band) {
      return NextResponse.json(
        { error: 'Band not found for this tenant' },
        { status: 404 }
      );
    }

    // Convert genre array to string if present
    const updateData: any = {
      ...validatedData,
      updatedAt: new Date()
    };
    
    if (validatedData.genre) {
      updateData.genre = validatedData.genre.join(', ');
    }

    // Update band
    const updatedBand = await prisma.band.update({
      where: { id: tenant.band.id },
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
      data: updatedBand
    });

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
  } finally {
    await prisma.$disconnect();
  }
}