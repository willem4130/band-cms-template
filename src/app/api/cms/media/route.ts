/**
 * CMS Media API
 * Production-ready API for media management with UploadThing integration
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db/client';
import { config } from '@/lib/config/env';

// Validation schemas
const uploadMetadataSchema = z.object({
  filename: z.string().min(1, 'Filename is required'),
  originalName: z.string().min(1, 'Original name is required'),
  mimeType: z.string().min(1, 'MIME type is required'),
  size: z.number().positive('Size must be positive'),
  url: z.string().url('Valid URL is required'),
  thumbnailUrl: z.string().url().optional(),
  width: z.number().positive().optional(),
  height: z.number().positive().optional(),
  duration: z.number().positive().optional(),
  alt: z.string().optional(),
  caption: z.string().optional(),
  tags: z.array(z.string()).default([]),
  folder: z.string().optional(),
  tenantId: z.string().min(1, 'Tenant ID is required'),
});

const querySchema = z.object({
  page: z.string().optional().transform(val => val ? parseInt(val) : 1),
  limit: z.string().optional().transform(val => val ? parseInt(val) : 20),
  search: z.string().optional(),
  type: z.enum(['image', 'video', 'audio', 'document']).optional(),
  folder: z.string().optional(),
  tags: z.string().optional(),
  tenantId: z.string().min(1, 'Tenant ID is required'),
});

const bulkActionSchema = z.object({
  action: z.enum(['delete', 'move', 'tag', 'untag']),
  mediaIds: z.array(z.string()).min(1, 'At least one media ID is required'),
  folder: z.string().optional(),
  tags: z.array(z.string()).optional(),
  tenantId: z.string().min(1, 'Tenant ID is required'),
});

// Helper function to determine media type from MIME type
function getMediaType(mimeType: string): 'image' | 'video' | 'audio' | 'document' {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.startsWith('video/')) return 'video';
  if (mimeType.startsWith('audio/')) return 'audio';
  return 'document';
}

// GET /api/cms/media - List media files
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = querySchema.parse(Object.fromEntries(searchParams));

    const where: any = {
      tenantId: query.tenantId,
    };

    // Search functionality
    if (query.search) {
      where.OR = [
        { filename: { contains: query.search, mode: 'insensitive' } },
        { originalName: { contains: query.search, mode: 'insensitive' } },
        { alt: { contains: query.search, mode: 'insensitive' } },
        { caption: { contains: query.search, mode: 'insensitive' } },
        { tags: { hasSome: [query.search] } },
      ];
    }

    // Filter by media type
    if (query.type) {
      const mimeTypePrefix = {
        image: 'image/',
        video: 'video/',
        audio: 'audio/',
        document: ['application/', 'text/'],
      };

      if (query.type === 'document') {
        where.OR = [
          { mimeType: { startsWith: 'application/' } },
          { mimeType: { startsWith: 'text/' } },
        ];
      } else {
        where.mimeType = { startsWith: mimeTypePrefix[query.type] };
      }
    }

    // Filter by folder
    if (query.folder) {
      where.folder = query.folder;
    }

    // Filter by tags
    if (query.tags) {
      const tagList = query.tags.split(',').map(tag => tag.trim());
      where.tags = { hasSome: tagList };
    }

    const [media, total] = await Promise.all([
      db.media.findMany({
        where,
        select: {
          id: true,
          filename: true,
          originalName: true,
          mimeType: true,
          size: true,
          url: true,
          thumbnailUrl: true,
          width: true,
          height: true,
          duration: true,
          alt: true,
          caption: true,
          tags: true,
          folder: true,
          usageCount: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: { createdAt: 'desc' },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      db.media.count({ where }),
    ]);

    // Add computed media type
    const mediaWithType = media.map(item => ({
      ...item,
      type: getMediaType(item.mimeType),
    }));

    return NextResponse.json({
      success: true,
      data: {
        media: mediaWithType,
        pagination: {
          page: query.page,
          limit: query.limit,
          total,
          pages: Math.ceil(total / query.limit),
        },
      },
    });
  } catch (error) {
    console.error('Media GET error:', error);
    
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

// POST /api/cms/media - Register uploaded media
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = uploadMetadataSchema.parse(body);

    // Check file size limits
    const maxSize = 50 * 1024 * 1024; // 50MB
    if (data.size > maxSize) {
      return NextResponse.json(
        { success: false, error: 'File size exceeds maximum limit (50MB)' },
        { status: 413 }
      );
    }

    // Check MIME type allowlist
    const allowedMimeTypes = [
      // Images
      'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml',
      // Videos
      'video/mp4', 'video/webm', 'video/ogg',
      // Audio
      'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/mpeg',
      // Documents
      'application/pdf', 'text/plain', 'application/json',
    ];

    if (!allowedMimeTypes.includes(data.mimeType)) {
      return NextResponse.json(
        { success: false, error: 'File type not allowed' },
        { status: 415 }
      );
    }

    // Create media record
    const media = await db.media.create({
      data,
      select: {
        id: true,
        filename: true,
        originalName: true,
        mimeType: true,
        size: true,
        url: true,
        thumbnailUrl: true,
        width: true,
        height: true,
        duration: true,
        alt: true,
        caption: true,
        tags: true,
        folder: true,
        usageCount: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    // Add computed media type
    const mediaWithType = {
      ...media,
      type: getMediaType(media.mimeType),
    };

    return NextResponse.json(
      { success: true, data: mediaWithType },
      { status: 201 }
    );
  } catch (error) {
    console.error('Media POST error:', error);
    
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

// PUT /api/cms/media - Bulk operations
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const data = bulkActionSchema.parse(body);

    // Verify all media items belong to the tenant
    const mediaItems = await db.media.findMany({
      where: {
        id: { in: data.mediaIds },
        tenantId: data.tenantId,
      },
      select: { id: true },
    });

    if (mediaItems.length !== data.mediaIds.length) {
      return NextResponse.json(
        { success: false, error: 'Some media items not found or not accessible' },
        { status: 404 }
      );
    }

    let result;

    switch (data.action) {
      case 'delete':
        result = await db.media.deleteMany({
          where: {
            id: { in: data.mediaIds },
            tenantId: data.tenantId,
          },
        });
        break;

      case 'move':
        if (!data.folder && data.folder !== '') {
          return NextResponse.json(
            { success: false, error: 'Folder is required for move action' },
            { status: 400 }
          );
        }
        result = await db.media.updateMany({
          where: {
            id: { in: data.mediaIds },
            tenantId: data.tenantId,
          },
          data: { folder: data.folder },
        });
        break;

      case 'tag':
        if (!data.tags || data.tags.length === 0) {
          return NextResponse.json(
            { success: false, error: 'Tags are required for tag action' },
            { status: 400 }
          );
        }
        // Add tags to existing tags
        for (const mediaId of data.mediaIds) {
          const media = await db.media.findUnique({
            where: { id: mediaId },
            select: { tags: true },
          });
          if (media) {
            const newTags = [...new Set([...media.tags, ...data.tags])];
            await db.media.update({
              where: { id: mediaId },
              data: { tags: newTags },
            });
          }
        }
        result = { count: data.mediaIds.length };
        break;

      case 'untag':
        if (!data.tags || data.tags.length === 0) {
          return NextResponse.json(
            { success: false, error: 'Tags are required for untag action' },
            { status: 400 }
          );
        }
        // Remove tags from existing tags
        for (const mediaId of data.mediaIds) {
          const media = await db.media.findUnique({
            where: { id: mediaId },
            select: { tags: true },
          });
          if (media) {
            const newTags = media.tags.filter(tag => !data.tags!.includes(tag));
            await db.media.update({
              where: { id: mediaId },
              data: { tags: newTags },
            });
          }
        }
        result = { count: data.mediaIds.length };
        break;

      default:
        return NextResponse.json(
          { success: false, error: 'Invalid action' },
          { status: 400 }
        );
    }

    return NextResponse.json({
      success: true,
      message: `${data.action} operation completed successfully`,
      data: { affected: result.count },
    });
  } catch (error) {
    console.error('Media PUT error:', error);
    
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

// GET /api/cms/media/folders - Get folder structure
export async function folders(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantId = searchParams.get('tenantId');

    if (!tenantId) {
      return NextResponse.json(
        { success: false, error: 'Tenant ID is required' },
        { status: 400 }
      );
    }

    const folders = await db.media.findMany({
      where: {
        tenantId,
        folder: { not: null },
      },
      select: { folder: true },
      distinct: ['folder'],
    });

    const folderList = folders
      .map(f => f.folder)
      .filter(Boolean)
      .sort();

    return NextResponse.json({
      success: true,
      data: folderList,
    });
  } catch (error) {
    console.error('Media folders error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}