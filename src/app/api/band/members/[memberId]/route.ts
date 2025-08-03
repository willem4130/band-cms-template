/**
 * Individual Band Member CRUD API
 * Manages specific band member operations
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@/generated/prisma';
import { z } from 'zod';

const prisma = new PrismaClient();

// Validation schemas
const BandMemberUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  stageName: z.string().optional().nullable(),
  role: z.string().min(1).optional(),
  bio: z.string().optional().nullable(),
  photoUrl: z.string().url().optional().nullable(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().optional()
});

// GET - Fetch specific band member
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ memberId: string }> }
) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantSlug = searchParams.get('tenantSlug');
    const resolvedParams = await params;

    if (!tenantSlug) {
      return NextResponse.json(
        { error: 'tenantSlug query parameter is required' },
        { status: 400 }
      );
    }

    const member = await prisma.bandMember.findFirst({
      where: {
        id: resolvedParams.memberId,
        band: {
          tenant: {
            slug: tenantSlug
          }
        }
      },
      include: {
        socialMedia: { where: { isActive: true } },
        band: {
          select: {
            id: true,
            name: true,
            tenant: {
              select: {
                slug: true
              }
            }
          }
        }
      }
    });

    if (!member) {
      return NextResponse.json(
        { error: 'Band member not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: member
    });

  } catch (error) {
    console.error('Get band member error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch band member', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// PUT - Update specific band member
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ memberId: string }> }
) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantSlug = searchParams.get('tenantSlug');
    const resolvedParams = await params;
    
    if (!tenantSlug) {
      return NextResponse.json(
        { error: 'tenantSlug query parameter is required' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const validatedData = BandMemberUpdateSchema.parse(body);

    // Verify member exists and belongs to tenant
    const existingMember = await prisma.bandMember.findFirst({
      where: {
        id: resolvedParams.memberId,
        band: {
          tenant: {
            slug: tenantSlug
          }
        }
      }
    });

    if (!existingMember) {
      return NextResponse.json(
        { error: 'Band member not found' },
        { status: 404 }
      );
    }

    // Update member
    const updatedMember = await prisma.bandMember.update({
      where: { id: resolvedParams.memberId },
      data: {
        ...validatedData,
        updatedAt: new Date()
      },
      include: {
        socialMedia: { where: { isActive: true } },
        band: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Band member updated successfully',
      data: updatedMember
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Update band member error:', error);
    return NextResponse.json(
      { error: 'Failed to update band member', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// DELETE - Remove specific band member (soft delete)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ memberId: string }> }
) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantSlug = searchParams.get('tenantSlug');
    const hardDelete = searchParams.get('hardDelete') === 'true';
    const resolvedParams = await params;
    
    if (!tenantSlug) {
      return NextResponse.json(
        { error: 'tenantSlug query parameter is required' },
        { status: 400 }
      );
    }

    // Verify member exists and belongs to tenant
    const existingMember = await prisma.bandMember.findFirst({
      where: {
        id: resolvedParams.memberId,
        band: {
          tenant: {
            slug: tenantSlug
          }
        }
      }
    });

    if (!existingMember) {
      return NextResponse.json(
        { error: 'Band member not found' },
        { status: 404 }
      );
    }

    if (hardDelete) {
      // Hard delete - completely remove from database
      await prisma.bandMember.delete({
        where: { id: resolvedParams.memberId }
      });

      return NextResponse.json({
        success: true,
        message: 'Band member permanently deleted'
      });
    } else {
      // Soft delete - set as inactive and update left date
      const updatedMember = await prisma.bandMember.update({
        where: { id: resolvedParams.memberId },
        data: {
          isActive: false,
          leftAt: new Date(),
          updatedAt: new Date()
        }
      });

      return NextResponse.json({
        success: true,
        message: 'Band member deactivated successfully',
        data: updatedMember
      });
    }

  } catch (error) {
    console.error('Delete band member error:', error);
    return NextResponse.json(
      { error: 'Failed to delete band member', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}