/**
 * Individual Theme Configuration API
 * Manages specific theme operations (update, delete, duplicate)
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@/generated/prisma';
import { z } from 'zod';

const prisma = new PrismaClient();

// Validation schemas
const ColorSchema = z.object({
  neonPink: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  electricCyan: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  voltPurple: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  neonGreen: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
}).partial();

const TypographySchema = z.object({
  heading: z.string(),
  body: z.string(),
  accent: z.string().optional()
});

const ThemeUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  colors: z.object({
    primary: ColorSchema.optional(),
    accent: ColorSchema.optional(),
    neutral: z.object({
      midnightBlack: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
      carbonGray: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
      electricWhite: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
      ghostGray: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
    }).partial().optional()
  }).optional(),
  typography: TypographySchema.optional(),
  spacing: z.record(z.string(), z.any()).optional().nullable(),
  borders: z.record(z.string(), z.any()).optional().nullable(),
  shadows: z.record(z.string(), z.any()).optional().nullable(),
  logo: z.record(z.string(), z.any()).optional().nullable(),
  favicon: z.string().url().optional().nullable(),
  customCss: z.string().optional().nullable(),
  isActive: z.boolean().optional(),
  isDefault: z.boolean().optional()
});

// GET - Fetch specific theme
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ themeId: string }> }
) {
  try {
    const resolvedParams = await params;
    const { searchParams } = new URL(request.url);
    const tenantSlug = searchParams.get('tenantSlug');

    if (!tenantSlug) {
      return NextResponse.json(
        { error: 'tenantSlug query parameter is required' },
        { status: 400 }
      );
    }

    const theme = await prisma.themeConfig.findFirst({
      where: {
        id: resolvedParams.themeId,
        tenant: {
          slug: tenantSlug
        }
      },
      include: {
        tenant: {
          select: {
            slug: true,
            name: true
          }
        }
      }
    });

    if (!theme) {
      return NextResponse.json(
        { error: 'Theme not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: theme
    });

  } catch (error) {
    console.error('Get theme error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch theme', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// PUT - Update specific theme
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ themeId: string }> }
) {
  try {
    const resolvedParams = await params;
    const { searchParams } = new URL(request.url);
    const tenantSlug = searchParams.get('tenantSlug');
    const action = searchParams.get('action'); // 'update' or 'duplicate'
    
    if (!tenantSlug) {
      return NextResponse.json(
        { error: 'tenantSlug query parameter is required' },
        { status: 400 }
      );
    }

    const body = await request.json();

    // Verify theme exists and belongs to tenant
    const existingTheme = await prisma.themeConfig.findFirst({
      where: {
        id: resolvedParams.themeId,
        tenant: {
          slug: tenantSlug
        }
      },
      include: {
        tenant: true
      }
    });

    if (!existingTheme) {
      return NextResponse.json(
        { error: 'Theme not found' },
        { status: 404 }
      );
    }

    if (action === 'duplicate') {
      // Create a duplicate of the theme
      const { name } = body;
      const duplicateName = name || `${existingTheme.name} (Copy)`;

      const duplicatedTheme = await prisma.themeConfig.create({
        data: {
          tenantId: existingTheme.tenantId,
          name: duplicateName,
          description: existingTheme.description ? `${existingTheme.description} (Duplicated)` : null,
          colors: existingTheme.colors,
          typography: existingTheme.typography,
          spacing: existingTheme.spacing,
          borders: existingTheme.borders,
          shadows: existingTheme.shadows,
          logo: existingTheme.logo,
          favicon: existingTheme.favicon,
          customCss: existingTheme.customCss,
          version: 1,
          isActive: true,
          isDefault: false // Duplicates are never default initially
        } as any
      });

      return NextResponse.json({
        success: true,
        message: 'Theme duplicated successfully',
        data: duplicatedTheme
      });

    } else {
      // Regular update
      const validatedData = ThemeUpdateSchema.parse(body);

      // If setting as default, unset other defaults
      if (validatedData.isDefault) {
        await prisma.themeConfig.updateMany({
          where: { 
            tenantId: existingTheme.tenantId, 
            isDefault: true,
            id: { not: resolvedParams.themeId }
          },
          data: { isDefault: false }
        });
      }

      // Update theme
      const updatedTheme = await prisma.themeConfig.update({
        where: { id: resolvedParams.themeId },
        data: {
          ...validatedData,
          version: { increment: 1 },
          updatedAt: new Date()
        } as any
      });

      return NextResponse.json({
        success: true,
        message: 'Theme updated successfully',
        data: updatedTheme
      });
    }

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Update theme error:', error);
    return NextResponse.json(
      { error: 'Failed to update theme', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// DELETE - Remove specific theme
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ themeId: string }> }
) {
  try {
    const resolvedParams = await params;
    const { searchParams } = new URL(request.url);
    const tenantSlug = searchParams.get('tenantSlug');
    
    if (!tenantSlug) {
      return NextResponse.json(
        { error: 'tenantSlug query parameter is required' },
        { status: 400 }
      );
    }

    // Verify theme exists and belongs to tenant
    const existingTheme = await prisma.themeConfig.findFirst({
      where: {
        id: resolvedParams.themeId,
        tenant: {
          slug: tenantSlug
        }
      }
    });

    if (!existingTheme) {
      return NextResponse.json(
        { error: 'Theme not found' },
        { status: 404 }
      );
    }

    // Prevent deletion of default theme
    if (existingTheme.isDefault) {
      return NextResponse.json(
        { error: 'Cannot delete the default theme. Set another theme as default first.' },
        { status: 400 }
      );
    }

    // Delete theme
    await prisma.themeConfig.delete({
      where: { id: resolvedParams.themeId }
    });

    return NextResponse.json({
      success: true,
      message: 'Theme deleted successfully'
    });

  } catch (error) {
    console.error('Delete theme error:', error);
    return NextResponse.json(
      { error: 'Failed to delete theme', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}