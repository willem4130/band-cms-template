/**
 * CMS Individual Media API
 * Production-ready API for individual media operations
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db/client";

// Validation schemas
const updateMediaSchema = z.object({
  alt: z.string().optional(),
  caption: z.string().optional(),
  tags: z.array(z.string()).optional(),
  folder: z.string().optional(),
});

const paramsSchema = z.object({
  id: z.string().min(1, "Media ID is required"),
});

const querySchema = z.object({
  tenantId: z.string().min(1, "Tenant ID is required"),
});

// Helper function to determine media type from MIME type
function getMediaType(
  mimeType: string,
): "image" | "video" | "audio" | "document" {
  if (mimeType.startsWith("image/")) return "image";
  if (mimeType.startsWith("video/")) return "video";
  if (mimeType.startsWith("audio/")) return "audio";
  return "document";
}

// GET /api/cms/media/[id] - Get single media item
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const resolvedParams = await params;
    const { searchParams } = new URL(request.url);
    const query = querySchema.parse(Object.fromEntries(searchParams));
    const { id } = paramsSchema.parse(resolvedParams);

    const media = await db.media.findFirst({
      where: {
        id,
        tenantId: query.tenantId,
      },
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

    if (!media) {
      return NextResponse.json(
        { success: false, error: "Media not found" },
        { status: 404 },
      );
    }

    // Increment usage count
    await db.media.update({
      where: { id },
      data: { usageCount: { increment: 1 } },
    });

    // Add computed media type
    const mediaWithType = {
      ...media,
      type: getMediaType(media.mimeType),
      usageCount: media.usageCount + 1, // Reflect the increment
    };

    return NextResponse.json({
      success: true,
      data: mediaWithType,
    });
  } catch (error) {
    console.error("Media GET error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: "Invalid parameters", details: error.issues },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 },
    );
  }
}

// PUT /api/cms/media/[id] - Update media metadata
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const resolvedParams = await params;
    const { searchParams } = new URL(request.url);
    const query = querySchema.parse(Object.fromEntries(searchParams));
    const { id } = paramsSchema.parse(resolvedParams);
    const body = await request.json();
    const data = updateMediaSchema.parse(body);

    // Check if media exists and belongs to tenant
    const existingMedia = await db.media.findFirst({
      where: {
        id,
        tenantId: query.tenantId,
      },
    });

    if (!existingMedia) {
      return NextResponse.json(
        { success: false, error: "Media not found" },
        { status: 404 },
      );
    }

    // Prepare data for Prisma (convert tags array to JSON string)
    const updateData = {
      ...data,
      tags: data.tags ? JSON.stringify(data.tags) : undefined,
    };

    // Update the media metadata
    const media = await db.media.update({
      where: { id },
      data: updateData,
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

    return NextResponse.json({
      success: true,
      data: mediaWithType,
    });
  } catch (error) {
    console.error("Media PUT error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid request data",
          details: error.issues,
        },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 },
    );
  }
}

// DELETE /api/cms/media/[id] - Delete media item
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const resolvedParams = await params;
    const { searchParams } = new URL(request.url);
    const query = querySchema.parse(Object.fromEntries(searchParams));
    const { id } = paramsSchema.parse(resolvedParams);

    // Check if media exists and belongs to tenant
    const existingMedia = await db.media.findFirst({
      where: {
        id,
        tenantId: query.tenantId,
      },
    });

    if (!existingMedia) {
      return NextResponse.json(
        { success: false, error: "Media not found" },
        { status: 404 },
      );
    }

    // Check if media is being used (optional check)
    if (existingMedia.usageCount > 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Media is currently in use and cannot be deleted",
          usageCount: existingMedia.usageCount,
        },
        { status: 409 },
      );
    }

    // Delete the media record
    await db.media.delete({
      where: { id },
    });

    // Note: In a production system, you might also want to:
    // 1. Delete the actual file from storage (UploadThing, S3, etc.)
    // 2. Remove references from content that uses this media
    // 3. Clear CDN cache if applicable

    return NextResponse.json({
      success: true,
      message: "Media deleted successfully",
    });
  } catch (error) {
    console.error("Media DELETE error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: "Invalid parameters", details: error.issues },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 },
    );
  }
}

// PATCH /api/cms/media/[id] - Partial update for quick operations
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const resolvedParams = await params;
    const { searchParams } = new URL(request.url);
    const query = querySchema.parse(Object.fromEntries(searchParams));
    const { id } = paramsSchema.parse(resolvedParams);
    const body = await request.json();

    // Allow only specific quick updates
    const allowedFields = ["alt", "caption", "folder"];
    const updateData: Record<string, string> = {};

    for (const [key, value] of Object.entries(body)) {
      if (allowedFields.includes(key) && typeof value === "string") {
        updateData[key] = value;
      }
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { success: false, error: "No valid fields to update" },
        { status: 400 },
      );
    }

    // Check if media exists and belongs to tenant
    const existingMedia = await db.media.findFirst({
      where: {
        id,
        tenantId: query.tenantId,
      },
    });

    if (!existingMedia) {
      return NextResponse.json(
        { success: false, error: "Media not found" },
        { status: 404 },
      );
    }

    // Update the media
    const media = await db.media.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        filename: true,
        originalName: true,
        alt: true,
        caption: true,
        folder: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: media,
    });
  } catch (error) {
    console.error("Media PATCH error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: "Invalid parameters", details: error.issues },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 },
    );
  }
}
