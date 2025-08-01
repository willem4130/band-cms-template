/**
 * CMS Context Provider
 * State management for the commercial CMS system
 */

'use client';

import React, { createContext, useContext, useReducer, useCallback, useEffect } from 'react';
import { useConfigManager } from '@/hooks/use-config-manager';

// CMS State Interface
interface CMSState {
  // UI State
  activeView: 'dashboard' | 'page-builder' | 'media' | 'theme' | 'content' | 'settings';
  sidebarCollapsed: boolean;
  previewMode: 'desktop' | 'tablet' | 'mobile';
  showPreview: boolean;
  
  // Content State
  selectedComponent: string | null;
  editingContent: boolean;
  draggedItem: any | null;
  
  // Media State
  mediaLibraryOpen: boolean;
  selectedMedia: any[];
  uploadProgress: Record<string, number>;
  
  // Theme State
  customColors: Record<string, string>;
  selectedFonts: Record<string, string>;
  
  // System State
  isLoading: boolean;
  lastSaved: Date | null;
  hasUnsavedChanges: boolean;
  notifications: Array<{
    id: string;
    type: 'success' | 'error' | 'warning' | 'info';
    title: string;
    message: string;
    timestamp: Date;
  }>;
}

// CMS Actions
type CMSAction = 
  | { type: 'SET_ACTIVE_VIEW'; payload: CMSState['activeView'] }
  | { type: 'TOGGLE_SIDEBAR' }
  | { type: 'SET_PREVIEW_MODE'; payload: CMSState['previewMode'] }
  | { type: 'TOGGLE_PREVIEW' }
  | { type: 'SELECT_COMPONENT'; payload: string | null }
  | { type: 'SET_EDITING_CONTENT'; payload: boolean }
  | { type: 'SET_DRAGGED_ITEM'; payload: any }
  | { type: 'TOGGLE_MEDIA_LIBRARY'; payload?: boolean }
  | { type: 'SET_SELECTED_MEDIA'; payload: any[] }
  | { type: 'SET_UPLOAD_PROGRESS'; payload: { id: string; progress: number } }
  | { type: 'UPDATE_CUSTOM_COLORS'; payload: Record<string, string> }
  | { type: 'UPDATE_SELECTED_FONTS'; payload: Record<string, string> }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'MARK_SAVED' }
  | { type: 'MARK_UNSAVED_CHANGES' }
  | { type: 'ADD_NOTIFICATION'; payload: Omit<CMSState['notifications'][0], 'id' | 'timestamp'> }
  | { type: 'REMOVE_NOTIFICATION'; payload: string };

// Initial State
const initialState: CMSState = {
  activeView: 'dashboard',
  sidebarCollapsed: false,
  previewMode: 'desktop',
  showPreview: false,
  selectedComponent: null,
  editingContent: false,
  draggedItem: null,
  mediaLibraryOpen: false,
  selectedMedia: [],
  uploadProgress: {},
  customColors: {
    primary: '#FF6B35',
    secondary: '#000000',
    accent: '#FFFFFF',
    background: '#000000'
  },
  selectedFonts: {
    heading: 'Inter',
    body: 'Inter',
    accent: 'Inter'
  },
  isLoading: false,
  lastSaved: null,
  hasUnsavedChanges: false,
  notifications: []
};

// Reducer
function cmsReducer(state: CMSState, action: CMSAction): CMSState {
  switch (action.type) {
    case 'SET_ACTIVE_VIEW':
      return { ...state, activeView: action.payload };
      
    case 'TOGGLE_SIDEBAR':
      return { ...state, sidebarCollapsed: !state.sidebarCollapsed };
      
    case 'SET_PREVIEW_MODE':
      return { ...state, previewMode: action.payload };
      
    case 'TOGGLE_PREVIEW':
      return { ...state, showPreview: !state.showPreview };
      
    case 'SELECT_COMPONENT':
      return { ...state, selectedComponent: action.payload };
      
    case 'SET_EDITING_CONTENT':
      return { ...state, editingContent: action.payload };
      
    case 'SET_DRAGGED_ITEM':
      return { ...state, draggedItem: action.payload };
      
    case 'TOGGLE_MEDIA_LIBRARY':
      return { 
        ...state, 
        mediaLibraryOpen: action.payload !== undefined ? action.payload : !state.mediaLibraryOpen 
      };
      
    case 'SET_SELECTED_MEDIA':
      return { ...state, selectedMedia: action.payload };
      
    case 'SET_UPLOAD_PROGRESS':
      return {
        ...state,
        uploadProgress: {
          ...state.uploadProgress,
          [action.payload.id]: action.payload.progress
        }
      };
      
    case 'UPDATE_CUSTOM_COLORS':
      return {
        ...state,
        customColors: { ...state.customColors, ...action.payload },
        hasUnsavedChanges: true
      };
      
    case 'UPDATE_SELECTED_FONTS':
      return {
        ...state,
        selectedFonts: { ...state.selectedFonts, ...action.payload },
        hasUnsavedChanges: true
      };
      
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
      
    case 'MARK_SAVED':
      return {
        ...state,
        lastSaved: new Date(),
        hasUnsavedChanges: false
      };
      
    case 'MARK_UNSAVED_CHANGES':
      return { ...state, hasUnsavedChanges: true };
      
    case 'ADD_NOTIFICATION':
      return {
        ...state,
        notifications: [
          ...state.notifications,
          {
            ...action.payload,
            id: Math.random().toString(36).substr(2, 9),
            timestamp: new Date()
          }
        ]
      };
      
    case 'REMOVE_NOTIFICATION':
      return {
        ...state,
        notifications: state.notifications.filter(n => n.id !== action.payload)
      };
      
    default:
      return state;
  }
}

// Context
const CMSContext = createContext<{
  state: CMSState;
  dispatch: React.Dispatch<CMSAction>;
  actions: {
    setActiveView: (view: CMSState['activeView']) => void;
    toggleSidebar: () => void;
    setPreviewMode: (mode: CMSState['previewMode']) => void;
    togglePreview: () => void;
    selectComponent: (component: string | null) => void;
    setEditingContent: (editing: boolean) => void;
    setDraggedItem: (item: any) => void;
    toggleMediaLibrary: (open?: boolean) => void;
    setSelectedMedia: (media: any[]) => void;
    updateUploadProgress: (id: string, progress: number) => void;
    updateCustomColors: (colors: Record<string, string>) => void;
    updateSelectedFonts: (fonts: Record<string, string>) => void;
    setLoading: (loading: boolean) => void;
    markSaved: () => void;
    markUnsavedChanges: () => void;
    addNotification: (notification: Omit<CMSState['notifications'][0], 'id' | 'timestamp'>) => void;
    removeNotification: (id: string) => void;
  };
} | null>(null);

// Provider Component
export function CMSProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(cmsReducer, initialState);
  const configManager = useConfigManager('neon-voltage');

  // Auto-save functionality
  useEffect(() => {
    if (state.hasUnsavedChanges) {
      const autoSaveTimer = setTimeout(() => {
        // Auto-save logic here
        dispatch({ type: 'MARK_SAVED' });
      }, 5000); // Auto-save after 5 seconds

      return () => clearTimeout(autoSaveTimer);
    }
  }, [state.hasUnsavedChanges]);

  // Action creators
  const actions = {
    setActiveView: useCallback((view: CMSState['activeView']) => {
      dispatch({ type: 'SET_ACTIVE_VIEW', payload: view });
    }, []),

    toggleSidebar: useCallback(() => {
      dispatch({ type: 'TOGGLE_SIDEBAR' });
    }, []),

    setPreviewMode: useCallback((mode: CMSState['previewMode']) => {
      dispatch({ type: 'SET_PREVIEW_MODE', payload: mode });
    }, []),

    togglePreview: useCallback(() => {
      dispatch({ type: 'TOGGLE_PREVIEW' });
    }, []),

    selectComponent: useCallback((component: string | null) => {
      dispatch({ type: 'SELECT_COMPONENT', payload: component });
    }, []),

    setEditingContent: useCallback((editing: boolean) => {
      dispatch({ type: 'SET_EDITING_CONTENT', payload: editing });
    }, []),

    setDraggedItem: useCallback((item: any) => {
      dispatch({ type: 'SET_DRAGGED_ITEM', payload: item });
    }, []),

    toggleMediaLibrary: useCallback((open?: boolean) => {
      dispatch({ type: 'TOGGLE_MEDIA_LIBRARY', payload: open });
    }, []),

    setSelectedMedia: useCallback((media: any[]) => {
      dispatch({ type: 'SET_SELECTED_MEDIA', payload: media });
    }, []),

    updateUploadProgress: useCallback((id: string, progress: number) => {
      dispatch({ type: 'SET_UPLOAD_PROGRESS', payload: { id, progress } });
    }, []),

    updateCustomColors: useCallback((colors: Record<string, string>) => {
      dispatch({ type: 'UPDATE_CUSTOM_COLORS', payload: colors });
    }, []),

    updateSelectedFonts: useCallback((fonts: Record<string, string>) => {
      dispatch({ type: 'UPDATE_SELECTED_FONTS', payload: fonts });
    }, []),

    setLoading: useCallback((loading: boolean) => {
      dispatch({ type: 'SET_LOADING', payload: loading });
    }, []),

    markSaved: useCallback(() => {
      dispatch({ type: 'MARK_SAVED' });
    }, []),

    markUnsavedChanges: useCallback(() => {
      dispatch({ type: 'MARK_UNSAVED_CHANGES' });
    }, []),

    addNotification: useCallback((notification: Omit<CMSState['notifications'][0], 'id' | 'timestamp'>) => {
      dispatch({ type: 'ADD_NOTIFICATION', payload: notification });
    }, []),

    removeNotification: useCallback((id: string) => {
      dispatch({ type: 'REMOVE_NOTIFICATION', payload: id });
    }, [])
  };

  return (
    <CMSContext.Provider value={{ state, dispatch, actions }}>
      {children}
    </CMSContext.Provider>
  );
}

// Hook to use CMS context
export function useCMS() {
  const context = useContext(CMSContext);
  if (!context) {
    throw new Error('useCMS must be used within a CMSProvider');
  }
  return context;
}