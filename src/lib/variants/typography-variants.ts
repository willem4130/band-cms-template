import { cva, type VariantProps } from "class-variance-authority";

/**
 * Typography Variants System
 * 
 * Genre-specific typography styling with granular control:
 * - Font Family: Genre-appropriate font selections
 * - Weight: Hierarchical font weights for each genre
 * - Size Scale: Responsive sizing with genre modifiers
 * - Line Height: Reading-optimized spacing per genre
 * - Letter Spacing: Character spacing for brand personality
 * - Text Effects: Genre-specific text treatments
 */

export const typographyVariants = cva(
  // Base typography classes
  "transition-all duration-300 antialiased",
  {
    variants: {
      // Genre-based font families
      genre: {
        rock: "font-display [--font-stack:'Rock-Salt','Permanent-Marker',Impact,sans-serif] [--font-character:bold]",
        electronic: "font-mono [--font-stack:'Orbitron','Exo-2',monospace] [--font-character:futuristic]",
        jazz: "font-serif [--font-stack:'Playfair-Display','Crimson-Text',serif] [--font-character:elegant]",
        classical: "font-serif [--font-stack:'Cormorant-Garamond','EB-Garamond',serif] [--font-character:refined]",
        pop: "font-sans [--font-stack:'Montserrat','Poppins',sans-serif] [--font-character:modern]",
        neutral: "font-sans [--font-stack:system-ui,sans-serif] [--font-character:clean]"
      },

      // Hierarchical element types
      element: {
        h1: "text-4xl lg:text-6xl xl:text-7xl font-bold leading-tight",
        h2: "text-3xl lg:text-5xl xl:text-6xl font-semibold leading-tight",
        h3: "text-2xl lg:text-4xl xl:text-5xl font-semibold leading-snug",
        h4: "text-xl lg:text-3xl xl:text-4xl font-medium leading-snug",
        h5: "text-lg lg:text-2xl xl:text-3xl font-medium leading-normal",
        h6: "text-base lg:text-xl xl:text-2xl font-medium leading-normal",
        body: "text-base lg:text-lg leading-relaxed",
        caption: "text-sm lg:text-base leading-normal",
        small: "text-xs lg:text-sm leading-tight"
      },

      // Font weight variations
      weight: {
        light: "font-light",
        normal: "font-normal", 
        medium: "font-medium",
        semibold: "font-semibold",
        bold: "font-bold",
        black: "font-black"
      },

      // Letter spacing variations
      spacing: {
        tight: "tracking-tight",
        normal: "tracking-normal",
        wide: "tracking-wide",
        wider: "tracking-wider",
        widest: "tracking-widest"
      },

      // Line height adjustments
      leading: {
        tight: "leading-tight",
        snug: "leading-snug", 
        normal: "leading-normal",
        relaxed: "leading-relaxed",
        loose: "leading-loose"
      },

      // Text effects and treatments
      effect: {
        none: "",
        shadow: "[text-shadow:2px_2px_4px_rgba(0,0,0,0.3)]",
        glow: "[text-shadow:0_0_10px_currentColor]",
        outline: "[-webkit-text-stroke:1px_currentColor] text-transparent",
        gradient: "bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent",
        neon: "[text-shadow:0_0_5px_currentColor,0_0_10px_currentColor,0_0_15px_currentColor]",
        vintage: "[text-shadow:3px_3px_0px_rgba(0,0,0,0.1)] [filter:sepia(20%)]",
        glitch: "relative [&::before]:content-[attr(data-text)] [&::before]:absolute [&::before]:inset-0 [&::before]:text-red-500 [&::before]:animate-glitch-1 [&::after]:content-[attr(data-text)] [&::after]:absolute [&::after]:inset-0 [&::after]:text-cyan-500 [&::after]:animate-glitch-2"
      },

      // Color variations
      color: {
        inherit: "text-inherit",
        primary: "text-primary",
        secondary: "text-secondary", 
        accent: "text-accent",
        muted: "text-muted-foreground",
        contrast: "text-primary-foreground"
      },

      // Responsive behavior
      responsive: {
        default: "",
        scale: "[--font-scale-mobile:0.875] [--font-scale-tablet:1] [--font-scale-desktop:1.125]",
        fluid: "[font-size:clamp(var(--font-min),calc(var(--font-min)+((1vw-var(--viewport-min))/(var(--viewport-max)-var(--viewport-min)))*(var(--font-max)-var(--font-min))),var(--font-max))]"
      }
    },

    // Genre-specific compound variants
    compoundVariants: [
      // Rock typography combinations
      {
        genre: "rock",
        element: "h1",
        class: "uppercase [text-shadow:4px_4px_8px_rgba(0,0,0,0.8)] font-black tracking-wider transform-gpu"
      },
      {
        genre: "rock",
        effect: "shadow",
        class: "[text-shadow:3px_3px_6px_rgba(220,38,38,0.5),6px_6px_12px_rgba(0,0,0,0.8)]"
      },
      {
        genre: "rock", 
        spacing: "wider",
        class: "tracking-[0.2em] font-bold"
      },

      // Electronic typography combinations
      {
        genre: "electronic",
        element: "h1",
        class: "uppercase tracking-widest [text-shadow:0_0_20px_currentColor] font-bold"
      },
      {
        genre: "electronic",
        effect: "glow",
        class: "[text-shadow:0_0_10px_rgba(6,182,212,0.8),0_0_20px_rgba(6,182,212,0.6),0_0_30px_rgba(6,182,212,0.4)]"
      },
      {
        genre: "electronic",
        effect: "glitch",
        class: "animate-glitch-text [animation-duration:3s]"
      },

      // Jazz typography combinations  
      {
        genre: "jazz",
        element: "h1",
        class: "italic [text-shadow:2px_2px_4px_rgba(0,0,0,0.2)] font-normal"
      },
      {
        genre: "jazz",
        effect: "vintage",
        class: "[text-shadow:4px_4px_0px_rgba(139,69,19,0.3)] [filter:sepia(30%)_contrast(110%)]"
      },
      {
        genre: "jazz",
        leading: "relaxed",
        class: "leading-[1.8] [font-variant:small-caps]"
      },

      // Classical typography combinations
      {
        genre: "classical",
        element: "h1", 
        class: "italic font-light tracking-widest [text-shadow:1px_1px_2px_rgba(0,0,0,0.1)]"
      },
      {
        genre: "classical",
        spacing: "widest",
        class: "tracking-[0.3em] uppercase font-light"
      },
      {
        genre: "classical",
        effect: "shadow",
        class: "[text-shadow:2px_2px_4px_rgba(139,69,19,0.2)] [filter:contrast(95%)]"
      },

      // Pop typography combinations
      {
        genre: "pop",
        element: "h1",
        class: "font-black tracking-tight [text-shadow:2px_2px_0px_rgba(255,255,255,0.3)]"
      },
      {
        genre: "pop",
        effect: "gradient",
        class: "bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 bg-clip-text text-transparent animate-gradient-x"
      },
      {
        genre: "pop",
        color: "accent",
        class: "text-transparent bg-gradient-to-r from-accent via-primary to-secondary bg-clip-text"
      },

      // Element-specific combinations
      {
        element: "body",
        leading: "relaxed",
        class: "max-w-prose [text-wrap:pretty]"
      },
      {
        element: "caption",
        color: "muted",
        class: "opacity-80 font-medium"
      },

      // Effect-specific combinations
      {
        effect: "neon",
        color: "accent",
        class: "animate-pulse-glow [animation-duration:2s]"
      },
      {
        effect: "outline",
        weight: "bold",
        class: "[-webkit-text-stroke:2px_currentColor]"
      }
    ],

    defaultVariants: {
      genre: "neutral",
      element: "body",
      weight: "normal",
      spacing: "normal", 
      leading: "normal",
      effect: "none",
      color: "inherit",
      responsive: "default"
    }
  }
);

// Export types
export type TypographyVariantProps = VariantProps<typeof typographyVariants>;

// Genre-specific font combinations
export const genreTypographyPresets = {
  rock: {
    heading: {
      genre: "rock" as const,
      element: "h1" as const,
      weight: "black" as const,
      spacing: "wider" as const,
      effect: "shadow" as const
    },
    subheading: {
      genre: "rock" as const,
      element: "h3" as const,
      weight: "bold" as const,
      spacing: "wide" as const
    },
    body: {
      genre: "rock" as const,
      element: "body" as const,
      weight: "medium" as const,
      leading: "relaxed" as const
    }
  },

  electronic: {
    heading: {
      genre: "electronic" as const,
      element: "h1" as const,
      weight: "bold" as const,
      spacing: "widest" as const,
      effect: "glow" as const
    },
    subheading: {
      genre: "electronic" as const,
      element: "h3" as const,
      weight: "semibold" as const,
      spacing: "wider" as const
    },
    body: {
      genre: "electronic" as const,
      element: "body" as const,
      weight: "normal" as const,
      leading: "normal" as const
    }
  },

  jazz: {
    heading: {
      genre: "jazz" as const,
      element: "h1" as const,
      weight: "normal" as const,
      spacing: "normal" as const,
      effect: "vintage" as const
    },
    subheading: {
      genre: "jazz" as const,
      element: "h3" as const,
      weight: "medium" as const,
      spacing: "wide" as const
    },
    body: {
      genre: "jazz" as const,
      element: "body" as const,
      weight: "normal" as const,
      leading: "relaxed" as const
    }
  },

  classical: {
    heading: {
      genre: "classical" as const,
      element: "h1" as const,
      weight: "light" as const,
      spacing: "widest" as const,
      effect: "shadow" as const
    },
    subheading: {
      genre: "classical" as const,
      element: "h3" as const,
      weight: "normal" as const,
      spacing: "wider" as const
    },
    body: {
      genre: "classical" as const,
      element: "body" as const,
      weight: "normal" as const,
      leading: "loose" as const
    }
  },

  pop: {
    heading: {
      genre: "pop" as const,
      element: "h1" as const,
      weight: "black" as const,
      spacing: "tight" as const,
      effect: "gradient" as const
    },
    subheading: {
      genre: "pop" as const,
      element: "h3" as const,
      weight: "semibold" as const,
      spacing: "normal" as const
    },
    body: {
      genre: "pop" as const,
      element: "body" as const,
      weight: "normal" as const,
      leading: "relaxed" as const
    }
  }
} as const;

// Font loading configuration for performance
export const fontLoadingConfig = {
  rock: {
    primary: "Rock Salt",
    fallback: "Impact, Arial Black, sans-serif",
    weights: [400, 700, 900],
    display: "swap" as const
  },
  electronic: {
    primary: "Orbitron", 
    fallback: "Courier New, monospace",
    weights: [300, 400, 700, 900],
    display: "swap" as const
  },
  jazz: {
    primary: "Playfair Display",
    fallback: "Times New Roman, serif", 
    weights: [300, 400, 500, 700],
    display: "swap" as const
  },
  classical: {
    primary: "Cormorant Garamond",
    fallback: "Times New Roman, serif",
    weights: [300, 400, 500, 600, 700],
    display: "swap" as const
  },
  pop: {
    primary: "Montserrat",
    fallback: "Arial, sans-serif",
    weights: [300, 400, 500, 600, 700, 800, 900],
    display: "swap" as const
  }
} as const;

// Utility functions
export function getTypographyVariantClasses(props: TypographyVariantProps) {
  return typographyVariants(props);
}

export function getTypographyPreset(genre: keyof typeof genreTypographyPresets, type: keyof typeof genreTypographyPresets[keyof typeof genreTypographyPresets]) {
  return genreTypographyPresets[genre]?.[type];
}

export function getFontLoadingConfig(genre: keyof typeof fontLoadingConfig) {
  return fontLoadingConfig[genre];
}

// CSS custom property generators for dynamic font loading
export function generateFontCSS(genre: keyof typeof fontLoadingConfig) {
  const config = getFontLoadingConfig(genre);
  if (!config) return "";
  
  return `
    --font-primary: "${config.primary}", ${config.fallback};
    --font-weights: ${config.weights.join(", ")};
    font-display: ${config.display};
  `;
}

// Responsive typography utilities
export const responsiveTypographyClasses = {
  fluidHeading: "text-[clamp(2rem,4vw,4rem)] leading-[1.1]",
  fluidBody: "text-[clamp(1rem,2vw,1.125rem)] leading-[1.6]", 
  fluidCaption: "text-[clamp(0.875rem,1.5vw,1rem)] leading-[1.4]"
} as const;