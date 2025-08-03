/**
 * Configuration Manager Hook
 * Centralized state management for all configuration data with backend integration
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import ConfigurationService, { 
  BandData, 
  BandMember, 
  ThemeConfig, 
  ComponentConfig, 
  AnimationConfig,
  ApiResponse 
} from '@/lib/services/config-service';
import { EffectsConfig } from '@/types/effects';
import { MusicGenre } from '@/lib/themes/theme-config';

// Configuration state interface
interface ConfigState {
  // Loading states
  isLoading: boolean;
  isInitialized: boolean;
  
  // Data states
  bandData: BandData | null;
  bandMembers: BandMember[];
  themes: ThemeConfig[];
  components: ComponentConfig[];
  effects: AnimationConfig[];
  
  // UI states
  activeThemeId: string | null;
  previewMode: boolean;
  hasUnsavedChanges: boolean;
  lastSyncTime: Date | null;
  
  // Error handling
  errors: Record<string, string>;
  
  // Actions
  setBandData: (data: BandData | null) => void;
  setBandMembers: (members: BandMember[]) => void;
  setThemes: (themes: ThemeConfig[]) => void;
  setComponents: (components: ComponentConfig[]) => void;
  setEffects: (effects: AnimationConfig[]) => void;
  setActiveTheme: (themeId: string | null) => void;
  setPreviewMode: (enabled: boolean) => void;
  setUnsavedChanges: (hasChanges: boolean) => void;
  setLoading: (loading: boolean) => void;
  setError: (key: string, error: string) => void;
  clearError: (key: string) => void;
  clearAllErrors: () => void;
  markSynced: () => void;
}

// Create Zustand store with middleware
const useConfigStore = create<ConfigState>()(
  subscribeWithSelector(
    immer((set, get) => ({
      // Initial state
      isLoading: false,
      isInitialized: false,
      bandData: null,
      bandMembers: [],
      themes: [],
      components: [],
      effects: [],
      activeThemeId: null,
      previewMode: false,
      hasUnsavedChanges: false,
      lastSyncTime: null,
      errors: {},

      // Actions
      setBandData: (data) => set((state) => {
        state.bandData = data;
      }),

      setBandMembers: (members) => set((state) => {
        state.bandMembers = members;
      }),

      setThemes: (themes) => set((state) => {
        state.themes = themes;
        // Set active theme to default if not set
        if (!state.activeThemeId && themes.length > 0) {
          const defaultTheme = themes.find(t => t.isDefault) || themes[0];
          state.activeThemeId = defaultTheme.id;
        }
      }),

      setComponents: (components) => set((state) => {
        state.components = components;
      }),

      setEffects: (effects) => set((state) => {
        state.effects = effects;
      }),

      setActiveTheme: (themeId) => set((state) => {
        state.activeThemeId = themeId;
      }),

      setPreviewMode: (enabled) => set((state) => {
        state.previewMode = enabled;
      }),

      setUnsavedChanges: (hasChanges) => set((state) => {
        state.hasUnsavedChanges = hasChanges;
      }),

      setLoading: (loading) => set((state) => {
        state.isLoading = loading;
      }),

      setError: (key, error) => set((state) => {
        state.errors[key] = error;
      }),

      clearError: (key) => set((state) => {
        delete state.errors[key];
      }),

      clearAllErrors: () => set((state) => {
        state.errors = {};
      }),

      markSynced: () => set((state) => {
        state.lastSyncTime = new Date();
        state.hasUnsavedChanges = false;
      }),
    }))
  )
);

/**
 * Configuration Manager Hook
 */
export function useConfigManager(tenantSlug: string) {
  const configService = useMemo(() => new ConfigurationService(tenantSlug), [tenantSlug]);
  
  const {
    isLoading,
    isInitialized,
    bandData,
    bandMembers,
    themes,
    components,
    effects,
    activeThemeId,
    previewMode,
    hasUnsavedChanges,
    lastSyncTime,
    errors,
    setBandData,
    setBandMembers,
    setThemes,
    setComponents,
    setEffects,
    setActiveTheme,
    setPreviewMode,
    setUnsavedChanges,
    setLoading,
    setError,
    clearError,
    clearAllErrors,
    markSynced,
  } = useConfigStore();

  // Initialize configuration data
  const initialize = useCallback(async (forceReset = false) => {
    if (isInitialized && !forceReset) return;
    
    setLoading(true);
    clearAllErrors();

    try {
      // Check if tenant is initialized
      const statusResponse = await configService.getTenantStatus();
      
      if (!statusResponse.success) {
        // Try to initialize with static data
        const initResponse = await configService.initializeTenant();
        if (!initResponse.success) {
          throw new Error(initResponse.error || 'Failed to initialize tenant');
        }
      }

      // Load all configuration data in parallel
      const [bandResponse, membersResponse, themesResponse, componentsResponse, effectsResponse] = await Promise.all([
        configService.getBandData(['members', 'albums', 'tours', 'social']),
        configService.getBandMembers(),
        configService.getThemes({ includePresets: true }),
        configService.getComponents({ includeVariants: true }),
        configService.getEffects({ includePresets: true })
      ]);

      // Update state with loaded data
      if (bandResponse.success) setBandData(bandResponse.data || null);
      if (membersResponse.success) setBandMembers(membersResponse.data || []);
      if (themesResponse.success) setThemes(themesResponse.data.themes || []);
      if (componentsResponse.success) setComponents(componentsResponse.data.configurations || []);
      if (effectsResponse.success) setEffects(effectsResponse.data.configurations || []);

      markSynced();
      useConfigStore.setState({ isInitialized: true });

    } catch (error) {
      setError('initialization', error instanceof Error ? error.message : 'Failed to initialize');
    } finally {
      setLoading(false);
    }
  }, [configService, isInitialized, setLoading, clearAllErrors, setBandData, setBandMembers, setThemes, setComponents, setEffects, markSynced, setError]);

  // Band data operations
  const updateBandData = useCallback(async (updates: Partial<BandData>) => {
    setLoading(true);
    clearError('band');

    try {
      const response = await configService.updateBandData(updates);
      if (response.success) {
        setBandData(response.data || null);
        setUnsavedChanges(true);
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to update band data');
      }
    } catch (error) {
      setError('band', error instanceof Error ? error.message : 'Update failed');
      throw error;
    } finally {
      setLoading(false);
    }
  }, [configService, setLoading, clearError, setBandData, setUnsavedChanges, setError]);

  // Band member operations
  const createBandMember = useCallback(async (member: Omit<BandMember, 'id'>) => {
    setLoading(true);
    clearError('members');

    try {
      const response = await configService.createBandMember(member);
      if (response.success) {
        if (response.data) setBandMembers([...bandMembers, response.data]);
        setUnsavedChanges(true);
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to create band member');
      }
    } catch (error) {
      setError('members', error instanceof Error ? error.message : 'Creation failed');
      throw error;
    } finally {
      setLoading(false);
    }
  }, [configService, bandMembers, setLoading, clearError, setBandMembers, setUnsavedChanges, setError]);

  const updateBandMember = useCallback(async (memberId: string, updates: Partial<BandMember>) => {
    setLoading(true);
    clearError('members');

    try {
      const response = await configService.updateBandMember(memberId, updates);
      if (response.success) {
        const updatedMembers = bandMembers.map(m => m.id === memberId ? (response.data || m) : m);
        setBandMembers(updatedMembers);
        setUnsavedChanges(true);
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to update band member');
      }
    } catch (error) {
      setError('members', error instanceof Error ? error.message : 'Update failed');
      throw error;
    } finally {
      setLoading(false);
    }
  }, [configService, bandMembers, setLoading, clearError, setBandMembers, setUnsavedChanges, setError]);

  const deleteBandMember = useCallback(async (memberId: string, hardDelete = false) => {
    setLoading(true);
    clearError('members');

    try {
      const response = await configService.deleteBandMember(memberId, hardDelete);
      if (response.success) {
        const updatedMembers = hardDelete 
          ? bandMembers.filter(m => m.id !== memberId)
          : bandMembers.map(m => m.id === memberId ? { ...m, isActive: false } : m);
        setBandMembers(updatedMembers);
        setUnsavedChanges(true);
        return true;
      } else {
        throw new Error(response.error || 'Failed to delete band member');
      }
    } catch (error) {
      setError('members', error instanceof Error ? error.message : 'Deletion failed');
      throw error;
    } finally {
      setLoading(false);
    }
  }, [configService, bandMembers, setLoading, clearError, setBandMembers, setUnsavedChanges, setError]);

  // Theme operations
  const applyPresetTheme = useCallback(async (genre: MusicGenre) => {
    setLoading(true);
    clearError('themes');

    try {
      const response = await configService.applyPresetTheme(genre);
      if (response.success) {
        // Refresh themes list
        const themesResponse = await configService.getThemes();
        if (themesResponse.success) {
          setThemes(themesResponse.data.themes || []);
          if (response.data) setActiveTheme(response.data.id);
          setUnsavedChanges(true);
        }
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to apply preset theme');
      }
    } catch (error) {
      setError('themes', error instanceof Error ? error.message : 'Theme application failed');
      throw error;
    } finally {
      setLoading(false);
    }
  }, [configService, setLoading, clearError, setThemes, setActiveTheme, setUnsavedChanges, setError]);

  const setDefaultTheme = useCallback(async (themeId: string) => {
    setLoading(true);
    clearError('themes');

    try {
      const response = await configService.setDefaultTheme(themeId);
      if (response.success) {
        const updatedThemes = themes.map(t => ({ ...t, isDefault: t.id === themeId }));
        setThemes(updatedThemes);
        setActiveTheme(themeId);
        setUnsavedChanges(true);
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to set default theme');
      }
    } catch (error) {
      setError('themes', error instanceof Error ? error.message : 'Theme update failed');
      throw error;
    } finally {
      setLoading(false);
    }
  }, [configService, themes, setLoading, clearError, setThemes, setActiveTheme, setUnsavedChanges, setError]);

  // Effects operations
  const applyGenreEffects = useCallback(async (genre: MusicGenre) => {
    setLoading(true);
    clearError('effects');

    try {
      const response = await configService.applyGenreEffects(genre);
      if (response.success) {
        // Refresh effects list
        const effectsResponse = await configService.getEffects();
        if (effectsResponse.success) {
          setEffects(effectsResponse.data.configurations || []);
          setUnsavedChanges(true);
        }
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to apply genre effects');
      }
    } catch (error) {
      setError('effects', error instanceof Error ? error.message : 'Effects application failed');
      throw error;
    } finally {
      setLoading(false);
    }
  }, [configService, setLoading, clearError, setEffects, setUnsavedChanges, setError]);

  const updateGlobalEffects = useCallback(async (config: EffectsConfig) => {
    setLoading(true);
    clearError('effects');

    try {
      const response = await configService.updateGlobalEffects(config);
      if (response.success) {
        const updatedEffects = effects.filter(e => e.component !== 'global');
        if (response.data) setEffects([response.data, ...updatedEffects]);
        setUnsavedChanges(true);
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to update effects');
      }
    } catch (error) {
      setError('effects', error instanceof Error ? error.message : 'Effects update failed');
      throw error;
    } finally {
      setLoading(false);
    }
  }, [configService, effects, setLoading, clearError, setEffects, setUnsavedChanges, setError]);

  // Component operations
  const applyComponentVariant = useCallback(async (component: string, variant: string, section?: string) => {
    setLoading(true);
    clearError('components');

    try {
      const response = await configService.applyComponentVariant(component, variant, section);
      if (response.success) {
        // Update or add component configuration
        const existingIndex = components.findIndex(c => 
          c.component === component && c.variant === variant && c.section === section
        );
        
        if (response.data) {
          if (existingIndex >= 0) {
            const updatedComponents = [...components];
            updatedComponents[existingIndex] = response.data;
            setComponents(updatedComponents);
          } else {
            setComponents([...components, response.data]);
          }
        }
        
        setUnsavedChanges(true);
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to apply component variant');
      }
    } catch (error) {
      setError('components', error instanceof Error ? error.message : 'Component update failed');
      throw error;
    } finally {
      setLoading(false);
    }
  }, [configService, components, setLoading, clearError, setComponents, setUnsavedChanges, setError]);

  // Computed values
  const activeTheme = useMemo(() => {
    return themes.find(t => t.id === activeThemeId) || themes.find(t => t.isDefault) || themes[0] || null;
  }, [themes, activeThemeId]);

  const globalEffects = useMemo(() => {
    return effects.find(e => e.component === 'global') || null;
  }, [effects]);

  const hasErrors = useMemo(() => {
    return Object.keys(errors).length > 0;
  }, [errors]);

  // Initialize on mount
  useEffect(() => {
    initialize();
  }, [initialize]);

  return {
    // State
    isLoading,
    isInitialized,
    bandData,
    bandMembers,
    themes,
    components,
    effects,
    activeTheme,
    globalEffects,
    previewMode,
    hasUnsavedChanges,
    lastSyncTime,
    errors,
    hasErrors,

    // Actions
    initialize,
    setPreviewMode,
    
    // Band operations
    updateBandData,
    createBandMember,
    updateBandMember,
    deleteBandMember,
    
    // Theme operations
    applyPresetTheme,
    setDefaultTheme,
    
    // Effects operations
    applyGenreEffects,
    updateGlobalEffects,
    
    // Component operations
    applyComponentVariant,
    
    // Error handling
    clearError,
    clearAllErrors,
  };
}

export default useConfigManager;