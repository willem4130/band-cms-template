/**
 * CMS Individual Page API
 * Production-ready API for individual page operations
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db/client';

// Validation schemas
const updatePageSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title too long').optional(),
  slug: z.string().min(1, 'Slug is required').max(100, 'Slug too long')
    .regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens').optional(),
  content: z.string().min(1, 'Content is required').optional(),
  excerpt: z.string().optional(),
  components: z.any().optional(),
  layout: z.string().optional(),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  metaKeywords: z.array(z.string()).optional(),
  ogImage: z.string().url().optional(),
  isPublished: z.boolean().optional(),
});

const paramsSchema = z.object({
  id: z.string().min(1, 'Page ID is required'),
});

const querySchema = z.object({
  tenantId: z.string().min(1, 'Tenant ID is required'),
});

// GET /api/cms/pages/[id] - Get single page
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const { searchParams } = new URL(request.url);
    const query = querySchema.parse(Object.fromEntries(searchParams));
    const { id } = paramsSchema.parse(resolvedParams);

    const page = await db.page.findFirst({
      where: {
        id,
        tenantId: query.tenantId,
      },
      select: {
        id: true,
        title: true,
        slug: true,
        content: true,
        excerpt: true,
        components: true,
        layout: true,
        metaTitle: true,
        metaDescription: true,
        metaKeywords: true,
        ogImage: true,
        isPublished: true,
        publishedAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!page) {
      return NextResponse.json(
        { success: false, error: 'Page not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: page,
    });
  } catch (error) {
    console.error('Page GET error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid parameters', details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT /api/cms/pages/[id] - Update page
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const { searchParams } = new URL(request.url);
    const query = querySchema.parse(Object.fromEntries(searchParams));
    const { id } = paramsSchema.parse(resolvedParams);
    const body = await request.json();
    const data = updatePageSchema.parse(body);

    // Check if page exists and belongs to tenant
    const existingPage = await db.page.findFirst({
      where: {
        id,
        tenantId: query.tenantId,
      },
    });

    if (!existingPage) {
      return NextResponse.json(
        { success: false, error: 'Page not found' },
        { status: 404 }
      );
    }

    // Check slug uniqueness if slug is being updated
    if (data.slug && data.slug !== existingPage.slug) {
      const slugExists = await db.page.findFirst({
        where: {
          slug: data.slug,
          tenantId: query.tenantId,
          id: { not: id },
        },
      });

      if (slugExists) {
        return NextResponse.json(
          { success: false, error: 'Page with this slug already exists' },
          { status: 409 }
        );
      }
    }

    // Prepare update data
    const updateData: any = { ...data };

    // Handle publishing logic
    if (data.isPublished !== undefined) {
      if (data.isPublished && !existingPage.isPublished) {
        // Publishing for the first time
        updateData.publishedAt = new Date();
      } else if (!data.isPublished && existingPage.isPublished) {
        // Unpublishing
        updateData.publishedAt = null;
      }
    }

    // Update the page
    const page = await db.page.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        title: true,
        slug: true,
        content: true,
        excerpt: true,
        components: true,
        layout: true,
        metaTitle: true,
        metaDescription: true,
        metaKeywords: true,
        ogImage: true,
        isPublished: true,
        publishedAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: page,
    });
  } catch (error) {
    console.error('Page PUT error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request data', details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE /api/cms/pages/[id] - Delete page
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const { searchParams } = new URL(request.url);
    const query = querySchema.parse(Object.fromEntries(searchParams));
    const { id } = paramsSchema.parse(resolvedParams);

    // Check if page exists and belongs to tenant
    const existingPage = await db.page.findFirst({
      where: {
        id,
        tenantId: query.tenantId,
      },
    });

    if (!existingPage) {
      return NextResponse.json(
        { success: false, error: 'Page not found' },
        { status: 404 }
      );
    }

    // Delete the page
    await db.page.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: 'Page deleted successfully',
    });
  } catch (error) {
    console.error('Page DELETE error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid parameters', details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PATCH /api/cms/pages/[id] - Partial update (useful for quick operations)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const { searchParams } = new URL(request.url);
    const query = querySchema.parse(Object.fromEntries(searchParams));
    const { id } = paramsSchema.parse(resolvedParams);
    const body = await request.json();

    // Allow only specific quick updates
    const allowedFields = ['isPublished', 'title', 'excerpt'];
    const updateData: any = {};

    for (const [key, value] of Object.entries(body)) {
      if (allowedFields.includes(key)) {
        updateData[key] = value;
      }
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { success: false, error: 'No valid fields to update' },
        { status: 400 }
      );
    }

    // Check if page exists and belongs to tenant
    const existingPage = await db.page.findFirst({
      where: {
        id,
        tenantId: query.tenantId,
      },
    });

    if (!existingPage) {
      return NextResponse.json(
        { success: false, error: 'Page not found' },
        { status: 404 }
      );
    }

    // Handle publishing logic for PATCH
    if (updateData.isPublished !== undefined) {
      if (updateData.isPublished && !existingPage.isPublished) {
        updateData.publishedAt = new Date();
      } else if (!updateData.isPublished && existingPage.isPublished) {
        updateData.publishedAt = null;
      }
    }

    // Update the page
    const page = await db.page.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        isPublished: true,
        publishedAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: page,
    });
  } catch (error) {
    console.error('Page PATCH error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid parameters', details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}