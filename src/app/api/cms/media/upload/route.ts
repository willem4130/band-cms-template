/**
 * CMS Media Upload API
 * Simplified file upload for CMS without authentication
 */

import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { existsSync } from "fs";
import path from "path";
import crypto from "crypto";
import sharp from "sharp";
import { db } from "@/lib/db/client";

// File type configurations
const ALLOWED_FILE_TYPES = {
  image: {
    mimeTypes: [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
      "image/svg+xml",
    ],
    extensions: [".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg"],
    maxSize: 10 * 1024 * 1024, // 10MB
  },
  video: {
    mimeTypes: ["video/mp4", "video/webm", "video/mov", "video/avi"],
    extensions: [".mp4", ".webm", ".mov", ".avi"],
    maxSize: 100 * 1024 * 1024, // 100MB
  },
  audio: {
    mimeTypes: [
      "audio/mpeg",
      "audio/wav",
      "audio/ogg",
      "audio/aac",
      "audio/flac",
    ],
    extensions: [".mp3", ".wav", ".ogg", ".aac", ".flac"],
    maxSize: 50 * 1024 * 1024, // 50MB
  },
};

/**
 * Generate unique filename with timestamp and random string
 */
function generateUniqueFilename(
  originalName: string,
  tenantId: string,
): string {
  const ext = path.extname(originalName).toLowerCase();
  const timestamp = Date.now();
  const random = crypto.randomBytes(8).toString("hex");
  const tenantPrefix = tenantId.substring(0, 8);

  return `${tenantPrefix}_${timestamp}_${random}${ext}`;
}

/**
 * Get file type category from mime type
 */
function getFileTypeCategory(mimeType: string): string | null {
  for (const [category, config] of Object.entries(ALLOWED_FILE_TYPES)) {
    if (config.mimeTypes.includes(mimeType)) {
      return category;
    }
  }
  return null;
}

/**
 * Validate file against allowed types and size limits
 */
function validateFile(file: File): {
  valid: boolean;
  error?: string;
  category?: string;
} {
  // Check file type
  const category = getFileTypeCategory(file.type);
  if (!category) {
    return {
      valid: false,
      error: `File type '${file.type}' is not allowed. Allowed types: ${Object.values(
        ALLOWED_FILE_TYPES,
      )
        .flatMap((c) => c.mimeTypes)
        .join(", ")}`,
    };
  }

  // Check file size
  const typeConfig =
    ALLOWED_FILE_TYPES[category as keyof typeof ALLOWED_FILE_TYPES];

  if (file.size > typeConfig.maxSize) {
    return {
      valid: false,
      error: `File size (${Math.round(
        file.size / 1024 / 1024,
      )}MB) exceeds limit (${Math.round(typeConfig.maxSize / 1024 / 1024)}MB)`,
    };
  }

  return { valid: true, category };
}

/**
 * Generate thumbnail for images
 */
async function generateThumbnail(
  buffer: Buffer,
  size: number = 300,
): Promise<Buffer> {
  return await sharp(buffer)
    .resize(size, size, {
      fit: "cover",
      position: "center",
    })
    .jpeg({ quality: 80 })
    .toBuffer();
}

/**
 * Save file to storage
 */
async function saveFileToStorage(
  buffer: Buffer,
  filename: string,
  tenantId: string,
  folder?: string,
): Promise<string> {
  // Create tenant-specific directory structure
  const baseUploadDir = path.join(process.cwd(), "public", "uploads");
  const tenantDir = path.join(baseUploadDir, tenantId);
  const finalDir = folder ? path.join(tenantDir, folder) : tenantDir;

  // Ensure directories exist
  if (!existsSync(finalDir)) {
    await mkdir(finalDir, { recursive: true });
  }

  // Save file
  const filePath = path.join(finalDir, filename);
  await writeFile(filePath, buffer);

  // Return URL path
  const folderPath = folder ? `/${folder}` : "";
  return `/uploads/${tenantId}${folderPath}/${filename}`;
}

// POST - Upload file
export async function POST(request: NextRequest) {
  try {
    // Parse multipart form data
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const tenantId = formData.get("tenantId") as string;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No file provided" },
        { status: 400 },
      );
    }

    if (!tenantId) {
      return NextResponse.json(
        { success: false, error: "Tenant ID is required" },
        { status: 400 },
      );
    }

    // Validate file
    const validation = validateFile(file);
    if (!validation.valid) {
      return NextResponse.json(
        { success: false, error: validation.error },
        { status: 400 },
      );
    }

    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Generate unique filename
    const filename = generateUniqueFilename(file.name, tenantId);

    let thumbnailUrl: string | undefined;
    let width: number | undefined;
    let height: number | undefined;

    // Process image files
    if (validation.category === "image" && file.type !== "image/svg+xml") {
      try {
        // Get image metadata
        const metadata = await sharp(buffer).metadata();
        width = metadata.width;
        height = metadata.height;

        // Generate thumbnail
        const thumbnailBuffer = await generateThumbnail(buffer);
        const thumbnailFilename = `thumb_${filename}`;
        thumbnailUrl = await saveFileToStorage(
          thumbnailBuffer,
          thumbnailFilename,
          tenantId,
        );
      } catch (imageError) {
        console.error("Image processing error:", imageError);
        // Continue with original file if processing fails
      }
    }

    // Save file to storage
    const fileUrl = await saveFileToStorage(buffer, filename, tenantId);

    // Save metadata to database
    const mediaRecord = await db.media.create({
      data: {
        tenantId,
        filename,
        originalName: file.name,
        mimeType: file.type,
        size: file.size,
        url: fileUrl,
        thumbnailUrl,
        width,
        height,
        tags: "[]",
        usageCount: 0,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        id: mediaRecord.id,
        filename: mediaRecord.filename,
        originalName: mediaRecord.originalName,
        mimeType: mediaRecord.mimeType,
        size: mediaRecord.size,
        url: mediaRecord.url,
        thumbnailUrl: mediaRecord.thumbnailUrl || undefined,
        width: mediaRecord.width || undefined,
        height: mediaRecord.height || undefined,
        createdAt: mediaRecord.createdAt,
      },
    });
  } catch (error) {
    console.error("File upload error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "File upload failed",
      },
      { status: 500 },
    );
  }
}
