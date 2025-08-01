import { cva, type VariantProps } from "class-variance-authority";

/**
 * Hero Section Component Variants
 * 
 * Provides granular customization options within each music genre:
 * - Layout: Different structural arrangements
 * - Intensity: Animation and visual intensity levels
 * - Color Variation: Palette variations within genre
 * - Background Type: Media background options
 */

export const heroVariants = cva(
  // Base classes that apply to all hero variants
  "relative flex overflow-hidden bg-background text-foreground transition-all duration-500",
  {
    variants: {
      // Genre-based theming (maintains existing system)
      genre: {
        rock: "theme-rock",
        electronic: "theme-electronic", 
        jazz: "theme-jazz",
        classical: "theme-classical",
        pop: "theme-pop",
        neutral: "theme-neutral"
      },

      // Layout variants (4 options per genre)
      layout: {
        center: "items-center justify-center text-center",
        split: "items-center grid lg:grid-cols-2 gap-8 text-left",
        fullscreen: "items-center justify-center min-h-screen text-center",
        compact: "items-center justify-center min-h-[60vh] py-16 text-center",
        asymmetric: "items-end justify-start text-left pb-20 pl-8"
      },

      // Animation intensity levels (3 options)
      intensity: {
        subtle: "animate-fade-in [--animation-duration:1s] [--animation-delay:0.2s]",
        medium: "[--animation-duration:0.7s] [--animation-delay:0.1s]",
        high: "[--animation-duration:0.5s] [--animation-delay:0s] [--animation-scale:1.02]"
      },

      // Color variations within genre (4 options)
      colorVariation: {
        primary: "",
        warm: "[--color-temperature:warm] hue-rotate-15",
        cool: "[--color-temperature:cool] hue-rotate-[-15deg]", 
        monochrome: "[--color-saturation:low] saturate-50",
        vibrant: "[--color-saturation:high] saturate-150 contrast-110"
      },

      // Background media type
      backgroundType: {
        image: "",
        video: "[--background-type:video]",
        gradient: "[--background-type:gradient] bg-gradient-to-br",
        particle: "[--background-type:particle]"
      },

      // Content density
      contentDensity: {
        minimal: "[--content-spacing:wide] space-y-8",
        balanced: "[--content-spacing:normal] space-y-6", 
        rich: "[--content-spacing:compact] space-y-4"
      }
    },

    // Compound variants for sophisticated combinations
    compoundVariants: [
      // Rock genre specific combinations
      {
        genre: "rock",
        intensity: "high",
        class: "before:content-[''] before:absolute before:inset-0 before:bg-noise before:opacity-20 before:mix-blend-overlay"
      },
      {
        genre: "rock", 
        layout: "split",
        class: "[--hero-content-width:55%] [--hero-media-width:45%]"
      },
      {
        genre: "rock",
        colorVariation: "vibrant",
        class: "contrast-125 [--primary-glow:0_0_30px_var(--primary)]"
      },

      // Electronic genre specific combinations  
      {
        genre: "electronic",
        backgroundType: "video",
        class: "[--video-overlay:rgba(0,255,255,0.1)] [--video-blend:multiply]"
      },
      {
        genre: "electronic",
        intensity: "high", 
        class: "animate-pulse-slow [&>*]:animate-glitch-subtle"
      },
      {
        genre: "electronic",
        colorVariation: "cool",
        class: "[--neon-glow:0_0_50px_theme(colors.cyan.500)] [--secondary-glow:0_0_30px_theme(colors.purple.500)]"
      },

      // Jazz genre specific combinations
      {
        genre: "jazz",
        layout: "asymmetric", 
        class: "[--content-alignment:bottom-left] [--text-shadow:2px_2px_4px_rgba(0,0,0,0.3)]"
      },
      {
        genre: "jazz",
        intensity: "subtle",
        class: "[--transition-timing:cubic-bezier(0.25,0.46,0.45,0.94)] duration-1000"
      },

      // Classical genre specific combinations
      {
        genre: "classical",
        contentDensity: "rich",
        class: "[--typography-scale:1.1] [--line-height:1.7]"
      },
      {
        genre: "classical",
        colorVariation: "monochrome",
        class: "[--elegance-filter:sepia(10%)_contrast(95%)] [--text-contrast:high]"
      },

      // Pop genre specific combinations
      {
        genre: "pop",
        intensity: "high",
        colorVariation: "vibrant",
        class: "animate-bounce-subtle [--color-shift:rainbow] [--saturation-boost:130%]"
      },
      {
        genre: "pop",
        layout: "center",
        class: "[--content-max-width:600px] [--button-prominence:high]"
      }
    ],

    defaultVariants: {
      genre: "neutral",
      layout: "center", 
      intensity: "medium",
      colorVariation: "primary",
      backgroundType: "image",
      contentDensity: "balanced"
    }
  }
);

// Export types for TypeScript integration
export type HeroVariantProps = VariantProps<typeof heroVariants>;

// Predefined combinations for quick selection
export const heroPresets = {
  // Rock presets
  rockClassic: {
    genre: "rock" as const,
    layout: "center" as const,
    intensity: "high" as const,
    colorVariation: "primary" as const,
    backgroundType: "image" as const
  },
  rockIntense: {
    genre: "rock" as const,
    layout: "split" as const, 
    intensity: "high" as const,
    colorVariation: "vibrant" as const,
    backgroundType: "video" as const
  },

  // Electronic presets
  electronicNeon: {
    genre: "electronic" as const,
    layout: "fullscreen" as const,
    intensity: "high" as const,
    colorVariation: "cool" as const,
    backgroundType: "video" as const
  },
  electronicMinimal: {
    genre: "electronic" as const,
    layout: "center" as const,
    intensity: "medium" as const,
    colorVariation: "monochrome" as const,
    backgroundType: "gradient" as const
  },

  // Jazz presets
  jazzElegant: {
    genre: "jazz" as const,
    layout: "asymmetric" as const,
    intensity: "subtle" as const,
    colorVariation: "warm" as const,
    backgroundType: "image" as const
  },
  jazzClassic: {
    genre: "jazz" as const,
    layout: "center" as const,
    intensity: "subtle" as const,
    colorVariation: "monochrome" as const,
    backgroundType: "image" as const
  },

  // Classical presets
  classicalRefined: {
    genre: "classical" as const,
    layout: "center" as const,
    intensity: "subtle" as const,
    colorVariation: "monochrome" as const,
    contentDensity: "rich" as const
  },

  // Pop presets
  popVibrant: {
    genre: "pop" as const,
    layout: "center" as const,
    intensity: "high" as const,
    colorVariation: "vibrant" as const,
    backgroundType: "gradient" as const
  }
} as const;

// Utility function to get variant classes
export function getHeroVariantClasses(props: HeroVariantProps) {
  return heroVariants(props);
}

// Utility function to get preset configuration
export function getHeroPreset(presetName: keyof typeof heroPresets) {
  return heroPresets[presetName];
}