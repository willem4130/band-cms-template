/**
 * Media Library - Professional Media Management System
 * Full-featured media library with upload, organization, and management
 */

'use client';

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCMS } from '@/contexts/cms-provider';
import { MediaItem } from '@/contexts/media-context';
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
  Eye,
  FolderPlus,
  Folder,
  Star,
  Copy,
  Move,
  MoreHorizontal,
  Tag,
  Clock,
  CheckSquare,
  Square
} from 'lucide-react';
import { ImageEditor } from './image-editor';
import { useDropzone } from 'react-dropzone';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';


interface MediaFolder {
  id: string;
  name: string;
  parentId?: string;
  itemCount: number;
  createdAt: Date;
}

// Mock data for demo
const mockFolders: MediaFolder[] = [
  { id: 'hero', name: 'Hero Images', itemCount: 3, createdAt: new Date('2024-01-10') },
  { id: 'band', name: 'Band Photos', itemCount: 5, createdAt: new Date('2024-01-11') },
  { id: 'concerts', name: 'Concert Media', itemCount: 8, createdAt: new Date('2024-01-12') },
  { id: 'albums', name: 'Album Artwork', itemCount: 4, createdAt: new Date('2024-01-13') }
];

const mockMediaItems: MediaItem[] = [
  {
    id: '1',
    filename: 'hero-background.jpg',
    originalName: 'hero-background.jpg',
    mimeType: 'image/jpeg',
    size: 2048576,
    url: '/images/hero-bg.jpg',
    thumbnailUrl: '/images/hero-bg.jpg',
    createdAt: new Date('2024-01-15'),
    tags: ['hero', 'background'],
    alt: 'Hero background image',
    name: 'hero-background.jpg',
    type: 'image' as const,
    thumbnail: '/images/hero-bg.jpg',
    uploadDate: new Date('2024-01-15'),
    folder: 'hero',
    isFavorite: true,
    metadata: { width: 1920, height: 1080, alt: 'Hero background image', description: 'Main hero section background' }
  },
  {
    id: '2',
    filename: 'band-photo-1.jpg',
    originalName: 'band-photo-1.jpg',
    mimeType: 'image/jpeg',
    size: 1536000,
    url: '/images/band-1.jpg',
    thumbnailUrl: '/images/band-1.jpg',
    createdAt: new Date('2024-01-16'),
    tags: ['band', 'photo', 'promo'],
    alt: 'Band promotional photo',
    name: 'band-photo-1.jpg',
    type: 'image' as const,
    thumbnail: '/images/band-1.jpg',
    uploadDate: new Date('2024-01-16'),
    folder: 'band',
    metadata: { width: 1200, height: 800, alt: 'Band promotional photo', description: 'Professional band photo for press kit' }
  },
  {
    id: '3',
    filename: 'concert-video.mp4',
    originalName: 'concert-video.mp4',
    mimeType: 'video/mp4',
    size: 52428800,
    url: '/videos/concert.mp4',
    thumbnailUrl: '/images/video-thumb.jpg',
    createdAt: new Date('2024-01-17'),
    tags: ['concert', 'video', 'live'],
    alt: 'Live concert performance highlight reel',
    name: 'concert-video.mp4',
    type: 'video' as const,
    thumbnail: '/images/video-thumb.jpg',
    uploadDate: new Date('2024-01-17'),
    folder: 'concerts',
    isFavorite: true,
    metadata: { width: 1920, height: 1080, duration: 180, description: 'Live concert performance highlight reel' }
  },
  {
    id: '4',
    filename: 'album-cover.jpg',
    originalName: 'album-cover.jpg',
    mimeType: 'image/jpeg',
    size: 1024000,
    url: '/images/album-cover.jpg',
    thumbnailUrl: '/images/album-cover.jpg',
    createdAt: new Date('2024-01-18'),
    tags: ['album', 'artwork', 'cover'],
    alt: 'Album cover artwork',
    name: 'album-cover.jpg',
    type: 'image' as const,
    thumbnail: '/images/album-cover.jpg',
    uploadDate: new Date('2024-01-18'),
    folder: 'albums',
    metadata: { width: 3000, height: 3000, alt: 'Album cover artwork', description: 'Latest album cover design' }
  },
  {
    id: '5',
    filename: 'backstage-audio.mp3',
    originalName: 'backstage-audio.mp3',
    mimeType: 'audio/mpeg',
    size: 8388608,
    url: '/audio/backstage.mp3',
    createdAt: new Date('2024-01-19'),
    tags: ['audio', 'backstage', 'interview'],
    alt: 'Backstage interview audio clip',
    name: 'backstage-audio.mp3',
    type: 'audio' as const,
    uploadDate: new Date('2024-01-19'),
    folder: 'concerts',
    metadata: { duration: 300, description: 'Backstage interview audio clip' }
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
  const [folders, setFolders] = useState<MediaFolder[]>(mockFolders);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [currentFolder, setCurrentFolder] = useState<string | null>(null);
  const [showFavorites, setShowFavorites] = useState(false);
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'size' | 'type'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectAll, setSelectAll] = useState(false);
  const [editingImage, setEditingImage] = useState<MediaItem | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    acceptedFiles.forEach((file) => {
      const id = crypto.randomUUID();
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
            filename: file.name,
            originalName: file.name,
            mimeType: file.type,
            size: file.size,
            url: URL.createObjectURL(file),
            createdAt: new Date(),
            tags: [],
            name: file.name,
            type: file.type.startsWith('image/') ? 'image' 
                 : file.type.startsWith('video/') ? 'video'
                 : file.type.startsWith('audio/') ? 'audio'
                 : 'document',
            uploadDate: new Date()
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

  const filteredItems = mediaItems
    .filter(item => {
      const matchesSearch = searchQuery === '' || 
        (item.name || item.filename || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.tags || []).some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (item.metadata?.description && item.metadata.description.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchesType = selectedType === 'all' || item.type === selectedType;
      const matchesFolder = currentFolder === null || item.folder === currentFolder;
      const matchesFavorites = !showFavorites || item.isFavorite;
      
      return matchesSearch && matchesType && matchesFolder && matchesFavorites;
    })
    .sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'name':
          comparison = (a.name || a.filename).localeCompare(b.name || b.filename);
          break;
        case 'date':
          comparison = (a.uploadDate || a.createdAt).getTime() - (b.uploadDate || b.createdAt).getTime();
          break;
        case 'size':
          comparison = a.size - b.size;
          break;
        case 'type':
          comparison = (a.type || 'document').localeCompare(b.type || 'document');
          break;
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });

  const toggleItemSelection = (itemId: string) => {
    setSelectedItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedItems([]);
      setSelectAll(false);
    } else {
      setSelectedItems(filteredItems.map(item => item.id));
      setSelectAll(true);
    }
  };

  const toggleFavorite = (itemId: string) => {
    setMediaItems(prev => 
      prev.map(item => 
        item.id === itemId 
          ? { ...item, isFavorite: !item.isFavorite }
          : item
      )
    );
  };

  const deleteSelectedItems = () => {
    setMediaItems(prev => prev.filter(item => !selectedItems.includes(item.id)));
    setSelectedItems([]);
    setSelectAll(false);
    
    actions.addNotification({
      type: 'success',
      title: 'Items Deleted',
      message: `${selectedItems.length} item(s) deleted successfully.`
    });
  };

  const moveToFolder = (folderId: string) => {
    setMediaItems(prev => 
      prev.map(item => 
        selectedItems.includes(item.id)
          ? { ...item, folder: folderId }
          : item
      )
    );
    setSelectedItems([]);
    setSelectAll(false);
    
    actions.addNotification({
      type: 'success',
      title: 'Items Moved',
      message: `${selectedItems.length} item(s) moved to folder.`
    });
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

  const handleEditImage = (item: MediaItem) => {
    if (item.type === 'image') {
      setEditingImage(item);
    }
  };

  const handleSaveEditedImage = (editedImageUrl: string, metadata: any) => {
    if (!editingImage) return;

    const updatedItem: MediaItem = {
      ...editingImage,
      url: editedImageUrl,
      thumbnail: editedImageUrl,
      metadata: {
        ...editingImage.metadata,
        ...metadata,
      }
    };

    setMediaItems(prev => 
      prev.map(item => 
        item.id === editingImage.id ? updatedItem : item
      )
    );

    setEditingImage(null);
    
    actions.addNotification({
      type: 'success',
      title: 'Image Updated',
      message: 'Image has been edited and saved successfully.'
    });
  };

  return (
    <div className="h-full flex flex-col bg-gray-950">
      {/* Header */}
      <div className="flex-shrink-0 p-6 border-b border-gray-800" data-testid="media-library">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4">
            <h2 className="text-2xl font-bold text-white">Media Library</h2>
            {currentFolder && (
              <div className="flex items-center text-sm text-gray-400">
                <Button
                  onClick={() => setCurrentFolder(null)}
                  variant="ghost"
                  size="sm"
                  className="text-orange-400 hover:text-orange-300 p-0 h-auto"
                >
                  All Media
                </Button>
                <span className="mx-2">/</span>
                <span>{folders.find(f => f.id === currentFolder)?.name}</span>
              </div>
            )}
          </div>
          <Button
            onClick={() => actions.toggleMediaLibrary(false)}
            variant="ghost"
            size="sm"
            className="text-gray-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Navigation Bar */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Button
              onClick={() => setCurrentFolder(null)}
              variant={currentFolder === null ? 'default' : 'ghost'}
              size="sm"
              className="text-sm"
            >
              <Folder className="w-4 h-4 mr-2" />
              All Media
            </Button>
            <Button
              onClick={() => setShowFavorites(!showFavorites)}
              variant={showFavorites ? 'default' : 'ghost'}
              size="sm"
              className="text-sm"
            >
              <Star className="w-4 h-4 mr-2" />
              Favorites
            </Button>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              onClick={handleSelectAll}
              variant="ghost"
              size="sm"
              className="text-sm"
              data-testid="select-all"
            >
              {selectAll ? <CheckSquare className="w-4 h-4 mr-2" /> : <Square className="w-4 h-4 mr-2" />}
              Select All
            </Button>
            
            {selectedItems.length > 0 && (
              <>
                <Button
                  onClick={deleteSelectedItems}
                  variant="ghost"
                  size="sm"
                  className="text-red-400 hover:text-red-300"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete ({selectedItems.length})
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-sm"
                >
                  <Move className="w-4 h-4 mr-2" />
                  Move
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex items-center space-x-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search media files, tags, or descriptions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-gray-900 border-gray-700 text-white"
              data-testid="media-search"
            />
          </div>
          
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-3 py-2 bg-gray-900 border border-gray-700 rounded-md text-white text-sm"
            data-testid="media-filter"
          >
            <option value="all">All Types</option>
            <option value="image" data-testid="filter-images">Images</option>
            <option value="video">Videos</option>
            <option value="audio">Audio</option>
            <option value="document">Documents</option>
          </select>

          <select
            value={`${sortBy}-${sortOrder}`}
            onChange={(e) => {
              const [sort, order] = e.target.value.split('-');
              setSortBy(sort as any);
              setSortOrder(order as any);
            }}
            className="px-3 py-2 bg-gray-900 border border-gray-700 rounded-md text-white text-sm"
          >
            <option value="date-desc">Newest First</option>
            <option value="date-asc">Oldest First</option>
            <option value="name-asc">Name A-Z</option>
            <option value="name-desc">Name Z-A</option>
            <option value="size-desc">Largest First</option>
            <option value="size-asc">Smallest First</option>
            <option value="type-asc">Type A-Z</option>
          </select>

          <div className="flex rounded-md overflow-hidden border border-gray-700">
            <Button
              onClick={() => setViewMode('grid')}
              variant={viewMode === 'grid' ? 'default' : 'ghost'}
              size="sm"
              className="rounded-none"
              data-testid="view-mode-grid"
            >
              <Grid className="w-4 h-4" />
            </Button>
            <Button
              onClick={() => setViewMode('list')}
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              size="sm"
              className="rounded-none"
              data-testid="view-mode-list"
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Folder Navigation */}
        {!currentFolder && (
          <div className="mt-4">
            <h3 className="text-sm font-medium text-gray-400 mb-2">Folders</h3>
            <div className="flex flex-wrap gap-2">
              {folders.map((folder) => (
                <Button
                  key={folder.id}
                  onClick={() => setCurrentFolder(folder.id)}
                  variant="ghost"
                  size="sm"
                  className="text-sm bg-gray-800 hover:bg-gray-700 border border-gray-700"
                >
                  <Folder className="w-4 h-4 mr-2" />
                  {folder.name}
                  <Badge variant="secondary" className="ml-2 text-xs">
                    {folder.itemCount}
                  </Badge>
                </Button>
              ))}
              <Button
                variant="ghost"
                size="sm"
                className="text-sm bg-gray-800 hover:bg-gray-700 border border-gray-700 border-dashed text-gray-400"
              >
                <FolderPlus className="w-4 h-4 mr-2" />
                New Folder
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Upload Area */}
      <div className="flex-shrink-0 p-6 border-b border-gray-800">
        <div
          {...getRootProps()}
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
        </div>

        {/* Upload Progress */}
        {Object.entries(state.uploadProgress).length > 0 && (
          <div className="mt-4 space-y-2">
            {Object.entries(state.uploadProgress).map(([id, progressData]) => (
              <div key={id} className="bg-gray-900 rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-white">Uploading...</span>
                  <span className="text-sm text-gray-400">{Math.round(progressData.progress)}%</span>
                </div>
                <Progress value={progressData.progress} className="h-2" />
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
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4" data-testid="media-grid">
            {filteredItems.map((item) => {
              const TypeIcon = typeIcons[item.type || 'document'];
              const isSelected = selectedItems.includes(item.id);
              
              return (
                <motion.div
                  key={item.id}
                  whileHover={{ scale: 1.05 }}
                  onClick={() => toggleItemSelection(item.id)}
                  className={`
                    relative bg-gray-900 rounded-lg overflow-hidden cursor-pointer border-2 transition-all group
                    ${isSelected ? 'border-orange-500 ring-2 ring-orange-500/20' : 'border-transparent hover:border-gray-700'}
                  `}
                  data-testid={`media-item-${item.id}`}
                >
                  {/* Thumbnail */}
                  <div className="aspect-square bg-gray-800 flex items-center justify-center relative">
                    {item.thumbnail ? (
                      <img
                        src={item.thumbnail}
                        alt={item.metadata?.alt || item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <TypeIcon className="w-8 h-8 text-gray-500" />
                    )}
                    
                    {/* Overlay Actions */}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-2">
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (item.type === 'image') {
                            handleEditImage(item);
                          }
                        }}
                        variant="ghost"
                        size="sm"
                        className="text-white hover:text-orange-400"
                        title={item.type === 'image' ? 'Edit Image' : 'Preview'}
                      >
                        {item.type === 'image' ? <Edit2 className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </Button>
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(item.id);
                        }}
                        variant="ghost"
                        size="sm"
                        className={`${item.isFavorite ? 'text-yellow-400' : 'text-white'} hover:text-yellow-400`}
                      >
                        <Star className={`w-4 h-4 ${item.isFavorite ? 'fill-current' : ''}`} />
                      </Button>
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          // Download functionality
                        }}
                        variant="ghost"
                        size="sm"
                        className="text-white hover:text-orange-400"
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>

                    {/* Video Duration */}
                    {item.type === 'video' && item.metadata?.duration && (
                      <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                        {Math.floor(item.metadata.duration / 60)}:{(item.metadata.duration % 60).toString().padStart(2, '0')}
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="p-3">
                    <h4 className="text-sm font-medium text-white truncate" title={item.name}>
                      {item.name}
                    </h4>
                    <div className="flex items-center justify-between mt-2">
                      <Badge className={`text-xs ${item.type ? typeColors[item.type] : typeColors.document}`}>
                        {item.type || 'document'}
                      </Badge>
                      <span className="text-xs text-gray-400">
                        {formatFileSize(item.size)}
                      </span>
                    </div>
                    
                    {/* Tags */}
                    {item.tags && item.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {item.tags.slice(0, 2).map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs px-1 py-0 text-gray-400 border-gray-600">
                            {tag}
                          </Badge>
                        ))}
                        {item.tags.length > 2 && (
                          <Badge variant="outline" className="text-xs px-1 py-0 text-gray-400 border-gray-600">
                            +{item.tags.length - 2}
                          </Badge>
                        )}
                      </div>
                    )}

                    {/* Metadata Info */}
                    {item.metadata && (
                      <div className="text-xs text-gray-500 mt-1">
                        {item.metadata.width && item.metadata.height && (
                          <span>{item.metadata.width} × {item.metadata.height}</span>
                        )}
                        {item.metadata.duration && (
                          <span className="ml-2">
                            <Clock className="w-3 h-3 inline mr-1" />
                            {Math.floor(item.metadata.duration / 60)}:{(item.metadata.duration % 60).toString().padStart(2, '0')}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Selection Indicator */}
                  {isSelected && (
                    <div className="absolute top-2 right-2 w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center shadow-lg">
                      <span className="text-white text-xs font-bold">✓</span>
                    </div>
                  )}

                  {/* Favorite Indicator */}
                  {item.isFavorite && !isSelected && (
                    <div className="absolute top-2 right-2 w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center shadow-lg">
                      <Star className="w-3 h-3 text-white fill-current" />
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-2" data-testid="media-list">
            {filteredItems.map((item) => {
              const TypeIcon = typeIcons[item.type || 'document'];
              const isSelected = selectedItems.includes(item.id);
              
              return (
                <motion.div
                  key={item.id}
                  whileHover={{ scale: 1.01 }}
                  onClick={() => toggleItemSelection(item.id)}
                  className={`
                    flex items-center p-4 bg-gray-900 rounded-lg cursor-pointer border-2 transition-all group
                    ${isSelected ? 'border-orange-500 ring-2 ring-orange-500/20' : 'border-transparent hover:border-gray-700'}
                  `}
                  data-testid={`media-item-${item.id}`}
                >
                  <div className="w-12 h-12 bg-gray-800 rounded-lg flex items-center justify-center mr-4 relative">
                    {item.thumbnail ? (
                      <img
                        src={item.thumbnail}
                        alt={item.metadata?.alt || item.name}
                        className="w-full h-full object-cover rounded-lg"
                      />
                    ) : (
                      <TypeIcon className="w-6 h-6 text-gray-500" />
                    )}
                    
                    {/* Favorite Indicator */}
                    {item.isFavorite && (
                      <div className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-500 rounded-full flex items-center justify-center">
                        <Star className="w-2 h-2 text-white fill-current" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-white truncate">{item.name}</h4>
                    <div className="flex items-center space-x-4 mt-1">
                      <Badge className={`text-xs ${item.type ? typeColors[item.type] : typeColors.document}`}>
                        {item.type || 'document'}
                      </Badge>
                      <span className="text-sm text-gray-400">
                        {formatFileSize(item.size)}
                      </span>
                      <span className="text-sm text-gray-500">
                        {item.uploadDate?.toLocaleDateString() || item.createdAt.toLocaleDateString()}
                      </span>
                      {item.metadata?.width && item.metadata?.height && (
                        <span className="text-sm text-gray-500">
                          {item.metadata.width} × {item.metadata.height}
                        </span>
                      )}
                      {item.metadata?.duration && (
                        <span className="text-sm text-gray-500">
                          <Clock className="w-3 h-3 inline mr-1" />
                          {Math.floor(item.metadata.duration / 60)}:{(item.metadata.duration % 60).toString().padStart(2, '0')}
                        </span>
                      )}
                    </div>
                    
                    {/* Tags */}
                    {item.tags && item.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {item.tags.slice(0, 3).map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs px-1 py-0 text-gray-400 border-gray-600">
                            <Tag className="w-2 h-2 mr-1" />
                            {tag}
                          </Badge>
                        ))}
                        {item.tags.length > 3 && (
                          <Badge variant="outline" className="text-xs px-1 py-0 text-gray-400 border-gray-600">
                            +{item.tags.length - 3} more
                          </Badge>
                        )}
                      </div>
                    )}

                    {/* Description */}
                    {item.metadata?.description && (
                      <p className="text-sm text-gray-500 mt-1 truncate">
                        {item.metadata.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (item.type === 'image') {
                          handleEditImage(item);
                        }
                      }}
                      title={item.type === 'image' ? 'Edit Image' : 'Preview'}
                    >
                      {item.type === 'image' ? <Edit2 className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(item.id);
                      }}
                      className={item.isFavorite ? 'text-yellow-400 hover:text-yellow-300' : ''}
                    >
                      <Star className={`w-4 h-4 ${item.isFavorite ? 'fill-current' : ''}`} />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        // Download functionality
                      }}
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal className="w-4 h-4" />
                    </Button>
                  </div>

                  {/* Selection Indicator */}
                  {isSelected && (
                    <div className="ml-2 w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-bold">✓</span>
                    </div>
                  )}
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

      {/* Image Editor Modal */}
      <AnimatePresence>
        {editingImage && (
          <ImageEditor
            imageUrl={editingImage.url}
            imageName={editingImage.name || editingImage.filename}
            onSave={handleSaveEditedImage}
            onClose={() => setEditingImage(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}