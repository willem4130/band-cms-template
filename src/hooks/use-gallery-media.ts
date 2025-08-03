/**
 * Gallery Media Hook
 * Connects gallery sections to CMS media system
 */

import { useCallback, useEffect, useState } from "react";
import { mediaService } from "@/lib/services/media-service";
import type { MediaItem } from "@/contexts/media-context";

export type MediaType = "image" | "video" | "audio";
export type GalleryCategory =
  | "concert"
  | "studio"
  | "backstage"
  | "promotional"
  | "album-art";

export interface GalleryItem {
  id: string;
  type: MediaType;
  src: string;
  thumbnail?: string;
  title: string;
  description?: string;
  category: GalleryCategory;
  date?: string;
  location?: string;
  featured?: boolean;
  likes?: number;
  views?: number;
  alt?: string;
  caption?: string;
  tags?: string[];
}

interface UseGalleryMediaOptions {
  tenantId?: string;
  category?: GalleryCategory;
  type?: MediaType;
  featured?: boolean;
  limit?: number;
}

interface UseGalleryMediaReturn {
  items: GalleryItem[];
  loading: boolean;
  error: string | null;
  loadMedia: (options?: UseGalleryMediaOptions) => Promise<void>;
  refresh: () => Promise<void>;
}

// Convert CMS MediaItem to GalleryItem
function convertMediaToGalleryItem(media: MediaItem): GalleryItem {
  // Determine media type from mimeType
  let type: MediaType = "audio";
  if (media.mimeType.startsWith("image/")) {
    type = "image";
  } else if (media.mimeType.startsWith("video/")) {
    type = "video";
  }

  // Extract category from tags or use default
  const tags = Array.isArray(media.tags) ? media.tags : [];
  const category =
    (tags.find((tag) =>
      ["concert", "studio", "backstage", "promotional", "album-art"].includes(
        tag,
      ),
    ) as "concert" | "studio" | "backstage" | "promotional" | "album-art") ||
    "promotional";

  // Check if featured (from tags)
  const featured = tags.includes("featured");

  return {
    id: media.id,
    type,
    src: media.url,
    thumbnail: media.thumbnailUrl,
    title: media.alt || media.originalName,
    description: media.caption,
    category,
    date: media.createdAt.toISOString().split("T")[0],
    location: undefined, // Not stored in media system
    featured,
    likes: 0, // Not implemented yet
    views: media.usageCount || 0,
    alt: media.alt,
    caption: media.caption,
    tags,
  };
}

export function useGalleryMedia(
  defaultOptions?: UseGalleryMediaOptions,
): UseGalleryMediaReturn {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastOptions, setLastOptions] = useState<
    UseGalleryMediaOptions | undefined
  >(defaultOptions);

  const loadMedia = useCallback(
    async (options?: UseGalleryMediaOptions) => {
      const finalOptions = { ...defaultOptions, ...options };
      setLoading(true);
      setError(null);
      setLastOptions(finalOptions);

      try {
        // Build tags filter based on category and featured
        const tags: string[] = [];
        if (finalOptions.category) {
          tags.push(finalOptions.category);
        }
        if (finalOptions.featured) {
          tags.push("featured");
        }

        const response = await mediaService.listMedia({
          tenantId: finalOptions.tenantId || "default",
          type: finalOptions.type,
          tags: tags.length > 0 ? tags.join(",") : undefined,
          limit: finalOptions.limit || 20,
          page: 1,
        });

        if (response.success) {
          const galleryItems = response.data.media.map(
            convertMediaToGalleryItem,
          );
          setItems(galleryItems);
        } else {
          throw new Error("Failed to load media");
        }
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to load gallery media";
        setError(errorMessage);
        console.error("Gallery media load error:", err);
      } finally {
        setLoading(false);
      }
    },
    [defaultOptions],
  );

  const refresh = useCallback(async () => {
    if (lastOptions) {
      await loadMedia(lastOptions);
    }
  }, [loadMedia, lastOptions]);

  // Load media on mount if default options are provided
  useEffect(() => {
    if (defaultOptions) {
      loadMedia(defaultOptions);
    }
  }, [loadMedia, defaultOptions]);

  return {
    items,
    loading,
    error,
    loadMedia,
    refresh,
  };
}

// Fallback mock data for development/demo purposes
export const getMockGalleryItems = (): GalleryItem[] => [
  {
    id: "mock-1",
    type: "image",
    src: "/images/gallery/concerts/concert-1.jpg",
    thumbnail: "/images/gallery/concerts/concert-1-thumb.jpg",
    title: "Electric Night Performance",
    description: "High-energy performance at the Electric Music Festival",
    category: "concert",
    date: "2024-07-15",
    location: "Madison Square Garden",
    featured: true,
    likes: 1250,
    views: 8500,
  },
  {
    id: "mock-2",
    type: "image",
    src: "/images/gallery/studio/studio-1.jpg",
    thumbnail: "/images/gallery/studio/studio-1-thumb.jpg",
    title: "Studio Session",
    description: "Recording the latest album in Abbey Road Studios",
    category: "studio",
    date: "2024-06-20",
    location: "Abbey Road Studios",
    likes: 890,
    views: 3200,
  },
  {
    id: "mock-3",
    type: "video",
    src: "/videos/gallery/performance-highlight.mp4",
    thumbnail: "/images/gallery/concerts/video-thumb-1.jpg",
    title: "Performance Highlights",
    description: "Best moments from the summer tour",
    category: "concert",
    date: "2024-08-01",
    location: "Multiple Venues",
    featured: true,
    likes: 2100,
    views: 15600,
  },
];
