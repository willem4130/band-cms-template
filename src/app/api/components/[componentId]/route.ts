/**
 * Individual Component Configuration API
 * Manages specific component operations (update, delete, duplicate)
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@/generated/prisma';
import { z } from 'zod';

const prisma = new PrismaClient();

// Validation schemas
const ComponentUpdateSchema = z.object({
  component: z.string().min(1).optional(),
  variant: z.string().optional().nullable(),
  section: z.string().optional().nullable(),
  config: z.record(z.string(), z.any()).optional(),
  styles: z.record(z.string(), z.any()).optional().nullable(),
  responsive: z.record(z.string(), z.any()).optional().nullable(),
  isActive: z.boolean().optional()
});

// GET - Fetch specific component configuration
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ componentId: string }> }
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

    const component = await prisma.componentConfig.findFirst({
      where: {
        id: resolvedParams.componentId,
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

    if (!component) {
      return NextResponse.json(
        { error: 'Component configuration not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: component
    });

  } catch (error) {
    console.error('Get component error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch component configuration', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// PUT - Update specific component configuration
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ componentId: string }> }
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

    // Verify component exists and belongs to tenant
    const existingComponent = await prisma.componentConfig.findFirst({
      where: {
        id: resolvedParams.componentId,
        tenant: {
          slug: tenantSlug
        }
      },
      include: {
        tenant: true
      }
    });

    if (!existingComponent) {
      return NextResponse.json(
        { error: 'Component configuration not found' },
        { status: 404 }
      );
    }

    if (action === 'duplicate') {
      // Create a duplicate of the component configuration
      const { variant: newVariant, section: newSection } = body;
      
      // Generate unique variant name if not provided
      const duplicateVariant = newVariant || `${existingComponent.variant || 'default'}-copy`;
      
      // Check if duplicate combination already exists
      const existingDuplicate = await prisma.componentConfig.findFirst({
        where: {
          tenantId: existingComponent.tenantId,
          component: existingComponent.component,
          variant: duplicateVariant,
          section: newSection || existingComponent.section
        }
      });

      if (existingDuplicate) {
        return NextResponse.json(
          { error: 'A configuration with this component/variant/section combination already exists' },
          { status: 409 }
        );
      }

      const duplicatedComponent = await prisma.componentConfig.create({
        data: {
          tenantId: existingComponent.tenantId,
          component: existingComponent.component,
          variant: duplicateVariant,
          section: newSection || existingComponent.section,
          config: existingComponent.config as any,
          styles: existingComponent.styles as any,
          responsive: existingComponent.responsive as any,
          version: 1,
          isActive: true
        }
      });

      return NextResponse.json({
        success: true,
        message: 'Component configuration duplicated successfully',
        data: duplicatedComponent
      });

    } else {
      // Regular update
      const validatedData = ComponentUpdateSchema.parse(body);

      // If updating component/variant/section combination, check for conflicts
      if (validatedData.component || validatedData.variant || validatedData.section) {
        const conflictCheck = await prisma.componentConfig.findFirst({
          where: {
            tenantId: existingComponent.tenantId,
            component: validatedData.component || existingComponent.component,
            variant: validatedData.variant !== undefined ? validatedData.variant : existingComponent.variant,
            section: validatedData.section !== undefined ? validatedData.section : existingComponent.section,
            id: { not: resolvedParams.componentId }
          }
        });

        if (conflictCheck) {
          return NextResponse.json(
            { error: 'A configuration with this component/variant/section combination already exists' },
            { status: 409 }
          );
        }
      }

      // Update component configuration
      const updatedComponent = await prisma.componentConfig.update({
        where: { id: resolvedParams.componentId },
        data: {
          ...validatedData,
          version: { increment: 1 },
          updatedAt: new Date()
        } as any
      });

      return NextResponse.json({
        success: true,
        message: 'Component configuration updated successfully',
        data: updatedComponent
      });
    }

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Update component error:', error);
    return NextResponse.json(
      { error: 'Failed to update component configuration', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// DELETE - Remove specific component configuration
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ componentId: string }> }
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

    // Verify component exists and belongs to tenant
    const existingComponent = await prisma.componentConfig.findFirst({
      where: {
        id: resolvedParams.componentId,
        tenant: {
          slug: tenantSlug
        }
      }
    });

    if (!existingComponent) {
      return NextResponse.json(
        { error: 'Component configuration not found' },
        { status: 404 }
      );
    }

    // Check if this is the only configuration for a critical component
    const criticalComponents = ['hero', 'navigation', 'footer'];
    if (criticalComponents.includes(existingComponent.component)) {
      const componentCount = await prisma.componentConfig.count({
        where: {
          tenantId: existingComponent.tenantId,
          component: existingComponent.component,
          isActive: true
        }
      });

      if (componentCount <= 1) {
        return NextResponse.json(
          { error: `Cannot delete the only active configuration for critical component "${existingComponent.component}"` },
          { status: 400 }
        );
      }
    }

    // Delete component configuration
    await prisma.componentConfig.delete({
      where: { id: resolvedParams.componentId }
    });

    return NextResponse.json({
      success: true,
      message: 'Component configuration deleted successfully'
    });

  } catch (error) {
    console.error('Delete component error:', error);
    return NextResponse.json(
      { error: 'Failed to delete component configuration', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}