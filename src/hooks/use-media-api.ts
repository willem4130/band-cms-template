/**
 * Media API Hook
 * Custom hook for media operations with the backend API
 */

import { useCallback } from "react";
import { useMedia } from "@/contexts/media-context";
import { mediaService } from "@/lib/services/media-service";

export function useMediaApi() {
  const { state, actions } = useMedia();

  // Get tenant ID (for now, use 'default' - in production this would come from auth)
  const getTenantId = useCallback(() => {
    // In production, this would come from authenticated user context
    return "default";
  }, []);

  // Load media from API
  const loadMedia = useCallback(
    async (params?: {
      page?: number;
      limit?: number;
      search?: string;
      type?: "image" | "video" | "audio" | "document";
      folder?: string;
      tags?: string;
    }) => {
      try {
        actions.setLoading(true);

        const response = await mediaService.listMedia({
          ...params,
          tenantId: getTenantId(),
        });

        if (response.success) {
          actions.setMediaItems(response.data.media);
        }
      } catch (error) {
        console.error("Failed to load media:", error);
        throw error;
      } finally {
        actions.setLoading(false);
      }
    },
    [actions, getTenantId],
  );

  // Upload files
  const uploadFiles = useCallback(
    async (files: File[]) => {
      const tenantId = getTenantId();

      for (const file of files) {
        const uploadId = `upload-${Date.now()}-${Math.random()}`;

        try {
          // Start upload progress tracking
          actions.startUpload(uploadId, file.name);

          // Update progress to processing
          actions.updateUploadProgress({
            id: uploadId,
            filename: file.name,
            progress: 50,
            status: "processing",
          });

          // Upload file to storage
          const { url, thumbnailUrl } = await mediaService.uploadFile(
            file,
            tenantId,
          );

          // Register media in database
          const uploadData = {
            filename: file.name,
            originalName: file.name,
            mimeType: file.type,
            size: file.size,
            url,
            thumbnailUrl,
            tenantId,
          };

          const response = await mediaService.uploadMedia(uploadData);

          if (response.success) {
            // Complete upload and add to media items
            actions.completeUpload(uploadId, response.data);
          } else {
            throw new Error("Failed to register media");
          }
        } catch (error) {
          console.error(`Upload failed for ${file.name}:`, error);
          actions.failUpload(
            uploadId,
            error instanceof Error ? error.message : "Upload failed",
          );
        }
      }
    },
    [actions, getTenantId],
  );

  // Update media item
  const updateMedia = useCallback(
    async (
      id: string,
      updates: {
        alt?: string;
        caption?: string;
        tags?: string[];
        folder?: string;
      },
    ) => {
      try {
        const response = await mediaService.updateMedia(id, {
          ...updates,
          tenantId: getTenantId(),
        });

        if (response.success) {
          actions.updateMediaItem(response.data);
        }
      } catch (error) {
        console.error("Failed to update media:", error);
        throw error;
      }
    },
    [actions, getTenantId],
  );

  // Delete media items
  const deleteMedia = useCallback(
    async (mediaIds: string[]) => {
      try {
        await mediaService.bulkAction({
          action: "delete",
          mediaIds,
          tenantId: getTenantId(),
        });

        // Remove from local state
        mediaIds.forEach((id) => actions.removeMediaItem(id));
      } catch (error) {
        console.error("Failed to delete media:", error);
        throw error;
      }
    },
    [actions, getTenantId],
  );

  // Bulk operations
  const bulkAction = useCallback(
    async (
      action: "move" | "tag" | "untag",
      mediaIds: string[],
      options: { folder?: string; tags?: string[] },
    ) => {
      try {
        await mediaService.bulkAction({
          action,
          mediaIds,
          folder: options.folder,
          tags: options.tags,
          tenantId: getTenantId(),
        });

        // Reload media to reflect changes
        await loadMedia();
      } catch (error) {
        console.error("Bulk action failed:", error);
        throw error;
      }
    },
    [getTenantId, loadMedia],
  );

  return {
    // State
    isLoading: state.isLoading,
    mediaItems: state.mediaItems,
    selectedMedia: state.selectedMedia,
    uploadProgress: state.uploadProgress,

    // Actions
    loadMedia,
    uploadFiles,
    updateMedia,
    deleteMedia,
    bulkAction,

    // Media selection
    setSelectedMedia: actions.setSelectedMedia,
    clearSelectedMedia: actions.clearSelectedMedia,

    // Filters
    setSearchQuery: actions.setSearchQuery,
    setFilterType: actions.setFilterType,
    setViewMode: actions.setViewMode,
  };
}
