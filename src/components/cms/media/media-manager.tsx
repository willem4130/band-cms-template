'use client';

import React, { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Upload,
  Grid3X3,
  List,
  Search,
  Filter,
  MoreVertical,
  Download,
  Edit,
  Trash2,
  Eye,
  Copy,
  Music,
  Image as ImageIcon,
  Video,
  FileText,
  File,
  FolderOpen,
  Plus,
  X,
  Check,
  Star,
  Clock,
  User,
  Tag
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface MediaFile {
  id: string;
  name: string;
  type: 'image' | 'video' | 'audio' | 'document';
  size: number;
  url: string;
  thumbnail?: string;
  uploadedAt: Date;
  uploadedBy: string;
  tags: string[];
  starred: boolean;
  dimensions?: { width: number; height: number };
  duration?: number; // for audio/video
}

interface MediaFolder {
  id: string;
  name: string;
  itemCount: number;
  createdAt: Date;
}

type ViewMode = 'grid' | 'list';
type FilterType = 'all' | 'image' | 'video' | 'audio' | 'document';

export function MediaManager() {
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [filter, setFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());
  const [isDragging, setIsDragging] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [previewFile, setPreviewFile] = useState<MediaFile | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Mock data
  const folders: MediaFolder[] = [
    { id: '1', name: 'Concert Photos', itemCount: 45, createdAt: new Date('2024-01-15') },
    { id: '2', name: 'Album Artwork', itemCount: 12, createdAt: new Date('2024-01-10') },
    { id: '3', name: 'Music Tracks', itemCount: 23, createdAt: new Date('2024-01-05') },
    { id: '4', name: 'Press Kit', itemCount: 8, createdAt: new Date('2024-01-01') },
  ];

  const files: MediaFile[] = [
    {
      id: '1',
      name: 'concert-stage-lighting.jpg',
      type: 'image',
      size: 2847392,
      url: '/images/hero/neon-voltage-live.png',
      thumbnail: '/images/hero/neon-voltage-live.png',
      uploadedAt: new Date('2024-01-20T14:30:00'),
      uploadedBy: 'Admin',
      tags: ['concert', 'stage', 'lighting'],
      starred: true,
      dimensions: { width: 1920, height: 1080 }
    },
    {
      id: '2',
      name: 'summer-tour-track.mp3',
      type: 'audio',
      size: 5847392,
      url: '/audio/sample.mp3',
      uploadedAt: new Date('2024-01-19T10:15:00'),
      uploadedBy: 'Admin',
      tags: ['music', 'tour', 'summer'],
      starred: false,
      duration: 245
    },
    {
      id: '3',
      name: 'behind-scenes-video.mp4',
      type: 'video',
      size: 15847392,
      url: '/videos/sample.mp4',
      thumbnail: '/images/hero/hero-background-placeholder.png',
      uploadedAt: new Date('2024-01-18T16:45:00'),
      uploadedBy: 'Manager',
      tags: ['video', 'behind-scenes'],
      starred: false,
      dimensions: { width: 1280, height: 720 },
      duration: 180
    },
    {
      id: '4',
      name: 'press-release.pdf',
      type: 'document',
      size: 847392,
      url: '/documents/sample.pdf',
      uploadedAt: new Date('2024-01-17T09:20:00'),
      uploadedBy: 'PR Team',
      tags: ['press', 'document'],
      starred: false
    }
  ];

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'image': return ImageIcon;
      case 'video': return Video;
      case 'audio': return Music;
      case 'document': return FileText;
      default: return File;
    }
  };

  const getFileTypeColor = (type: string) => {
    switch (type) {
      case 'image': return 'var(--neon-blue)';
      case 'video': return 'var(--neon-purple)';
      case 'audio': return 'var(--neon-green)';
      case 'document': return 'var(--neon-yellow)';
      default: return 'var(--text-secondary)';
    }
  };

  const filteredFiles = files.filter(file => {
    const matchesSearch = file.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         file.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesFilter = filter === 'all' || file.type === filter;
    return matchesSearch && matchesFilter;
  });

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDragging(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    console.log('Files dropped:', files);
    // Handle file upload logic here
  }, []);

  const handleFileSelect = (fileId: string) => {
    setSelectedFiles(prev => {
      const newSet = new Set(prev);
      if (newSet.has(fileId)) {
        newSet.delete(fileId);
      } else {
        newSet.add(fileId);
      }
      return newSet;
    });
  };

  const toggleStar = (fileId: string) => {
    // Update file starred status
    console.log('Toggle star for file:', fileId);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Media Library</h1>
          <p className="text-[var(--text-secondary)]">
            Manage your photos, videos, audio files, and documents
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <motion.button
            onClick={() => setShowUploadModal(true)}
            className="btn-primary flex items-center space-x-2"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Plus className="w-4 h-4" />
            <span>Upload Files</span>
          </motion.button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="cms-card">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
          {/* Search and Filter */}
          <div className="flex items-center space-x-4 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)]" />
              <input
                type="text"
                placeholder="Search files and folders..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="cms-input pl-10 pr-4 py-2 w-full"
              />
            </div>
            
            <div className="flex items-center space-x-2">
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as FilterType)}
                className="cms-select"
              >
                <option value="all">All Files</option>
                <option value="image">Images</option>
                <option value="video">Videos</option>
                <option value="audio">Audio</option>
                <option value="document">Documents</option>
              </select>
            </div>
          </div>

          {/* View Mode */}
          <div className="flex items-center space-x-2">
            <div className="glass-panel rounded-lg p-1 flex">
              <button
                onClick={() => setViewMode('grid')}
                className={cn(
                  "p-2 rounded transition-colors",
                  viewMode === 'grid' 
                    ? "bg-[var(--neon-primary)] text-black" 
                    : "hover:bg-white/10"
                )}
              >
                <Grid3X3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={cn(
                  "p-2 rounded transition-colors",
                  viewMode === 'list' 
                    ? "bg-[var(--neon-primary)] text-black" 
                    : "hover:bg-white/10"
                )}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Selected Files Actions */}
        <AnimatePresence>
          {selectedFiles.size > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 pt-4 border-t border-white/10"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm text-[var(--text-secondary)]">
                  {selectedFiles.size} file{selectedFiles.size !== 1 ? 's' : ''} selected
                </span>
                <div className="flex items-center space-x-2">
                  <button className="btn-secondary text-sm px-3 py-1">
                    <Download className="w-4 h-4 mr-1" />
                    Download
                  </button>
                  <button className="btn-secondary text-sm px-3 py-1">
                    <Tag className="w-4 h-4 mr-1" />
                    Add Tags
                  </button>
                  <button className="btn-danger text-sm px-3 py-1">
                    <Trash2 className="w-4 h-4 mr-1" />
                    Delete
                  </button>
                  <button
                    onClick={() => setSelectedFiles(new Set())}
                    className="btn-ghost text-sm px-3 py-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Folders */}
      {folders.length > 0 && (
        <div className="cms-card">
          <h3 className="font-semibold text-[var(--text-primary)] mb-4 flex items-center">
            <FolderOpen className="w-5 h-5 mr-2" />
            Folders
          </h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {folders.map((folder) => (
              <motion.div
                key={folder.id}
                className="glass-card p-4 cursor-pointer group hover:scale-105 transition-transform duration-200"
                whileHover={{ scale: 1.02 }}
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-lg bg-[var(--neon-blue)]/10 border border-[var(--neon-blue)]/20">
                    <FolderOpen className="w-5 h-5 text-[var(--neon-blue)]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-[var(--text-primary)] truncate group-hover:text-[var(--neon-primary)] transition-colors">
                      {folder.name}
                    </h4>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {folder.itemCount} items
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Files Grid/List */}
      <div 
        className={cn(
          "cms-card drop-zone",
          isDragging && "active"
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-[var(--text-primary)]">
            Files ({filteredFiles.length})
          </h3>
          <div className="text-sm text-[var(--text-secondary)]">
            Total size: {formatFileSize(filteredFiles.reduce((sum, file) => sum + file.size, 0))}
          </div>
        </div>

        {/* Drag & Drop Overlay */}
        <AnimatePresence>
          {isDragging && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-4 border-2 border-dashed border-[var(--neon-primary)] rounded-lg bg-[var(--neon-primary)]/5 flex items-center justify-center z-10"
            >
              <div className="text-center">
                <Upload className="w-12 h-12 text-[var(--neon-primary)] mx-auto mb-4 neon-glow" />
                <p className="text-lg font-semibold text-[var(--neon-primary)] mb-2">
                  Drop files here to upload
                </p>
                <p className="text-sm text-[var(--text-secondary)]">
                  Supports images, videos, audio, and documents
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Files Content */}
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {filteredFiles.map((file) => {
              const FileIcon = getFileIcon(file.type);
              const isSelected = selectedFiles.has(file.id);
              
              return (
                <motion.div
                  key={file.id}
                  className={cn(
                    "media-thumbnail group cursor-pointer relative",
                    isSelected && "ring-2 ring-[var(--neon-primary)]"
                  )}
                  onClick={() => handleFileSelect(file.id)}
                  onDoubleClick={() => setPreviewFile(file)}
                  whileHover={{ scale: 1.05 }}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                >
                  {/* Thumbnail/Icon */}
                  <div className="aspect-square bg-[var(--surface-elevated)] rounded-lg overflow-hidden flex items-center justify-center">
                    {file.thumbnail ? (
                      <img
                        src={file.thumbnail}
                        alt={file.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <FileIcon 
                        className="w-8 h-8"
                        style={{ color: getFileTypeColor(file.type) }}
                      />
                    )}
                  </div>

                  {/* File Info */}
                  <div className="mt-2 space-y-1">
                    <h4 className="text-xs font-medium text-[var(--text-primary)] truncate">
                      {file.name}
                    </h4>
                    <p className="text-xs text-[var(--text-tertiary)]">
                      {formatFileSize(file.size)}
                    </p>
                  </div>

                  {/* Selection Checkbox */}
                  <div className={cn(
                    "absolute top-2 left-2 w-5 h-5 rounded border-2 flex items-center justify-center transition-all",
                    isSelected 
                      ? "bg-[var(--neon-primary)] border-[var(--neon-primary)]" 
                      : "bg-black/50 border-white/30 group-hover:border-white/60"
                  )}>
                    {isSelected && <Check className="w-3 h-3 text-black" />}
                  </div>

                  {/* Star Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleStar(file.id);
                    }}
                    className={cn(
                      "absolute top-2 right-2 p-1 rounded transition-all",
                      file.starred 
                        ? "text-[var(--neon-yellow)] neon-glow" 
                        : "text-white/30 hover:text-[var(--neon-yellow)]"
                    )}
                  >
                    <Star className="w-4 h-4" fill={file.starred ? 'currentColor' : 'none'} />
                  </button>

                  {/* Duration Badge */}
                  {file.duration && (
                    <div className="absolute bottom-2 right-2 px-1.5 py-0.5 bg-black/70 rounded text-xs text-white">
                      {formatDuration(file.duration)}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredFiles.map((file) => {
              const FileIcon = getFileIcon(file.type);
              const isSelected = selectedFiles.has(file.id);
              
              return (
                <motion.div
                  key={file.id}
                  className={cn(
                    "flex items-center space-x-4 p-3 rounded-lg hover:bg-white/2 transition-colors cursor-pointer",
                    isSelected && "bg-[var(--neon-primary)]/10 border border-[var(--neon-primary)]/20"
                  )}
                  onClick={() => handleFileSelect(file.id)}
                  onDoubleClick={() => setPreviewFile(file)}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  {/* Selection */}
                  <div className={cn(
                    "w-5 h-5 rounded border-2 flex items-center justify-center transition-all",
                    isSelected 
                      ? "bg-[var(--neon-primary)] border-[var(--neon-primary)]" 
                      : "border-white/30"
                  )}>
                    {isSelected && <Check className="w-3 h-3 text-black" />}
                  </div>

                  {/* Icon */}
                  <div className="flex-shrink-0">
                    <FileIcon 
                      className="w-6 h-6"
                      style={{ color: getFileTypeColor(file.type) }}
                    />
                  </div>

                  {/* File Info */}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-[var(--text-primary)] truncate">
                      {file.name}
                    </h4>
                    <div className="flex items-center space-x-4 text-xs text-[var(--text-secondary)] mt-1">
                      <span>{formatFileSize(file.size)}</span>
                      {file.dimensions && (
                        <span>{file.dimensions.width} × {file.dimensions.height}</span>
                      )}
                      {file.duration && (
                        <span>{formatDuration(file.duration)}</span>
                      )}
                      <span>by {file.uploadedBy}</span>
                      <span>{file.uploadedAt.toLocaleDateString()}</span>
                    </div>
                  </div>

                  {/* Tags */}
                  <div className="flex items-center space-x-1">
                    {file.tags.slice(0, 2).map((tag) => (
                      <span
                        key={tag}
                        className="text-xs px-2 py-1 bg-white/10 rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                    {file.tags.length > 2 && (
                      <span className="text-xs text-[var(--text-tertiary)]">
                        +{file.tags.length - 2}
                      </span>
                    )}
                  </div>

                  {/* Star */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleStar(file.id);
                    }}
                    className={cn(
                      "p-1 rounded transition-all",
                      file.starred 
                        ? "text-[var(--neon-yellow)] neon-glow" 
                        : "text-white/30 hover:text-[var(--neon-yellow)]"
                    )}
                  >
                    <Star className="w-4 h-4" fill={file.starred ? 'currentColor' : 'none'} />
                  </button>

                  {/* Actions */}
                  <div className="relative">
                    <button className="p-1 rounded hover:bg-white/10">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Empty State */}
        {filteredFiles.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <ImageIcon className="w-16 h-16 text-[var(--text-tertiary)] mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">
              No files found
            </h3>
            <p className="text-[var(--text-secondary)] mb-4">
              {searchQuery || filter !== 'all' 
                ? 'Try adjusting your search or filter criteria'
                : 'Upload your first files to get started'
              }
            </p>
            <button
              onClick={() => setShowUploadModal(true)}
              className="btn-primary"
            >
              Upload Files
            </button>
          </motion.div>
        )}
      </div>

      {/* Upload Modal Placeholder */}
      <AnimatePresence>
        {showUploadModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="cms-modal-overlay"
            onClick={() => setShowUploadModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="cms-modal max-w-lg"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                  Upload Files
                </h3>
                <button
                  onClick={() => setShowUploadModal(false)}
                  className="p-1 rounded hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="text-center py-8 border-2 border-dashed border-white/20 rounded-lg">
                <Upload className="w-12 h-12 text-[var(--text-tertiary)] mx-auto mb-4" />
                <p className="text-[var(--text-secondary)] mb-4">
                  Drag and drop files here, or click to select
                </p>
                <button className="btn-primary">
                  Choose Files
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* File Preview Modal Placeholder */}
      <AnimatePresence>
        {previewFile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="cms-modal-overlay"
            onClick={() => setPreviewFile(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="cms-modal max-w-4xl w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                  {previewFile.name}
                </h3>
                <button
                  onClick={() => setPreviewFile(null)}
                  className="p-1 rounded hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="aspect-video bg-[var(--surface-elevated)] rounded-lg flex items-center justify-center">
                <p className="text-[var(--text-secondary)]">
                  File preview would be implemented here
                </p>
              </div>
              
              <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <strong className="text-[var(--text-primary)]">Size:</strong> {formatFileSize(previewFile.size)}
                </div>
                <div>
                  <strong className="text-[var(--text-primary)]">Type:</strong> {previewFile.type}
                </div>
                <div>
                  <strong className="text-[var(--text-primary)]">Uploaded:</strong> {previewFile.uploadedAt.toLocaleDateString()}
                </div>
                <div>
                  <strong className="text-[var(--text-primary)]">By:</strong> {previewFile.uploadedBy}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}