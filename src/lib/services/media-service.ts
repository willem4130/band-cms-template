/**
 * Media Service
 * API client for media management operations
 */

import type { MediaItem } from "@/contexts/media-context";

export interface MediaListParams {
  page?: number;
  limit?: number;
  search?: string;
  type?: "image" | "video" | "audio" | "document";
  folder?: string;
  tags?: string;
  tenantId: string;
}

export interface MediaListResponse {
  success: boolean;
  data: {
    media: MediaItem[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
}

export interface MediaUploadData {
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  thumbnailUrl?: string;
  width?: number;
  height?: number;
  duration?: number;
  alt?: string;
  caption?: string;
  tags?: string[];
  folder?: string;
  tenantId: string;
}

export interface MediaUploadResponse {
  success: boolean;
  data: MediaItem;
}

export interface BulkActionData {
  action: "delete" | "move" | "tag" | "untag";
  mediaIds: string[];
  folder?: string;
  tags?: string[];
  tenantId: string;
}

export interface BulkActionResponse {
  success: boolean;
  message: string;
  data: { affected: number };
}

export class MediaService {
  private readonly baseUrl = "/api/cms/media";

  async listMedia(params: MediaListParams): Promise<MediaListResponse> {
    const searchParams = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.append(key, value.toString());
      }
    });

    const response = await fetch(`${this.baseUrl}?${searchParams.toString()}`);

    if (!response.ok) {
      throw new Error(`Failed to fetch media: ${response.statusText}`);
    }

    return response.json();
  }

  async uploadMedia(data: MediaUploadData): Promise<MediaUploadResponse> {
    const response = await fetch(this.baseUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || `Upload failed: ${response.statusText}`);
    }

    return response.json();
  }

  async updateMedia(
    id: string,
    data: Partial<MediaUploadData>,
  ): Promise<MediaUploadResponse> {
    const response = await fetch(`${this.baseUrl}/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || `Update failed: ${response.statusText}`);
    }

    return response.json();
  }

  async deleteMedia(
    id: string,
    tenantId: string,
  ): Promise<{ success: boolean }> {
    const response = await fetch(`${this.baseUrl}/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ tenantId }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || `Delete failed: ${response.statusText}`);
    }

    return response.json();
  }

  async bulkAction(data: BulkActionData): Promise<BulkActionResponse> {
    const response = await fetch(this.baseUrl, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(
        error.error || `Bulk action failed: ${response.statusText}`,
      );
    }

    return response.json();
  }

  // File upload to storage
  async uploadFile(
    file: File,
    tenantId: string = "default",
  ): Promise<{ url: string; thumbnailUrl?: string }> {
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("tenantId", tenantId);

      const response = await fetch("/api/cms/media/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || `Upload failed: ${response.statusText}`);
      }

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || "Upload failed");
      }

      return {
        url: result.data.url,
        thumbnailUrl: result.data.thumbnailUrl,
      };
    } catch (error) {
      console.error("File upload error:", error);
      throw error;
    }
  }
}

export const mediaService = new MediaService();
