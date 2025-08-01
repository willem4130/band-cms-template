# Customization Guide

Advanced customization options for the Band Website Template. This guide covers frontend customization, creating custom themes, building new components, and extending the animation system.

## 🎨 Theme Customization

### Creating Custom Themes

#### 1. Define Theme Configuration

```typescript
// src/lib/themes/custom-themes.ts
import { ThemeConfig } from '@/lib/themes/theme-config';

export const customTheme: ThemeConfig = {
  id: 'custom',
  name: 'Custom Theme',
  description: 'Your unique theme description',
  primaryColor: 'hsl(280 100% 70%)',
  secondaryColor: 'hsl(0 0% 8%)',
  accentColor: 'hsl(180 100% 50%)',
  backgroundColor: 'hsl(0 0% 4%)',
  foregroundColor: 'hsl(0 0% 98%)',
  fonts: {
    heading: 'Your Heading Font',
    body: 'Your Body Font',
    accent: 'Your Accent Font'
  },
  characteristics: ['Custom', 'Unique', 'Branded']
};
```

#### 2. Add Custom Colors

```typescript
// src/types/effects.ts - Add to existing colors
export const CUSTOM_COLORS = {
  primary: {
    brand: '#FF6B35',
    secondary: '#F7931E',
    accent: '#FFD23F',
    highlight: '#06FFA5'
  },
  gradients: {
    sunset: 'linear-gradient(45deg, #FF6B35, #F7931E)',
    ocean: 'linear-gradient(135deg, #667eea, #764ba2)',
    fire: 'linear-gradient(90deg, #ff9a9e, #fecfef)'
  }
} as const;
```

#### 3. Create Theme CSS Variables

```css
/* src/styles/themes/custom.css */
.theme-custom {
  /* Color System */
  --color-primary: 255 107 53; /* RGB values for Tailwind */
  --color-secondary: 247 147 30;
  --color-accent: 255 210 63;
  --color-background: 10 10 10;
  --color-foreground: 250 250 250;
  
  /* Typography */
  --font-heading: 'Your Heading Font', system-ui, sans-serif;
  --font-body: 'Your Body Font', system-ui, sans-serif;
  --font-accent: 'Your Accent Font', cursive;
  
  /* Spacing Scale */
  --spacing-xs: 0.25rem;
  --spacing-sm: 0.5rem;
  --spacing-md: 1rem;
  --spacing-lg: 2rem;
  --spacing-xl: 4rem;
  
  /* Animation Timing */
  --duration-fast: 150ms;
  --duration-normal: 300ms;
  --duration-slow: 500ms;
  
  /* Effects */
  --glow-color: hsl(var(--color-accent));
  --shadow-color: hsl(var(--color-primary) / 0.2);
}
```

#### 4. Apply Theme via API

```typescript
const customThemeData = {
  name: 'Custom Brand Theme',
  description: 'Tailored for our unique brand identity',
  colors: {
    primary: CUSTOM_COLORS.primary,
    accent: { brand: '#FF6B35' },
    neutral: { /* neutral colors */ }
  },
  typography: customTheme.fonts,
  customCss: `
    .theme-custom .hero-title {
      background: linear-gradient(45deg, #FF6B35, #F7931E);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
  `
};

await configService.createTheme(customThemeData);
```

### Theme-Based Component Variants

Create components that adapt to theme changes:

```typescript
// src/components/theme-aware-button.tsx
'use client';

import { useConfigManager } from '@/hooks/use-config-manager';
import { cn } from '@/lib/utils';

interface ThemedButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'accent';
  className?: string;
}

export function ThemedButton({ 
  children, 
  variant = 'primary', 
  className 
}: ThemedButtonProps) {
  const { activeTheme } = useConfigManager('your-tenant');
  
  const getThemeClasses = () => {
    if (!activeTheme) return '';
    
    const baseClasses = 'px-6 py-3 rounded-lg font-semibold transition-all duration-300';
    
    switch (activeTheme.id) {
      case 'electronic':
        return cn(baseClasses, {
          'bg-gradient-to-r from-cyan-500 to-purple-600 text-white hover:shadow-lg hover:shadow-cyan-500/25': variant === 'primary',
          'border-2 border-cyan-500 text-cyan-500 hover:bg-cyan-500 hover:text-black': variant === 'secondary'
        });
      
      case 'rock':
        return cn(baseClasses, {
          'bg-red-600 text-white hover:bg-red-700 hover:shadow-lg hover:shadow-red-500/25': variant === 'primary',
          'border-2 border-red-600 text-red-600 hover:bg-red-600 hover:text-white': variant === 'secondary'
        });
      
      default:
        return cn(baseClasses, 'bg-gray-800 text-white hover:bg-gray-700');
    }
  };

  return (
    <button className={cn(getThemeClasses(), className)}>
      {children}
    </button>
  );
}
```

## 🧩 Creating Custom Components

### 1. Define Component Interface

```typescript
// src/types/custom-components.ts
export interface CustomComponentConfig {
  type: 'testimonials' | 'pricing' | 'newsletter';
  layout: 'grid' | 'carousel' | 'minimal';
  showImages: boolean;
  maxItems: number;
  enableAnimation: boolean;
}

export interface TestimonialItem {
  id: string;
  content: string;
  author: string;
  role: string;
  image?: string;
  rating?: number;
}
```

### 2. Create the Component

```typescript
// src/components/custom/testimonials.tsx
'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffectsConfig } from '@/lib/effects/effects-config';
import { TestimonialItem, CustomComponentConfig } from '@/types/custom-components';

interface TestimonialsProps {
  config: CustomComponentConfig;
  items: TestimonialItem[];
  className?: string;
}

export function Testimonials({ config, items, className }: TestimonialsProps) {
  const { getCSSCustomProperties } = useEffectsConfig();
  const [currentIndex, setCurrentIndex] = useState(0);

  // Auto-rotate for carousel layout
  useEffect(() => {
    if (config.layout === 'carousel') {
      const interval = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % items.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [config.layout, items.length]);

  const testimonialVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 }
  };

  const renderGrid = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {items.slice(0, config.maxItems).map((item, index) => (
        <motion.div
          key={item.id}
          variants={config.enableAnimation ? testimonialVariants : {}}
          initial={config.enableAnimation ? "hidden" : false}
          animate={config.enableAnimation ? "visible" : false}
          transition={{ delay: index * 0.1 }}
          className="bg-card p-6 rounded-lg shadow-lg border border-border"
        >
          <TestimonialCard item={item} showImage={config.showImages} />
        </motion.div>
      ))}
    </div>
  );

  const renderCarousel = () => (
    <div className="relative max-w-4xl mx-auto">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          variants={testimonialVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="bg-card p-8 rounded-lg shadow-xl border border-border text-center"
        >
          <TestimonialCard item={items[currentIndex]} showImage={config.showImages} />
        </motion.div>
      </AnimatePresence>
      
      {/* Carousel Controls */}
      <div className="flex justify-center mt-6 space-x-2">
        {items.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`w-3 h-3 rounded-full transition-colors ${
              index === currentIndex ? 'bg-primary' : 'bg-muted'
            }`}
          />
        ))}
      </div>
    </div>
  );

  const renderMinimal = () => (
    <div className="max-w-2xl mx-auto space-y-8">
      {items.slice(0, config.maxItems).map((item) => (
        <motion.div
          key={item.id}
          variants={config.enableAnimation ? testimonialVariants : {}}
          initial={config.enableAnimation ? "hidden" : false}
          whileInView={config.enableAnimation ? "visible" : false}
          viewport={{ once: true }}
          className="text-center"
        >
          <TestimonialCard item={item} showImage={config.showImages} minimal />
        </motion.div>
      ))}
    </div>
  );

  return (
    <section className={className} style={getCSSCustomProperties()}>
      {config.layout === 'grid' && renderGrid()}
      {config.layout === 'carousel' && renderCarousel()}
      {config.layout === 'minimal' && renderMinimal()}
    </section>
  );
}

// Testimonial Card Component
function TestimonialCard({ 
  item, 
  showImage, 
  minimal = false 
}: { 
  item: TestimonialItem; 
  showImage: boolean; 
  minimal?: boolean;
}) {
  return (
    <div className={minimal ? 'space-y-4' : 'space-y-6'}>
      {item.rating && (
        <div className="flex justify-center space-x-1">
          {[...Array(5)].map((_, i) => (
            <svg
              key={i}
              className={`w-5 h-5 ${i < item.rating! ? 'text-yellow-400' : 'text-muted'}`}
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          ))}
        </div>
      )}
      
      <blockquote className={`${minimal ? 'text-lg' : 'text-xl'} font-medium text-foreground`}>
        "{item.content}"
      </blockquote>
      
      <div className="flex items-center justify-center space-x-4">
        {showImage && item.image && (
          <img
            src={item.image}
            alt={item.author}
            className="w-12 h-12 rounded-full object-cover"
          />
        )}
        <div className="text-center">
          <div className="font-semibold text-foreground">{item.author}</div>
          <div className="text-sm text-muted-foreground">{item.role}</div>
        </div>
      </div>
    </div>
  );
}
```

### 3. Register Component Variant

```typescript
// Add to src/app/api/components/route.ts COMPONENT_VARIANTS
testimonials: {
  grid: {
    name: 'Grid Testimonials',
    description: 'Testimonials in grid layout',
    config: {
      type: 'testimonials',
      layout: 'grid',
      showImages: true,
      maxItems: 6,
      enableAnimation: true
    }
  },
  carousel: {
    name: 'Carousel Testimonials', 
    description: 'Rotating testimonials carousel',
    config: {
      type: 'testimonials',
      layout: 'carousel',
      showImages: true,
      maxItems: 10,
      enableAnimation: true
    }
  }
}
```

### 4. Add to Database

```typescript
// Use the API to create component configuration
await configService.createComponentConfig({
  component: 'testimonials',
  variant: 'grid',
  section: 'main',
  config: {
    type: 'testimonials',
    layout: 'grid',
    showImages: true,
    maxItems: 6,
    enableAnimation: true
  },
  isActive: true
});
```

## ✨ Custom Animations & Effects

### Creating Custom GSAP Animations

```typescript
// src/lib/animations/custom-animations.ts
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export interface CustomAnimationConfig {
  type: 'slideReveal' | 'morphText' | 'particleExplode';
  duration: number;
  delay: number;
  easing: string;
  stagger?: number;
}

export class CustomAnimations {
  /**
   * Slide reveal animation with mask
   */
  static slideReveal(
    elements: string | Element | Element[],
    config: CustomAnimationConfig
  ) {
    const tl = gsap.timeline();
    
    tl.set(elements, {
      clipPath: 'inset(0 100% 0 0)'
    })
    .to(elements, {
      clipPath: 'inset(0 0% 0 0)',
      duration: config.duration,
      ease: config.easing,
      delay: config.delay,
      stagger: config.stagger || 0
    });

    return tl;
  }

  /**
   * Morphing text effect
   */
  static morphText(
    element: string | Element,
    texts: string[],
    config: CustomAnimationConfig
  ) {
    const el = gsap.utils.toArray(element)[0] as Element;
    let currentIndex = 0;

    const morphToNext = () => {
      const nextIndex = (currentIndex + 1) % texts.length;
      
      gsap.to(el, {
        scale: 0.8,
        opacity: 0,
        duration: config.duration / 2,
        ease: 'power2.in',
        onComplete: () => {
          el.textContent = texts[nextIndex];
          currentIndex = nextIndex;
          
          gsap.to(el, {
            scale: 1,
            opacity: 1,
            duration: config.duration / 2,
            ease: 'power2.out'
          });
        }
      });
    };

    // Auto-morph every 3 seconds
    const interval = setInterval(morphToNext, 3000);
    
    return {
      kill: () => clearInterval(interval),
      morphToNext
    };
  }

  /**
   * Particle explosion effect
   */
  static particleExplode(
    container: string | Element,
    config: CustomAnimationConfig & { particleCount: number; colors: string[] }
  ) {
    const containerEl = gsap.utils.toArray(container)[0] as Element;
    const particles: HTMLElement[] = [];

    // Create particles
    for (let i = 0; i < config.particleCount; i++) {
      const particle = document.createElement('div');
      particle.className = 'absolute w-2 h-2 rounded-full pointer-events-none';
      particle.style.backgroundColor = config.colors[i % config.colors.length];
      containerEl.appendChild(particle);
      particles.push(particle);
    }

    // Animate explosion
    const tl = gsap.timeline({
      onComplete: () => {
        particles.forEach(p => p.remove());
      }
    });

    particles.forEach((particle, i) => {
      const angle = (i / config.particleCount) * Math.PI * 2;
      const distance = 100 + Math.random() * 100;
      const x = Math.cos(angle) * distance;
      const y = Math.sin(angle) * distance;

      tl.set(particle, {
        x: 0,
        y: 0,
        scale: 0,
        opacity: 1
      }, 0)
      .to(particle, {
        x,
        y,
        scale: Math.random() * 1.5 + 0.5,
        opacity: 0,
        duration: config.duration,
        ease: 'power2.out',
        delay: Math.random() * 0.2
      }, 0);
    });

    return tl;
  }
}
```

### Custom Effects Configuration

```typescript
// src/lib/effects/custom-effects-config.ts
import { EffectsConfig } from '@/types/effects';

export interface CustomEffectsConfig extends EffectsConfig {
  slideReveal: {
    enabled: boolean;
    duration: number;
    stagger: number;
    easing: string;
  };
  morphText: {
    enabled: boolean;
    texts: string[];
    duration: number;
    autoPlay: boolean;
  };
  particleExplode: {
    enabled: boolean;
    particleCount: number;
    colors: string[];
    duration: number;
  };
}

export const CUSTOM_EFFECTS_DEFAULTS: CustomEffectsConfig = {
  // Include all base effects
  ...NEON_VOLTAGE_DEFAULTS,
  
  // Add custom effects
  slideReveal: {
    enabled: true,
    duration: 1.2,
    stagger: 0.1,
    easing: 'power2.out'
  },
  morphText: {
    enabled: true,
    texts: ['Creative', 'Innovative', 'Dynamic', 'Unique'],
    duration: 0.6,
    autoPlay: true
  },
  particleExplode: {
    enabled: true,
    particleCount: 30,
    colors: ['#FF0080', '#00FFFF', '#8A2BE2'],
    duration: 1.5
  }
};
```

## 🎵 Audio Integration

### Custom Music Player Component

```typescript
// src/components/custom/music-player.tsx
'use client';

import { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2 } from 'lucide-react';
import WaveSurfer from 'wavesurfer.js';

interface Track {
  id: string;
  title: string;
  artist: string;
  url: string;
  duration: number;
}

interface MusicPlayerProps {
  tracks: Track[];
  autoplay?: boolean;
  showWaveform?: boolean;
  className?: string;
}

export function MusicPlayer({ 
  tracks, 
  autoplay = false, 
  showWaveform = true,
  className 
}: MusicPlayerProps) {
  const [currentTrack, setCurrentTrack] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.7);
  const [currentTime, setCurrentTime] = useState(0);
  
  const waveformRef = useRef<HTMLDivElement>(null);
  const wavesurfer = useRef<WaveSurfer | null>(null);

  // Initialize WaveSurfer
  useEffect(() => {
    if (showWaveform && waveformRef.current) {
      wavesurfer.current = WaveSurfer.create({
        container: waveformRef.current,
        waveColor: 'rgba(255, 255, 255, 0.3)',
        progressColor: '#FF0080',
        cursorColor: '#00FFFF',
        barWidth: 2,
        barRadius: 1,
        responsive: true,
        height: 60,
        normalize: true
      });

      wavesurfer.current.on('ready', () => {
        if (autoplay) {
          wavesurfer.current?.play();
          setIsPlaying(true);
        }
      });

      wavesurfer.current.on('play', () => setIsPlaying(true));
      wavesurfer.current.on('pause', () => setIsPlaying(false));
      wavesurfer.current.on('finish', () => nextTrack());
      
      return () => {
        wavesurfer.current?.destroy();
      };
    }
  }, [showWaveform, autoplay]);

  // Load track
  useEffect(() => {
    if (wavesurfer.current && tracks[currentTrack]) {
      wavesurfer.current.load(tracks[currentTrack].url);
    }
  }, [currentTrack, tracks]);

  const togglePlayPause = () => {
    if (wavesurfer.current) {
      wavesurfer.current.playPause();
    }
  };

  const nextTrack = () => {
    setCurrentTrack((prev) => (prev + 1) % tracks.length);
  };

  const prevTrack = () => {
    setCurrentTrack((prev) => (prev - 1 + tracks.length) % tracks.length);
  };

  const handleVolumeChange = (newVolume: number) => {
    setVolume(newVolume);
    if (wavesurfer.current) {
      wavesurfer.current.setVolume(newVolume);
    }
  };

  if (!tracks.length) return null;

  const track = tracks[currentTrack];

  return (
    <div className={`music-player p-6 bg-card rounded-lg border ${className}`}>
      {/* Track Info */}
      <div className="text-center mb-4">
        <h3 className="text-lg font-semibold text-foreground">{track.title}</h3>
        <p className="text-muted-foreground">{track.artist}</p>
      </div>

      {/* Waveform */}
      {showWaveform && (
        <div ref={waveformRef} className="mb-4" />
      )}

      {/* Controls */}
      <div className="flex items-center justify-center space-x-4 mb-4">
        <button
          onClick={prevTrack}
          className="p-2 hover:bg-muted rounded-full transition-colors"
        >
          <SkipBack className="w-5 h-5" />
        </button>
        
        <button
          onClick={togglePlayPause}
          className="p-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-full transition-colors"
        >
          {isPlaying ? (
            <Pause className="w-6 h-6" />
          ) : (
            <Play className="w-6 h-6" />
          )}
        </button>
        
        <button
          onClick={nextTrack}
          className="p-2 hover:bg-muted rounded-full transition-colors"
        >
          <SkipForward className="w-5 h-5" />
        </button>
      </div>

      {/* Volume Control */}
      <div className="flex items-center space-x-2">
        <Volume2 className="w-4 h-4 text-muted-foreground" />
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
          className="flex-1 h-2 bg-muted rounded-lg appearance-none cursor-pointer"
        />
      </div>

      {/* Track List */}
      {tracks.length > 1 && (
        <div className="mt-4 space-y-2">
          {tracks.map((t, index) => (
            <button
              key={t.id}
              onClick={() => setCurrentTrack(index)}
              className={`w-full text-left p-2 rounded transition-colors ${
                index === currentTrack
                  ? 'bg-primary/10 text-primary'
                  : 'hover:bg-muted text-muted-foreground'
              }`}
            >
              <div className="flex justify-between">
                <span className="font-medium">{t.title}</span>
                <span className="text-sm">
                  {Math.floor(t.duration / 60)}:{(t.duration % 60).toString().padStart(2, '0')}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
```

## 📱 Responsive Customization

### Breakpoint System

```typescript
// src/lib/responsive/breakpoints.ts
export const breakpoints = {
  xs: '475px',
  sm: '640px', 
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px'
} as const;

export type Breakpoint = keyof typeof breakpoints;

export interface ResponsiveConfig<T> {
  xs?: T;
  sm?: T;
  md?: T;
  lg?: T;
  xl?: T;
  '2xl'?: T;
}

export function getResponsiveValue<T>(
  config: ResponsiveConfig<T>,
  currentBreakpoint: Breakpoint,
  fallback: T
): T {
  const breakpointOrder: Breakpoint[] = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'];
  const currentIndex = breakpointOrder.indexOf(currentBreakpoint);
  
  // Check current and smaller breakpoints
  for (let i = currentIndex; i >= 0; i--) {
    const bp = breakpointOrder[i];
    if (config[bp] !== undefined) {
      return config[bp]!;
    }
  }
  
  return fallback;
}
```

### Responsive Hook

```typescript
// src/hooks/use-responsive.ts
import { useState, useEffect } from 'react';
import { breakpoints, Breakpoint } from '@/lib/responsive/breakpoints';

export function useResponsive(): {
  breakpoint: Breakpoint;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  width: number;
} {
  const [breakpoint, setBreakpoint] = useState<Breakpoint>('lg');
  const [width, setWidth] = useState(1024);

  useEffect(() => {
    const updateBreakpoint = () => {
      const w = window.innerWidth;
      setWidth(w);

      if (w < parseInt(breakpoints.sm)) {
        setBreakpoint('xs');
      } else if (w < parseInt(breakpoints.md)) {
        setBreakpoint('sm');
      } else if (w < parseInt(breakpoints.lg)) {
        setBreakpoint('md');
      } else if (w < parseInt(breakpoints.xl)) {
        setBreakpoint('lg');
      } else if (w < parseInt(breakpoints['2xl'])) {
        setBreakpoint('xl');
      } else {
        setBreakpoint('2xl');
      }
    };

    updateBreakpoint();
    window.addEventListener('resize', updateBreakpoint);
    return () => window.removeEventListener('resize', updateBreakpoint);
  }, []);

  return {
    breakpoint,
    width,
    isMobile: breakpoint === 'xs' || breakpoint === 'sm',
    isTablet: breakpoint === 'md',
    isDesktop: breakpoint === 'lg' || breakpoint === 'xl' || breakpoint === '2xl'
  };
}
```

## 🔧 Advanced Configuration

### Environment-Specific Configurations

```typescript
// src/lib/config/environment.ts
interface EnvironmentConfig {
  database: {
    maxConnections: number;
    queryTimeout: number;
  };
  animations: {
    enableInDevelopment: boolean;
    performanceMode: 'auto' | 'high' | 'medium' | 'low';
  };
  features: {
    enablePreview: boolean;
    enableAnalytics: boolean;
    enableErrorTracking: boolean;
  };
}

const developmentConfig: EnvironmentConfig = {
  database: {
    maxConnections: 5,
    queryTimeout: 10000
  },
  animations: {
    enableInDevelopment: true,
    performanceMode: 'high'
  },
  features: {
    enablePreview: true,
    enableAnalytics: false,
    enableErrorTracking: false
  }
};

const productionConfig: EnvironmentConfig = {
  database: {
    maxConnections: 20,
    queryTimeout: 5000
  },
  animations: {
    enableInDevelopment: true,
    performanceMode: 'auto'
  },
  features: {
    enablePreview: false,
    enableAnalytics: true,
    enableErrorTracking: true
  }
};

export const config = process.env.NODE_ENV === 'production' 
  ? productionConfig 
  : developmentConfig;
```

This guide provides the foundation for advanced customization. For deployment and production considerations, see [DEPLOYMENT.md](./DEPLOYMENT.md).