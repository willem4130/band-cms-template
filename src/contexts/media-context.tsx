/**
 * Media Context Provider
 * Domain-specific state management for media library, uploads, and file selection
 */

'use client';

import React, { createContext, useContext, useReducer, useMemo } from 'react';

// Media Types
export interface MediaItem {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  thumbnailUrl?: string;
  alt?: string;
  tags?: string[];
  createdAt: Date;
  // Backward compatibility properties
  name?: string;
  type?: 'image' | 'video' | 'audio' | 'document';
  thumbnail?: string;
  uploadDate?: Date;
  folder?: string;
  isFavorite?: boolean;
  metadata?: {
    width?: number;
    height?: number;
    duration?: number;
    description?: string;
    alt?: string;
  };
}

export interface UploadProgress {
  id: string;
  filename: string;
  progress: number;
  status: 'uploading' | 'processing' | 'completed' | 'error';
  error?: string;
}

// Media State Interface
export interface MediaState {
  mediaLibraryOpen: boolean;
  selectedMedia: MediaItem[];
  uploadProgress: Record<string, UploadProgress>;
  mediaItems: MediaItem[];
  currentFolder: string | null;
  searchQuery: string;
  filterType: 'all' | 'images' | 'videos' | 'audio' | 'documents';
  sortBy: 'name' | 'date' | 'size' | 'type';
  sortOrder: 'asc' | 'desc';
  viewMode: 'grid' | 'list';
  isLoading: boolean;
}

// Media Actions
export type MediaAction = 
  | { type: 'TOGGLE_MEDIA_LIBRARY'; payload?: boolean }
  | { type: 'SET_SELECTED_MEDIA'; payload: MediaItem[] }
  | { type: 'ADD_SELECTED_MEDIA'; payload: MediaItem }
  | { type: 'REMOVE_SELECTED_MEDIA'; payload: string }
  | { type: 'CLEAR_SELECTED_MEDIA' }
  | { type: 'START_UPLOAD'; payload: { id: string; filename: string } }
  | { type: 'UPDATE_UPLOAD_PROGRESS'; payload: UploadProgress }
  | { type: 'COMPLETE_UPLOAD'; payload: { id: string; mediaItem: MediaItem } }
  | { type: 'FAIL_UPLOAD'; payload: { id: string; error: string } }
  | { type: 'REMOVE_UPLOAD'; payload: string }
  | { type: 'SET_MEDIA_ITEMS'; payload: MediaItem[] }
  | { type: 'ADD_MEDIA_ITEM'; payload: MediaItem }
  | { type: 'UPDATE_MEDIA_ITEM'; payload: MediaItem }
  | { type: 'REMOVE_MEDIA_ITEM'; payload: string }
  | { type: 'SET_CURRENT_FOLDER'; payload: string | null }
  | { type: 'SET_SEARCH_QUERY'; payload: string }
  | { type: 'SET_FILTER_TYPE'; payload: MediaState['filterType'] }
  | { type: 'SET_SORT_BY'; payload: MediaState['sortBy'] }
  | { type: 'SET_SORT_ORDER'; payload: MediaState['sortOrder'] }
  | { type: 'SET_VIEW_MODE'; payload: MediaState['viewMode'] }
  | { type: 'SET_LOADING'; payload: boolean };

// Initial State
const initialMediaState: MediaState = {
  mediaLibraryOpen: false,
  selectedMedia: [],
  uploadProgress: {},
  mediaItems: [],
  currentFolder: null,
  searchQuery: '',
  filterType: 'all',
  sortBy: 'date',
  sortOrder: 'desc',
  viewMode: 'grid',
  isLoading: false,
};

// Reducer
function mediaReducer(state: MediaState, action: MediaAction): MediaState {
  switch (action.type) {
    case 'TOGGLE_MEDIA_LIBRARY':
      return { 
        ...state, 
        mediaLibraryOpen: action.payload !== undefined ? action.payload : !state.mediaLibraryOpen 
      };
      
    case 'SET_SELECTED_MEDIA':
      return { ...state, selectedMedia: action.payload };
      
    case 'ADD_SELECTED_MEDIA':
      return {
        ...state,
        selectedMedia: [...state.selectedMedia, action.payload]
      };
      
    case 'REMOVE_SELECTED_MEDIA':
      return {
        ...state,
        selectedMedia: state.selectedMedia.filter(item => item.id !== action.payload)
      };
      
    case 'CLEAR_SELECTED_MEDIA':
      return { ...state, selectedMedia: [] };
      
    case 'START_UPLOAD':
      return {
        ...state,
        uploadProgress: {
          ...state.uploadProgress,
          [action.payload.id]: {
            id: action.payload.id,
            filename: action.payload.filename,
            progress: 0,
            status: 'uploading'
          }
        }
      };
      
    case 'UPDATE_UPLOAD_PROGRESS':
      return {
        ...state,
        uploadProgress: {
          ...state.uploadProgress,
          [action.payload.id]: action.payload
        }
      };
      
    case 'COMPLETE_UPLOAD':
      const { [action.payload.id]: completedUpload, ...remainingUploads } = state.uploadProgress;
      return {
        ...state,
        uploadProgress: remainingUploads,
        mediaItems: [action.payload.mediaItem, ...state.mediaItems]
      };
      
    case 'FAIL_UPLOAD':
      return {
        ...state,
        uploadProgress: {
          ...state.uploadProgress,
          [action.payload.id]: {
            ...state.uploadProgress[action.payload.id],
            status: 'error',
            error: action.payload.error
          }
        }
      };
      
    case 'REMOVE_UPLOAD':
      const { [action.payload]: removedUpload, ...uploads } = state.uploadProgress;
      return { ...state, uploadProgress: uploads };
      
    case 'SET_MEDIA_ITEMS':
      return { ...state, mediaItems: action.payload };
      
    case 'ADD_MEDIA_ITEM':
      return { 
        ...state, 
        mediaItems: [action.payload, ...state.mediaItems]
      };
      
    case 'UPDATE_MEDIA_ITEM':
      return {
        ...state,
        mediaItems: state.mediaItems.map(item => 
          item.id === action.payload.id ? action.payload : item
        )
      };
      
    case 'REMOVE_MEDIA_ITEM':
      return {
        ...state,
        mediaItems: state.mediaItems.filter(item => item.id !== action.payload),
        selectedMedia: state.selectedMedia.filter(item => item.id !== action.payload)
      };
      
    case 'SET_CURRENT_FOLDER':
      return { ...state, currentFolder: action.payload };
      
    case 'SET_SEARCH_QUERY':
      return { ...state, searchQuery: action.payload };
      
    case 'SET_FILTER_TYPE':
      return { ...state, filterType: action.payload };
      
    case 'SET_SORT_BY':
      return { ...state, sortBy: action.payload };
      
    case 'SET_SORT_ORDER':
      return { ...state, sortOrder: action.payload };
      
    case 'SET_VIEW_MODE':
      return { ...state, viewMode: action.payload };
      
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
      
    default:
      return state;
  }
}

// Context
const MediaContext = createContext<{
  state: MediaState;
  dispatch: React.Dispatch<MediaAction>;
  actions: {
    toggleMediaLibrary: (open?: boolean) => void;
    setSelectedMedia: (media: MediaItem[]) => void;
    addSelectedMedia: (media: MediaItem) => void;
    removeSelectedMedia: (id: string) => void;
    clearSelectedMedia: () => void;
    startUpload: (id: string, filename: string) => void;
    updateUploadProgress: (progress: UploadProgress) => void;
    completeUpload: (id: string, mediaItem: MediaItem) => void;
    failUpload: (id: string, error: string) => void;
    removeUpload: (id: string) => void;
    setMediaItems: (items: MediaItem[]) => void;
    addMediaItem: (item: MediaItem) => void;
    updateMediaItem: (item: MediaItem) => void;
    removeMediaItem: (id: string) => void;
    setCurrentFolder: (folder: string | null) => void;
    setSearchQuery: (query: string) => void;
    setFilterType: (type: MediaState['filterType']) => void;
    setSortBy: (sortBy: MediaState['sortBy']) => void;
    setSortOrder: (order: MediaState['sortOrder']) => void;
    setViewMode: (mode: MediaState['viewMode']) => void;
    setLoading: (loading: boolean) => void;
  };
} | null>(null);

// Provider Component
export function MediaProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(mediaReducer, initialMediaState);

  // Action creators (memoized to prevent re-renders)
  const actions = useMemo(() => ({
    toggleMediaLibrary: (open?: boolean) => {
      dispatch({ type: 'TOGGLE_MEDIA_LIBRARY', payload: open });
    },

    setSelectedMedia: (media: MediaItem[]) => {
      dispatch({ type: 'SET_SELECTED_MEDIA', payload: media });
    },

    addSelectedMedia: (media: MediaItem) => {
      dispatch({ type: 'ADD_SELECTED_MEDIA', payload: media });
    },

    removeSelectedMedia: (id: string) => {
      dispatch({ type: 'REMOVE_SELECTED_MEDIA', payload: id });
    },

    clearSelectedMedia: () => {
      dispatch({ type: 'CLEAR_SELECTED_MEDIA' });
    },

    startUpload: (id: string, filename: string) => {
      dispatch({ type: 'START_UPLOAD', payload: { id, filename } });
    },

    updateUploadProgress: (progress: UploadProgress) => {
      dispatch({ type: 'UPDATE_UPLOAD_PROGRESS', payload: progress });
    },

    completeUpload: (id: string, mediaItem: MediaItem) => {
      dispatch({ type: 'COMPLETE_UPLOAD', payload: { id, mediaItem } });
    },

    failUpload: (id: string, error: string) => {
      dispatch({ type: 'FAIL_UPLOAD', payload: { id, error } });
    },

    removeUpload: (id: string) => {
      dispatch({ type: 'REMOVE_UPLOAD', payload: id });
    },

    setMediaItems: (items: MediaItem[]) => {
      dispatch({ type: 'SET_MEDIA_ITEMS', payload: items });
    },

    addMediaItem: (item: MediaItem) => {
      dispatch({ type: 'ADD_MEDIA_ITEM', payload: item });
    },

    updateMediaItem: (item: MediaItem) => {
      dispatch({ type: 'UPDATE_MEDIA_ITEM', payload: item });
    },

    removeMediaItem: (id: string) => {
      dispatch({ type: 'REMOVE_MEDIA_ITEM', payload: id });
    },

    setCurrentFolder: (folder: string | null) => {
      dispatch({ type: 'SET_CURRENT_FOLDER', payload: folder });
    },

    setSearchQuery: (query: string) => {
      dispatch({ type: 'SET_SEARCH_QUERY', payload: query });
    },

    setFilterType: (type: MediaState['filterType']) => {
      dispatch({ type: 'SET_FILTER_TYPE', payload: type });
    },

    setSortBy: (sortBy: MediaState['sortBy']) => {
      dispatch({ type: 'SET_SORT_BY', payload: sortBy });
    },

    setSortOrder: (order: MediaState['sortOrder']) => {
      dispatch({ type: 'SET_SORT_ORDER', payload: order });
    },

    setViewMode: (mode: MediaState['viewMode']) => {
      dispatch({ type: 'SET_VIEW_MODE', payload: mode });
    },

    setLoading: (loading: boolean) => {
      dispatch({ type: 'SET_LOADING', payload: loading });
    },
  }), []);

  // Memoize provider value to prevent unnecessary re-renders
  const value = useMemo(() => ({ state, dispatch, actions }), [state, actions]);

  return (
    <MediaContext.Provider value={value}>
      {children}
    </MediaContext.Provider>
  );
}

// Hook to use Media context
export function useMedia() {
  const context = useContext(MediaContext);
  if (!context) {
    throw new Error('useMedia must be used within a MediaProvider');
  }
  return context;
}

export default MediaProvider;