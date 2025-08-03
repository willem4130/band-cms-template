/**
 * Unified Theme Definitions for 7-Genre Music CMS
 * Commercial-grade theme system with real-time switching
 */

export interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  background: {
    primary: string;
    secondary: string;
    tertiary: string;
  };
  text: {
    primary: string;
    secondary: string;
    accent: string;
  };
  effects?: {
    shadow?: string;
    glow?: string;
    gradient?: string;
    border?: string;
  };
}

export interface ThemeTypography {
  primary: {
    family: string;
    fallback: string;
    weights: number[];
  };
  secondary: {
    family: string;
    fallback: string;
    weights: number[];
  };
  display: {
    family: string;
    fallback: string;
    weights: number[];
  };
  scale: {
    xs: string;
    sm: string;
    base: string;
    lg: string;
    xl: string;
    '2xl': string;
    '3xl': string;
    '4xl': string;
    '5xl': string;
    '6xl': string;
  };
}

export interface ThemeAnimation {
  transitions: {
    default: string;
    fast: string;
    slow: string;
  };
  easing: {
    default: string;
    bounce: string;
    elastic: string;
  };
  effects: {
    hover: string;
    focus: string;
    loading: string;
  };
}

export interface ThemeDefinition {
  id: string;
  name: string;
  description: string;
  genre: 'electronic' | 'rock' | 'indie' | 'edm' | 'acoustic' | 'pop' | 'soul';
  targetAudience: string[];
  mood: string[];
  colors: ThemeColors;
  typography: ThemeTypography;
  animation: ThemeAnimation;
  components: {
    buttons: Record<string, string>;
    cards: Record<string, string>;
    navigation: Record<string, string>;
    forms: Record<string, string>;
  };
  wcagCompliant: boolean;
  marketSegment: 'mainstream' | 'niche' | 'heritage' | 'alternative';
}

// ============================================================================
// THEME DEFINITIONS
// ============================================================================

export const themeDefinitions: Record<string, ThemeDefinition> = {
  neonVoltage: {
    id: 'neon-voltage',
    name: 'Neon Voltage',
    description: 'Cyberpunk meets synthwave with electric energy',
    genre: 'electronic',
    targetAudience: ['Electronic artists', 'DJs', 'Producers', 'Synthwave enthusiasts'],
    mood: ['High-tech', 'Futuristic', 'Energetic', 'Nocturnal'],
    colors: {
      primary: '#ff007f',
      secondary: '#00ffff',
      accent: '#8a2be2',
      background: {
        primary: '#0a0a0a',
        secondary: '#1a1a1a',
        tertiary: '#2a2a2a',
      },
      text: {
        primary: '#ffffff',
        secondary: '#e5e5e5',
        accent: '#00ffff',
      },
      effects: {
        glow: '0 0 20px var(--accent)',
        gradient: 'linear-gradient(45deg, #ff007f, #00ffff, #8a2be2)',
        shadow: '0 8px 32px rgba(255, 0, 127, 0.3)',
        border: '1px solid rgba(0, 255, 255, 0.3)',
      },
    },
    typography: {
      primary: {
        family: 'Orbitron',
        fallback: 'system-ui, sans-serif',
        weights: [400, 500, 700, 900],
      },
      secondary: {
        family: 'Rajdhani',
        fallback: 'system-ui, sans-serif',
        weights: [300, 400, 500, 600],
      },
      display: {
        family: 'Audiowide',
        fallback: 'system-ui, sans-serif',
        weights: [400],
      },
      scale: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem',
        '5xl': '3rem',
        '6xl': '3.75rem',
      },
    },
    animation: {
      transitions: {
        default: 'all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        fast: 'all 0.15s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        slow: 'all 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
      },
      easing: {
        default: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        elastic: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
      },
      effects: {
        hover: 'filter: brightness(1.2) drop-shadow(0 0 10px currentColor)',
        focus: 'filter: brightness(1.3) drop-shadow(0 0 15px currentColor)',
        loading: 'animation: pulse 2s infinite',
      },
    },
    components: {
      buttons: {
        primary: 'bg-transparent border-2 border-primary text-primary hover:bg-primary hover:text-black transition-all duration-300 hover:shadow-[0_0_20px_currentColor]',
        secondary: 'bg-transparent border border-secondary text-secondary hover:bg-secondary hover:text-black transition-all duration-300',
        ghost: 'text-accent hover:bg-accent/10 transition-all duration-300',
      },
      cards: {
        default: 'bg-background-secondary border border-accent/30 backdrop-blur-sm hover:border-accent/50 transition-all duration-300',
        featured: 'bg-gradient-to-br from-background-secondary to-background-tertiary border border-primary/50 shadow-[0_0_30px_rgba(255,0,127,0.2)]',
        minimal: 'bg-background-secondary/50 border border-text-secondary/20 hover:border-accent/30 transition-all duration-300',
      },
      navigation: {
        horizontal: 'bg-background-primary/80 backdrop-blur-md border-b border-accent/20',
        vertical: 'bg-background-secondary border-r border-accent/20',
        link: 'text-text-secondary hover:text-accent transition-colors duration-300 relative after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-accent hover:after:w-full after:transition-all after:duration-300',
      },
      forms: {
        input: 'bg-background-tertiary border border-text-secondary/30 text-text-primary focus:border-accent focus:ring-1 focus:ring-accent transition-all duration-300',
        label: 'text-text-secondary font-medium',
        error: 'text-red-400',
      },
    },
    wcagCompliant: true,
    marketSegment: 'niche',
  },

  classicRock: {
    id: 'classic-rock',
    name: 'Classic Rock',
    description: 'Raw power meets timeless rock aesthetic',
    genre: 'rock',
    targetAudience: ['Rock bands', 'Metal artists', 'Classic rock enthusiasts'],
    mood: ['Powerful', 'Gritty', 'Authentic', 'Rebellious'],
    colors: {
      primary: '#dc2626',
      secondary: '#1c1c1c',
      accent: '#fbbf24',
      background: {
        primary: '#0f0f0f',
        secondary: '#1f1f1f',
        tertiary: '#2f1f1f',
      },
      text: {
        primary: '#ffffff',
        secondary: '#d1d5db',
        accent: '#fbbf24',
      },
      effects: {
        shadow: '0 4px 8px rgba(0, 0, 0, 0.8)',
        border: '2px solid #dc2626',
        gradient: 'linear-gradient(135deg, #dc2626, #1c1c1c, #fbbf24)',
      },
    },
    typography: {
      primary: {
        family: 'Oswald',
        fallback: 'system-ui, sans-serif',
        weights: [400, 500, 600, 700],
      },
      secondary: {
        family: 'Open Sans',
        fallback: 'system-ui, sans-serif',
        weights: [400, 500, 600],
      },
      display: {
        family: 'Bebas Neue',
        fallback: 'system-ui, sans-serif',
        weights: [400],
      },
      scale: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem',
        '5xl': '3rem',
        '6xl': '3.75rem',
      },
    },
    animation: {
      transitions: {
        default: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        fast: 'all 0.1s cubic-bezier(0.4, 0, 0.2, 1)',
        slow: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
      },
      easing: {
        default: 'cubic-bezier(0.4, 0, 0.2, 1)',
        bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        elastic: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
      },
      effects: {
        hover: 'transform: scale(1.05) translateY(-2px); filter: brightness(1.1)',
        focus: 'transform: scale(1.02); box-shadow: 0 0 0 3px rgba(251, 191, 36, 0.3)',
        loading: 'animation: rock-pulse 1.5s infinite',
      },
    },
    components: {
      buttons: {
        primary: 'bg-primary text-white font-bold border-2 border-transparent hover:border-accent hover:bg-primary/90 shadow-hard transition-all duration-200',
        secondary: 'bg-transparent border-2 border-accent text-accent hover:bg-accent hover:text-black font-bold transition-all duration-200',
        ghost: 'text-accent hover:bg-accent/10 font-semibold transition-all duration-200',
      },
      cards: {
        default: 'bg-background-secondary border-l-4 border-primary shadow-hard',
        featured: 'bg-gradient-to-r from-background-secondary to-background-tertiary border border-accent shadow-[0_8px_16px_rgba(220,38,38,0.3)]',
        minimal: 'bg-background-secondary border border-text-secondary/30',
      },
      navigation: {
        horizontal: 'bg-background-primary border-b-4 border-primary',
        vertical: 'bg-background-secondary border-r-4 border-primary',
        link: 'text-text-secondary hover:text-accent font-semibold transition-colors duration-200 border-b-2 border-transparent hover:border-accent',
      },
      forms: {
        input: 'bg-background-tertiary border-2 border-text-secondary/30 text-text-primary focus:border-accent font-medium transition-all duration-200',
        label: 'text-text-secondary font-bold uppercase tracking-wide',
        error: 'text-red-400 font-medium',
      },
    },
    wcagCompliant: true,
    marketSegment: 'mainstream',
  },

  indieAesthetic: {
    id: 'indie-aesthetic',
    name: 'Indie Aesthetic',
    description: 'Artistic minimalism with creative flair',
    genre: 'indie',
    targetAudience: ['Indie artists', 'Alternative musicians', 'Creative collectives'],
    mood: ['Artistic', 'Introspective', 'Authentic', 'Minimal'],
    colors: {
      primary: '#6366f1',
      secondary: '#f3f4f6',
      accent: '#f59e0b',
      background: {
        primary: '#fafafa',
        secondary: '#f5f5f5',
        tertiary: '#eeeeee',
      },
      text: {
        primary: '#374151',
        secondary: '#6b7280',
        accent: '#6366f1',
      },
      effects: {
        shadow: '0 2px 12px rgba(0, 0, 0, 0.1)',
        border: '1px solid #e5e7eb',
        gradient: 'linear-gradient(135deg, #6366f1, #f59e0b)',
      },
    },
    typography: {
      primary: {
        family: 'Inter',
        fallback: 'system-ui, sans-serif',
        weights: [300, 400, 500, 600, 700],
      },
      secondary: {
        family: 'Source Sans Pro',
        fallback: 'system-ui, sans-serif',
        weights: [400, 500, 600],
      },
      display: {
        family: 'Playfair Display',
        fallback: 'serif',
        weights: [400, 500, 700, 900],
      },
      scale: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem',
        '5xl': '3rem',
        '6xl': '3.75rem',
      },
    },
    animation: {
      transitions: {
        default: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        fast: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
        slow: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
      },
      easing: {
        default: 'cubic-bezier(0.4, 0, 0.2, 1)',
        bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        elastic: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
      },
      effects: {
        hover: 'transform: translateY(-1px); filter: brightness(1.05)',
        focus: 'box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1)',
        loading: 'animation: indie-fade 2s infinite',
      },
    },
    components: {
      buttons: {
        primary: 'bg-primary text-white hover:bg-primary/90 shadow-soft transition-all duration-300',
        secondary: 'bg-transparent border border-primary text-primary hover:bg-primary hover:text-white transition-all duration-300',
        ghost: 'text-primary hover:bg-primary/5 transition-all duration-300',
      },
      cards: {
        default: 'bg-white border border-gray-200 shadow-soft hover:shadow-lg transition-all duration-300',
        featured: 'bg-white border border-primary/20 shadow-lg',
        minimal: 'bg-background-secondary border border-gray-100',
      },
      navigation: {
        horizontal: 'bg-white/80 backdrop-blur-sm border-b border-gray-200',
        vertical: 'bg-white border-r border-gray-200',
        link: 'text-text-secondary hover:text-primary transition-colors duration-300',
      },
      forms: {
        input: 'bg-white border border-gray-300 text-text-primary focus:border-primary focus:ring-1 focus:ring-primary transition-all duration-300',
        label: 'text-text-primary font-medium',
        error: 'text-red-500',
      },
    },
    wcagCompliant: true,
    marketSegment: 'alternative',
  },

  electronicPulse: {
    id: 'electronic-pulse',
    name: 'Electronic Pulse',
    description: 'High-energy dance music with dynamic visuals',
    genre: 'edm',
    targetAudience: ['EDM artists', 'Festival DJs', 'Dance music producers'],
    mood: ['Energetic', 'Dynamic', 'Pulsing', 'Vibrant'],
    colors: {
      primary: '#06b6d4',
      secondary: '#8b5cf6',
      accent: '#f59e0b',
      background: {
        primary: '#1e1b4b',
        secondary: '#312e81',
        tertiary: '#1e40af',
      },
      text: {
        primary: '#ffffff',
        secondary: '#e0e7ff',
        accent: '#06b6d4',
      },
      effects: {
        glow: '0 0 30px currentColor',
        gradient: 'linear-gradient(45deg, #06b6d4, #8b5cf6, #f59e0b)',
        shadow: '0 8px 32px rgba(6, 182, 212, 0.4)',
      },
    },
    typography: {
      primary: {
        family: 'Roboto',
        fallback: 'system-ui, sans-serif',
        weights: [300, 400, 500, 700, 900],
      },
      secondary: {
        family: 'Nunito Sans',
        fallback: 'system-ui, sans-serif',
        weights: [400, 600, 700],
      },
      display: {
        family: 'Exo 2',
        fallback: 'system-ui, sans-serif',
        weights: [400, 700, 900],
      },
      scale: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem',
        '5xl': '3rem',
        '6xl': '3.75rem',
      },
    },
    animation: {
      transitions: {
        default: 'all 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        fast: 'all 0.15s cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        slow: 'all 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55)',
      },
      easing: {
        default: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        elastic: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
      },
      effects: {
        hover: 'transform: scale(1.05); filter: brightness(1.2) drop-shadow(0 0 20px currentColor)',
        focus: 'transform: scale(1.02); filter: brightness(1.3) drop-shadow(0 0 25px currentColor)',
        loading: 'animation: pulse-beat 0.8s infinite',
      },
    },
    components: {
      buttons: {
        primary: 'bg-gradient-to-r from-primary to-secondary text-white hover:scale-105 hover:shadow-[0_0_30px_currentColor] transition-all duration-300',
        secondary: 'bg-transparent border-2 border-primary text-primary hover:bg-primary hover:text-white hover:shadow-[0_0_20px_currentColor] transition-all duration-300',
        ghost: 'text-accent hover:bg-accent/10 hover:shadow-[0_0_15px_currentColor] transition-all duration-300',
      },
      cards: {
        default: 'bg-background-secondary border border-primary/30 hover:border-primary/60 hover:shadow-[0_0_30px_rgba(6,182,212,0.2)] transition-all duration-300',
        featured: 'bg-gradient-to-br from-background-secondary to-background-tertiary border border-primary shadow-[0_0_40px_rgba(6,182,212,0.3)]',
        minimal: 'bg-background-secondary/50 border border-text-secondary/20',
      },
      navigation: {
        horizontal: 'bg-background-primary/90 backdrop-blur-md border-b border-primary/20',
        vertical: 'bg-background-secondary border-r border-primary/20',
        link: 'text-text-secondary hover:text-primary transition-colors duration-300 hover:drop-shadow-[0_0_8px_currentColor]',
      },
      forms: {
        input: 'bg-background-tertiary border border-text-secondary/30 text-text-primary focus:border-primary focus:shadow-[0_0_15px_rgba(6,182,212,0.3)] transition-all duration-300',
        label: 'text-text-secondary font-semibold',
        error: 'text-red-400',
      },
    },
    wcagCompliant: true,
    marketSegment: 'niche',
  },

  acousticWarmth: {
    id: 'acoustic-warmth',
    name: 'Acoustic Warmth',
    description: 'Natural, organic warmth with earthy textures',
    genre: 'acoustic',
    targetAudience: ['Folk artists', 'Acoustic musicians', 'Singer-songwriters'],
    mood: ['Warm', 'Organic', 'Natural', 'Intimate'],
    colors: {
      primary: '#92400e',
      secondary: '#059669',
      accent: '#f59e0b',
      background: {
        primary: '#fefdf8',
        secondary: '#fef7ed',
        tertiary: '#f3e8d5',
      },
      text: {
        primary: '#292524',
        secondary: '#57534e',
        accent: '#92400e',
      },
      effects: {
        shadow: '0 4px 12px rgba(146, 64, 14, 0.15)',
        border: '1px solid #d6d3d1',
        gradient: 'linear-gradient(135deg, #92400e, #059669, #f59e0b)',
      },
    },
    typography: {
      primary: {
        family: 'Merriweather',
        fallback: 'serif',
        weights: [300, 400, 700, 900],
      },
      secondary: {
        family: 'Source Sans Pro',
        fallback: 'system-ui, sans-serif',
        weights: [400, 600],
      },
      display: {
        family: 'Crimson Pro',
        fallback: 'serif',
        weights: [400, 600, 700],
      },
      scale: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem',
        '5xl': '3rem',
        '6xl': '3.75rem',
      },
    },
    animation: {
      transitions: {
        default: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
        fast: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        slow: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
      },
      easing: {
        default: 'cubic-bezier(0.4, 0, 0.2, 1)',
        bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        elastic: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
      },
      effects: {
        hover: 'transform: translateY(-2px); filter: brightness(1.05); box-shadow: 0 8px 20px rgba(146, 64, 14, 0.2)',
        focus: 'box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.2)',
        loading: 'animation: organic-breathe 3s infinite',
      },
    },
    components: {
      buttons: {
        primary: 'bg-primary text-white hover:bg-primary/90 shadow-warm transition-all duration-400',
        secondary: 'bg-transparent border-2 border-primary text-primary hover:bg-primary hover:text-white transition-all duration-400',
        ghost: 'text-primary hover:bg-primary/5 transition-all duration-400',
      },
      cards: {
        default: 'bg-background-secondary border border-stone-200 shadow-warm hover:shadow-lg transition-all duration-400',
        featured: 'bg-gradient-to-br from-background-secondary to-background-tertiary border border-accent/30 shadow-xl',
        minimal: 'bg-background-tertiary border border-stone-100',
      },
      navigation: {
        horizontal: 'bg-background-primary/95 backdrop-blur-sm border-b border-stone-200',
        vertical: 'bg-background-secondary border-r border-stone-200',
        link: 'text-text-secondary hover:text-primary transition-colors duration-400',
      },
      forms: {
        input: 'bg-background-primary border border-stone-300 text-text-primary focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all duration-400',
        label: 'text-text-primary font-medium',
        error: 'text-red-600',
      },
    },
    wcagCompliant: true,
    marketSegment: 'niche',
  },

  mainstreamPop: {
    id: 'mainstream-pop',
    name: 'Mainstream Pop',
    description: 'Bright, accessible, chart-topping appeal',
    genre: 'pop',
    targetAudience: ['Pop artists', 'Mainstream musicians', 'Chart performers'],
    mood: ['Bright', 'Optimistic', 'Accessible', 'Trendy'],
    colors: {
      primary: '#ec4899',
      secondary: '#06b6d4',
      accent: '#fbbf24',
      background: {
        primary: '#ffffff',
        secondary: '#fdf2f8',
        tertiary: '#f0f9ff',
      },
      text: {
        primary: '#1f2937',
        secondary: '#4b5563',
        accent: '#ec4899',
      },
      effects: {
        gradient: 'linear-gradient(135deg, #ec4899, #06b6d4, #fbbf24)',
        shadow: '0 8px 24px rgba(236, 72, 153, 0.3)',
        border: '1px solid #f3e8ff',
      },
    },
    typography: {
      primary: {
        family: 'Poppins',
        fallback: 'system-ui, sans-serif',
        weights: [300, 400, 500, 600, 700, 800],
      },
      secondary: {
        family: 'Inter',
        fallback: 'system-ui, sans-serif',
        weights: [400, 500, 600],
      },
      display: {
        family: 'Quicksand',
        fallback: 'system-ui, sans-serif',
        weights: [400, 600, 700],
      },
      scale: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem',
        '5xl': '3rem',
        '6xl': '3.75rem',
      },
    },
    animation: {
      transitions: {
        default: 'all 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        fast: 'all 0.15s cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        slow: 'all 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55)',
      },
      easing: {
        default: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        elastic: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
      },
      effects: {
        hover: 'transform: scale(1.05) translateY(-2px); filter: brightness(1.1)',
        focus: 'box-shadow: 0 0 0 3px rgba(236, 72, 153, 0.2); transform: scale(1.02)',
        loading: 'animation: pop-sparkle 1.5s infinite',
      },
    },
    components: {
      buttons: {
        primary: 'bg-gradient-to-r from-primary to-secondary text-white hover:scale-105 hover:shadow-pop transition-all duration-300',
        secondary: 'bg-white border-2 border-primary text-primary hover:bg-primary hover:text-white hover:scale-105 transition-all duration-300',
        ghost: 'text-primary hover:bg-primary/10 hover:scale-105 transition-all duration-300',
      },
      cards: {
        default: 'bg-white border border-gray-200 shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-300',
        featured: 'bg-gradient-to-br from-white to-secondary/5 border border-primary/20 shadow-pop',
        minimal: 'bg-background-secondary border border-pink-100',
      },
      navigation: {
        horizontal: 'bg-white/90 backdrop-blur-md border-b border-pink-100 shadow-sm',
        vertical: 'bg-white border-r border-pink-100',
        link: 'text-text-secondary hover:text-primary transition-colors duration-300 hover:scale-105',
      },
      forms: {
        input: 'bg-white border-2 border-gray-200 text-text-primary focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all duration-300',
        label: 'text-text-primary font-semibold',
        error: 'text-red-500',
      },
    },
    wcagCompliant: true,
    marketSegment: 'mainstream',
  },

  soulFunkMotown: {
    id: 'soul-funk-motown',
    name: 'Soul/Funk/Motown',
    description: 'Classic soul heritage with rich, warm textures',
    genre: 'soul',
    targetAudience: ['Soul artists', 'Funk bands', 'R&B musicians', 'Heritage acts'],
    mood: ['Rich', 'Warm', 'Classic', 'Sophisticated'],
    colors: {
      primary: '#b45309',
      secondary: '#7c2d12',
      accent: '#dc2626',
      background: {
        primary: '#1c1917',
        secondary: '#292524',
        tertiary: '#44403c',
      },
      text: {
        primary: '#fbbf24',
        secondary: '#d6d3d1',
        accent: '#b45309',
      },
      effects: {
        shadow: '0 6px 16px rgba(180, 83, 9, 0.4)',
        gradient: 'radial-gradient(circle, #1c1917, #0a0a0a)',
        border: '1px solid #78716c',
      },
    },
    typography: {
      primary: {
        family: 'Playfair Display',
        fallback: 'serif',
        weights: [400, 500, 700, 900],
      },
      secondary: {
        family: 'Source Sans Pro',
        fallback: 'system-ui, sans-serif',
        weights: [400, 600],
      },
      display: {
        family: 'Abril Fatface',
        fallback: 'serif',
        weights: [400],
      },
      scale: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem',
        '5xl': '3rem',
        '6xl': '3.75rem',
      },
    },
    animation: {
      transitions: {
        default: 'all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        fast: 'all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        slow: 'all 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
      },
      easing: {
        default: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        elastic: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
      },
      effects: {
        hover: 'transform: translateY(-2px); filter: brightness(1.2); box-shadow: 0 8px 24px rgba(180, 83, 9, 0.5)',
        focus: 'box-shadow: 0 0 0 3px rgba(251, 191, 36, 0.3)',
        loading: 'animation: vinyl-spin 2s linear infinite',
      },
    },
    components: {
      buttons: {
        primary: 'bg-primary text-black hover:bg-primary/90 hover:shadow-vintage font-semibold transition-all duration-400',
        secondary: 'bg-transparent border-2 border-accent text-accent hover:bg-accent hover:text-black transition-all duration-400',
        ghost: 'text-primary hover:bg-primary/10 transition-all duration-400',
      },
      cards: {
        default: 'bg-background-secondary border border-stone-600 shadow-vintage hover:shadow-xl transition-all duration-400',
        featured: 'bg-gradient-to-br from-background-secondary to-background-tertiary border border-primary shadow-[0_8px_24px_rgba(180,83,9,0.4)]',
        minimal: 'bg-background-tertiary border border-stone-500',
      },
      navigation: {
        horizontal: 'bg-background-primary border-b border-primary/30',
        vertical: 'bg-background-secondary border-r border-primary/30',
        link: 'text-text-secondary hover:text-primary transition-colors duration-400 font-medium',
      },
      forms: {
        input: 'bg-background-tertiary border border-stone-500 text-text-primary focus:border-primary focus:ring-2 focus:ring-primary/30 transition-all duration-400',
        label: 'text-primary font-semibold',
        error: 'text-red-400',
      },
    },
    wcagCompliant: true,
    marketSegment: 'heritage',
  },
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

export function getThemeDefinition(themeId: string): ThemeDefinition | null {
  return themeDefinitions[themeId] || null;
}

export function getAllThemes(): ThemeDefinition[] {
  return Object.values(themeDefinitions);
}

export function getThemesByMarketSegment(segment: ThemeDefinition['marketSegment']): ThemeDefinition[] {
  return Object.values(themeDefinitions).filter(theme => theme.marketSegment === segment);
}

export function getThemesByGenre(genre: ThemeDefinition['genre']): ThemeDefinition[] {
  return Object.values(themeDefinitions).filter(theme => theme.genre === genre);
}

export function generateThemeCSS(themeId: string): string {
  const theme = getThemeDefinition(themeId);
  if (!theme) return '';

  return `
    /* ${theme.name} Theme Variables */
    :root[data-theme="${themeId}"] {
      /* Colors */
      --color-primary: ${theme.colors.primary};
      --color-secondary: ${theme.colors.secondary};
      --color-accent: ${theme.colors.accent};
      
      /* Backgrounds */
      --bg-primary: ${theme.colors.background.primary};
      --bg-secondary: ${theme.colors.background.secondary};
      --bg-tertiary: ${theme.colors.background.tertiary};
      
      /* Text */
      --text-primary: ${theme.colors.text.primary};
      --text-secondary: ${theme.colors.text.secondary};
      --text-accent: ${theme.colors.text.accent};
      
      /* Effects */
      ${theme.colors.effects?.shadow ? `--shadow-theme: ${theme.colors.effects.shadow};` : ''}
      ${theme.colors.effects?.glow ? `--glow-theme: ${theme.colors.effects.glow};` : ''}
      ${theme.colors.effects?.gradient ? `--gradient-theme: ${theme.colors.effects.gradient};` : ''}
      ${theme.colors.effects?.border ? `--border-theme: ${theme.colors.effects.border};` : ''}
      
      /* Typography */
      --font-primary: '${theme.typography.primary.family}', ${theme.typography.primary.fallback};
      --font-secondary: '${theme.typography.secondary.family}', ${theme.typography.secondary.fallback};
      --font-display: '${theme.typography.display.family}', ${theme.typography.display.fallback};
      
      /* Animation */
      --transition-default: ${theme.animation.transitions.default};
      --transition-fast: ${theme.animation.transitions.fast};
      --transition-slow: ${theme.animation.transitions.slow};
      --easing-default: ${theme.animation.easing.default};
      --easing-bounce: ${theme.animation.easing.bounce};
      --easing-elastic: ${theme.animation.easing.elastic};
    }
  `;
}

export function getAllThemeCSS(): string {
  return Object.keys(themeDefinitions)
    .map(themeId => generateThemeCSS(themeId))
    .join('\n\n');
}