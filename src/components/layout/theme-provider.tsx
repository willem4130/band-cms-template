'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { themeDefinitions, type ThemeDefinition } from '@/lib/themes/theme-definitions';
import { ThemeManager, generateThemeCSS, injectThemeCSS, applyThemeAnimations } from '@/lib/themes/theme-css-generator';

type ThemeId = keyof typeof themeDefinitions;

interface ThemeContextType {
  themeId: ThemeId;
  isDark: boolean;
  setThemeId: (themeId: ThemeId) => void;
  setIsDark: (isDark: boolean) => void;
  toggleDarkMode: () => void;
  themeConfig: ThemeDefinition;
  themeManager: ThemeManager;
  genre: ThemeDefinition['genre'];
  isHydrated: boolean; // NEW: Track hydration state
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: ThemeId;
  defaultDarkMode?: boolean;
  storageKey?: string;
}

export function ThemeProvider({
  children,
  defaultTheme = 'neonVoltage',
  defaultDarkMode = true,
  storageKey = 'music-theme',
}: ThemeProviderProps) {
  const [themeId, setThemeId] = useState<ThemeId>(defaultTheme);
  const [isDark, setIsDark] = useState(defaultDarkMode);
  const [isHydrated, setIsHydrated] = useState(false);
  const [themeManager] = useState(() => new ThemeManager(themeDefinitions));

  // SAFE localStorage accessor
  const getStoredTheme = useCallback(() => {
    if (typeof window === 'undefined') return null;
    try {
      const stored = localStorage.getItem(storageKey);
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      console.warn('Failed to load theme from localStorage:', error);
      return null;
    }
  }, [storageKey]);

  // SAFE localStorage setter
  const setStoredTheme = useCallback((theme: ThemeId, dark: boolean) => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(storageKey, JSON.stringify({ themeId: theme, isDark: dark }));
    } catch (error) {
      console.warn('Failed to save theme to localStorage:', error);
    }
  }, [storageKey]);

  // PHASE 1: Hydration - Only run client-side initialization
  useEffect(() => {
    // Mark as hydrated immediately
    setIsHydrated(true);

    // Load from localStorage after hydration
    const stored = getStoredTheme();
    if (stored) {
      const { themeId: storedTheme, isDark: storedDark } = stored;
      if (storedTheme && themeDefinitions[storedTheme as ThemeId]) {
        setThemeId(storedTheme as ThemeId);
      }
      if (typeof storedDark === 'boolean') {
        setIsDark(storedDark);
      }
    }
  }, [getStoredTheme]);

  // PHASE 2: Theme Application - Only after hydration
  useEffect(() => {
    if (!isHydrated) return; // CRITICAL: Wait for hydration

    const theme = themeDefinitions[themeId];
    if (!theme) return;

    // Apply theme changes in a single batch
    const applyTheme = () => {
      // 1. Generate and inject CSS
      const css = generateThemeCSS(themeId, theme);
      injectThemeCSS(css);

      // 2. Apply animation configurations
      applyThemeAnimations(theme);

      // 3. Update document classes in one operation
      const root = document.documentElement;
      
      // Remove all existing theme classes
      const classesToRemove = root.className
        .split(' ')
        .filter(className => 
          className.startsWith('theme-') || 
          className === 'dark'
        );
      
      root.classList.remove(...classesToRemove);
      
      // Add new theme classes
      root.classList.add(`theme-${themeId}`);
      if (isDark) {
        root.classList.add('dark');
      }

      // 4. Save to localStorage
      setStoredTheme(themeId, isDark);
    };

    // Use requestAnimationFrame to ensure DOM is ready
    const rafId = requestAnimationFrame(applyTheme);
    
    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [themeId, isDark, isHydrated, setStoredTheme]);

  // PHASE 3: System dark mode listener - Only after hydration
  useEffect(() => {
    if (!isHydrated) return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const handleChange = (e: MediaQueryListEvent) => {
      // Only auto-switch if user hasn't manually set a preference
      const stored = getStoredTheme();
      if (!stored) {
        setIsDark(e.matches);
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [isHydrated, getStoredTheme]);

  const toggleDarkMode = useCallback(() => {
    setIsDark(prev => !prev);
  }, []);

  const handleSetThemeId = useCallback((newThemeId: ThemeId) => {
    if (newThemeId !== themeId) {
      setThemeId(newThemeId);
    }
  }, [themeId]);

  const handleSetIsDark = useCallback((newIsDark: boolean) => {
    if (newIsDark !== isDark) {
      setIsDark(newIsDark);
    }
  }, [isDark]);

  const themeConfig = themeDefinitions[themeId];

  const value: ThemeContextType = {
    themeId,
    isDark,
    setThemeId: handleSetThemeId,
    setIsDark: handleSetIsDark,
    toggleDarkMode,
    themeConfig,
    themeManager,
    genre: themeConfig.genre,
    isHydrated,
  };

  return (
    <ThemeContext.Provider value={value}>
      {/* Prevent flash of unstyled content during hydration */}
      <div suppressHydrationWarning={!isHydrated} style={{ 
        visibility: isHydrated ? 'visible' : 'hidden',
        minHeight: isHydrated ? 'auto' : '100vh' // Maintain height during hydration
      }}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

// Helper hook for theme-aware styling
export function useThemeStyles() {
  const { themeConfig, isDark, isHydrated } = useTheme();
  
  return {
    colors: themeConfig.colors,
    typography: themeConfig.typography,
    animation: themeConfig.animation,
    components: themeConfig.components,
    isDark,
    themeConfig,
    isHydrated, // Expose hydration state
  };
}

// Helper hook for SSR-safe theme access
export function useThemeSSRSafe() {
  const { themeConfig, isDark, isHydrated } = useTheme();
  
  // Return safe defaults during SSR
  if (!isHydrated) {
    return {
      colors: themeDefinitions.neonVoltage.colors,
      typography: themeDefinitions.neonVoltage.typography,
      animation: themeDefinitions.neonVoltage.animation,
      components: themeDefinitions.neonVoltage.components,
      isDark: true,
      themeConfig: themeDefinitions.neonVoltage,
      isHydrated: false,
    };
  }

  return {
    colors: themeConfig.colors,
    typography: themeConfig.typography,
    animation: themeConfig.animation,
    components: themeConfig.components,
    isDark,
    themeConfig,
    isHydrated,
  };
}

// Helper hook for accessing specific theme colors
export function useThemeColors() {
  const { themeConfig } = useTheme();
  return themeConfig.colors;
}

// Helper hook for accessing theme typography
export function useThemeTypography() {
  const { themeConfig } = useTheme();
  return themeConfig.typography;
}