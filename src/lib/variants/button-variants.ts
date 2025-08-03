import { cva, type VariantProps } from "class-variance-authority";

/**
 * Button Component Variants
 * 
 * Genre-aware button styling with granular customization:
 * - Style: Visual appearance variants per genre
 * - Size: Consistent sizing options
 * - Shape: Border radius variations
 * - Effects: Interactive and visual effects
 * - State: Hover, active, disabled states
 */

export const buttonVariants = cva(
  // Base classes for all buttons
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      // Genre-based base styling
      genre: {
        rock: "font-bold uppercase tracking-wider",
        electronic: "font-medium tracking-wide",
        jazz: "font-normal tracking-normal", 
        classical: "font-light tracking-widest",
        pop: "font-semibold tracking-normal",
        neutral: "font-medium tracking-normal"
      },

      // Visual style variants (5+ per genre)
      style: {
        // Universal styles
        solid: "bg-primary text-primary-foreground hover:bg-primary/90",
        outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
        
        // Rock-specific styles
        rockGrunge: "bg-gradient-to-r from-red-600 to-red-800 text-white border-2 border-red-900 shadow-lg hover:shadow-red-900/50 hover:scale-105 active:scale-95 [text-shadow:1px_1px_2px_rgba(0,0,0,0.8)]",
        rockMetal: "bg-black text-white border border-gray-600 hover:border-red-500 hover:text-red-400 hover:shadow-[0_0_20px_rgba(239,68,68,0.5)] transition-all duration-300",
        rockDistressed: "bg-red-700 text-white border-2 border-red-900 relative before:absolute before:inset-0 before:bg-noise before:opacity-30 before:mix-blend-overlay hover:bg-red-600",
        
        // Electronic-specific styles  
        electroNeon: "bg-gradient-to-r from-cyan-500 to-purple-600 text-white border border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.5)] hover:shadow-[0_0_30px_rgba(6,182,212,0.8)] hover:scale-105",
        electroGlitch: "bg-black text-cyan-400 border border-cyan-500 relative overflow-hidden hover:animate-glitch-text [text-shadow:0_0_10px_rgba(6,182,212,0.8)]",
        electroMinimal: "bg-gray-900 text-gray-100 border border-gray-700 hover:border-cyan-400 hover:text-cyan-400 transition-colors duration-500",
        electroHolographic: "bg-gradient-to-r from-purple-600 via-cyan-500 to-pink-600 bg-size-200 bg-pos-0 text-white hover:bg-pos-100 transition-all duration-700",
        
        // Jazz-specific styles
        jazzSmooth: "bg-gradient-to-r from-amber-600 to-orange-600 text-white hover:from-amber-500 hover:to-orange-500 shadow-md hover:shadow-lg transition-all duration-500",
        jazzVintage: "bg-amber-100 text-amber-900 border-2 border-amber-600 hover:bg-amber-200 shadow-inner [filter:sepia(20%)]",
        jazzElegant: "bg-transparent text-amber-700 border border-amber-600 hover:bg-amber-50 hover:shadow-[inset_0_0_20px_rgba(217,119,6,0.1)]",
        
        // Classical-specific styles
        classicalRefined: "bg-purple-800 text-purple-100 border border-purple-600 hover:bg-purple-700 shadow-sm hover:shadow-md transition-all duration-700",
        classicalGold: "bg-gradient-to-r from-yellow-600 to-yellow-700 text-yellow-50 border border-yellow-500 hover:from-yellow-500 hover:to-yellow-600 shadow-md",
        classicalMinimal: "bg-transparent text-purple-800 border border-purple-300 hover:bg-purple-50 hover:border-purple-600 transition-all duration-500",
        
        // Pop-specific styles
        popVibrant: "bg-gradient-to-r from-pink-500 to-yellow-500 text-white hover:from-pink-400 hover:to-yellow-400 shadow-lg hover:shadow-xl hover:scale-105",
        popBubble: "bg-pink-400 text-white rounded-full hover:bg-pink-300 shadow-lg hover:shadow-pink-400/50 hover:scale-110 transition-all duration-300",
        popRetro: "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-[0_4px_15px_rgba(168,85,247,0.4)] hover:shadow-[0_6px_20px_rgba(168,85,247,0.6)]"
      },

      // Size variants
      size: {
        sm: "h-9 rounded-md px-3 text-xs",
        default: "h-10 px-4 py-2",
        lg: "h-11 rounded-md px-8 text-base",
        xl: "h-12 rounded-lg px-10 text-lg",
        icon: "h-10 w-10"
      },

      // Shape variants  
      shape: {
        default: "rounded-md",
        rounded: "rounded-lg", 
        pill: "rounded-full",
        square: "rounded-none",
        custom: "rounded-tl-none rounded-br-none rounded-tr-lg rounded-bl-lg"
      },

      // Interactive effects
      effects: {
        none: "",
        shadow: "shadow-md hover:shadow-lg",
        glow: "[box-shadow:0_0_0_0_rgba(var(--primary-rgb),0.7)] hover:[box-shadow:0_0_0_8px_rgba(var(--primary-rgb),0)]",
        lift: "hover:-translate-y-1 hover:shadow-lg",
        pulse: "hover:animate-pulse-once",
        bounce: "hover:animate-bounce-once active:animate-none",
        wiggle: "hover:animate-wiggle",
        shimmer: "relative overflow-hidden before:absolute before:inset-0 before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent before:translate-x-[-100%] hover:before:translate-x-[100%] before:transition-transform before:duration-700"
      },

      // Animation intensity
      intensity: {
        subtle: "transition-all duration-500 ease-out",
        medium: "transition-all duration-300 ease-in-out", 
        high: "transition-all duration-200 ease-in-out transform-gpu"
      }
    },

    // Compound variants for sophisticated combinations
    compoundVariants: [
      // Rock genre combinations
      {
        genre: "rock",
        style: "rockGrunge",
        effects: "lift",
        class: "hover:rotate-1 active:rotate-0"
      },
      {
        genre: "rock", 
        style: "rockMetal",
        size: "lg",
        class: "font-black tracking-wider"
      },

      // Electronic genre combinations
      {
        genre: "electronic",
        style: "electroNeon", 
        effects: "glow",
        class: "animate-pulse-slow hover:animate-none"
      },
      {
        genre: "electronic",
        style: "electroGlitch",
        intensity: "high",
        class: "hover:[text-shadow:2px_0_0_rgba(255,0,0,0.8),-2px_0_0_rgba(0,255,255,0.8)]"
      },

      // Jazz genre combinations
      {
        genre: "jazz",
        style: "jazzSmooth",
        effects: "shadow",
        class: "[transition-timing-function:cubic-bezier(0.25,0.46,0.45,0.94)]"
      },

      // Classical genre combinations
      {
        genre: "classical",
        style: "classicalRefined",
        effects: "shadow",
        class: "hover:tracking-widest transition-all duration-700"
      },

      // Pop genre combinations
      {
        genre: "pop",
        style: "popBubble",
        effects: "bounce",
        class: "hover:rotate-3 active:rotate-0 hover:hue-rotate-15"
      },

      // Size and shape combinations
      {
        size: "icon",
        shape: "pill",
        class: "aspect-square"
      },
      {
        size: "xl",
        effects: "shimmer",
        class: "font-semibold tracking-wide"
      }
    ],

    defaultVariants: {
      genre: "neutral",
      style: "solid",
      size: "default", 
      shape: "default",
      effects: "none",
      intensity: "medium"
    }
  }
);

// Export types
export type ButtonVariantProps = VariantProps<typeof buttonVariants>;

// Predefined button presets by genre
export const buttonPresets = {
  // Rock presets
  rockPrimary: {
    genre: "rock" as const,
    style: "rockGrunge" as const,
    size: "lg" as const,
    effects: "lift" as const,
    intensity: "high" as const
  },
  rockSecondary: {
    genre: "rock" as const,
    style: "rockMetal" as const,
    size: "default" as const,
    effects: "glow" as const
  },

  // Electronic presets
  electroPrimary: {
    genre: "electronic" as const,
    style: "electroNeon" as const, 
    size: "lg" as const,
    effects: "glow" as const,
    intensity: "high" as const
  },
  electroGlitch: {
    genre: "electronic" as const,
    style: "electroGlitch" as const,
    size: "default" as const,
    effects: "shimmer" as const
  },

  // Jazz presets
  jazzPrimary: {
    genre: "jazz" as const,
    style: "jazzSmooth" as const,
    size: "lg" as const,
    effects: "shadow" as const,
    intensity: "subtle" as const
  },
  jazzVintage: {
    genre: "jazz" as const,
    style: "jazzVintage" as const,
    size: "default" as const,
    shape: "rounded" as const
  },

  // Classical presets
  classicalPrimary: {
    genre: "classical" as const,
    style: "classicalRefined" as const,
    size: "lg" as const,
    effects: "shadow" as const,
    intensity: "subtle" as const
  },

  // Pop presets
  popPrimary: {
    genre: "pop" as const,
    style: "popVibrant" as const,
    size: "lg" as const,
    effects: "lift" as const,
    intensity: "high" as const
  },
  popBubble: {
    genre: "pop" as const,
    style: "popBubble" as const,
    size: "default" as const,
    shape: "pill" as const,
    effects: "bounce" as const
  }
} as const;

// Utility functions
export function getButtonVariantClasses(props: ButtonVariantProps) {
  return buttonVariants(props);
}

export function getButtonPreset(presetName: keyof typeof buttonPresets) {
  return buttonPresets[presetName];
}

// Genre-specific style collections
export const genreButtonStyles = {
  rock: ["rockGrunge", "rockMetal", "rockDistressed", "solid", "outline"],
  electronic: ["electroNeon", "electroGlitch", "electroMinimal", "electroHolographic", "ghost"],
  jazz: ["jazzSmooth", "jazzVintage", "jazzElegant", "solid", "outline"], 
  classical: ["classicalRefined", "classicalGold", "classicalMinimal", "solid", "ghost"],
  pop: ["popVibrant", "popBubble", "popRetro", "solid", "outline"],
  neutral: ["solid", "outline", "ghost", "link"]
} as const;