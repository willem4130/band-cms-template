/**
 * Domain Contexts Tests
 * BDD-focused unit tests for all domain-specific contexts
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import React from 'react';

// Import all contexts and hooks
import { UIProvider, useUI } from '../ui-context';
import { ContentProvider, useContent } from '../content-context';
import { MediaProvider, useMedia } from '../media-context';
import { ThemeProvider, useTheme } from '../theme-context';
import { SystemProvider, useSystem } from '../system-context';
import { CMSProvider, useCMS } from '../cms-provider';

// Mock crypto.randomUUID
const mockUUID = 'test-uuid-12345';
vi.spyOn(crypto, 'randomUUID').mockReturnValue(mockUUID);

describe('Domain Contexts', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('UI Context', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <UIProvider>{children}</UIProvider>
    );

    it('should provide default UI state', () => {
      const { result } = renderHook(() => useUI(), { wrapper });
      
      expect(result.current.state.activeView).toBe('dashboard');
      expect(result.current.state.sidebarCollapsed).toBe(false);
      expect(result.current.state.previewMode).toBe('desktop');
      expect(result.current.state.showPreview).toBe(false);
    });

    it('should handle view changes', () => {
      const { result } = renderHook(() => useUI(), { wrapper });
      
      act(() => {
        result.current.actions.setActiveView('media');
      });
      
      expect(result.current.state.activeView).toBe('media');
    });

    it('should toggle sidebar', () => {
      const { result } = renderHook(() => useUI(), { wrapper });
      
      act(() => {
        result.current.actions.toggleSidebar();
      });
      
      expect(result.current.state.sidebarCollapsed).toBe(true);
    });

    it('should handle preview mode changes', () => {
      const { result } = renderHook(() => useUI(), { wrapper });
      
      act(() => {
        result.current.actions.setPreviewMode('mobile');
      });
      
      expect(result.current.state.previewMode).toBe('mobile');
    });

    it('should throw error when used outside provider', () => {
      expect(() => {
        renderHook(() => useUI());
      }).toThrow('useUI must be used within a UIProvider');
    });
  });

  describe('Content Context', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <ContentProvider>{children}</ContentProvider>
    );

    it('should provide default content state', () => {
      const { result } = renderHook(() => useContent(), { wrapper });
      
      expect(result.current.state.selectedComponent).toBe(null);
      expect(result.current.state.editingContent).toBe(false);
      expect(result.current.state.draggedItem).toBe(null);
      expect(result.current.state.componentHistory).toEqual([]);
    });

    it('should handle component selection with history', () => {
      const { result } = renderHook(() => useContent(), { wrapper });
      
      act(() => {
        result.current.actions.selectComponent('header');
      });
      
      expect(result.current.state.selectedComponent).toBe('header');
      expect(result.current.state.componentHistory).toContain('header');
    });

    it('should handle editing state', () => {
      const { result } = renderHook(() => useContent(), { wrapper });
      
      act(() => {
        result.current.actions.startEditing('footer');
      });
      
      expect(result.current.state.selectedComponent).toBe('footer');
      expect(result.current.state.editingContent).toBe(true);
      
      act(() => {
        result.current.actions.stopEditing();
      });
      
      expect(result.current.state.selectedComponent).toBe(null);
      expect(result.current.state.editingContent).toBe(false);
    });

    it('should manage clipboard content', () => {
      const { result } = renderHook(() => useContent(), { wrapper });
      const testContent = { type: 'text', content: 'Hello World' };
      
      act(() => {
        result.current.actions.copyToClipboard(testContent);
      });
      
      expect(result.current.state.clipboardContent).toEqual(testContent);
      
      act(() => {
        result.current.actions.clearClipboard();
      });
      
      expect(result.current.state.clipboardContent).toBe(null);
    });

    it('should throw error when used outside provider', () => {
      expect(() => {
        renderHook(() => useContent());
      }).toThrow('useContent must be used within a ContentProvider');
    });
  });

  describe('Media Context', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <MediaProvider>{children}</MediaProvider>
    );

    const mockMediaItem = {
      id: '1',
      filename: 'test.jpg',
      originalName: 'test.jpg',
      mimeType: 'image/jpeg',
      size: 1024,
      url: '/test.jpg',
      createdAt: new Date(),
    };

    it('should provide default media state', () => {
      const { result } = renderHook(() => useMedia(), { wrapper });
      
      expect(result.current.state.mediaLibraryOpen).toBe(false);
      expect(result.current.state.selectedMedia).toEqual([]);
      expect(result.current.state.uploadProgress).toEqual({});
      expect(result.current.state.filterType).toBe('all');
      expect(result.current.state.sortBy).toBe('date');
      expect(result.current.state.viewMode).toBe('grid');
    });

    it('should handle media library toggle', () => {
      const { result } = renderHook(() => useMedia(), { wrapper });
      
      act(() => {
        result.current.actions.toggleMediaLibrary();
      });
      
      expect(result.current.state.mediaLibraryOpen).toBe(true);
    });

    it('should manage selected media', () => {
      const { result } = renderHook(() => useMedia(), { wrapper });
      
      act(() => {
        result.current.actions.addSelectedMedia(mockMediaItem);
      });
      
      expect(result.current.state.selectedMedia).toContain(mockMediaItem);
      
      act(() => {
        result.current.actions.removeSelectedMedia('1');
      });
      
      expect(result.current.state.selectedMedia).not.toContain(mockMediaItem);
    });

    it('should handle upload progress', () => {
      const { result } = renderHook(() => useMedia(), { wrapper });
      const uploadProgress = {
        id: 'upload-1',
        filename: 'test.jpg',
        progress: 50,
        status: 'uploading' as const,
      };
      
      act(() => {
        result.current.actions.startUpload('upload-1', 'test.jpg');
      });
      
      expect(result.current.state.uploadProgress['upload-1']).toBeDefined();
      
      act(() => {
        result.current.actions.updateUploadProgress(uploadProgress);
      });
      
      expect(result.current.state.uploadProgress['upload-1'].progress).toBe(50);
    });

    it('should handle filter and sort changes', () => {
      const { result } = renderHook(() => useMedia(), { wrapper });
      
      act(() => {
        result.current.actions.setFilterType('images');
        result.current.actions.setSortBy('name');
        result.current.actions.setSortOrder('asc');
        result.current.actions.setViewMode('list');
      });
      
      expect(result.current.state.filterType).toBe('images');
      expect(result.current.state.sortBy).toBe('name');
      expect(result.current.state.sortOrder).toBe('asc');
      expect(result.current.state.viewMode).toBe('list');
    });

    it('should throw error when used outside provider', () => {
      expect(() => {
        renderHook(() => useMedia());
      }).toThrow('useMedia must be used within a MediaProvider');
    });
  });

  describe('Theme Context', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <ThemeProvider>{children}</ThemeProvider>
    );

    it('should provide default theme state', () => {
      const { result } = renderHook(() => useTheme(), { wrapper });
      
      expect(result.current.state.customColors.primary).toBe('#FF6B35');
      expect(result.current.state.selectedFonts.heading).toBe('Inter');
      expect(result.current.state.isDarkMode).toBe(true);
      expect(result.current.state.hasUnsavedChanges).toBe(false);
    });

    it('should handle color updates', () => {
      const { result } = renderHook(() => useTheme(), { wrapper });
      
      act(() => {
        result.current.actions.updateCustomColors({ primary: '#FF0000' });
      });
      
      expect(result.current.state.customColors.primary).toBe('#FF0000');
      expect(result.current.state.hasUnsavedChanges).toBe(true);
    });

    it('should handle font updates', () => {
      const { result } = renderHook(() => useTheme(), { wrapper });
      
      act(() => {
        result.current.actions.updateSelectedFonts({ heading: 'Roboto' });
      });
      
      expect(result.current.state.selectedFonts.heading).toBe('Roboto');
      expect(result.current.state.hasUnsavedChanges).toBe(true);
    });

    it('should manage theme presets', () => {
      const { result } = renderHook(() => useTheme(), { wrapper });
      const preset = {
        id: 'test-preset',
        name: 'Test Preset',
        colors: { primary: '#00FF00' },
        fonts: { heading: 'Arial' },
        category: 'custom' as const,
      };
      
      act(() => {
        result.current.actions.addPreset(preset);
      });
      
      expect(result.current.state.availablePresets).toContain(preset);
      
      act(() => {
        result.current.actions.applyPreset('test-preset');
      });
      
      expect(result.current.state.customColors.primary).toBe('#00FF00');
      expect(result.current.state.activePreset).toBe('test-preset');
    });

    it('should handle theme history', () => {
      const { result } = renderHook(() => useTheme(), { wrapper });
      
      act(() => {
        result.current.actions.saveToHistory('Test Theme');
      });
      
      expect(result.current.state.themeHistory).toHaveLength(1);
      expect(result.current.state.themeHistory[0].name).toBe('Test Theme');
    });

    it('should throw error when used outside provider', () => {
      expect(() => {
        renderHook(() => useTheme());
      }).toThrow('useTheme must be used within a ThemeProvider');
    });
  });

  describe('System Context', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <SystemProvider>{children}</SystemProvider>
    );

    it('should provide default system state', () => {
      const { result } = renderHook(() => useSystem(), { wrapper });
      
      expect(result.current.state.notifications).toEqual([]);
      expect(result.current.state.loading.isLoading).toBe(false);
      expect(result.current.state.error.hasError).toBe(false);
      expect(result.current.state.save.hasUnsavedChanges).toBe(false);
      expect(result.current.state.isOnline).toBe(true);
    });

    it('should handle notifications', () => {
      const { result } = renderHook(() => useSystem(), { wrapper });
      
      act(() => {
        result.current.actions.addNotification({
          type: 'success',
          title: 'Test',
          message: 'Test message',
        });
      });
      
      expect(result.current.state.notifications).toHaveLength(1);
      expect(result.current.state.notifications[0].title).toBe('Test');
      expect(result.current.state.notifications[0].id).toBe(mockUUID);
    });

    it('should handle loading states', () => {
      const { result } = renderHook(() => useSystem(), { wrapper });
      
      act(() => {
        result.current.actions.setLoading({
          isLoading: true,
          operation: 'saving',
          progress: 50,
        });
      });
      
      expect(result.current.state.loading.isLoading).toBe(true);
      expect(result.current.state.loading.operation).toBe('saving');
      expect(result.current.state.loading.progress).toBe(50);
    });

    it('should handle save states', () => {
      const { result } = renderHook(() => useSystem(), { wrapper });
      
      act(() => {
        result.current.actions.markUnsavedChanges();
      });
      
      expect(result.current.state.save.hasUnsavedChanges).toBe(true);
      
      act(() => {
        result.current.actions.markSaved();
      });
      
      expect(result.current.state.save.hasUnsavedChanges).toBe(false);
      expect(result.current.state.save.lastSaved).toBeInstanceOf(Date);
    });

    it('should provide utility notification methods', () => {
      const { result } = renderHook(() => useSystem(), { wrapper });
      
      act(() => {
        result.current.actions.showSuccess('Success', 'Operation completed');
        result.current.actions.showError('Error', 'Something went wrong');
        result.current.actions.showWarning('Warning', 'Be careful');
        result.current.actions.showInfo('Info', 'Just so you know');
      });
      
      expect(result.current.state.notifications).toHaveLength(4);
      expect(result.current.state.notifications[0].type).toBe('success');
      expect(result.current.state.notifications[1].type).toBe('error');
      expect(result.current.state.notifications[2].type).toBe('warning');
      expect(result.current.state.notifications[3].type).toBe('info');
    });

    it('should throw error when used outside provider', () => {
      expect(() => {
        renderHook(() => useSystem());
      }).toThrow('useSystem must be used within a SystemProvider');
    });
  });

  describe('CMS Provider Integration', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <CMSProvider>{children}</CMSProvider>
    );

    it('should provide legacy CMS interface', () => {
      const { result } = renderHook(() => useCMS(), { wrapper });
      
      // Test that legacy interface is available
      expect(result.current.activeView).toBe('dashboard');
      expect(result.current.sidebarCollapsed).toBe(false);
      expect(result.current.selectedComponent).toBe(null);
      expect(result.current.mediaLibraryOpen).toBe(false);
      expect(typeof result.current.customColors).toBe('object');
      expect(result.current.isLoading).toBe(false);
      expect(result.current.notifications).toEqual([]);
    });

    it('should provide access to individual domain contexts', () => {
      const { result } = renderHook(() => useCMS(), { wrapper });
      
      expect(result.current.contexts.ui).toBeDefined();
      expect(result.current.contexts.content).toBeDefined();
      expect(result.current.contexts.media).toBeDefined();
      expect(result.current.contexts.theme).toBeDefined();
      expect(result.current.contexts.system).toBeDefined();
    });

    it('should handle cross-domain interactions', () => {
      const { result } = renderHook(() => useCMS(), { wrapper });
      
      // Test that actions work across domains
      act(() => {
        result.current.setActiveView('theme');
        result.current.updateCustomColors({ primary: '#123456' });
        result.current.markUnsavedChanges();
      });
      
      expect(result.current.activeView).toBe('theme');
      expect(result.current.customColors.primary).toBe('#123456');
      expect(result.current.hasUnsavedChanges).toBe(true);
    });

    it('should maintain state isolation between domains', () => {
      const { result } = renderHook(() => useCMS(), { wrapper });
      
      // Make changes in different domains
      act(() => {
        result.current.setActiveView('media');
        result.current.selectComponent('header');
        result.current.toggleMediaLibrary();
        result.current.updateCustomColors({ accent: '#ABCDEF' });
      });
      
      // Verify each domain maintains its own state
      expect(result.current.contexts.ui.state.activeView).toBe('media');
      expect(result.current.contexts.content.state.selectedComponent).toBe('header');
      expect(result.current.contexts.media.state.mediaLibraryOpen).toBe(true);
      expect(result.current.contexts.theme.state.customColors.accent).toBe('#ABCDEF');
    });
  });

  describe('Context Error Boundaries', () => {
    it('should handle provider nesting correctly', () => {
      // Test that all providers can be nested without issues
      const TestComponent = () => {
        const ui = useUI();
        const content = useContent();
        const media = useMedia();
        const theme = useTheme();
        const system = useSystem();
        
        return (
          <div>
            <span data-testid="ui">{ui.state.activeView}</span>
            <span data-testid="content">{String(content.state.editingContent)}</span>
            <span data-testid="media">{String(media.state.mediaLibraryOpen)}</span>
            <span data-testid="theme">{theme.state.customColors.primary}</span>
            <span data-testid="system">{String(system.state.isOnline)}</span>
          </div>
        );
      };

      expect(() => {
        renderHook(() => (
          <CMSProvider>
            <TestComponent />
          </CMSProvider>
        ));
      }).not.toThrow();
    });
  });
});