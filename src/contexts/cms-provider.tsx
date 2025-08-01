/**
 * CMS Provider
 * Orchestrating provider that combines all domain-specific contexts
 * Replaces the monolithic CMS context with composed domain contexts
 */

'use client';

import React from 'react';
import { UIProvider } from './ui-context';
import { ContentProvider } from './content-context';
import { MediaProvider } from './media-context';
import { ThemeProvider } from './theme-context';
import { SystemProvider } from './system-context';

// Combined CMS Provider that wraps all domain contexts
export function CMSProvider({ children }: { children: React.ReactNode }) {
  return (
    <SystemProvider>
      <UIProvider>
        <ContentProvider>
          <MediaProvider>
            <ThemeProvider>
              {children}
            </ThemeProvider>
          </MediaProvider>
        </ContentProvider>
      </UIProvider>
    </SystemProvider>
  );
}

// Import and re-export all hooks for convenience
import { useUI } from './ui-context';
import { useContent } from './content-context';
import { useMedia } from './media-context';
import { useTheme } from './theme-context';
import { useSystem } from './system-context';

export { useUI, useContent, useMedia, useTheme, useSystem };

// Re-export all types
export type { UIState, UIAction } from './ui-context';
export type { ContentState, ContentAction } from './content-context';
export type { MediaState, MediaAction, MediaItem, UploadProgress } from './media-context';
export type { 
  ThemeState, 
  ThemeAction, 
  ColorPalette, 
  FontConfiguration, 
  ThemePreset, 
  CustomCSS 
} from './theme-context';
export type { 
  SystemState, 
  SystemAction, 
  Notification, 
  LoadingState, 
  ErrorState, 
  SaveState 
} from './system-context';

// Legacy compatibility hook that combines all contexts
// This allows existing components to gradually migrate
export function useCMS() {
  const ui = useUI();
  const content = useContent();
  const media = useMedia();
  const theme = useTheme();
  const system = useSystem();

  // Return a combined interface that matches the old CMS context
  return {
    // UI state and actions
    activeView: ui.state.activeView,
    sidebarCollapsed: ui.state.sidebarCollapsed,
    previewMode: ui.state.previewMode,
    showPreview: ui.state.showPreview,
    setActiveView: ui.actions.setActiveView,
    toggleSidebar: ui.actions.toggleSidebar,
    setPreviewMode: ui.actions.setPreviewMode,
    togglePreview: ui.actions.togglePreview,

    // Content state and actions
    selectedComponent: content.state.selectedComponent,
    editingContent: content.state.editingContent,
    draggedItem: content.state.draggedItem,
    selectComponent: content.actions.selectComponent,
    setEditingContent: content.actions.setEditingContent,
    setDraggedItem: content.actions.setDraggedItem,

    // Media state and actions
    mediaLibraryOpen: media.state.mediaLibraryOpen,
    selectedMedia: media.state.selectedMedia,
    uploadProgress: media.state.uploadProgress,
    toggleMediaLibrary: media.actions.toggleMediaLibrary,
    setSelectedMedia: media.actions.setSelectedMedia,
    updateUploadProgress: (id: string, progress: number) => {
      media.actions.updateUploadProgress({
        id,
        filename: '',
        progress,
        status: 'uploading'
      });
    },

    // Theme state and actions
    customColors: theme.state.customColors,
    selectedFonts: theme.state.selectedFonts,
    updateCustomColors: theme.actions.updateCustomColors,
    updateSelectedFonts: theme.actions.updateSelectedFonts,

    // System state and actions
    isLoading: system.state.loading.isLoading,
    lastSaved: system.state.save.lastSaved,
    hasUnsavedChanges: system.state.save.hasUnsavedChanges,
    notifications: system.state.notifications,
    setLoading: (loading: boolean) => system.actions.setLoading({ isLoading: loading }),
    markSaved: system.actions.markSaved,
    markUnsavedChanges: system.actions.markUnsavedChanges,
    addNotification: system.actions.addNotification,
    removeNotification: system.actions.removeNotification,

    // Domain context access for advanced usage
    contexts: {
      ui,
      content,
      media,
      theme,
      system,
    },
  };
}

export default CMSProvider;