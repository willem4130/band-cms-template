"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  GSAPTextSection,
  GSAPGallerySection,
  GSAPMusicCard,
} from "@/components/animations/gsap-section";
import { OptimizedImage } from "@/components/media/optimized-image";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useTheme } from "@/components/layout/theme-provider";
import { useGalleryMedia } from "@/hooks/use-gallery-media";
import type { GalleryItem } from "@/hooks/use-gallery-media";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Play,
  Volume2,
  Download,
  Share2,
  Heart,
  Camera,
  Video,
  Music,
  Calendar,
  MapPin,
  Eye,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface GallerySectionProps {
  title?: string;
  subtitle?: string;
  items?: GalleryItem[];
  showCategories?: boolean;
  showStats?: boolean;
  className?: string;
  tenantId?: string;
  useCMSData?: boolean;
}

const defaultGalleryItems: GalleryItem[] = [
  {
    id: "1",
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
    id: "2",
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
    id: "3",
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
  {
    id: "4",
    type: "image",
    src: "/images/gallery/backstage/backstage-1.jpg",
    thumbnail: "/images/gallery/backstage/backstage-1-thumb.jpg",
    title: "Behind the Scenes",
    description: "Preparing for the show backstage",
    category: "backstage",
    date: "2024-07-22",
    location: "Radio City Music Hall",
    likes: 650,
    views: 2800,
  },
  {
    id: "5",
    type: "image",
    src: "/images/albums/covers/latest-album.jpg",
    thumbnail: "/images/albums/covers/latest-album-thumb.jpg",
    title: "Latest Album Artwork",
    description: "Official artwork for the new album release",
    category: "album-art",
    date: "2024-05-10",
    likes: 1800,
    views: 12000,
  },
  {
    id: "6",
    type: "image",
    src: "/images/gallery/concerts/concert-2.jpg",
    thumbnail: "/images/gallery/concerts/concert-2-thumb.jpg",
    title: "Sold Out Show",
    description: "Packed venue during the hometown show",
    category: "concert",
    date: "2024-07-08",
    location: "Local Arena",
    likes: 920,
    views: 4500,
  },
];

export function GallerySection({
  title = "Gallery",
  subtitle = "Capturing moments from our musical journey",
  items = defaultGalleryItems,
  showCategories = true,
  showStats = true,
  className,
  tenantId,
  useCMSData = false,
}: GallerySectionProps) {
  const { genre } = useTheme();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState<GalleryItem | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const lightboxRef = useRef<HTMLDivElement>(null);

  // Use CMS data if enabled, otherwise fall back to provided/default items
  const { items: cmsItems, loading } = useGalleryMedia(
    useCMSData ? { tenantId, limit: 20 } : undefined,
  );

  const galleryItems = useCMSData ? cmsItems : items;

  const categories = [
    { id: "all", label: "All", icon: <Camera className="h-4 w-4" /> },
    { id: "concert", label: "Concerts", icon: <Music className="h-4 w-4" /> },
    { id: "studio", label: "Studio", icon: <Volume2 className="h-4 w-4" /> },
    { id: "backstage", label: "Backstage", icon: <Eye className="h-4 w-4" /> },
    {
      id: "album-art",
      label: "Album Art",
      icon: <Camera className="h-4 w-4" />,
    },
  ];

  const filteredItems =
    selectedCategory === "all"
      ? galleryItems
      : galleryItems.filter((item) => item.category === selectedCategory);

  const openLightbox = (item: GalleryItem, index: number) => {
    setCurrentItem(item);
    setCurrentIndex(index);
    setLightboxOpen(true);
    document.body.style.overflow = "hidden";
  };

  const closeLightbox = () => {
    setLightboxOpen(false);
    setCurrentItem(null);
    document.body.style.overflow = "unset";
  };

  const navigateLightbox = useCallback(
    (direction: "prev" | "next") => {
      const newIndex =
        direction === "next"
          ? (currentIndex + 1) % filteredItems.length
          : (currentIndex - 1 + filteredItems.length) % filteredItems.length;

      setCurrentIndex(newIndex);
      setCurrentItem(filteredItems[newIndex]);
    },
    [currentIndex, filteredItems],
  );

  const getCategoryColor = (category: GalleryItem["category"]) => {
    const colors = {
      concert: "bg-red-500",
      studio: "bg-blue-500",
      backstage: "bg-purple-500",
      promotional: "bg-green-500",
      "album-art": "bg-orange-500",
    };
    return colors[category];
  };

  const formatNumber = (num: number): string => {
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toString();
  };

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (lightboxOpen) {
        if (e.key === "Escape") closeLightbox();
        if (e.key === "ArrowLeft") navigateLightbox("prev");
        if (e.key === "ArrowRight") navigateLightbox("next");
      }
    };

    document.addEventListener("keydown", handleKeyPress);
    return () => document.removeEventListener("keydown", handleKeyPress);
  }, [lightboxOpen, currentIndex, navigateLightbox]);

  return (
    <>
      <section className={cn("py-20 bg-background", className)}>
        <div className="container">
          {/* Section Header */}
          <GSAPTextSection>
            <div className="text-center mb-16">
              <h2 className="text-3xl font-heading font-bold tracking-tighter sm:text-4xl mb-4">
                {title}
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                {subtitle}
              </p>
            </div>
          </GSAPTextSection>

          {/* Category Filter */}
          {showCategories && (
            <GSAPTextSection delay={0.2}>
              <div className="flex flex-wrap justify-center gap-2 mb-12">
                {categories.map((category) => (
                  <Button
                    key={category.id}
                    variant={
                      selectedCategory === category.id ? "default" : "outline"
                    }
                    size="sm"
                    onClick={() => setSelectedCategory(category.id)}
                    className={cn(
                      "transition-all duration-300",
                      selectedCategory === category.id && [
                        genre === "rock" && "bg-red-600 hover:bg-red-700",
                        genre === "electronic" &&
                          "bg-gradient-to-r from-cyan-500 to-purple-500",
                        genre === "pop" &&
                          "bg-gradient-to-r from-pink-500 to-yellow-500",
                      ],
                    )}
                  >
                    {category.icon}
                    <span className="ml-2">{category.label}</span>
                  </Button>
                ))}
              </div>
            </GSAPTextSection>
          )}

          {/* Loading State */}
          {loading && useCMSData && (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading gallery...</p>
            </div>
          )}

          {/* Gallery Grid */}
          {!loading && (
            <GSAPGallerySection className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredItems.map((item, index) => (
                <GSAPMusicCard key={item.id}>
                  <Card
                    className="group cursor-pointer overflow-hidden hover:shadow-xl transition-all duration-300"
                    onClick={() => openLightbox(item, index)}
                  >
                    <div className="relative aspect-square overflow-hidden">
                      <OptimizedImage
                        src={item.thumbnail || item.src}
                        alt={item.title}
                        width={400}
                        height={400}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        type="gallery"
                      />

                      {/* Overlay */}
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                        <div className="text-center text-white">
                          {item.type === "video" ? (
                            <Play className="h-12 w-12 mx-auto mb-2" />
                          ) : (
                            <Camera className="h-12 w-12 mx-auto mb-2" />
                          )}
                          <p className="text-sm font-medium">
                            View {item.type}
                          </p>
                        </div>
                      </div>

                      {/* Badges */}
                      <div className="absolute top-3 left-3 flex gap-2">
                        {item.featured && (
                          <Badge className="bg-primary text-primary-foreground">
                            Featured
                          </Badge>
                        )}
                        <Badge
                          className={cn(
                            "text-white",
                            getCategoryColor(item.category),
                          )}
                        >
                          {item.category}
                        </Badge>
                        {item.type === "video" && (
                          <Badge variant="secondary">
                            <Video className="h-3 w-3 mr-1" />
                            Video
                          </Badge>
                        )}
                      </div>

                      {/* Stats */}
                      {showStats && (
                        <div className="absolute bottom-3 right-3 flex gap-3 text-white text-xs">
                          <div className="flex items-center gap-1 bg-black/50 px-2 py-1 rounded">
                            <Heart className="h-3 w-3" />
                            {formatNumber(item.likes || 0)}
                          </div>
                          <div className="flex items-center gap-1 bg-black/50 px-2 py-1 rounded">
                            <Eye className="h-3 w-3" />
                            {formatNumber(item.views || 0)}
                          </div>
                        </div>
                      )}
                    </div>

                    <CardContent className="p-4">
                      <h3 className="font-semibold mb-1 line-clamp-1">
                        {item.title}
                      </h3>
                      {item.description && (
                        <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                          {item.description}
                        </p>
                      )}
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        {item.date && (
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(item.date).toLocaleDateString()}
                          </div>
                        )}
                        {item.location && (
                          <div className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            <span className="truncate">{item.location}</span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </GSAPMusicCard>
              ))}
            </GSAPGallerySection>
          )}

          {/* Load More Button */}
          <GSAPTextSection delay={0.6}>
            <div className="text-center mt-12">
              <Button variant="outline" size="lg" className="px-8">
                Load More
              </Button>
            </div>
          </GSAPTextSection>
        </div>
      </section>

      {/* Lightbox Modal */}
      {lightboxOpen && currentItem && (
        <div
          ref={lightboxRef}
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"
          onClick={(e) => e.target === lightboxRef.current && closeLightbox()}
        >
          {/* Close Button */}
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-4 right-4 z-10 text-white hover:bg-white/20"
            onClick={closeLightbox}
          >
            <X className="h-6 w-6" />
          </Button>

          {/* Navigation */}
          <Button
            variant="ghost"
            size="icon"
            className="absolute left-4 top-1/2 -translate-y-1/2 z-10 text-white hover:bg-white/20"
            onClick={() => navigateLightbox("prev")}
          >
            <ChevronLeft className="h-8 w-8" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="absolute right-4 top-1/2 -translate-y-1/2 z-10 text-white hover:bg-white/20"
            onClick={() => navigateLightbox("next")}
          >
            <ChevronRight className="h-8 w-8" />
          </Button>

          {/* Content */}
          <div className="max-w-4xl max-h-full flex flex-col">
            <div className="flex-1 flex items-center justify-center mb-4">
              {currentItem.type === "video" ? (
                <video
                  controls
                  className="max-w-full max-h-[70vh] object-contain"
                  src={currentItem.src}
                />
              ) : (
                <OptimizedImage
                  src={currentItem.src}
                  alt={currentItem.title || "Gallery image"}
                  width={800}
                  height={600}
                  className="max-w-full max-h-[70vh] object-contain"
                  type="gallery"
                />
              )}
            </div>

            {/* Info Panel */}
            <div className="bg-black/50 backdrop-blur-sm rounded-lg p-6 text-white">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-xl font-bold mb-2">
                    {currentItem.title}
                  </h3>
                  {currentItem.description && (
                    <p className="text-white/80 mb-2">
                      {currentItem.description}
                    </p>
                  )}
                  <div className="flex items-center gap-4 text-sm text-white/60">
                    {currentItem.date && (
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {new Date(currentItem.date).toLocaleDateString()}
                      </div>
                    )}
                    {currentItem.location && (
                      <div className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        {currentItem.location}
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-white hover:bg-white/20"
                  >
                    <Heart className="h-5 w-5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-white hover:bg-white/20"
                  >
                    <Share2 className="h-5 w-5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-white hover:bg-white/20"
                  >
                    <Download className="h-5 w-5" />
                  </Button>
                </div>
              </div>

              {/* Stats */}
              {showStats && (
                <div className="flex gap-6 text-sm">
                  <div className="flex items-center gap-2">
                    <Heart className="h-4 w-4" />
                    <span>{formatNumber(currentItem.likes || 0)} likes</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Eye className="h-4 w-4" />
                    <span>{formatNumber(currentItem.views || 0)} views</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
