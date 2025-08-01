'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { MusicGenre, getThemeClassNames, getThemeByGenre } from '@/lib/themes/theme-config';

interface ThemeContextType {
  genre: MusicGenre;
  isDark: boolean;
  setGenre: (genre: MusicGenre) => void;
  setIsDark: (isDark: boolean) => void;
  toggleDarkMode: () => void;
  themeConfig: ReturnType<typeof getThemeByGenre>;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: React.ReactNode;
  defaultGenre?: MusicGenre;
  defaultDarkMode?: boolean;
  storageKey?: string;
}

export function ThemeProvider({
  children,
  defaultGenre = 'neutral',
  defaultDarkMode = false,
  storageKey = 'music-theme',
}: ThemeProviderProps) {
  const [genre, setGenre] = useState<MusicGenre>(defaultGenre);
  const [isDark, setIsDark] = useState(defaultDarkMode);
  const [mounted, setMounted] = useState(false);

  // Load theme from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const { genre: storedGenre, isDark: storedDark } = JSON.parse(stored);
        setGenre(storedGenre || defaultGenre);
        setIsDark(storedDark ?? defaultDarkMode);
      }
    } catch (error) {
      console.warn('Failed to load theme from localStorage:', error);
    }
    setMounted(true);
  }, [storageKey, defaultGenre, defaultDarkMode]);

  // Apply theme classes to document
  useEffect(() => {
    if (!mounted) return;

    const root = document.documentElement;
    const themeClass = getThemeClassNames(genre, isDark);
    
    // Remove all existing theme classes
    root.className = root.className
      .split(' ')
      .filter(className => 
        !className.startsWith('theme-') && 
        className !== 'dark'
      )
      .join(' ');
    
    // Add new theme classes
    root.classList.add(...themeClass.split(' '));

    // Save to localStorage
    try {
      localStorage.setItem(storageKey, JSON.stringify({ genre, isDark }));
    } catch (error) {
      console.warn('Failed to save theme to localStorage:', error);
    }
  }, [genre, isDark, mounted, storageKey]);

  // Listen for system dark mode changes
  useEffect(() => {
    if (!mounted) return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const handleChange = (e: MediaQueryListEvent) => {
      // Only auto-switch if user hasn't manually set a preference
      const hasManualPreference = localStorage.getItem(storageKey);
      if (!hasManualPreference) {
        setIsDark(e.matches);
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [mounted, storageKey]);

  const toggleDarkMode = () => {
    setIsDark(prev => !prev);
  };

  const themeConfig = getThemeByGenre(genre);

  const value: ThemeContextType = {
    genre,
    isDark,
    setGenre,
    setIsDark,
    toggleDarkMode,
    themeConfig,
  };

  return (
    <ThemeContext.Provider value={value}>
      <div suppressHydrationWarning={!mounted}>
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
  const { themeConfig, isDark } = useTheme();
  
  return {
    primaryColor: themeConfig.primaryColor,
    secondaryColor: themeConfig.secondaryColor,
    accentColor: themeConfig.accentColor,
    backgroundColor: themeConfig.backgroundColor,
    foregroundColor: themeConfig.foregroundColor,
    isDark,
    themeConfig,
  };
}