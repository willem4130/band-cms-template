/**
 * Media Upload API
 * Handles file uploads with tenant isolation and subscription limits
 */

import { NextRequest, NextResponse } from 'next/server';
import { withAuth, requireEditor } from '@/lib/auth/jwt-middleware';
import { withTenant, requireContentAccess } from '@/lib/auth/tenant-middleware';
import { handleFileUpload, deleteFile } from '@/lib/storage/file-upload';
import { withRateLimit, uploadRateLimit } from '@/lib/security/rate-limit';
import { db } from '@/lib/db/client';
import { z } from 'zod';

// Upload options schema
const UploadOptionsSchema = z.object({
  folder: z.string().optional(),
  generateThumbnail: z.boolean().default(true),
  optimizeImage: z.boolean().default(true),
  maxWidth: z.number().int().positive().max(4000).optional(),
  maxHeight: z.number().int().positive().max(4000).optional(),
  quality: z.number().int().min(1).max(100).default(85)
});

// POST - Upload file (with rate limiting)
export const POST = withRateLimit(withAuth(async (request) => {
  try {
    const { searchParams } = new URL(request.url);
    const tenantSlug = searchParams.get('tenantSlug');
    
    if (!tenantSlug) {
      return NextResponse.json(
        { error: 'tenantSlug query parameter is required' },
        { status: 400 }
      );
    }

    const tenantResult = await withTenant(async (tenantRequest) => {
      const { tenant } = tenantRequest;

      // Parse upload options from query params
      const options = UploadOptionsSchema.parse({
        folder: searchParams.get('folder') || undefined,
        generateThumbnail: searchParams.get('generateThumbnail') !== 'false',
        optimizeImage: searchParams.get('optimizeImage') !== 'false',
        maxWidth: searchParams.get('maxWidth') ? parseInt(searchParams.get('maxWidth')!) : undefined,
        maxHeight: searchParams.get('maxHeight') ? parseInt(searchParams.get('maxHeight')!) : undefined,
        quality: searchParams.get('quality') ? parseInt(searchParams.get('quality')!) : 85
      });

      // Handle file upload
      const uploadResult = await handleFileUpload(request, tenant, options);

      if (!uploadResult.success) {
        return NextResponse.json(
          { 
            error: uploadResult.error,
            tenant: {
              slug: tenant.tenantSlug,
              subscription: tenant.subscription
            }
          },
          { status: 400 }
        );
      }

      return NextResponse.json({
        success: true,
        message: 'File uploaded successfully',
        data: uploadResult.file,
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
        { error: 'Invalid upload options', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Media upload error:', error);
    return NextResponse.json(
      { error: 'Failed to upload file', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}, requireEditor), uploadRateLimit);

// DELETE - Delete file
export const DELETE = withAuth(async (request) => {
  try {
    const { searchParams } = new URL(request.url);
    const tenantSlug = searchParams.get('tenantSlug');
    const fileId = searchParams.get('fileId');
    
    if (!tenantSlug || !fileId) {
      return NextResponse.json(
        { error: 'tenantSlug and fileId query parameters are required' },
        { status: 400 }
      );
    }

    const tenantResult = await withTenant(async (tenantRequest) => {
      const { tenant } = tenantRequest;

      // Check if file exists and belongs to tenant
      const mediaRecord = await db.media.findFirst({
        where: {
          id: fileId,
          tenantId: tenant.tenantId
        }
      });

      if (!mediaRecord) {
        return NextResponse.json(
          { error: 'File not found' },
          { status: 404 }
        );
      }

      // Check if file is being used (optional safety check)
      if (mediaRecord.usageCount > 0) {
        return NextResponse.json(
          { 
            error: 'File is currently in use and cannot be deleted',
            usage: mediaRecord.usageCount 
          },
          { status: 409 }
        );
      }

      // Delete file
      const deleteResult = await deleteFile(fileId, tenant.tenantId);

      if (!deleteResult.success) {
        return NextResponse.json(
          { error: deleteResult.error },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        message: 'File deleted successfully',
        data: {
          id: fileId,
          filename: mediaRecord.filename,
          originalName: mediaRecord.originalName
        }
      });

    }, requireContentAccess)(request, request.user, tenantSlug);

    return tenantResult;

  } catch (error) {
    console.error('Media delete error:', error);
    return NextResponse.json(
      { error: 'Failed to delete file', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}, requireEditor);