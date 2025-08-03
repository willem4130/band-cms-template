'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { 
  ThemeDefinition, 
  themeDefinitions, 
  generateThemeCSS, 
  getAllThemeCSS 
} from '@/lib/themes/theme-definitions';

interface ThemeContextType {
  currentTheme: string;
  themeDefinition: ThemeDefinition | null;
  availableThemes: ThemeDefinition[];
  setTheme: (themeId: string) => void;
  previewTheme: (themeId: string) => void;
  clearPreview: () => void;
  isPreviewMode: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
  defaultTheme?: string;
  storageKey?: string;
}

export function ThemeProvider({ 
  children, 
  defaultTheme = 'neonVoltage', 
  storageKey = 'music-cms-theme' 
}: ThemeProviderProps) {
  const [currentTheme, setCurrentTheme] = useState<string>(defaultTheme);
  const [previewTheme, setPreviewTheme] = useState<string | null>(null);
  const [isClient, setIsClient] = useState(false);

  // Client-side hydration
  useEffect(() => {
    setIsClient(true);
    
    // Load theme from localStorage
    const savedTheme = localStorage.getItem(storageKey);
    if (savedTheme && themeDefinitions[savedTheme]) {
      setCurrentTheme(savedTheme);
    }
  }, [storageKey]);

  // Apply theme to document
  useEffect(() => {
    if (!isClient) return;

    const activeTheme = previewTheme || currentTheme;
    
    // Set data-theme attribute
    document.documentElement.setAttribute('data-theme', activeTheme);
    
    // Inject CSS if not already present
    const existingStyle = document.getElementById('theme-styles');
    if (!existingStyle) {
      const styleElement = document.createElement('style');
      styleElement.id = 'theme-styles';
      styleElement.textContent = getAllThemeCSS();
      document.head.appendChild(styleElement);
    }

    // Save to localStorage (only for actual theme changes, not previews)
    if (!previewTheme) {
      localStorage.setItem(storageKey, currentTheme);
    }
  }, [currentTheme, previewTheme, isClient, storageKey]);

  const setTheme = (themeId: string) => {
    if (themeDefinitions[themeId]) {
      setCurrentTheme(themeId);
      setPreviewTheme(null); // Clear any preview
    }
  };

  const handlePreviewTheme = (themeId: string) => {
    if (themeDefinitions[themeId]) {
      setPreviewTheme(themeId);
    }
  };

  const clearPreview = () => {
    setPreviewTheme(null);
  };

  const activeTheme = previewTheme || currentTheme;
  const themeDefinition = themeDefinitions[activeTheme] || null;
  const availableThemes = Object.values(themeDefinitions);

  const value: ThemeContextType = {
    currentTheme: activeTheme,
    themeDefinition,
    availableThemes,
    setTheme,
    previewTheme: handlePreviewTheme,
    clearPreview,
    isPreviewMode: Boolean(previewTheme),
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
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

// Utility hooks for specific theme properties
export function useThemeColors() {
  const { themeDefinition } = useTheme();
  return themeDefinition?.colors || null;
}

export function useThemeTypography() {
  const { themeDefinition } = useTheme();
  return themeDefinition?.typography || null;
}

export function useThemeAnimation() {
  const { themeDefinition } = useTheme();
  return themeDefinition?.animation || null;
}

export function useThemeComponents() {
  const { themeDefinition } = useTheme();
  return themeDefinition?.components || null;
}