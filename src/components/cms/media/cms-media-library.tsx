/**
 * CMS Media Library Component
 * WordPress-style media management with drag & drop upload
 */

"use client";

import React, { useState, useCallback, useEffect } from "react";
import { useMediaApi } from "@/hooks/use-media-api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Upload,
  Search,
  Grid,
  List,
  Image,
  Video,
  Music,
  File,
  Trash2,
  Download,
  Edit,
  X,
  HardDrive,
  MoreVertical,
} from "lucide-react";
import { useDropzone } from "react-dropzone";
import type { MediaItem } from "@/contexts/media-context";

export function CMSMediaLibrary() {
  const {
    mediaItems,
    selectedMedia,
    loadMedia,
    deleteMedia,
    setSelectedMedia,
    clearSelectedMedia,
  } = useMediaApi();

  const [viewMode, setLocalViewMode] = useState<"grid" | "list">("grid");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState<
    "all" | "image" | "video" | "audio"
  >("all");
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MediaItem | null>(null);

  // Load media on component mount
  useEffect(() => {
    loadMedia();
  }, [loadMedia]);

  // Filter media based on search and type
  const filteredMedia = mediaItems.filter((item) => {
    const matchesSearch =
      item.filename.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.originalName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.alt?.toLowerCase().includes(searchTerm.toLowerCase());
    const itemType = item.mimeType.startsWith("image/")
      ? "image"
      : item.mimeType.startsWith("video/")
        ? "video"
        : item.mimeType.startsWith("audio/")
          ? "audio"
          : "other";
    const matchesType = selectedType === "all" || itemType === selectedType;
    return matchesSearch && matchesType;
  });

  const getMediaStats = () => {
    const total = mediaItems.length;
    const images = mediaItems.filter((item) =>
      item.mimeType.startsWith("image/"),
    ).length;
    const videos = mediaItems.filter((item) =>
      item.mimeType.startsWith("video/"),
    ).length;
    const audio = mediaItems.filter((item) =>
      item.mimeType.startsWith("audio/"),
    ).length;
    const totalSize = mediaItems.reduce((acc, item) => acc + item.size, 0);

    return { total, images, videos, audio, totalSize };
  };

  const stats = getMediaStats();

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const handleSelect = (item: MediaItem, multi = false) => {
    if (multi) {
      const isSelected = selectedMedia.some((m) => m.id === item.id);
      if (isSelected) {
        setSelectedMedia(selectedMedia.filter((m) => m.id !== item.id));
      } else {
        setSelectedMedia([...selectedMedia, item]);
      }
    } else {
      setSelectedMedia([item]);
      setSelectedItem(item);
    }
  };

  const handleDelete = async (items: MediaItem[]) => {
    if (
      confirm(`Delete ${items.length} file(s)? This action cannot be undone.`)
    ) {
      await deleteMedia(items.map((item) => item.id));
      setSelectedItem(null);
      clearSelectedMedia();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Media Library
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage your images, videos, and audio files
          </p>
        </div>
        <Button onClick={() => setShowUploadModal(true)}>
          <Upload className="w-4 h-4 mr-2" />
          Upload Files
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <File className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Total Files
                </p>
                <p className="text-xl font-semibold text-gray-900 dark:text-white">
                  {stats.total}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                {/* eslint-disable-next-line jsx-a11y/alt-text */}
                <Image
                  className="w-5 h-5 text-green-600 dark:text-green-400"
                  aria-hidden="true"
                />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Images
                </p>
                <p className="text-xl font-semibold text-gray-900 dark:text-white">
                  {stats.images}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                <Video className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Videos
                </p>
                <p className="text-xl font-semibold text-gray-900 dark:text-white">
                  {stats.videos}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-orange-100 dark:bg-orange-900 rounded-lg">
                <HardDrive className="w-5 h-5 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Storage Used
                </p>
                <p className="text-xl font-semibold text-gray-900 dark:text-white">
                  {formatFileSize(stats.totalSize)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-4 sm:space-y-0 sm:space-x-4">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search media files..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-64"
            />
          </div>

          <Tabs
            value={selectedType}
            onValueChange={(value) =>
              setSelectedType(value as "all" | "image" | "video" | "audio")
            }
          >
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="image">Images</TabsTrigger>
              <TabsTrigger value="video">Videos</TabsTrigger>
              <TabsTrigger value="audio">Audio</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="flex items-center space-x-2">
          {selectedMedia.length > 0 && (
            <div className="flex items-center space-x-2">
              <Badge variant="secondary">{selectedMedia.length} selected</Badge>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => handleDelete(selectedMedia)}
              >
                <Trash2 className="w-4 h-4 mr-1" />
                Delete
              </Button>
            </div>
          )}

          <div className="flex items-center border rounded-lg">
            <Button
              variant={viewMode === "grid" ? "default" : "ghost"}
              size="sm"
              onClick={() => setLocalViewMode("grid")}
              className="rounded-r-none"
            >
              <Grid className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "ghost"}
              size="sm"
              onClick={() => setLocalViewMode("list")}
              className="rounded-l-none"
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Media Grid/List */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          {filteredMedia.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  No media files found
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  {searchTerm || selectedType !== "all"
                    ? "Try adjusting your search or filters"
                    : "Upload your first media file to get started"}
                </p>
                <Button onClick={() => setShowUploadModal(true)}>
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Files
                </Button>
              </CardContent>
            </Card>
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredMedia.map((item) => (
                <MediaGridItem
                  key={item.id}
                  item={item}
                  isSelected={selectedMedia.some((m) => m.id === item.id)}
                  onSelect={handleSelect}
                />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-0">
                <div className="space-y-0">
                  {filteredMedia.map((item, index) => (
                    <MediaListItem
                      key={item.id}
                      item={item}
                      isSelected={selectedMedia.some((m) => m.id === item.id)}
                      onSelect={handleSelect}
                      isLast={index === filteredMedia.length - 1}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Media Details Sidebar */}
        <div className="lg:col-span-1">
          {selectedItem ? (
            <MediaDetailsPanel
              item={selectedItem}
              onClose={() => setSelectedItem(null)}
              onDelete={() => handleDelete([selectedItem])}
            />
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Media Details</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  Select a media file to view its details and edit information.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <MediaUploadModal onClose={() => setShowUploadModal(false)} />
      )}
    </div>
  );
}

function MediaGridItem({
  item,
  isSelected,
  onSelect,
}: {
  item: MediaItem;
  isSelected: boolean;
  onSelect: (item: MediaItem, multi?: boolean) => void;
}) {
  const getIcon = () => {
    if (item.mimeType.startsWith("image/")) return Image;
    if (item.mimeType.startsWith("video/")) return Video;
    if (item.mimeType.startsWith("audio/")) return Music;
    return File;
  };

  const Icon = getIcon();

  return (
    <Card
      className={`cursor-pointer transition-all hover:shadow-md ${
        isSelected ? "ring-2 ring-blue-500" : ""
      }`}
      onClick={() => onSelect(item)}
    >
      <CardContent className="p-0">
        <div className="aspect-square bg-gray-100 dark:bg-gray-800 rounded-t-lg flex items-center justify-center relative overflow-hidden">
          {item.mimeType.startsWith("image/") ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.url}
              alt={item.alt || item.originalName || ""}
              className="w-full h-full object-cover"
            />
          ) : (
            <Icon className="w-12 h-12 text-gray-400" />
          )}

          {/* Selection overlay */}
          {isSelected && (
            <div className="absolute inset-0 bg-blue-500 bg-opacity-20 flex items-center justify-center">
              <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs">✓</span>
              </div>
            </div>
          )}
        </div>

        <div className="p-3">
          <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
            {item.originalName}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {item.mimeType.split("/")[0].toUpperCase()} •{" "}
            {(item.size / 1024).toFixed(1)} KB
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function MediaListItem({
  item,
  isSelected,
  onSelect,
  isLast,
}: {
  item: MediaItem;
  isSelected: boolean;
  onSelect: (item: MediaItem, multi?: boolean) => void;
  isLast: boolean;
}) {
  const getIcon = () => {
    if (item.mimeType.startsWith("image/")) return Image;
    if (item.mimeType.startsWith("video/")) return Video;
    if (item.mimeType.startsWith("audio/")) return Music;
    return File;
  };

  const Icon = getIcon();

  return (
    <div
      className={`flex items-center space-x-4 p-4 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer ${
        !isLast ? "border-b border-gray-200 dark:border-gray-700" : ""
      } ${isSelected ? "bg-blue-50 dark:bg-blue-900/20" : ""}`}
      onClick={() => onSelect(item)}
    >
      <div className="flex-shrink-0">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => onSelect(item, true)}
          className="rounded"
          onClick={(e) => e.stopPropagation()}
        />
      </div>

      <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center overflow-hidden">
        {item.mimeType.startsWith("image/") ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.url}
            alt={item.alt || item.originalName || ""}
            className="w-full h-full object-cover"
          />
        ) : (
          <Icon className="w-6 h-6 text-gray-400" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
          {item.originalName}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          {item.mimeType.split("/")[0].toUpperCase()} •{" "}
          {(item.size / 1024).toFixed(1)} KB •{" "}
          {item.createdAt.toLocaleDateString()}
        </p>
      </div>

      <div className="flex-shrink-0">
        <Button variant="ghost" size="sm">
          <MoreVertical className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}

function MediaDetailsPanel({
  item,
  onClose,
  onDelete,
}: {
  item: MediaItem;
  onClose: () => void;
  onDelete: () => void;
}) {
  const [alt, setAlt] = useState(item.alt || "");
  const [caption, setCaption] = useState("");

  const getIcon = () => {
    if (item.mimeType.startsWith("image/")) return Image;
    if (item.mimeType.startsWith("video/")) return Video;
    if (item.mimeType.startsWith("audio/")) return Music;
    return File;
  };

  const Icon = getIcon();

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Media Details</CardTitle>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Preview */}
        <div className="aspect-square bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center overflow-hidden">
          {item.mimeType.startsWith("image/") ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.url}
              alt={item.alt || item.originalName || ""}
              className="w-full h-full object-cover"
            />
          ) : (
            <Icon className="w-16 h-16 text-gray-400" />
          )}
        </div>

        {/* File Info */}
        <div className="space-y-2 text-sm">
          <div>
            <span className="font-medium text-gray-700 dark:text-gray-300">
              Filename:
            </span>
            <p className="text-gray-600 dark:text-gray-400">
              {item.originalName}
            </p>
          </div>
          <div>
            <span className="font-medium text-gray-700 dark:text-gray-300">
              Type:
            </span>
            <p className="text-gray-600 dark:text-gray-400">
              {item.mimeType.split("/")[0].toUpperCase()}
            </p>
          </div>
          <div>
            <span className="font-medium text-gray-700 dark:text-gray-300">
              Size:
            </span>
            <p className="text-gray-600 dark:text-gray-400">
              {(item.size / 1024).toFixed(1)} KB
            </p>
          </div>
          <div>
            <span className="font-medium text-gray-700 dark:text-gray-300">
              Uploaded:
            </span>
            <p className="text-gray-600 dark:text-gray-400">
              {item.createdAt.toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Editable Fields */}
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Alt Text
            </label>
            <Input
              value={alt}
              onChange={(e) => setAlt(e.target.value)}
              placeholder="Describe this image..."
              className="mt-1"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Caption
            </label>
            <Input
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Add a caption..."
              className="mt-1"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex space-x-2">
          <Button variant="outline" size="sm" className="flex-1">
            <Download className="w-4 h-4 mr-1" />
            Download
          </Button>
          <Button variant="outline" size="sm" className="flex-1">
            <Edit className="w-4 h-4 mr-1" />
            Edit
          </Button>
        </div>

        <Button
          variant="destructive"
          size="sm"
          className="w-full"
          onClick={onDelete}
        >
          <Trash2 className="w-4 h-4 mr-1" />
          Delete File
        </Button>
      </CardContent>
    </Card>
  );
}

function MediaUploadModal({ onClose }: { onClose: () => void }) {
  const { uploadFiles } = useMediaApi();
  const [uploading, setUploading] = useState(false);

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      setUploading(true);
      try {
        await uploadFiles(acceptedFiles);
        onClose();
      } catch (error) {
        console.error("Upload failed:", error);
      } finally {
        setUploading(false);
      }
    },
    [uploadFiles, onClose],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".jpeg", ".jpg", ".png", ".gif", ".webp"],
      "video/*": [".mp4", ".mov", ".avi", ".mkv"],
      "audio/*": [".mp3", ".wav", ".ogg", ".m4a"],
    },
    multiple: true,
  });

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Upload Media Files
            </h2>
            <Button variant="ghost" onClick={onClose} disabled={uploading}>
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        <div className="p-6">
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors ${
              isDragActive
                ? "border-blue-400 bg-blue-50 dark:bg-blue-900/20"
                : "border-gray-300 dark:border-gray-600 hover:border-gray-400"
            } ${uploading ? "pointer-events-none opacity-50" : ""}`}
          >
            <input {...getInputProps()} />
            {uploading ? (
              <div className="space-y-4">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-gray-600 dark:text-gray-400">
                  Uploading files...
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <Upload className="w-12 h-12 text-gray-400 mx-auto" />
                <div>
                  <p className="text-lg font-medium text-gray-900 dark:text-white">
                    {isDragActive
                      ? "Drop files here"
                      : "Drag & drop files here"}
                  </p>
                  <p className="text-gray-600 dark:text-gray-400">
                    or click to select files
                  </p>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Supports: Images (JPEG, PNG, GIF, WebP), Videos (MP4, MOV),
                  Audio (MP3, WAV)
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
