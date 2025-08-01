/**
 * Admin Configuration Hook
 * Manages admin interface state and configuration
 */

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { GSAPConfig } from '@/types/animation';
import { EffectsConfig } from '@/types/effects';
import { AdminConfig, ConfigurationUpdate, DEFAULT_ADMIN_CONFIG } from '@/lib/admin/admin-config';
import { getConfigurableGSAP } from '@/lib/gsap/configurable-gsap';
import { getPreviewSystem } from '@/lib/admin/preview-system';

// Admin store interface
interface AdminStore {
  config: AdminConfig;
  isAdminPanelOpen: boolean;
  activeTab: 'animations' | 'effects' | 'performance' | 'presets';
  selectedAnimation: string | null;
  selectedEffect: string | null;
  previewMode: boolean;
  isLoading: boolean;
  lastSaved: number | null;
  unsavedChanges: boolean;
  
  // Actions
  updateConfig: (updates: Partial<AdminConfig>) => void;
  setAdminPanelOpen: (open: boolean) => void;
  setActiveTab: (tab: AdminStore['activeTab']) => void;
  setSelectedAnimation: (id: string | null) => void;
  setSelectedEffect: (id: string | null) => void;
  setPreviewMode: (enabled: boolean) => void;
  setLoading: (loading: boolean) => void;
  markSaved: () => void;
  markUnsaved: () => void;
  resetToDefaults: () => void;
}

// Create admin store
const useAdminStore = create<AdminStore>()(
  persist(
    (set, get) => ({
      config: DEFAULT_ADMIN_CONFIG,
      isAdminPanelOpen: false,
      activeTab: 'animations',
      selectedAnimation: null,
      selectedEffect: null,
      previewMode: true,
      isLoading: false,
      lastSaved: null,
      unsavedChanges: false,

      updateConfig: (updates) => {
        set((state) => ({
          config: { ...state.config, ...updates },
          unsavedChanges: true
        }));
      },

      setAdminPanelOpen: (open) => {
        set({ isAdminPanelOpen: open });
      },

      setActiveTab: (tab) => {
        set({ activeTab: tab, selectedAnimation: null, selectedEffect: null });
      },

      setSelectedAnimation: (id) => {
        set({ selectedAnimation: id, selectedEffect: null });
      },

      setSelectedEffect: (id) => {
        set({ selectedEffect: id, selectedAnimation: null });
      },

      setPreviewMode: (enabled) => {
        set({ previewMode: enabled });
      },

      setLoading: (loading) => {
        set({ isLoading: loading });
      },

      markSaved: () => {
        set({ lastSaved: Date.now(), unsavedChanges: false });
      },

      markUnsaved: () => {
        set({ unsavedChanges: true });
      },

      resetToDefaults: () => {
        set({
          config: DEFAULT_ADMIN_CONFIG,
          selectedAnimation: null,
          selectedEffect: null,
          unsavedChanges: true
        });
      }
    }),
    {
      name: 'admin-config-store',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        config: state.config,
        lastSaved: state.lastSaved
      })
    }
  )
);

// Main admin configuration hook
export function useAdminConfig() {
  const store = useAdminStore();
  const [configHistory, setConfigHistory] = useState<GSAPConfig[]>([]);
  const [effectsHistory, setEffectsHistory] = useState<Partial<EffectsConfig>[]>([]);
  const updateQueueRef = useRef<ConfigurationUpdate[]>([]);
  const autoSaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-save functionality
  useEffect(() => {
    if (!store.config.ui.autoSave || !store.unsavedChanges) return;

    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
    }

    autoSaveTimeoutRef.current = setTimeout(() => {
      saveConfiguration();
    }, 2000); // Auto-save after 2 seconds of inactivity

    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
    };
  }, [store.config, store.unsavedChanges]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyboard = (event: KeyboardEvent) => {
      // Admin panel toggle (Ctrl+Shift+A)
      if (event.ctrlKey && event.shiftKey && event.key === 'A') {
        event.preventDefault();
        store.setAdminPanelOpen(!store.isAdminPanelOpen);
      }

      // Save configuration (Ctrl+S)
      if (event.ctrlKey && event.key === 's' && store.isAdminPanelOpen) {
        event.preventDefault();
        saveConfiguration();
      }

      // Preview mode toggle (Ctrl+P)
      if (event.ctrlKey && event.key === 'p' && store.isAdminPanelOpen) {
        event.preventDefault();
        store.setPreviewMode(!store.previewMode);
      }

      // Tab switching (1-4 keys)
      if (store.isAdminPanelOpen && !event.ctrlKey && !event.shiftKey) {
        const tabMap: Record<string, AdminStore['activeTab']> = {
          '1': 'animations',
          '2': 'effects',
          '3': 'performance',
          '4': 'presets'
        };
        
        if (tabMap[event.key]) {
          event.preventDefault();
          store.setActiveTab(tabMap[event.key]);
        }
      }
    };

    document.addEventListener('keydown', handleKeyboard);
    return () => document.removeEventListener('keydown', handleKeyboard);
  }, [store.isAdminPanelOpen, store.previewMode]);

  // Configuration update with debouncing
  const updateConfiguration = useCallback(
    (update: ConfigurationUpdate) => {
      updateQueueRef.current.push(update);
      store.markUnsaved();

      // Debounce updates for preview
      if (store.previewMode && update.preview !== false) {
        const previewSystem = getPreviewSystem();
        
        setTimeout(() => {
          if (update.type === 'animation' && store.selectedAnimation) {
            // Preview animation update would go here
            console.log('Previewing animation update:', update);
          } else if (update.type === 'effect' && store.selectedEffect) {
            // Preview effect update would go here
            console.log('Previewing effect update:', update);
          }
        }, store.config.ui.previewDelay);
      }
    },
    [store.previewMode, store.config.ui.previewDelay, store.selectedAnimation, store.selectedEffect]
  );

  // Save configuration
  const saveConfiguration = useCallback(async () => {
    if (!store.unsavedChanges) return;

    store.setLoading(true);
    
    try {
      // Here you would typically save to your backend/database
      // For now, we'll just simulate the save
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Process queued updates
      const updates = [...updateQueueRef.current];
      updateQueueRef.current = [];
      
      // Apply updates to GSAP instance if needed
      const gsapInstance = getConfigurableGSAP();
      updates.forEach(update => {
        if (update.type === 'animation') {
          // Apply animation updates
          console.log('Applying animation update:', update);
        }
      });

      store.markSaved();
      
      // Add to history for undo functionality
      if (updates.length > 0) {
        setConfigHistory(prev => [...prev.slice(-9), ...updates.filter(u => u.type === 'animation').map(() => ({} as GSAPConfig))]);
      }
      
    } catch (error) {
      console.error('Failed to save configuration:', error);
      // You might want to show a toast notification here
    } finally {
      store.setLoading(false);
    }
  }, [store.unsavedChanges]);

  // Load animation configuration
  const loadAnimationConfig = useCallback(async (animationId: string): Promise<GSAPConfig | null> => {
    store.setLoading(true);
    
    try {
      // This would typically load from your backend
      // For now, return a mock configuration
      await new Promise(resolve => setTimeout(resolve, 200));
      
      const mockConfig: GSAPConfig = {
        id: animationId,
        name: `Animation ${animationId}`,
        selector: '.animated-element',
        to: { opacity: 1, y: 0 },
        timeline: { duration: 1, ease: 'power2.out' },
        trigger: { type: 'scroll' }
      };
      
      return mockConfig;
    } catch (error) {
      console.error('Failed to load animation config:', error);
      return null;
    } finally {
      store.setLoading(false);
    }
  }, []);

  // Save animation configuration
  const saveAnimationConfig = useCallback(async (config: GSAPConfig): Promise<boolean> => {
    store.setLoading(true);
    
    try {
      // This would typically save to your backend
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // Update local GSAP instance
      const gsapInstance = getConfigurableGSAP();
      gsapInstance.updateConfig(config.id, config);
      
      store.markSaved();
      return true;
    } catch (error) {
      console.error('Failed to save animation config:', error);
      return false;
    } finally {
      store.setLoading(false);
    }
  }, []);

  // Load effects configuration
  const loadEffectsConfig = useCallback(async (): Promise<Partial<EffectsConfig> | null> => {
    store.setLoading(true);
    
    try {
      // This would typically load from your backend
      await new Promise(resolve => setTimeout(resolve, 200));
      
      // Return current effects config or load from store
      return {}; // Mock empty config
    } catch (error) {
      console.error('Failed to load effects config:', error);
      return null;
    } finally {
      store.setLoading(false);
    }
  }, []);

  // Save effects configuration
  const saveEffectsConfig = useCallback(async (config: Partial<EffectsConfig>): Promise<boolean> => {
    store.setLoading(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // Here you would save to your effects system
      store.markSaved();
      return true;
    } catch (error) {
      console.error('Failed to save effects config:', error);
      return false;
    } finally {
      store.setLoading(false);
    }
  }, []);

  // Export configuration
  const exportConfiguration = useCallback(() => {
    const exportData = {
      adminConfig: store.config,
      timestamp: Date.now(),
      version: '1.0.0'
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json'
    });
    
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `admin-config-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [store.config]);

  // Import configuration
  const importConfiguration = useCallback((file: File) => {
    return new Promise<boolean>((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target?.result as string);
          
          if (data.adminConfig) {
            store.updateConfig(data.adminConfig);
            store.markUnsaved();
            resolve(true);
          } else {
            reject(new Error('Invalid configuration file format'));
          }
        } catch (error) {
          reject(new Error('Failed to parse configuration file'));
        }
      };
      
      reader.onerror = () => {
        reject(new Error('Failed to read file'));
      };
      
      reader.readAsText(file);
    });
  }, []);

  // Undo last change
  const undo = useCallback(() => {
    if (configHistory.length > 0) {
      const lastConfig = configHistory[configHistory.length - 1];
      setConfigHistory(prev => prev.slice(0, -1));
      // Apply undo logic here
      store.markUnsaved();
    }
  }, [configHistory]);

  // Check if can undo
  const canUndo = configHistory.length > 0;

  return {
    // State
    config: store.config,
    isAdminPanelOpen: store.isAdminPanelOpen,
    activeTab: store.activeTab,
    selectedAnimation: store.selectedAnimation,
    selectedEffect: store.selectedEffect,
    previewMode: store.previewMode,
    isLoading: store.isLoading,
    lastSaved: store.lastSaved,
    unsavedChanges: store.unsavedChanges,
    canUndo,

    // Actions
    updateConfig: store.updateConfig,
    setAdminPanelOpen: store.setAdminPanelOpen,
    setActiveTab: store.setActiveTab,
    setSelectedAnimation: store.setSelectedAnimation,
    setSelectedEffect: store.setSelectedEffect,
    setPreviewMode: store.setPreviewMode,
    resetToDefaults: store.resetToDefaults,
    
    // Configuration methods
    updateConfiguration,
    saveConfiguration,
    loadAnimationConfig,
    saveAnimationConfig,
    loadEffectsConfig,
    saveEffectsConfig,
    exportConfiguration,
    importConfiguration,
    undo
  };
}

// Simplified hook for UI state only
export function useAdminUI() {
  const {
    isAdminPanelOpen,
    activeTab,
    selectedAnimation,
    selectedEffect,
    previewMode,
    isLoading,
    setAdminPanelOpen,
    setActiveTab,
    setSelectedAnimation,
    setSelectedEffect,
    setPreviewMode
  } = useAdminConfig();

  return {
    isAdminPanelOpen,
    activeTab,
    selectedAnimation,
    selectedEffect,
    previewMode,
    isLoading,
    setAdminPanelOpen,
    setActiveTab,
    setSelectedAnimation,
    setSelectedEffect,
    setPreviewMode
  };
}

// Hook for configuration management only
export function useAdminConfigActions() {
  const {
    config,
    updateConfig,
    saveConfiguration,
    loadAnimationConfig,
    saveAnimationConfig,
    loadEffectsConfig,
    saveEffectsConfig,
    exportConfiguration,
    importConfiguration,
    resetToDefaults,
    undo,
    canUndo,
    unsavedChanges,
    lastSaved
  } = useAdminConfig();

  return {
    config,
    updateConfig,
    saveConfiguration,
    loadAnimationConfig,
    saveAnimationConfig,
    loadEffectsConfig,
    saveEffectsConfig,
    exportConfiguration,
    importConfiguration,
    resetToDefaults,
    undo,
    canUndo,
    unsavedChanges,
    lastSaved
  };
}

export default useAdminConfig;