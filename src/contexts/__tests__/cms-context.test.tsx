/**
 * CMS Context Tests
 * Unit tests for the CMS context provider and actions
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { CMSProvider, useCMS } from '../cms-context';
import React from 'react';

// Mock crypto.randomUUID
const mockUUID = 'test-uuid-12345';
vi.spyOn(crypto, 'randomUUID').mockReturnValue(mockUUID);

// Wrapper component for testing
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <CMSProvider>{children}</CMSProvider>
);

describe('CMS Context', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Initial State', () => {
    it('should provide default state values', () => {
      const { result } = renderHook(() => useCMS(), { wrapper });
      
      expect(result.current.state.activeView).toBe('dashboard');
      expect(result.current.state.sidebarCollapsed).toBe(false);
      expect(result.current.state.previewMode).toBe('desktop');
      expect(result.current.state.showPreview).toBe(false);
      expect(result.current.state.isLoading).toBe(false);
      expect(result.current.state.hasUnsavedChanges).toBe(false);
      expect(result.current.state.notifications).toEqual([]);
    });

    it('should provide all action functions', () => {
      const { result } = renderHook(() => useCMS(), { wrapper });
      
      expect(typeof result.current.actions.setActiveView).toBe('function');
      expect(typeof result.current.actions.toggleSidebar).toBe('function');
      expect(typeof result.current.actions.addNotification).toBe('function');
      expect(typeof result.current.actions.removeNotification).toBe('function');
    });
  });

  describe('Actions', () => {
    it('should set active view', () => {
      const { result } = renderHook(() => useCMS(), { wrapper });
      
      act(() => {
        result.current.actions.setActiveView('media');
      });
      
      expect(result.current.state.activeView).toBe('media');
    });

    it('should toggle sidebar', () => {
      const { result } = renderHook(() => useCMS(), { wrapper });
      
      act(() => {
        result.current.actions.toggleSidebar();
      });
      
      expect(result.current.state.sidebarCollapsed).toBe(true);
      
      act(() => {
        result.current.actions.toggleSidebar();
      });
      
      expect(result.current.state.sidebarCollapsed).toBe(false);
    });

    it('should set preview mode', () => {
      const { result } = renderHook(() => useCMS(), { wrapper });
      
      act(() => {
        result.current.actions.setPreviewMode('mobile');
      });
      
      expect(result.current.state.previewMode).toBe('mobile');
    });

    it('should toggle preview', () => {
      const { result } = renderHook(() => useCMS(), { wrapper });
      
      act(() => {
        result.current.actions.togglePreview();
      });
      
      expect(result.current.state.showPreview).toBe(true);
    });

    it('should set loading state', () => {
      const { result } = renderHook(() => useCMS(), { wrapper });
      
      act(() => {
        result.current.actions.setLoading(true);
      });
      
      expect(result.current.state.isLoading).toBe(true);
    });

    it('should mark as saved', () => {
      const { result } = renderHook(() => useCMS(), { wrapper });
      
      // First mark as having unsaved changes
      act(() => {
        result.current.actions.markUnsavedChanges();
      });
      
      expect(result.current.state.hasUnsavedChanges).toBe(true);
      
      // Then mark as saved
      act(() => {
        result.current.actions.markSaved();
      });
      
      expect(result.current.state.hasUnsavedChanges).toBe(false);
      expect(result.current.state.lastSaved).toBeInstanceOf(Date);
    });
  });

  describe('Notifications', () => {
    it('should add notification with secure UUID', () => {
      const { result } = renderHook(() => useCMS(), { wrapper });
      
      const notification = {
        type: 'success' as const,
        title: 'Test Success',
        message: 'This is a test notification',
      };
      
      act(() => {
        result.current.actions.addNotification(notification);
      });
      
      expect(result.current.state.notifications).toHaveLength(1);
      expect(result.current.state.notifications[0]).toEqual({
        ...notification,
        id: mockUUID,
        timestamp: expect.any(Date),
      });
      
      // Verify crypto.randomUUID was used instead of Math.random
      expect(crypto.randomUUID).toHaveBeenCalledTimes(1);
    });

    it('should remove notification by id', () => {
      const { result } = renderHook(() => useCMS(), { wrapper });
      
      // Add a notification first
      act(() => {
        result.current.actions.addNotification({
          type: 'info',
          title: 'Test',
          message: 'Test message',
        });
      });
      
      expect(result.current.state.notifications).toHaveLength(1);
      
      // Remove the notification
      act(() => {
        result.current.actions.removeNotification(mockUUID);
      });
      
      expect(result.current.state.notifications).toHaveLength(0);
    });

    it('should handle multiple notifications', () => {
      const { result } = renderHook(() => useCMS(), { wrapper });
      
      // Mock different UUIDs for each notification
      vi.spyOn(crypto, 'randomUUID')
        .mockReturnValueOnce('uuid-1')
        .mockReturnValueOnce('uuid-2')
        .mockReturnValueOnce('uuid-3');
      
      // Add multiple notifications
      act(() => {
        result.current.actions.addNotification({
          type: 'success',
          title: 'Success 1',
          message: 'Message 1',
        });
        result.current.actions.addNotification({
          type: 'error', 
          title: 'Error 1',
          message: 'Message 2',
        });
        result.current.actions.addNotification({
          type: 'warning',
          title: 'Warning 1', 
          message: 'Message 3',
        });
      });
      
      expect(result.current.state.notifications).toHaveLength(3);
      expect(result.current.state.notifications[0].id).toBe('uuid-1');
      expect(result.current.state.notifications[1].id).toBe('uuid-2');
      expect(result.current.state.notifications[2].id).toBe('uuid-3');
    });
  });

  describe('Media State', () => {
    it('should toggle media library', () => {
      const { result } = renderHook(() => useCMS(), { wrapper });
      
      act(() => {
        result.current.actions.toggleMediaLibrary();
      });
      
      expect(result.current.state.mediaLibraryOpen).toBe(true);
      
      act(() => {
        result.current.actions.toggleMediaLibrary(false);
      });
      
      expect(result.current.state.mediaLibraryOpen).toBe(false);
    });

    it('should set selected media', () => {
      const { result } = renderHook(() => useCMS(), { wrapper });
      
      const mockMedia = [
        { id: '1', name: 'image1.jpg' },
        { id: '2', name: 'image2.jpg' },
      ];
      
      act(() => {
        result.current.actions.setSelectedMedia(mockMedia);
      });
      
      expect(result.current.state.selectedMedia).toEqual(mockMedia);
    });

    it('should update upload progress', () => {
      const { result } = renderHook(() => useCMS(), { wrapper });
      
      act(() => {
        result.current.actions.updateUploadProgress('file-1', 50);
        result.current.actions.updateUploadProgress('file-2', 75);
      });
      
      expect(result.current.state.uploadProgress).toEqual({
        'file-1': 50,
        'file-2': 75,
      });
    });
  });

  describe('Theme State', () => {
    it('should update custom colors', () => {
      const { result } = renderHook(() => useCMS(), { wrapper });
      
      const newColors = {
        primary: '#FF0000',
        secondary: '#00FF00',
      };
      
      act(() => {
        result.current.actions.updateCustomColors(newColors);
      });
      
      expect(result.current.state.customColors).toEqual({
        primary: '#FF0000',
        secondary: '#00FF00',
        accent: '#FFFFFF',
        background: '#000000',
      });
      expect(result.current.state.hasUnsavedChanges).toBe(true);
    });

    it('should update selected fonts', () => {
      const { result } = renderHook(() => useCMS(), { wrapper });
      
      const newFonts = {
        heading: 'Roboto',
        body: 'Open Sans',
      };
      
      act(() => {
        result.current.actions.updateSelectedFonts(newFonts);
      });
      
      expect(result.current.state.selectedFonts).toEqual({
        heading: 'Roboto',
        body: 'Open Sans',
        accent: 'Inter',
      });
      expect(result.current.state.hasUnsavedChanges).toBe(true);
    });
  });

  describe('Error Handling', () => {
    it('should throw error when used outside provider', () => {
      expect(() => {
        renderHook(() => useCMS());
      }).toThrow('useCMS must be used within a CMSProvider');
    });
  });
});