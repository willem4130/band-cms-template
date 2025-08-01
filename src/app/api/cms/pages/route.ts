/**
 * CMS Pages API
 * Production-ready API for page management
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db/client';
import { config } from '@/lib/config/env';

// Validation schemas
const createPageSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title too long'),
  slug: z.string().min(1, 'Slug is required').max(100, 'Slug too long')
    .regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens'),
  content: z.string().min(1, 'Content is required'),
  excerpt: z.string().optional(),
  components: z.any().optional(),
  layout: z.string().default('default'),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  metaKeywords: z.array(z.string()).optional(),
  ogImage: z.string().url().optional(),
  isPublished: z.boolean().default(false),
  tenantId: z.string().min(1, 'Tenant ID is required'),
});

const updatePageSchema = createPageSchema.partial().omit(['tenantId']);

const querySchema = z.object({
  page: z.string().optional().transform(val => val ? parseInt(val) : 1),
  limit: z.string().optional().transform(val => val ? parseInt(val) : 10),
  search: z.string().optional(),
  published: z.string().optional().transform(val => val === 'true'),
  tenantId: z.string().min(1, 'Tenant ID is required'),
});

// GET /api/cms/pages - List pages
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = querySchema.parse(Object.fromEntries(searchParams));

    const where: any = {
      tenantId: query.tenantId,
    };

    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        { content: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    if (query.published !== undefined) {
      where.isPublished = query.published;
    }

    const [pages, total] = await Promise.all([
      db.page.findMany({
        where,
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          isPublished: true,
          publishedAt: true,
          createdAt: true,
          updatedAt: true,
          metaTitle: true,
          metaDescription: true,
        },
        orderBy: { updatedAt: 'desc' },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      db.page.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        pages,
        pagination: {
          page: query.page,
          limit: query.limit,
          total,
          pages: Math.ceil(total / query.limit),
        },
      },
    });
  } catch (error) {
    console.error('Pages GET error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid query parameters', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/cms/pages - Create page
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = createPageSchema.parse(body);

    // Check if slug is unique for this tenant
    const existingPage = await db.page.findFirst({
      where: {
        slug: data.slug,
        tenantId: data.tenantId,
      },
    });

    if (existingPage) {
      return NextResponse.json(
        { success: false, error: 'Page with this slug already exists' },
        { status: 409 }
      );
    }

    // Create the page
    const page = await db.page.create({
      data: {
        ...data,
        publishedAt: data.isPublished ? new Date() : null,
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

    return NextResponse.json(
      { success: true, data: page },
      { status: 201 }
    );
  } catch (error) {
    console.error('Pages POST error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Rate limiting (simple implementation)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const limit = config.security.rateLimitMax;
  const window = config.security.rateLimitWindow;

  const record = rateLimitMap.get(ip);
  
  if (!record) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + window });
    return true;
  }

  if (now > record.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + window });
    return true;
  }

  if (record.count >= limit) {
    return false;
  }

  record.count++;
  return true;
}

// Middleware to add rate limiting to all requests
export async function middleware(request: NextRequest) {
  const ip = request.ip ?? request.headers.get('x-forwarded-for') ?? 'unknown';
  
  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { success: false, error: 'Rate limit exceeded' },
      { status: 429 }
    );
  }

  return NextResponse.next();
}