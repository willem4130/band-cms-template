/**
 * Band Members CRUD API
 * Manages band member information
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@/generated/prisma';
import { z } from 'zod';

const prisma = new PrismaClient();

// Validation schemas
const BandMemberSchema = z.object({
  name: z.string().min(1),
  stageName: z.string().optional().nullable(),
  role: z.string().min(1),
  bio: z.string().optional().nullable(),
  photoUrl: z.string().url().optional().nullable(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().optional()
});

const BandMemberUpdateSchema = BandMemberSchema.partial();

// GET - Fetch band members
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantSlug = searchParams.get('tenantSlug');
    const includeInactive = searchParams.get('includeInactive') === 'true';

    if (!tenantSlug) {
      return NextResponse.json(
        { error: 'tenantSlug query parameter is required' },
        { status: 400 }
      );
    }

    const tenant = await prisma.tenant.findUnique({
      where: { slug: tenantSlug },
      include: {
        band: {
          include: {
            members: {
              where: includeInactive ? {} : { isActive: true },
              orderBy: { sortOrder: 'asc' },
              include: {
                socialMedia: { where: { isActive: true } }
              }
            }
          }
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
      data: tenant.band.members
    });

  } catch (error) {
    console.error('Get band members error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch band members', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// POST - Create new band member
export async function POST(request: NextRequest) {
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
    const validatedData = BandMemberSchema.parse(body);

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

    // Get next sort order if not provided
    let sortOrder = validatedData.sortOrder;
    if (sortOrder === undefined) {
      const maxOrder = await prisma.bandMember.findFirst({
        where: { bandId: tenant.band.id },
        orderBy: { sortOrder: 'desc' },
        select: { sortOrder: true }
      });
      sortOrder = (maxOrder?.sortOrder || 0) + 1;
    }

    // Create band member
    const newMember = await prisma.bandMember.create({
      data: {
        ...validatedData,
        bandId: tenant.band.id,
        sortOrder,
        isActive: validatedData.isActive ?? true
      },
      include: {
        socialMedia: { where: { isActive: true } }
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Band member created successfully',
      data: newMember
    }, { status: 201 });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Create band member error:', error);
    return NextResponse.json(
      { error: 'Failed to create band member', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// PUT - Update member order (bulk operation)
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
    const { memberIds } = body; // Array of member IDs in desired order

    if (!Array.isArray(memberIds)) {
      return NextResponse.json(
        { error: 'memberIds must be an array' },
        { status: 400 }
      );
    }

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

    // Update sort orders in transaction
    await prisma.$transaction(async (tx) => {
      for (let i = 0; i < memberIds.length; i++) {
        await tx.bandMember.update({
          where: { 
            id: memberIds[i],
            bandId: tenant.band!.id // Ensure member belongs to this band
          },
          data: { sortOrder: i }
        });
      }
    });

    // Fetch updated members
    const updatedMembers = await prisma.bandMember.findMany({
      where: { bandId: tenant.band.id },
      orderBy: { sortOrder: 'asc' },
      include: {
        socialMedia: { where: { isActive: true } }
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Member order updated successfully',
      data: updatedMembers
    });

  } catch (error) {
    console.error('Update member order error:', error);
    return NextResponse.json(
      { error: 'Failed to update member order', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}