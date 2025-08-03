export type MusicGenre = 'rock' | 'electronic' | 'jazz' | 'classical' | 'pop' | 'neutral';

export interface ThemeConfig {
  id: MusicGenre;
  name: string;
  description: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  foregroundColor: string;
  fonts: {
    heading: string;
    body: string;
    accent?: string;
  };
  characteristics: string[];
}

export const musicGenreThemes: Record<MusicGenre, ThemeConfig> = {
  neutral: {
    id: 'neutral',
    name: 'Neutral',
    description: 'Clean, professional theme suitable for any music genre',
    primaryColor: 'hsl(0 0% 9%)',
    secondaryColor: 'hsl(0 0% 96%)',
    accentColor: 'hsl(0 0% 90%)',
    backgroundColor: 'hsl(0 0% 100%)',
    foregroundColor: 'hsl(0 0% 9%)',
    fonts: {
      heading: 'system-ui',
      body: 'system-ui',
    },
    characteristics: ['Clean', 'Professional', 'Versatile', 'Minimal'],
  },
  rock: {
    id: 'rock',
    name: 'Rock/Metal',
    description: 'Bold, edgy theme with strong contrast and powerful typography',
    primaryColor: 'hsl(0 72% 51%)', // Deep red
    secondaryColor: 'hsl(0 0% 8%)', // Almost black
    accentColor: 'hsl(220 89% 59%)', // Electric blue
    backgroundColor: 'hsl(0 0% 6%)',
    foregroundColor: 'hsl(0 0% 95%)',
    fonts: {
      heading: 'Oswald',
      body: 'Inter',
      accent: 'Righteous',
    },
    characteristics: ['Bold', 'Edgy', 'High Contrast', 'Industrial'],
  },
  electronic: {
    id: 'electronic',
    name: 'Neon Voltage',
    description: 'Cyberpunk-inspired theme with electric energy and synthwave aesthetics',
    primaryColor: 'hsl(330 100% 50%)', // Electric Pink
    secondaryColor: 'hsl(0 0% 6%)', // Deep Black
    accentColor: 'hsl(180 100% 50%)', // Cyan Blue
    backgroundColor: 'hsl(0 0% 4%)', // True Black
    foregroundColor: 'hsl(0 0% 100%)', // Pure White
    fonts: {
      heading: 'Orbitron',
      body: 'Rajdhani',
      accent: 'Audiowide',
    },
    characteristics: ['Cyberpunk', 'Electric', 'Synthwave', 'High-Energy', 'Future-Tech'],
  },
  jazz: {
    id: 'jazz',
    name: 'Jazz',
    description: 'Sophisticated theme with warm colors and elegant typography',
    primaryColor: 'hsl(45 90% 60%)', // Warm gold
    secondaryColor: 'hsl(30 25% 25%)', // Warm brown
    accentColor: 'hsl(220 25% 60%)', // Muted blue
    backgroundColor: 'hsl(35 20% 95%)',
    foregroundColor: 'hsl(30 25% 15%)',
    fonts: {
      heading: 'Playfair Display',
      body: 'Source Sans 3',
      accent: 'Dancing Script',
    },
    characteristics: ['Sophisticated', 'Warm', 'Elegant', 'Timeless'],
  },
  classical: {
    id: 'classical',
    name: 'Classical',
    description: 'Refined theme with royal colors and traditional typography',
    primaryColor: 'hsl(260 60% 50%)', // Royal purple
    secondaryColor: 'hsl(45 30% 85%)', // Cream
    accentColor: 'hsl(15 80% 60%)', // Gold accent
    backgroundColor: 'hsl(45 40% 98%)',
    foregroundColor: 'hsl(260 25% 15%)',
    fonts: {
      heading: 'Playfair Display',
      body: 'Source Sans 3',
    },
    characteristics: ['Refined', 'Royal', 'Traditional', 'Elegant'],
  },
  pop: {
    id: 'pop',
    name: 'Pop',
    description: 'Vibrant theme with bright colors and modern typography',
    primaryColor: 'hsl(320 85% 60%)', // Bright pink
    secondaryColor: 'hsl(200 100% 85%)', // Light blue
    accentColor: 'hsl(60 100% 60%)', // Bright yellow
    backgroundColor: 'hsl(0 0% 99%)',
    foregroundColor: 'hsl(0 0% 10%)',
    fonts: {
      heading: 'Montserrat',
      body: 'Inter',
    },
    characteristics: ['Vibrant', 'Playful', 'Modern', 'Energetic'],
  },
};

export const getThemeByGenre = (genre: MusicGenre): ThemeConfig => {
  return musicGenreThemes[genre] || musicGenreThemes.neutral;
};

export const getAllThemes = (): ThemeConfig[] => {
  return Object.values(musicGenreThemes);
};

export const getThemeClassNames = (genre: MusicGenre, isDark: boolean = false): string => {
  const baseClass = `theme-${genre}`;
  return isDark ? `${baseClass} dark` : baseClass;
};