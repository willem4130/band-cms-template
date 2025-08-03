/**
 * File Upload Handler
 * Production-ready file upload with validation, optimization, and tenant isolation
 */

import { NextRequest } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { existsSync } from "fs";
import path from "path";
import crypto from "crypto";
import sharp from "sharp";
import { db } from "@/lib/db/client";
import { TenantContext } from "@/lib/auth/tenant-middleware";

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
  document: {
    mimeTypes: [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
    extensions: [".pdf", ".doc", ".docx"],
    maxSize: 25 * 1024 * 1024, // 25MB
  },
};

// Subscription-based storage limits
const STORAGE_LIMITS = {
  BASIC: {
    totalStorage: 1 * 1024 * 1024 * 1024, // 1GB
    maxFileSize: 10 * 1024 * 1024, // 10MB
    maxFiles: 100,
  },
  PRO: {
    totalStorage: 10 * 1024 * 1024 * 1024, // 10GB
    maxFileSize: 50 * 1024 * 1024, // 50MB
    maxFiles: 1000,
  },
  ENTERPRISE: {
    totalStorage: 100 * 1024 * 1024 * 1024, // 100GB
    maxFileSize: 100 * 1024 * 1024, // 100MB
    maxFiles: -1, // Unlimited
  },
};

export interface UploadResult {
  success: boolean;
  file?: {
    id: string;
    filename: string;
    originalName: string;
    mimeType: string;
    size: number;
    url: string;
    thumbnailUrl?: string;
    width?: number;
    height?: number;
    duration?: number;
  };
  error?: string;
}

export interface UploadOptions {
  folder?: string;
  generateThumbnail?: boolean;
  optimizeImage?: boolean;
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
}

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
function validateFile(
  file: File,
  tenant: TenantContext,
): { valid: boolean; error?: string; category?: string } {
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

  // Check file size against subscription limits
  const limits = STORAGE_LIMITS[tenant.subscription];
  const typeConfig =
    ALLOWED_FILE_TYPES[category as keyof typeof ALLOWED_FILE_TYPES];

  const maxAllowedSize = Math.min(limits.maxFileSize, typeConfig.maxSize);

  if (file.size > maxAllowedSize) {
    return {
      valid: false,
      error: `File size (${Math.round(file.size / 1024 / 1024)}MB) exceeds limit for ${tenant.subscription} plan (${Math.round(maxAllowedSize / 1024 / 1024)}MB)`,
    };
  }

  return { valid: true, category };
}

/**
 * Check tenant storage usage and limits
 */
async function checkStorageUsage(
  tenantId: string,
  newFileSize: number,
  subscription: TenantContext["subscription"],
): Promise<{
  allowed: boolean;
  error?: string;
  usage?: Record<string, unknown>;
}> {
  try {
    // Get current storage usage
    const usage = await db.media.aggregate({
      where: { tenantId },
      _sum: { size: true },
      _count: { id: true },
    });

    const currentStorage = usage._sum.size || 0;
    const fileCount = usage._count.id || 0;

    const limits = STORAGE_LIMITS[subscription];

    // Check total storage limit
    if (currentStorage + newFileSize > limits.totalStorage) {
      return {
        allowed: false,
        error: `Storage limit exceeded. Current: ${Math.round(currentStorage / 1024 / 1024)}MB, Limit: ${Math.round(limits.totalStorage / 1024 / 1024)}MB for ${subscription} plan`,
        usage: {
          current: currentStorage,
          limit: limits.totalStorage,
          percentage: Math.round((currentStorage / limits.totalStorage) * 100),
        },
      };
    }

    // Check file count limit
    if (limits.maxFiles !== -1 && fileCount >= limits.maxFiles) {
      return {
        allowed: false,
        error: `File count limit exceeded. Current: ${fileCount}, Limit: ${limits.maxFiles} for ${subscription} plan`,
        usage: {
          currentFiles: fileCount,
          maxFiles: limits.maxFiles,
        },
      };
    }

    return {
      allowed: true,
      usage: {
        current: currentStorage,
        limit: limits.totalStorage,
        percentage: Math.round((currentStorage / limits.totalStorage) * 100),
        currentFiles: fileCount,
        maxFiles: limits.maxFiles,
      },
    };
  } catch (error) {
    console.error("Storage usage check error:", error);
    return {
      allowed: false,
      error: "Failed to check storage usage",
    };
  }
}

/**
 * Optimize image using Sharp
 */
async function optimizeImage(
  buffer: Buffer,
  options: UploadOptions = {},
): Promise<{ optimized: Buffer; metadata: sharp.Metadata }> {
  const { maxWidth = 1920, maxHeight = 1080, quality = 85 } = options;

  let processor = sharp(buffer);

  // Get original metadata
  const metadata = await processor.metadata();

  // Resize if needed
  if (metadata.width && metadata.height) {
    if (metadata.width > maxWidth || metadata.height > maxHeight) {
      processor = processor.resize(maxWidth, maxHeight, {
        fit: "inside",
        withoutEnlargement: true,
      });
    }
  }

  // Apply optimization based on format
  if (metadata.format === "jpeg") {
    processor = processor.jpeg({ quality, progressive: true });
  } else if (metadata.format === "png") {
    processor = processor.png({ quality, progressive: true });
  } else if (metadata.format === "webp") {
    processor = processor.webp({ quality });
  }

  const optimized = await processor.toBuffer();
  const newMetadata = await sharp(optimized).metadata();

  return { optimized, metadata: newMetadata };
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
  const baseUploadDir = path.join(process.cwd(), "uploads");
  const tenantDir = path.join(baseUploadDir, tenantId);
  const finalDir = folder ? path.join(tenantDir, folder) : tenantDir;

  // Ensure directories exist
  if (!existsSync(finalDir)) {
    await mkdir(finalDir, { recursive: true });
  }

  // Save file
  const filePath = path.join(finalDir, filename);
  await writeFile(filePath, buffer);

  // Return relative URL path
  const folderPath = folder ? `/${folder}` : "";
  return `/uploads/${tenantId}${folderPath}/${filename}`;
}

/**
 * Main file upload handler
 */
export async function handleFileUpload(
  request: NextRequest,
  tenant: TenantContext,
  options: UploadOptions = {},
): Promise<UploadResult> {
  try {
    // Parse multipart form data
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return {
        success: false,
        error: "No file provided",
      };
    }

    // Validate file
    const validation = validateFile(file, tenant);
    if (!validation.valid) {
      return {
        success: false,
        error: validation.error,
      };
    }

    // Check storage limits
    const storageCheck = await checkStorageUsage(
      tenant.tenantId,
      file.size,
      tenant.subscription,
    );

    if (!storageCheck.allowed) {
      return {
        success: false,
        error: storageCheck.error,
      };
    }

    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer();
    let buffer = Buffer.from(arrayBuffer);

    // Generate unique filename
    const filename = generateUniqueFilename(file.name, tenant.tenantId);

    let thumbnailUrl: string | undefined;
    let width: number | undefined;
    let height: number | undefined;
    let optimizedSize = file.size;

    // Process image files
    if (validation.category === "image" && file.type !== "image/svg+xml") {
      try {
        // Optimize image
        if (options.optimizeImage !== false) {
          const { optimized, metadata } = await optimizeImage(buffer, options);
          buffer = Buffer.from(optimized);
          optimizedSize = buffer.length;
          width = metadata.width;
          height = metadata.height;
        }

        // Generate thumbnail
        if (options.generateThumbnail !== false) {
          const thumbnailBuffer = await generateThumbnail(buffer);
          const thumbnailFilename = `thumb_${filename}`;
          thumbnailUrl = await saveFileToStorage(
            thumbnailBuffer,
            thumbnailFilename,
            tenant.tenantId,
            options.folder,
          );
        }
      } catch (imageError) {
        console.error("Image processing error:", imageError);
        // Continue with original file if processing fails
      }
    }

    // Save file to storage
    const fileUrl = await saveFileToStorage(
      buffer,
      filename,
      tenant.tenantId,
      options.folder,
    );

    // Save metadata to database
    const mediaRecord = await db.media.create({
      data: {
        tenantId: tenant.tenantId,
        filename,
        originalName: file.name,
        mimeType: file.type,
        size: optimizedSize,
        url: fileUrl,
        thumbnailUrl,
        width,
        height,
        folder: options.folder || null,
        tags: "[]",
        usageCount: 0,
      },
    });

    return {
      success: true,
      file: {
        id: mediaRecord.id,
        filename: mediaRecord.filename,
        originalName: mediaRecord.originalName,
        mimeType: mediaRecord.mimeType,
        size: mediaRecord.size,
        url: mediaRecord.url,
        thumbnailUrl: mediaRecord.thumbnailUrl || undefined,
        width: mediaRecord.width || undefined,
        height: mediaRecord.height || undefined,
        duration: mediaRecord.duration || undefined,
      },
    };
  } catch (error) {
    console.error("File upload error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "File upload failed",
    };
  }
}

/**
 * Delete file from storage and database
 */
export async function deleteFile(
  fileId: string,
  tenantId: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    // Get file record
    const mediaRecord = await db.media.findFirst({
      where: {
        id: fileId,
        tenantId, // Ensure tenant isolation
      },
    });

    if (!mediaRecord) {
      return {
        success: false,
        error: "File not found",
      };
    }

    // Delete from filesystem
    const fs = await import("fs/promises");
    const filePath = path.join(process.cwd(), "public", mediaRecord.url);

    try {
      await fs.unlink(filePath);
    } catch (fsError) {
      console.error("Failed to delete file from filesystem:", fsError);
      // Continue with database deletion even if file deletion fails
    }

    // Delete thumbnail if exists
    if (mediaRecord.thumbnailUrl) {
      const thumbnailPath = path.join(
        process.cwd(),
        "public",
        mediaRecord.thumbnailUrl,
      );
      try {
        await fs.unlink(thumbnailPath);
      } catch (fsError) {
        console.error("Failed to delete thumbnail:", fsError);
      }
    }

    // Delete from database
    await db.media.delete({
      where: { id: fileId },
    });

    return { success: true };
  } catch (error) {
    console.error("File deletion error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "File deletion failed",
    };
  }
}
