import { 
  Inter, 
  Playfair_Display, 
  Montserrat, 
  Source_Sans_3,
  Oswald,
  Orbitron,
  Righteous,
  Dancing_Script,
  JetBrains_Mono
} from 'next/font/google';

// Body fonts - optimized for readability
export const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
  fallback: ['system-ui', 'arial'],
});

export const sourceSans = Source_Sans_3({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-source-sans',
  fallback: ['system-ui', 'arial'],
});

// Heading fonts - optimized for impact
export const playfairDisplay = Playfair_Display({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-playfair',
  fallback: ['Georgia', 'serif'],
});

export const montserrat = Montserrat({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-montserrat',
  fallback: ['system-ui', 'arial'],
});

export const oswald = Oswald({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-oswald',
  fallback: ['Arial Black', 'arial'],
});

export const orbitron = Orbitron({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-orbitron',
  fallback: ['monospace'],
});

// Accent fonts - for special elements
export const righteous = Righteous({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-righteous',
  fallback: ['Arial Black', 'arial'],
});

export const dancingScript = Dancing_Script({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-dancing-script',
  fallback: ['cursive'],
});

// Monospace font - for code and technical content
export const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-jetbrains-mono',
  fallback: ['Menlo', 'Monaco', 'monospace'],
});

// Export all font variables for easy use in layout
export const allFontVariables = [
  inter.variable,
  sourceSans.variable,
  playfairDisplay.variable,
  montserrat.variable,
  oswald.variable,
  orbitron.variable,
  righteous.variable,
  dancingScript.variable,
  jetbrainsMono.variable,
].join(' ');

// Genre-specific font combinations
export const genreFonts = {
  neutral: {
    heading: inter.className,
    body: inter.className,
    mono: jetbrainsMono.className,
  },
  rock: {
    heading: oswald.className,
    body: inter.className,
    accent: righteous.className,
    mono: jetbrainsMono.className,
  },
  electronic: {
    heading: orbitron.className,
    body: inter.className,
    mono: jetbrainsMono.className,
  },
  jazz: {
    heading: playfairDisplay.className,
    body: sourceSans.className,
    accent: dancingScript.className,
    mono: jetbrainsMono.className,
  },
  classical: {
    heading: playfairDisplay.className,
    body: sourceSans.className,
    mono: jetbrainsMono.className,
  },
  pop: {
    heading: montserrat.className,
    body: inter.className,
    mono: jetbrainsMono.className,
  },
} as const;

export type GenreFonts = typeof genreFonts;