/**
 * Theme Context Provider
 * Domain-specific state management for theme customization, colors, and fonts
 */

'use client';

import React, { createContext, useContext, useReducer, useCallback } from 'react';

// Theme Types
export interface ColorPalette {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  border: string;
  success: string;
  warning: string;
  error: string;
  info: string;
}

export interface FontConfiguration {
  heading: string;
  body: string;
  accent: string;
  mono: string;
}

export interface ThemePreset {
  id: string;
  name: string;
  description?: string;
  colors: Partial<ColorPalette>;
  fonts: Partial<FontConfiguration>;
  category: 'music-genre' | 'mood' | 'style' | 'custom';
}

export interface CustomCSS {
  selector: string;
  properties: Record<string, string>;
  media?: string;
  active: boolean;
}

// Theme State Interface
export interface ThemeState {
  customColors: ColorPalette;
  selectedFonts: FontConfiguration;
  activePreset: string | null;
  availablePresets: ThemePreset[];
  customCSS: CustomCSS[];
  isDarkMode: boolean;
  isHighContrast: boolean;
  animationsEnabled: boolean;
  reducedMotion: boolean;
  fontSize: 'small' | 'medium' | 'large';
  themeHistory: Array<{
    id: string;
    name: string;
    colors: Partial<ColorPalette>;
    fonts: Partial<FontConfiguration>;
    timestamp: Date;
  }>;
  hasUnsavedChanges: boolean;
}

// Theme Actions
export type ThemeAction = 
  | { type: 'UPDATE_CUSTOM_COLORS'; payload: Partial<ColorPalette> }
  | { type: 'SET_CUSTOM_COLORS'; payload: ColorPalette }
  | { type: 'UPDATE_SELECTED_FONTS'; payload: Partial<FontConfiguration> }
  | { type: 'SET_SELECTED_FONTS'; payload: FontConfiguration }
  | { type: 'APPLY_PRESET'; payload: string }
  | { type: 'ADD_PRESET'; payload: ThemePreset }
  | { type: 'UPDATE_PRESET'; payload: ThemePreset }
  | { type: 'REMOVE_PRESET'; payload: string }
  | { type: 'ADD_CUSTOM_CSS'; payload: CustomCSS }
  | { type: 'UPDATE_CUSTOM_CSS'; payload: { index: number; css: CustomCSS } }
  | { type: 'REMOVE_CUSTOM_CSS'; payload: number }
  | { type: 'TOGGLE_CUSTOM_CSS'; payload: number }
  | { type: 'SET_DARK_MODE'; payload: boolean }
  | { type: 'SET_HIGH_CONTRAST'; payload: boolean }
  | { type: 'SET_ANIMATIONS_ENABLED'; payload: boolean }
  | { type: 'SET_REDUCED_MOTION'; payload: boolean }
  | { type: 'SET_FONT_SIZE'; payload: ThemeState['fontSize'] }
  | { type: 'SAVE_TO_HISTORY'; payload: { name: string } }
  | { type: 'LOAD_FROM_HISTORY'; payload: string }
  | { type: 'CLEAR_HISTORY' }
  | { type: 'MARK_SAVED' }
  | { type: 'MARK_UNSAVED_CHANGES' }
  | { type: 'RESET_TO_DEFAULTS' };

// Initial State
const defaultColors: ColorPalette = {
  primary: '#FF6B35',
  secondary: '#000000',
  accent: '#FFFFFF',
  background: '#000000',
  surface: '#1a1a1a',
  text: '#FFFFFF',
  textSecondary: '#CCCCCC',
  border: '#333333',
  success: '#00FF88',
  warning: '#FFB800',
  error: '#FF3366',
  info: '#00CCFF',
};

const defaultFonts: FontConfiguration = {
  heading: 'Inter',
  body: 'Inter',
  accent: 'Inter',
  mono: 'JetBrains Mono',
};

const initialThemeState: ThemeState = {
  customColors: defaultColors,
  selectedFonts: defaultFonts,
  activePreset: null,
  availablePresets: [],
  customCSS: [],
  isDarkMode: true,
  isHighContrast: false,
  animationsEnabled: true,
  reducedMotion: false,
  fontSize: 'medium',
  themeHistory: [],
  hasUnsavedChanges: false,
};

// Reducer
function themeReducer(state: ThemeState, action: ThemeAction): ThemeState {
  switch (action.type) {
    case 'UPDATE_CUSTOM_COLORS':
      return {
        ...state,
        customColors: { ...state.customColors, ...action.payload },
        hasUnsavedChanges: true,
        activePreset: null, // Clear preset when customizing
      };
      
    case 'SET_CUSTOM_COLORS':
      return {
        ...state,
        customColors: action.payload,
        hasUnsavedChanges: true,
      };
      
    case 'UPDATE_SELECTED_FONTS':
      return {
        ...state,
        selectedFonts: { ...state.selectedFonts, ...action.payload },
        hasUnsavedChanges: true,
        activePreset: null, // Clear preset when customizing
      };
      
    case 'SET_SELECTED_FONTS':
      return {
        ...state,
        selectedFonts: action.payload,
        hasUnsavedChanges: true,
      };
      
    case 'APPLY_PRESET': {
      const preset = state.availablePresets.find(p => p.id === action.payload);
      if (!preset) return state;
      
      return {
        ...state,
        customColors: { ...state.customColors, ...preset.colors },
        selectedFonts: { ...state.selectedFonts, ...preset.fonts },
        activePreset: action.payload,
        hasUnsavedChanges: true,
      };
    }
      
    case 'ADD_PRESET':
      return {
        ...state,
        availablePresets: [...state.availablePresets, action.payload],
      };
      
    case 'UPDATE_PRESET':
      return {
        ...state,
        availablePresets: state.availablePresets.map(preset =>
          preset.id === action.payload.id ? action.payload : preset
        ),
      };
      
    case 'REMOVE_PRESET':
      return {
        ...state,
        availablePresets: state.availablePresets.filter(p => p.id !== action.payload),
        activePreset: state.activePreset === action.payload ? null : state.activePreset,
      };
      
    case 'ADD_CUSTOM_CSS':
      return {
        ...state,
        customCSS: [...state.customCSS, action.payload],
        hasUnsavedChanges: true,
      };
      
    case 'UPDATE_CUSTOM_CSS':
      return {
        ...state,
        customCSS: state.customCSS.map((css, index) =>
          index === action.payload.index ? action.payload.css : css
        ),
        hasUnsavedChanges: true,
      };
      
    case 'REMOVE_CUSTOM_CSS':
      return {
        ...state,
        customCSS: state.customCSS.filter((_, index) => index !== action.payload),
        hasUnsavedChanges: true,
      };
      
    case 'TOGGLE_CUSTOM_CSS':
      return {
        ...state,
        customCSS: state.customCSS.map((css, index) =>
          index === action.payload ? { ...css, active: !css.active } : css
        ),
        hasUnsavedChanges: true,
      };
      
    case 'SET_DARK_MODE':
      return { ...state, isDarkMode: action.payload, hasUnsavedChanges: true };
      
    case 'SET_HIGH_CONTRAST':
      return { ...state, isHighContrast: action.payload, hasUnsavedChanges: true };
      
    case 'SET_ANIMATIONS_ENABLED':
      return { ...state, animationsEnabled: action.payload, hasUnsavedChanges: true };
      
    case 'SET_REDUCED_MOTION':
      return { ...state, reducedMotion: action.payload, hasUnsavedChanges: true };
      
    case 'SET_FONT_SIZE':
      return { ...state, fontSize: action.payload, hasUnsavedChanges: true };
      
    case 'SAVE_TO_HISTORY':
      return {
        ...state,
        themeHistory: [
          ...state.themeHistory.slice(-9), // Keep last 10
          {
            id: crypto.randomUUID(),
            name: action.payload.name,
            colors: state.customColors,
            fonts: state.selectedFonts,
            timestamp: new Date(),
          }
        ],
      };
      
    case 'LOAD_FROM_HISTORY': {
      const historyItem = state.themeHistory.find(item => item.id === action.payload);
      if (!historyItem) return state;
      
      return {
        ...state,
        customColors: { ...state.customColors, ...historyItem.colors },
        selectedFonts: { ...state.selectedFonts, ...historyItem.fonts },
        activePreset: null,
        hasUnsavedChanges: true,
      };
    }
      
    case 'CLEAR_HISTORY':
      return { ...state, themeHistory: [] };
      
    case 'MARK_SAVED':
      return { ...state, hasUnsavedChanges: false };
      
    case 'MARK_UNSAVED_CHANGES':
      return { ...state, hasUnsavedChanges: true };
      
    case 'RESET_TO_DEFAULTS':
      return {
        ...state,
        customColors: defaultColors,
        selectedFonts: defaultFonts,
        activePreset: null,
        customCSS: [],
        isDarkMode: true,
        isHighContrast: false,
        fontSize: 'medium',
        hasUnsavedChanges: true,
      };
      
    default:
      return state;
  }
}

// Context
const ThemeContext = createContext<{
  state: ThemeState;
  dispatch: React.Dispatch<ThemeAction>;
  actions: {
    updateCustomColors: (colors: Partial<ColorPalette>) => void;
    setCustomColors: (colors: ColorPalette) => void;
    updateSelectedFonts: (fonts: Partial<FontConfiguration>) => void;
    setSelectedFonts: (fonts: FontConfiguration) => void;
    applyPreset: (presetId: string) => void;
    addPreset: (preset: ThemePreset) => void;
    updatePreset: (preset: ThemePreset) => void;
    removePreset: (presetId: string) => void;
    addCustomCSS: (css: CustomCSS) => void;
    updateCustomCSS: (index: number, css: CustomCSS) => void;
    removeCustomCSS: (index: number) => void;
    toggleCustomCSS: (index: number) => void;
    setDarkMode: (enabled: boolean) => void;
    setHighContrast: (enabled: boolean) => void;
    setAnimationsEnabled: (enabled: boolean) => void;
    setReducedMotion: (enabled: boolean) => void;
    setFontSize: (size: ThemeState['fontSize']) => void;
    saveToHistory: (name: string) => void;
    loadFromHistory: (id: string) => void;
    clearHistory: () => void;
    markSaved: () => void;
    markUnsavedChanges: () => void;
    resetToDefaults: () => void;
  };
} | null>(null);

// Provider Component
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(themeReducer, initialThemeState);

  // Action creators
  const actions = {
    updateCustomColors: useCallback((colors: Partial<ColorPalette>) => {
      dispatch({ type: 'UPDATE_CUSTOM_COLORS', payload: colors });
    }, []),

    setCustomColors: useCallback((colors: ColorPalette) => {
      dispatch({ type: 'SET_CUSTOM_COLORS', payload: colors });
    }, []),

    updateSelectedFonts: useCallback((fonts: Partial<FontConfiguration>) => {
      dispatch({ type: 'UPDATE_SELECTED_FONTS', payload: fonts });
    }, []),

    setSelectedFonts: useCallback((fonts: FontConfiguration) => {
      dispatch({ type: 'SET_SELECTED_FONTS', payload: fonts });
    }, []),

    applyPreset: useCallback((presetId: string) => {
      dispatch({ type: 'APPLY_PRESET', payload: presetId });
    }, []),

    addPreset: useCallback((preset: ThemePreset) => {
      dispatch({ type: 'ADD_PRESET', payload: preset });
    }, []),

    updatePreset: useCallback((preset: ThemePreset) => {
      dispatch({ type: 'UPDATE_PRESET', payload: preset });
    }, []),

    removePreset: useCallback((presetId: string) => {
      dispatch({ type: 'REMOVE_PRESET', payload: presetId });
    }, []),

    addCustomCSS: useCallback((css: CustomCSS) => {
      dispatch({ type: 'ADD_CUSTOM_CSS', payload: css });
    }, []),

    updateCustomCSS: useCallback((index: number, css: CustomCSS) => {
      dispatch({ type: 'UPDATE_CUSTOM_CSS', payload: { index, css } });
    }, []),

    removeCustomCSS: useCallback((index: number) => {
      dispatch({ type: 'REMOVE_CUSTOM_CSS', payload: index });
    }, []),

    toggleCustomCSS: useCallback((index: number) => {
      dispatch({ type: 'TOGGLE_CUSTOM_CSS', payload: index });
    }, []),

    setDarkMode: useCallback((enabled: boolean) => {
      dispatch({ type: 'SET_DARK_MODE', payload: enabled });
    }, []),

    setHighContrast: useCallback((enabled: boolean) => {
      dispatch({ type: 'SET_HIGH_CONTRAST', payload: enabled });
    }, []),

    setAnimationsEnabled: useCallback((enabled: boolean) => {
      dispatch({ type: 'SET_ANIMATIONS_ENABLED', payload: enabled });
    }, []),

    setReducedMotion: useCallback((enabled: boolean) => {
      dispatch({ type: 'SET_REDUCED_MOTION', payload: enabled });
    }, []),

    setFontSize: useCallback((size: ThemeState['fontSize']) => {
      dispatch({ type: 'SET_FONT_SIZE', payload: size });
    }, []),

    saveToHistory: useCallback((name: string) => {
      dispatch({ type: 'SAVE_TO_HISTORY', payload: { name } });
    }, []),

    loadFromHistory: useCallback((id: string) => {
      dispatch({ type: 'LOAD_FROM_HISTORY', payload: id });
    }, []),

    clearHistory: useCallback(() => {
      dispatch({ type: 'CLEAR_HISTORY' });
    }, []),

    markSaved: useCallback(() => {
      dispatch({ type: 'MARK_SAVED' });
    }, []),

    markUnsavedChanges: useCallback(() => {
      dispatch({ type: 'MARK_UNSAVED_CHANGES' });
    }, []),

    resetToDefaults: useCallback(() => {
      dispatch({ type: 'RESET_TO_DEFAULTS' });
    }, []),
  };

  return (
    <ThemeContext.Provider value={{ state, dispatch, actions }}>
      {children}
    </ThemeContext.Provider>
  );
}

// Hook to use Theme context
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

export default ThemeProvider;