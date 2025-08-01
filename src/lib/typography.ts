/**
 * Typography Utilities for Music Industry Website Template
 * 
 * This file provides utility functions and TypeScript types for working with
 * the typography system across different music genres and use cases.
 */

import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

// =============================================================================
// TYPES
// =============================================================================

export type MusicGenre = 'rock' | 'electronic' | 'jazz' | 'classical' | 'pop'

export type TypographyVariant = 
  | 'hero'
  | 'heading1' 
  | 'heading2'
  | 'heading3'
  | 'heading4'
  | 'heading5'
  | 'heading6'
  | 'body'
  | 'bodyLarge'
  | 'bodySmall'
  | 'caption'
  | 'overline'
  | 'button'
  | 'label'

export type FontWeight = 'light' | 'normal' | 'medium' | 'semibold' | 'bold' | 'extrabold'

export interface TypographyConfig {
  variant: TypographyVariant
  genre?: MusicGenre
  weight?: FontWeight
  className?: string
  responsive?: boolean
  fluid?: boolean
}

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Get typography classes for a specific variant and genre
 */
export function getTypographyClasses(config: TypographyConfig): string {
  const { variant, genre, weight = 'normal', responsive = true, fluid = false } = config

  const baseClasses = getVariantClasses(variant, responsive, fluid)
  const weightClass = getWeightClass(weight)
  const fontClass = getFontClass(variant, genre)

  return cn(baseClasses, weightClass, fontClass, config.className)
}

/**
 * Get base size and spacing classes for typography variants
 */
function getVariantClasses(variant: TypographyVariant, responsive: boolean, fluid: boolean): string {
  const variants = {
    hero: fluid 
      ? 'text-fluid-display leading-none tracking-tight'
      : responsive 
        ? 'text-4xl sm:text-5xl lg:text-6xl xl:text-7xl leading-none tracking-tight'
        : 'text-6xl leading-none tracking-tight',
    
    heading1: fluid
      ? 'text-fluid-5xl leading-tight tracking-tight'
      : responsive
        ? 'text-3xl sm:text-4xl lg:text-5xl leading-tight tracking-tight'
        : 'text-4xl leading-tight tracking-tight',
    
    heading2: fluid
      ? 'text-fluid-4xl leading-tight tracking-tight'
      : responsive
        ? 'text-2xl sm:text-3xl lg:text-4xl leading-tight tracking-tight'
        : 'text-3xl leading-tight tracking-tight',
    
    heading3: fluid
      ? 'text-fluid-3xl leading-snug'
      : responsive
        ? 'text-xl sm:text-2xl lg:text-3xl leading-snug'
        : 'text-2xl leading-snug',
    
    heading4: fluid
      ? 'text-fluid-2xl leading-snug'
      : responsive
        ? 'text-lg sm:text-xl lg:text-2xl leading-snug'
        : 'text-xl leading-snug',
    
    heading5: fluid
      ? 'text-fluid-xl leading-snug'
      : responsive
        ? 'text-base sm:text-lg lg:text-xl leading-snug'
        : 'text-lg leading-snug',
    
    heading6: fluid
      ? 'text-fluid-lg leading-normal'
      : responsive
        ? 'text-sm sm:text-base lg:text-lg leading-normal'
        : 'text-base leading-normal',
    
    body: fluid
      ? 'text-fluid-base leading-relaxed'
      : responsive
        ? 'text-base lg:text-lg leading-relaxed'
        : 'text-base leading-relaxed',
    
    bodyLarge: fluid
      ? 'text-fluid-lg leading-relaxed'
      : responsive
        ? 'text-lg lg:text-xl leading-relaxed'
        : 'text-lg leading-relaxed',
    
    bodySmall: 'text-sm leading-normal',
    caption: 'text-xs leading-normal tracking-wide',
    overline: 'text-xs leading-normal tracking-widest uppercase',
    button: 'text-sm leading-none tracking-wide',
    label: 'text-sm leading-normal tracking-wide',
  }

  return variants[variant] || variants.body
}

/**
 * Get font weight class
 */
function getWeightClass(weight: FontWeight): string {
  const weights = {
    light: 'font-light',
    normal: 'font-normal',
    medium: 'font-medium',
    semibold: 'font-semibold',
    bold: 'font-bold',
    extrabold: 'font-extrabold',
  }

  return weights[weight]
}

/**
 * Get appropriate font family class based on variant and genre
 */
function getFontClass(variant: TypographyVariant, genre?: MusicGenre): string {
  // For display/heading variants, use genre-specific fonts
  if (['hero', 'heading1', 'heading2'].includes(variant)) {
    if (genre) {
      switch (genre) {
        case 'rock':
          return 'font-rock-display'
        case 'electronic':
          return 'font-electronic-display'
        case 'jazz':
        case 'classical':
          return 'font-classical-display'
        case 'pop':
          return 'font-pop-display'
      }
    }
    return 'font-display'
  }

  // For smaller headings, use heading font
  if (['heading3', 'heading4', 'heading5', 'heading6'].includes(variant)) {
    return 'font-heading'
  }

  // For body text, use appropriate body font based on genre
  if (['body', 'bodyLarge', 'bodySmall'].includes(variant)) {
    if (genre === 'jazz' || genre === 'classical') {
      return 'font-body-secondary' // Warmer humanist font
    }
    return 'font-sans'
  }

  // Default to sans-serif
  return 'font-sans'
}

// =============================================================================
// ACCESSIBILITY HELPERS
// =============================================================================

/**
 * Generate ARIA attributes for headings
 */
export function getHeadingAriaProps(level: number, id?: string) {
  return {
    role: 'heading',
    'aria-level': level,
    ...(id && { id }),
  }
}

/**
 * Check if text meets WCAG contrast requirements
 * Note: This is a simplified check. Use actual contrast checking tools for production.
 */
export function meetsContrastRequirements(
  textSize: 'normal' | 'large',
  contrastRatio: number,
  level: 'AA' | 'AAA' = 'AA'
): boolean {
  if (textSize === 'large') {
    return level === 'AA' ? contrastRatio >= 3 : contrastRatio >= 4.5
  }
  return level === 'AA' ? contrastRatio >= 4.5 : contrastRatio >= 7
}

// =============================================================================
// PREDEFINED COMBINATIONS
// =============================================================================

/**
 * Common typography combinations for different music industry use cases
 */
export const typographyPresets = {
  // Artist/Band name treatment
  artistName: (genre: MusicGenre) => getTypographyClasses({
    variant: 'hero',
    genre,
    weight: 'bold',
    responsive: true,
    fluid: true,
  }),

  // Album title treatment
  albumTitle: (genre: MusicGenre) => getTypographyClasses({
    variant: 'heading1',
    genre,
    weight: 'semibold',
    responsive: true,
    fluid: true,
  }),

  // Song title in playlists
  songTitle: (genre?: MusicGenre) => getTypographyClasses({
    variant: 'heading4',
    genre,
    weight: 'medium',
    responsive: true,
  }),

  // Biography/description text
  biography: (genre?: MusicGenre) => getTypographyClasses({
    variant: 'body',
    genre,
    weight: 'normal',
    responsive: true,
    fluid: true,
  }),

  // Navigation items
  navigation: () => getTypographyClasses({
    variant: 'button',
    weight: 'medium',
  }),

  // Tour dates/metadata
  metadata: () => getTypographyClasses({
    variant: 'caption',
    weight: 'normal',
  }),
} as const

// =============================================================================
// RESPONSIVE BREAKPOINTS FOR TYPOGRAPHY
// =============================================================================

export const typographyBreakpoints = {
  xs: '475px',
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
} as const

// =============================================================================
// FONT LOADING OPTIMIZATION
// =============================================================================

/**
 * Generate preload links for critical fonts
 */
export function generateFontPreloads(genres: MusicGenre[]): string[] {
  const preloads: string[] = []
  
  // Always preload primary body font
  preloads.push('<link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>')
  
  // Preload genre-specific display fonts
  genres.forEach(genre => {
    switch (genre) {
      case 'rock':
        preloads.push('<link rel="preload" href="/fonts/oswald.woff2" as="font" type="font/woff2" crossorigin>')
        break
      case 'electronic':
        preloads.push('<link rel="preload" href="/fonts/orbitron.woff2" as="font" type="font/woff2" crossorigin>')
        break
      case 'jazz':
      case 'classical':
        preloads.push('<link rel="preload" href="/fonts/playfair-display.woff2" as="font" type="font/woff2" crossorigin>')
        break
      case 'pop':
        preloads.push('<link rel="preload" href="/fonts/montserrat.woff2" as="font" type="font/woff2" crossorigin>')
        break
    }
  })
  
  return preloads
}

// =============================================================================
// EXPORT ALL UTILITIES
// =============================================================================

export {
  getTypographyClasses as typography,
  typographyPresets as presets,
}