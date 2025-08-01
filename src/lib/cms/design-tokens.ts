/**
 * CMS Design System Tokens
 * Premium interface design tokens for commercial band website CMS
 * Based on 2024 industry research and glassmorphism/neon trends
 */

export const cmsDesignTokens = {
  // Color System
  colors: {
    // Glass morphism layers
    glass: {
      primary: 'rgba(255, 255, 255, 0.1)',
      secondary: 'rgba(255, 255, 255, 0.05)',
      accent: 'rgba(255, 107, 53, 0.15)', // Neon orange with transparency
      border: 'rgba(255, 255, 255, 0.2)',
      borderSubtle: 'rgba(255, 255, 255, 0.1)',
      highlight: 'rgba(255, 255, 255, 0.25)',
    },
    
    // Neon accent system
    neon: {
      primary: '#FF6B35',     // Primary neon orange
      blue: '#00D9FF',        // Secondary neon
      green: '#39FF14',       // Success states
      purple: '#BF40BF',      // Special features
      red: '#FF073A',         // Warnings/errors
      yellow: '#FFFF00',      // Attention/warnings
    },
    
    // Interface depth layers
    surface: {
      base: 'hsl(0 0% 4%)',         // Deepest background
      raised: 'hsl(0 0% 6%)',       // Cards/panels
      elevated: 'hsl(0 0% 8%)',     // Active cards
      overlay: 'hsl(0 0% 10%)',     // Modals/dropdowns  
      interactive: 'hsl(0 0% 12%)', // Hover states
      highlight: 'hsl(0 0% 15%)',   // Selected states
    },
    
    // Text contrast system
    text: {
      primary: 'hsl(0 0% 98%)',     // High contrast
      secondary: 'hsl(0 0% 80%)',   // Medium contrast
      tertiary: 'hsl(0 0% 60%)',    // Low contrast
      disabled: 'hsl(0 0% 40%)',    // Disabled state
      inverse: 'hsl(0 0% 10%)',     // On light backgrounds
    },
  },
  
  // Typography Scale
  typography: {
    fontFamilies: {
      interface: ['Inter', 'system-ui', 'sans-serif'],
      display: ['Orbitron', 'system-ui', 'sans-serif'],
      mono: ['JetBrains Mono', 'Menlo', 'monospace'],
    },
    
    fontSize: {
      // Interface-specific sizes
      'micro': ['0.625rem', { lineHeight: '0.75rem', letterSpacing: '0.02em' }],     // 10px
      'caption': ['0.75rem', { lineHeight: '1rem', letterSpacing: '0.01em' }],       // 12px
      'body-sm': ['0.875rem', { lineHeight: '1.25rem' }],                           // 14px
      'body': ['1rem', { lineHeight: '1.5rem' }],                                   // 16px
      'title-sm': ['1.125rem', { lineHeight: '1.5rem', fontWeight: '500' }],       // 18px
      'title': ['1.25rem', { lineHeight: '1.75rem', fontWeight: '600' }],          // 20px
      'heading': ['1.5rem', { lineHeight: '2rem', fontWeight: '700' }],            // 24px
      'display': ['2rem', { lineHeight: '2.5rem', fontWeight: '800' }],            // 32px
      'hero': ['2.5rem', { lineHeight: '3rem', fontWeight: '900' }],               // 40px
    },
    
    fontWeight: {
      light: '300',
      normal: '400',
      medium: '500',
      semibold: '600',
      bold: '700',
      extrabold: '800',
      black: '900',
    },
  },
  
  // Spacing System
  spacing: {
    // Component spacing
    component: {
      xs: '0.25rem',    // 4px
      sm: '0.5rem',     // 8px
      md: '0.75rem',    // 12px
      lg: '1rem',       // 16px
      xl: '1.5rem',     // 24px
      '2xl': '2rem',    // 32px
      '3xl': '3rem',    // 48px
      '4xl': '4rem',    // 64px
    },
    
    // Layout spacing
    layout: {
      sidebar: '16rem',     // 256px
      sidebarCollapsed: '4rem', // 64px
      header: '4rem',       // 64px
      panel: '20rem',       // 320px
      content: '1fr',
      gutter: '1.5rem',     // 24px
    },
  },
  
  // Border Radius
  borderRadius: {
    none: '0',
    sm: '0.25rem',    // 4px
    md: '0.375rem',   // 6px
    lg: '0.5rem',     // 8px
    xl: '0.75rem',    // 12px
    '2xl': '1rem',    // 16px
    full: '9999px',
  },
  
  // Shadows & Effects
  effects: {
    // Glass morphism shadows
    glass: {
      sm: '0 2px 8px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
      md: '0 4px 16px rgba(0, 0, 0, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
      lg: '0 8px 32px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
    },
    
    // Neon glows
    neon: {
      sm: '0 0 5px currentColor, 0 0 10px currentColor',
      md: '0 0 10px currentColor, 0 0 20px currentColor, 0 0 30px currentColor',
      lg: '0 0 20px currentColor, 0 0 40px currentColor, 0 0 60px currentColor',
    },
    
    // Standard shadows
    shadow: {
      sm: '0 1px 2px rgba(0, 0, 0, 0.1)',
      md: '0 4px 8px rgba(0, 0, 0, 0.15)',
      lg: '0 8px 24px rgba(0, 0, 0, 0.2)',
      xl: '0 16px 48px rgba(0, 0, 0, 0.25)',
    },
    
    // Backdrop filters
    backdrop: {
      blur: {
        sm: 'blur(4px)',
        md: 'blur(8px)',
        lg: 'blur(12px)',
        xl: 'blur(16px)',
      },
      brightness: {
        dim: 'brightness(0.8)',
        normal: 'brightness(1)',
        bright: 'brightness(1.2)',
      },
    },
  },
  
  // Animation System
  animation: {
    duration: {
      fast: '150ms',
      normal: '250ms',
      slow: '350ms',
      slower: '500ms',
    },
    
    easing: {
      default: 'cubic-bezier(0.4, 0, 0.2, 1)',
      in: 'cubic-bezier(0.4, 0, 1, 1)',
      out: 'cubic-bezier(0, 0, 0.2, 1)',
      inOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
      elastic: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
    },
  },
  
  // Component States
  states: {
    // Interactive states
    interactive: {
      rest: 'var(--surface-raised)',
      hover: 'var(--surface-interactive)',
      active: 'var(--surface-highlight)',
      focus: 'var(--neon-primary)',
      disabled: 'var(--surface-base)',
    },
    
    // Status states
    status: {
      success: 'var(--neon-green)',
      warning: 'var(--neon-yellow)', 
      error: 'var(--neon-red)',
      info: 'var(--neon-blue)',
      neutral: 'var(--text-secondary)',
    },
  },
  
  // Z-Index Scale
  zIndex: {
    hide: -1,
    base: 0,
    raised: 10,
    dropdown: 100,
    sticky: 200,
    overlay: 300,
    modal: 400,
    popover: 500,
    tooltip: 600,
    toast: 700,
    max: 999,
  },
  
  // Breakpoints
  breakpoints: {
    xs: '475px',
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
    '3xl': '1600px',
  },
} as const;

// Type exports
export type CmsColors = typeof cmsDesignTokens.colors;
export type CmsTypography = typeof cmsDesignTokens.typography;
export type CmsSpacing = typeof cmsDesignTokens.spacing;
export type CmsEffects = typeof cmsDesignTokens.effects;