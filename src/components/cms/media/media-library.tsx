/**
 * Media Library - Professional Media Management System
 * Full-featured media library with upload, organization, and management
 */

'use client';

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCMS } from '@/contexts/cms-context';
import { 
  Upload, 
  X, 
  Search, 
  Filter, 
  Grid, 
  List,
  Image as ImageIcon,
  Video,
  Music,
  File,
  Trash2,
  Edit2,
  Download,
  Eye
} from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

interface MediaItem {
  id: string;
  name: string;
  type: 'image' | 'video' | 'audio' | 'document';
  size: number;
  url: string;
  thumbnail?: string;
  uploadDate: Date;
  tags: string[];
  metadata?: {
    width?: number;
    height?: number;
    duration?: number;
  };
}

// Mock data for demo
const mockMediaItems: MediaItem[] = [
  {
    id: '1',
    name: 'hero-background.jpg',
    type: 'image',
    size: 2048576,
    url: '/images/hero-bg.jpg',
    thumbnail: '/images/hero-bg.jpg',
    uploadDate: new Date('2024-01-15'),
    tags: ['hero', 'background'],
    metadata: { width: 1920, height: 1080 }
  },
  {
    id: '2',
    name: 'band-photo-1.jpg',
    type: 'image',
    size: 1536000,
    url: '/images/band-1.jpg',
    thumbnail: '/images/band-1.jpg',
    uploadDate: new Date('2024-01-16'),
    tags: ['band', 'photo'],
    metadata: { width: 1200, height: 800 }
  },
  {
    id: '3',
    name: 'concert-video.mp4',
    type: 'video',
    size: 52428800,
    url: '/videos/concert.mp4',
    thumbnail: '/images/video-thumb.jpg',
    uploadDate: new Date('2024-01-17'),
    tags: ['concert', 'video'],
    metadata: { width: 1920, height: 1080, duration: 180 }
  }
];

const typeIcons = {
  image: ImageIcon,
  video: Video,
  audio: Music,
  document: File
};

const typeColors = {
  image: 'bg-green-500/20 text-green-400',
  video: 'bg-blue-500/20 text-blue-400',
  audio: 'bg-purple-500/20 text-purple-400',
  document: 'bg-gray-500/20 text-gray-400'
};

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function MediaLibrary() {
  const { state, actions } = useCMS();
  const [mediaItems, setMediaItems] = useState<MediaItem[]>(mockMediaItems);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    acceptedFiles.forEach((file) => {
      const id = Math.random().toString(36).substr(2, 9);
      actions.updateUploadProgress(id, 0);

      // Simulate upload progress
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 30;
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
          
          // Add completed file to media items
          const newItem: MediaItem = {
            id,
            name: file.name,
            type: file.type.startsWith('image/') ? 'image' 
                 : file.type.startsWith('video/') ? 'video'
                 : file.type.startsWith('audio/') ? 'audio'
                 : 'document',
            size: file.size,
            url: URL.createObjectURL(file),
            uploadDate: new Date(),
            tags: []
          };
          
          setMediaItems(prev => [newItem, ...prev]);
          
          actions.addNotification({
            type: 'success',
            title: 'Upload Complete',
            message: `${file.name} has been uploaded successfully.`
          });
        }
        actions.updateUploadProgress(id, Math.min(progress, 100));
      }, 100);
    });
  }, [actions]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.webp'],
      'video/*': ['.mp4', '.webm', '.ogg'],
      'audio/*': ['.mp3', '.wav', '.ogg'],
      'application/pdf': ['.pdf']
    }
  });

  const filteredItems = mediaItems.filter(item => {
    const matchesSearch = searchQuery === '' || 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesType = selectedType === 'all' || item.type === selectedType;
    
    return matchesSearch && matchesType;
  });

  const toggleItemSelection = (itemId: string) => {
    setSelectedItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const handleSelectItems = () => {
    const selected = mediaItems.filter(item => selectedItems.includes(item.id));
    actions.setSelectedMedia(selected);
    actions.toggleMediaLibrary(false);
    
    actions.addNotification({
      type: 'success',
      title: 'Media Selected',
      message: `${selected.length} item(s) selected for use.`
    });
  };

  return (
    <div className="h-full flex flex-col bg-gray-950">
      {/* Header */}
      <div className="flex-shrink-0 p-6 border-b border-gray-800">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-white">Media Library</h2>
          <Button
            onClick={() => actions.toggleMediaLibrary(false)}
            variant="ghost"
            size="sm"
            className="text-gray-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Search and Filters */}
        <div className="flex items-center space-x-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search media files..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-gray-900 border-gray-700 text-white"
            />
          </div>
          
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-3 py-2 bg-gray-900 border border-gray-700 rounded-md text-white text-sm"
          >
            <option value="all">All Types</option>
            <option value="image">Images</option>
            <option value="video">Videos</option>
            <option value="audio">Audio</option>
            <option value="document">Documents</option>
          </select>

          <div className="flex rounded-md overflow-hidden border border-gray-700">
            <Button
              onClick={() => setViewMode('grid')}
              variant={viewMode === 'grid' ? 'default' : 'ghost'}
              size="sm"
              className="rounded-none"
            >
              <Grid className="w-4 h-4" />
            </Button>
            <Button
              onClick={() => setViewMode('list')}
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              size="sm"
              className="rounded-none"
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Upload Area */}
      <div className="flex-shrink-0 p-6 border-b border-gray-800">
        <motion.div
          {...getRootProps()}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className={`
            relative p-8 border-2 border-dashed rounded-lg cursor-pointer transition-colors
            ${isDragActive 
              ? 'border-orange-500 bg-orange-500/10' 
              : 'border-gray-600 hover:border-gray-500 hover:bg-gray-900/50'
            }
          `}
        >
          <input {...getInputProps()} />
          <div className="text-center">
            <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p className="text-lg font-medium text-white mb-2">
              {isDragActive ? 'Drop files here' : 'Upload Media Files'}
            </p>
            <p className="text-sm text-gray-400">
              Drag and drop files here, or click to browse
            </p>
            <p className="text-xs text-gray-500 mt-2">
              Supports: Images, Videos, Audio, PDFs
            </p>
          </div>
        </motion.div>

        {/* Upload Progress */}
        {Object.entries(state.uploadProgress).length > 0 && (
          <div className="mt-4 space-y-2">
            {Object.entries(state.uploadProgress).map(([id, progress]) => (
              <div key={id} className="bg-gray-900 rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-white">Uploading...</span>
                  <span className="text-sm text-gray-400">{Math.round(progress)}%</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Media Grid/List */}
      <div className="flex-1 overflow-auto p-6">
        {filteredItems.length === 0 ? (
          <div className="text-center py-12">
            <ImageIcon className="w-16 h-16 mx-auto mb-4 text-gray-600" />
            <h3 className="text-lg font-medium text-gray-400 mb-2">No media found</h3>
            <p className="text-gray-500">Upload some files to get started</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {filteredItems.map((item) => {
              const TypeIcon = typeIcons[item.type];
              const isSelected = selectedItems.includes(item.id);
              
              return (
                <motion.div
                  key={item.id}
                  whileHover={{ scale: 1.05 }}
                  onClick={() => toggleItemSelection(item.id)}
                  className={`
                    relative bg-gray-900 rounded-lg overflow-hidden cursor-pointer border-2 transition-all
                    ${isSelected ? 'border-orange-500 ring-2 ring-orange-500/20' : 'border-transparent hover:border-gray-700'}
                  `}
                >
                  {/* Thumbnail */}
                  <div className="aspect-square bg-gray-800 flex items-center justify-center">
                    {item.thumbnail ? (
                      <img
                        src={item.thumbnail}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <TypeIcon className="w-8 h-8 text-gray-500" />
                    )}
                  </div>

                  {/* Info */}
                  <div className="p-3">
                    <h4 className="text-sm font-medium text-white truncate" title={item.name}>
                      {item.name}
                    </h4>
                    <div className="flex items-center justify-between mt-2">
                      <Badge className={`text-xs ${typeColors[item.type]}`}>
                        {item.type}
                      </Badge>
                      <span className="text-xs text-gray-400">
                        {formatFileSize(item.size)}
                      </span>
                    </div>
                  </div>

                  {/* Selection Indicator */}
                  {isSelected && (
                    <div className="absolute top-2 right-2 w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-bold">✓</span>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredItems.map((item) => {
              const TypeIcon = typeIcons[item.type];
              const isSelected = selectedItems.includes(item.id);
              
              return (
                <motion.div
                  key={item.id}
                  whileHover={{ scale: 1.01 }}
                  onClick={() => toggleItemSelection(item.id)}
                  className={`
                    flex items-center p-4 bg-gray-900 rounded-lg cursor-pointer border-2 transition-all
                    ${isSelected ? 'border-orange-500 ring-2 ring-orange-500/20' : 'border-transparent hover:border-gray-700'}
                  `}
                >
                  <div className="w-12 h-12 bg-gray-800 rounded-lg flex items-center justify-center mr-4">
                    {item.thumbnail ? (
                      <img
                        src={item.thumbnail}
                        alt={item.name}
                        className="w-full h-full object-cover rounded-lg"
                      />
                    ) : (
                      <TypeIcon className="w-6 h-6 text-gray-500" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-white truncate">{item.name}</h4>
                    <div className="flex items-center space-x-4 mt-1">
                      <Badge className={`text-xs ${typeColors[item.type]}`}>
                        {item.type}
                      </Badge>
                      <span className="text-sm text-gray-400">
                        {formatFileSize(item.size)}
                      </span>
                      <span className="text-sm text-gray-500">
                        {item.uploadDate.toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Button variant="ghost" size="sm">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Download className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Edit2 className="w-4 h-4" />
                    </Button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      {selectedItems.length > 0 && (
        <div className="flex-shrink-0 p-6 border-t border-gray-800 bg-gray-950">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-400">
              {selectedItems.length} item(s) selected
            </div>
            <div className="flex space-x-3">
              <Button
                variant="ghost"
                onClick={() => setSelectedItems([])}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSelectItems}
                className="bg-orange-500 hover:bg-orange-600 text-white"
              >
                Use Selected
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}