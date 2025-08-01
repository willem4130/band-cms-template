import { cva, type VariantProps } from "class-variance-authority";

/**
 * Color Variation System
 * 
 * Provides palette variations within each music genre theme.
 * Uses CSS custom properties for dynamic color switching.
 * 4+ variations per genre while maintaining brand consistency.
 */

export const colorVariants = cva(
  // Base color system
  "transition-colors duration-500",
  {
    variants: {
      // Base genre (maintains existing theme system)
      genre: {
        rock: "[--genre-base:rock]",
        electronic: "[--genre-base:electronic]", 
        jazz: "[--genre-base:jazz]",
        classical: "[--genre-base:classical]",
        pop: "[--genre-base:pop]",
        neutral: "[--genre-base:neutral]"
      },

      // Color palette variations within each genre
      palette: {
        // Primary - Original genre colors
        primary: "",
        
        // Warm - Warmer temperature shift
        warm: "[--color-temperature:warm] [--hue-shift:15deg] [--saturation-boost:110%]",
        
        // Cool - Cooler temperature shift  
        cool: "[--color-temperature:cool] [--hue-shift:-15deg] [--saturation-boost:105%]",
        
        // Monochrome - Desaturated version
        monochrome: "[--color-temperature:neutral] [--saturation-reduce:30%] [--contrast-boost:110%]",
        
        // Vibrant - Enhanced saturation
        vibrant: "[--color-temperature:vibrant] [--saturation-boost:140%] [--contrast-boost:115%]",
        
        // Pastel - Softer version
        pastel: "[--color-temperature:soft] [--saturation-reduce:40%] [--lightness-boost:115%]",
        
        // Dark - Darker variant
        dark: "[--color-temperature:dark] [--lightness-reduce:20%] [--contrast-boost:120%]",
        
        // Neon - High intensity (electronic focus)
        neon: "[--color-temperature:electric] [--saturation-boost:160%] [--glow-intensity:high]"
      },

      // Accent color variations
      accent: {
        default: "",
        complementary: "[--accent-mode:complementary]",
        analogous: "[--accent-mode:analogous]", 
        triadic: "[--accent-mode:triadic]",
        split: "[--accent-mode:split-complementary]"
      },

      // Background treatment
      background: {
        default: "",
        gradient: "[--bg-type:gradient]",
        textured: "[--bg-type:textured]",
        minimal: "[--bg-type:minimal]"
      }
    },

    // Genre-specific compound variants
    compoundVariants: [
      // Rock color combinations
      {
        genre: "rock",
        palette: "warm", 
        class: "[--rock-primary:0_85%_45%] [--rock-secondary:15_90%_35%] [--rock-accent:45_95%_55%]"
      },
      {
        genre: "rock",
        palette: "dark",
        class: "[--rock-primary:0_75%_25%] [--rock-secondary:0_80%_15%] [--rock-accent:220_85%_45%]"
      },
      {
        genre: "rock", 
        palette: "monochrome",
        class: "[--rock-primary:0_20%_20%] [--rock-secondary:0_15%_10%] [--rock-accent:0_25%_60%]"
      },

      // Electronic color combinations
      {
        genre: "electronic",
        palette: "neon",
        class: "[--electronic-primary:180_100%_50%] [--electronic-secondary:280_100%_50%] [--electronic-accent:60_100%_50%] [--glow-cyan:0_0_20px_theme(colors.cyan.500)] [--glow-purple:0_0_20px_theme(colors.purple.500)]"
      },
      {
        genre: "electronic",
        palette: "cool", 
        class: "[--electronic-primary:200_90%_45%] [--electronic-secondary:240_85%_40%] [--electronic-accent:160_80%_50%]"
      },
      {
        genre: "electronic",
        palette: "dark",
        class: "[--electronic-primary:180_70%_20%] [--electronic-secondary:280_65%_15%] [--electronic-accent:200_75%_35%]"
      },

      // Jazz color combinations
      {
        genre: "jazz",
        palette: "warm",
        class: "[--jazz-primary:30_85%_45%] [--jazz-secondary:45_80%_35%] [--jazz-accent:60_90%_55%]"
      },
      {
        genre: "jazz",
        palette: "pastel",
        class: "[--jazz-primary:35_60%_70%] [--jazz-secondary:50_55%_65%] [--jazz-accent:25_65%_75%]"
      },
      {
        genre: "jazz",
        palette: "monochrome", 
        class: "[--jazz-primary:35_25%_35%] [--jazz-secondary:40_20%_25%] [--jazz-accent:30_30%_55%]"
      },

      // Classical color combinations
      {
        genre: "classical",
        palette: "pastel",
        class: "[--classical-primary:280_40%_70%] [--classical-secondary:260_35%_65%] [--classical-accent:300_45%_75%]"
      },
      {
        genre: "classical", 
        palette: "dark",
        class: "[--classical-primary:280_60%_25%] [--classical-secondary:260_55%_20%] [--classical-accent:300_65%_35%]"
      },
      {
        genre: "classical",
        palette: "monochrome",
        class: "[--classical-primary:280_20%_40%] [--classical-secondary:280_15%_30%] [--classical-accent:280_25%_60%]"
      },

      // Pop color combinations
      {
        genre: "pop",
        palette: "vibrant",
        class: "[--pop-primary:320_95%_55%] [--pop-secondary:50_90%_50%] [--pop-accent:200_85%_60%]"
      },
      {
        genre: "pop",
        palette: "pastel",
        class: "[--pop-primary:320_60%_80%] [--pop-secondary:50_55%_75%] [--pop-accent:200_50%_85%]"
      },
      {
        genre: "pop",
        palette: "neon",
        class: "[--pop-primary:320_100%_50%] [--pop-secondary:50_100%_45%] [--pop-accent:200_100%_55%] [--glow-pink:0_0_25px_theme(colors.pink.500)] [--glow-yellow:0_0_25px_theme(colors.yellow.400)]"
      }
    ],

    defaultVariants: {
      genre: "neutral",
      palette: "primary",
      accent: "default", 
      background: "default"
    }
  }
);

// Export types
export type ColorVariantProps = VariantProps<typeof colorVariants>;

// Color palette definitions for each genre
export const genreColorPalettes = {
  rock: {
    primary: {
      name: "Classic Rock",
      description: "Bold reds and blacks with high contrast",
      colors: {
        primary: "hsl(0, 72%, 51%)", 
        secondary: "hsl(0, 0%, 8%)",
        accent: "hsl(220, 89%, 59%)"
      }
    },
    warm: {
      name: "Sunset Rock", 
      description: "Warm oranges and deep reds",
      colors: {
        primary: "hsl(15, 85%, 45%)",
        secondary: "hsl(30, 90%, 35%)", 
        accent: "hsl(45, 95%, 55%)"
      }
    },
    dark: {
      name: "Metal Dark",
      description: "Deep blacks with red accents",
      colors: {
        primary: "hsl(0, 75%, 25%)",
        secondary: "hsl(0, 80%, 15%)",
        accent: "hsl(220, 85%, 45%)"
      }
    },
    monochrome: {
      name: "Industrial", 
      description: "Grayscale with subtle red hints",
      colors: {
        primary: "hsl(0, 20%, 20%)",
        secondary: "hsl(0, 15%, 10%)",
        accent: "hsl(0, 25%, 60%)"
      }
    }
  },

  electronic: {
    primary: {
      name: "Cyber Blue",
      description: "Electric blues and purples",
      colors: {
        primary: "hsl(180, 100%, 50%)",
        secondary: "hsl(280, 100%, 50%)", 
        accent: "hsl(320, 100%, 50%)"
      }
    },
    neon: {
      name: "Neon Lights",
      description: "High-intensity neon colors",
      colors: {
        primary: "hsl(180, 100%, 50%)",
        secondary: "hsl(280, 100%, 50%)",
        accent: "hsl(60, 100%, 50%)"
      }
    },
    cool: {
      name: "Arctic Electronic", 
      description: "Cool blues and teals",
      colors: {
        primary: "hsl(200, 90%, 45%)",
        secondary: "hsl(240, 85%, 40%)",
        accent: "hsl(160, 80%, 50%)"
      }
    },
    dark: {
      name: "Dark Synthwave",
      description: "Dark backgrounds with neon accents",
      colors: {
        primary: "hsl(180, 70%, 20%)",
        secondary: "hsl(280, 65%, 15%)",
        accent: "hsl(200, 75%, 35%)"
      }
    }
  },

  jazz: {
    primary: {
      name: "Classic Jazz",
      description: "Warm golds and browns", 
      colors: {
        primary: "hsl(45, 100%, 51%)",
        secondary: "hsl(30, 44%, 43%)",
        accent: "hsl(220, 13%, 18%)"
      }
    },
    warm: {
      name: "Autumn Jazz",
      description: "Rich oranges and amber tones",
      colors: {
        primary: "hsl(30, 85%, 45%)",
        secondary: "hsl(45, 80%, 35%)",
        accent: "hsl(60, 90%, 55%)"
      }
    },
    pastel: {
      name: "Smooth Jazz",
      description: "Soft, muted jazz colors",
      colors: {
        primary: "hsl(35, 60%, 70%)",
        secondary: "hsl(50, 55%, 65%)", 
        accent: "hsl(25, 65%, 75%)"
      }
    },
    monochrome: {
      name: "Noir Jazz",
      description: "Black and white with gold accents",
      colors: {
        primary: "hsl(35, 25%, 35%)",
        secondary: "hsl(40, 20%, 25%)",
        accent: "hsl(30, 30%, 55%)"
      }
    }
  },

  classical: {
    primary: {
      name: "Royal Classical",
      description: "Deep purples and golds",
      colors: {
        primary: "hsl(280, 100%, 25%)",
        secondary: "hsl(45, 100%, 51%)",
        accent: "hsl(220, 13%, 18%)"
      }
    },
    pastel: {
      name: "Chamber Music",
      description: "Soft, elegant pastels", 
      colors: {
        primary: "hsl(280, 40%, 70%)",
        secondary: "hsl(260, 35%, 65%)",
        accent: "hsl(300, 45%, 75%)"
      }
    },
    dark: {
      name: "Gothic Classical",
      description: "Dark, dramatic colors",
      colors: {
        primary: "hsl(280, 60%, 25%)",
        secondary: "hsl(260, 55%, 20%)",
        accent: "hsl(300, 65%, 35%)"
      }
    },
    monochrome: {
      name: "Minimalist Classical",
      description: "Subtle grays with purple hints",
      colors: {
        primary: "hsl(280, 20%, 40%)",
        secondary: "hsl(280, 15%, 30%)",
        accent: "hsl(280, 25%, 60%)"
      }
    }
  },

  pop: {
    primary: {
      name: "Pop Bright",
      description: "Vibrant pinks and blues",
      colors: {
        primary: "hsl(320, 100%, 50%)",
        secondary: "hsl(200, 100%, 50%)",
        accent: "hsl(50, 100%, 50%)"
      }
    },
    vibrant: {
      name: "Neon Pop", 
      description: "High-energy bright colors",
      colors: {
        primary: "hsl(320, 95%, 55%)",
        secondary: "hsl(50, 90%, 50%)",
        accent: "hsl(200, 85%, 60%)"
      }
    },
    pastel: {
      name: "Dreamy Pop",
      description: "Soft, dreamy pastels",
      colors: {
        primary: "hsl(320, 60%, 80%)",
        secondary: "hsl(50, 55%, 75%)", 
        accent: "hsl(200, 50%, 85%)"
      }
    },
    neon: {
      name: "Electric Pop",
      description: "Electric neon colors",
      colors: {
        primary: "hsl(320, 100%, 50%)",
        secondary: "hsl(50, 100%, 45%)",
        accent: "hsl(200, 100%, 55%)"
      }
    }
  }
} as const;

// Utility functions
export function getColorVariantClasses(props: ColorVariantProps) {
  return colorVariants(props);
}

export function getGenreColorPalette(genre: keyof typeof genreColorPalettes, palette: string) {
  return genreColorPalettes[genre]?.[palette as keyof typeof genreColorPalettes[typeof genre]];
}

// CSS custom property generators
export function generateColorCSS(genre: keyof typeof genreColorPalettes, palette: string) {
  const colors = getGenreColorPalette(genre, palette);
  if (!colors) return "";
  
  return `
    --primary: ${colors.colors.primary};
    --secondary: ${colors.colors.secondary};
    --accent: ${colors.colors.accent};
  `;
}