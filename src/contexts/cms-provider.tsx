/**
 * CMS Provider
 * Orchestrating provider that combines all domain-specific contexts
 * Replaces the monolithic CMS context with composed domain contexts
 */

'use client';

import React, { useMemo } from 'react';
import { UIProvider } from './ui-context';
import { ContentProvider } from './content-context';
import { MediaProvider } from './media-context';
import { SystemProvider } from './system-context';

// Combined CMS Provider that wraps all domain contexts
export function CMSProvider({ children }: { children: React.ReactNode }) {
  return (
    <SystemProvider>
      <UIProvider>
        <ContentProvider>
          <MediaProvider>
            {children}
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
import { useSystem } from './system-context';

export { useUI, useContent, useMedia, useSystem };

// Re-export all types
export type { UIState, UIAction } from './ui-context';
export type { ContentState, ContentAction } from './content-context';
export type { MediaState, MediaAction, MediaItem, UploadProgress } from './media-context';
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
  const system = useSystem();

  // Memoize the nested state object to prevent unnecessary re-renders
  const state = useMemo(() => ({
    // UI state
    activeView: ui.state.activeView,
    sidebarCollapsed: ui.state.sidebarCollapsed,
    previewMode: ui.state.previewMode,
    showPreview: ui.state.showPreview,

    // Content state
    selectedComponent: content.state.selectedComponent,
    editingContent: content.state.editingContent,
    draggedItem: content.state.draggedItem,

    // Media state
    mediaLibraryOpen: media.state.mediaLibraryOpen,
    selectedMedia: media.state.selectedMedia,
    uploadProgress: media.state.uploadProgress,

    // System state
    isLoading: system.state.loading.isLoading,
    lastSaved: system.state.save.lastSaved,
    hasUnsavedChanges: system.state.save.hasUnsavedChanges,
    notifications: system.state.notifications,
  }), [
    ui.state,
    content.state,
    media.state,
    system.state,
  ]);

  // Memoize the actions object to prevent unnecessary re-renders
  const actions = useMemo(() => ({
    // UI actions
    setActiveView: ui.actions.setActiveView,
    toggleSidebar: ui.actions.toggleSidebar,
    setPreviewMode: ui.actions.setPreviewMode,
    togglePreview: ui.actions.togglePreview,

    // Content actions
    selectComponent: content.actions.selectComponent,
    setEditingContent: content.actions.setEditingContent,
    setDraggedItem: content.actions.setDraggedItem,

    // Media actions
    toggleMediaLibrary: media.actions.toggleMediaLibrary,
    setSelectedMedia: media.actions.setSelectedMedia,
    updateUploadProgress: media.actions.updateUploadProgress,

    // System actions
    setLoading: system.actions.setLoading,
    markSaved: system.actions.markSaved,
    markUnsavedChanges: system.actions.markUnsavedChanges,
    addNotification: system.actions.addNotification,
    removeNotification: system.actions.removeNotification,
  }), [
    ui.actions,
    content.actions,
    media.actions,
    system.actions,
  ]);

  // Memoize the contexts object
  const contexts = useMemo(() => ({
    ui,
    content,
    media,
    system,
  }), [ui, content, media, system]);

  // Return the expected nested structure with state and actions objects
  return useMemo(() => ({
    state,
    actions,
    contexts,

    // Direct access for backward compatibility (deprecated)
    activeView: state.activeView,
    sidebarCollapsed: state.sidebarCollapsed,
    previewMode: state.previewMode,
    showPreview: state.showPreview,
    selectedComponent: state.selectedComponent,
    editingContent: state.editingContent,
    draggedItem: state.draggedItem,
    mediaLibraryOpen: state.mediaLibraryOpen,
    selectedMedia: state.selectedMedia,
    uploadProgress: state.uploadProgress,
    isLoading: state.isLoading,
    lastSaved: state.lastSaved,
    hasUnsavedChanges: state.hasUnsavedChanges,
    notifications: state.notifications,
    setActiveView: actions.setActiveView,
    toggleSidebar: actions.toggleSidebar,
    setPreviewMode: actions.setPreviewMode,
    togglePreview: actions.togglePreview,
    selectComponent: actions.selectComponent,
    setEditingContent: actions.setEditingContent,
    setDraggedItem: actions.setDraggedItem,
    toggleMediaLibrary: actions.toggleMediaLibrary,
    setSelectedMedia: actions.setSelectedMedia,
    updateUploadProgress: actions.updateUploadProgress,
    setLoading: actions.setLoading,
    markSaved: actions.markSaved,
    markUnsavedChanges: actions.markUnsavedChanges,
    addNotification: actions.addNotification,
    removeNotification: actions.removeNotification,
  }), [state, actions, contexts]);
}

export default CMSProvider;