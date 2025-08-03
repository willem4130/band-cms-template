'use client';

import { ThemeDefinition } from './theme-definitions';

/**
 * Generate CSS custom properties for a theme
 */
export function generateThemeCSS(themeId: string, theme: ThemeDefinition): string {
  const { colors, typography, animation, components } = theme;

  return `
    .theme-${themeId} {
      /* ===== COLORS ===== */
      --color-primary: ${colors.primary};
      --color-secondary: ${colors.secondary};
      --color-accent: ${colors.accent};
      --color-background-primary: ${colors.background.primary};
      --color-background-secondary: ${colors.background.secondary};
      --color-background-tertiary: ${colors.background.tertiary};
      --color-text-primary: ${colors.text.primary};
      --color-text-secondary: ${colors.text.secondary};
      --color-text-accent: ${colors.text.accent};
      ${colors.effects?.shadow ? `--color-shadow: ${colors.effects.shadow};` : ''}
      ${colors.effects?.glow ? `--color-glow: ${colors.effects.glow};` : ''}
      ${colors.effects?.gradient ? `--color-gradient: ${colors.effects.gradient};` : ''}
      ${colors.effects?.border ? `--color-border: ${colors.effects.border};` : ''}

      /* ===== TYPOGRAPHY ===== */
      --font-primary: ${typography.primary.family};
      --font-secondary: ${typography.secondary.family};
      --font-display: ${typography.display.family};
      
      --text-xs: ${typography.scale.xs};
      --text-sm: ${typography.scale.sm};
      --text-base: ${typography.scale.base};
      --text-lg: ${typography.scale.lg};
      --text-xl: ${typography.scale.xl};
      --text-2xl: ${typography.scale['2xl']};
      /* Typography scales and families are defined above */

      /* ===== COMPONENT STYLING ===== */
      /* Note: Components use Tailwind class strings from theme definitions */
    }
  `;
}

/**
 * Generate complete CSS for all themes
 */
export function generateAllThemesCSS(themes: Record<string, ThemeDefinition>): string {
  return Object.entries(themes)
    .map(([themeId, theme]) => generateThemeCSS(themeId, theme))
    .join('\n\n');
}

/**
 * Inject theme CSS into the document
 */
export function injectThemeCSS(css: string): void {
  if (typeof document === 'undefined') return;

  // Remove existing theme styles
  const existingStyle = document.getElementById('dynamic-theme-styles');
  if (existingStyle) {
    existingStyle.remove();
  }

  // Create new style element
  const style = document.createElement('style');
  style.id = 'dynamic-theme-styles';
  style.textContent = css;
  document.head.appendChild(style);
}

/**
 * Apply theme-specific GSAP animation configurations
 */
export function applyThemeAnimations(theme: ThemeDefinition): void {
  if (typeof window === 'undefined') return;

  // Set global animation defaults based on theme
  if (window.gsap) {
    window.gsap.defaults({
      duration: 0.8,
      ease: 'power2.out',
    });
  }
}

/**
 * Theme utility class for managing theme state and CSS generation
 */
export class ThemeManager {
  private currentTheme: string = 'neonVoltage';
  private themes: Record<string, ThemeDefinition>;

  constructor(themes: Record<string, ThemeDefinition>) {
    this.themes = themes;
  }

  setTheme(themeId: string): void {
    if (!this.themes[themeId]) {
      console.warn(`Theme "${themeId}" not found. Available themes:`, Object.keys(this.themes));
      return;
    }

    this.currentTheme = themeId;
    const theme = this.themes[themeId];
    
    // Generate and inject CSS
    const css = generateThemeCSS(themeId, theme);
    injectThemeCSS(css);
    
    // Apply animation configurations
    applyThemeAnimations(theme);
    
    // Update document classes
    this.updateDocumentClasses(themeId);
    
    // Store in localStorage
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('selected-theme', themeId);
    }
  }

  getCurrentTheme(): string {
    return this.currentTheme;
  }

  getTheme(themeId: string): ThemeDefinition | undefined {
    return this.themes[themeId];
  }

  getAllThemes(): Record<string, ThemeDefinition> {
    return this.themes;
  }

  private updateDocumentClasses(themeId: string): void {
    if (typeof document === 'undefined') return;

    const root = document.documentElement;
    
    // Remove existing theme classes
    root.className = root.className
      .split(' ')
      .filter(className => !className.startsWith('theme-'))
      .join(' ');
    
    // Add new theme class
    root.classList.add(`theme-${themeId}`);
  }

  initializeFromStorage(): void {
    if (typeof localStorage === 'undefined') return;

    const savedTheme = localStorage.getItem('selected-theme');
    if (savedTheme && this.themes[savedTheme]) {
      this.setTheme(savedTheme);
    } else {
      // Set default theme
      this.setTheme(this.currentTheme);
    }
  }
}