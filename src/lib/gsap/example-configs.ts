/**
 * Example animation configurations for admin interface
 * Demonstrates how to configure GSAP animations through JSON
 */

import type { GSAPConfig, ComponentAnimationConfig, AdminAnimationConfig } from '@/types/animation';

// ==================== HERO SECTION CONFIGURATIONS ====================

export const HERO_ANIMATION_CONFIGS: ComponentAnimationConfig = {
  component: 'hero',
  variant: 'neon-voltage',
  animations: [
    {
      id: 'hero-title-electronic',
      name: 'Electronic Hero Title',
      description: 'Glitchy entrance with digital effects for electronic music',
      selector: '[data-hero-title]',
      trigger: {
        type: 'load',
        delay: 0.2,
      },
      from: {
        opacity: 0,
        scale: 0.5,
        filter: 'blur(10px) hue-rotate(90deg)',
        rotationY: 45,
      },
      to: {
        opacity: 1,
        scale: 1,
        filter: 'blur(0px) hue-rotate(0deg)',
        rotationY: 0,
      },
      timeline: {
        duration: 1.5,
        ease: 'elastic.out(1, 0.5)',
      },
      genre: 'electronic',
      intensity: 'high',
      performance: {
        quality: 'high',
        respectReducedMotion: true,
        useGPUAcceleration: true,
      },
      responsive: {
        mobile: {
          to: {
            scale: 1,
          },
          from: {
            scale: 0.8,
            filter: 'blur(5px)',
          },
          timeline: {
            duration: 1.0,
          },
        },
        tablet: {
          timeline: {
            duration: 1.2,
          },
        },
        desktop: {
          timeline: {
            duration: 1.5,
          },
        },
      },
    },
    {
      id: 'hero-subtitle-electronic',
      name: 'Electronic Hero Subtitle',
      description: 'Subtitle animation with wave-like motion',
      selector: '[data-hero-subtitle]',
      trigger: {
        type: 'load',
        delay: 0.5,
      },
      from: {
        opacity: 0,
        y: 30,
        skewX: -10,
      },
      to: {
        opacity: 1,
        y: 0,
        skewX: 0,
      },
      timeline: {
        duration: 1.0,
        ease: 'power3.out',
      },
      genre: 'electronic',
      intensity: 'medium',
    },
    {
      id: 'hero-description-electronic',
      name: 'Electronic Hero Description',
      description: 'Description fade-in with subtle movement',
      selector: '[data-hero-description]',
      trigger: {
        type: 'load',
        delay: 0.8,
      },
      from: {
        opacity: 0,
        y: 20,
      },
      to: {
        opacity: 1,
        y: 0,
      },
      timeline: {
        duration: 0.8,
        ease: 'power2.out',
      },
      genre: 'electronic',
      intensity: 'low',
    },
    {
      id: 'hero-cta-electronic',
      name: 'Electronic Hero CTA',
      description: 'CTA buttons with staggered bounce entrance',
      selector: '[data-hero-cta]',
      children: 'button',
      trigger: {
        type: 'load',
        delay: 1.1,
      },
      from: {
        opacity: 0,
        y: 40,
        scale: 0.8,
        rotationY: 45,
      },
      to: {
        opacity: 1,
        y: 0,
        scale: 1,
        rotationY: 0,
      },
      timeline: {
        duration: 0.8,
        ease: 'back.out(1.7)',
        stagger: {
          each: 0.15,
          from: 'start',
        },
      },
      genre: 'electronic',
      intensity: 'high',
    },
    {
      id: 'hero-background-parallax',
      name: 'Hero Background Parallax',
      description: 'Smooth parallax effect for background elements',
      selector: '[data-hero-background]',
      trigger: {
        type: 'scroll',
      },
      to: {
        yPercent: -25,
      },
      scrollTrigger: {
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1,
      },
      genre: 'electronic',
      intensity: 'low',
    },
  ],
  defaultAnimation: 'hero-title-electronic',
  states: {
    loading: [
      {
        id: 'hero-loading-state',
        name: 'Hero Loading State',
        selector: '[data-hero-title], [data-hero-subtitle], [data-hero-description], [data-hero-cta]',
        trigger: { type: 'manual' },
        to: {
          opacity: 0.3,
          scale: 0.95,
        },
        timeline: {
          duration: 0.3,
        },
      },
    ],
    error: [
      {
        id: 'hero-error-state',
        name: 'Hero Error State',
        selector: '[data-hero-title]',
        trigger: { type: 'manual' },
        to: {
          x: 10,
        },
        timeline: {
          duration: 0.1,
          yoyo: true,
          repeat: 3,
          ease: 'power2.inOut',
        },
      },
    ],
  },
};

// ==================== GENRE-SPECIFIC CONFIGURATIONS ====================

export const ROCK_HERO_CONFIG: GSAPConfig = {
  id: 'hero-title-rock',
  name: 'Rock Hero Title',
  description: 'Aggressive entrance with rotation and impact for rock music',
  selector: '[data-hero-title]',
  trigger: {
    type: 'load',
    delay: 0.2,
  },
  from: {
    opacity: 0,
    scale: 0.9,
    rotationX: 15,
    skewY: 5,
  },
  to: {
    opacity: 1,
    scale: 1,
    rotationX: 0,
    skewY: 0,
  },
  timeline: {
    duration: 0.8,
    ease: 'back.out(1.7)',
  },
  genre: 'rock',
  intensity: 'high',
  performance: {
    quality: 'medium',
    respectReducedMotion: true,
  },
};

export const JAZZ_HERO_CONFIG: GSAPConfig = {
  id: 'hero-title-jazz',
  name: 'Jazz Hero Title',
  description: 'Smooth, elegant entrance for jazz aesthetics',
  selector: '[data-hero-title]',
  trigger: {
    type: 'load',
    delay: 0.3,
  },
  from: {
    opacity: 0,
    y: 20,
    filter: 'sepia(100%)',
  },
  to: {
    opacity: 1,
    y: 0,
    filter: 'sepia(0%)',
  },
  timeline: {
    duration: 1.5,
    ease: 'power1.inOut',
  },
  genre: 'jazz',
  intensity: 'medium',
  performance: {
    quality: 'medium',
    respectReducedMotion: true,
  },
};

export const CLASSICAL_HERO_CONFIG: GSAPConfig = {
  id: 'hero-title-classical',
  name: 'Classical Hero Title',
  description: 'Refined, slow entrance for classical music',
  selector: '[data-hero-title]',
  trigger: {
    type: 'load',
    delay: 0.4,
  },
  from: {
    opacity: 0,
    y: -10,
    letterSpacing: '0.2em',
  },
  to: {
    opacity: 1,
    y: 0,
    letterSpacing: '0.05em',
  },
  timeline: {
    duration: 2.5,
    ease: 'power2.inOut',
  },
  genre: 'classical',
  intensity: 'low',
};

// ==================== GALLERY SECTION CONFIGURATIONS ====================

export const GALLERY_ANIMATION_CONFIG: ComponentAnimationConfig = {
  component: 'gallery',
  animations: [
    {
      id: 'gallery-items-reveal',
      name: 'Gallery Items Reveal',
      description: 'Staggered reveal animation for gallery items',
      selector: '[data-gallery-container]',
      children: '[data-gallery-item]',
      trigger: {
        type: 'intersection',
        threshold: 0.1,
        once: true,
      },
      from: {
        opacity: 0,
        y: 50,
        scale: 0.9,
        rotation: 2,
      },
      to: {
        opacity: 1,
        y: 0,
        scale: 1,
        rotation: 0,
      },
      timeline: {
        duration: 0.8,
        ease: 'power2.out',
        stagger: {
          each: 0.1,
          from: 'start',
        },
      },
      responsive: {
        mobile: {
          timeline: {
            duration: 0.6,
            stagger: { each: 0.05 },
          },
        },
        tablet: {
          timeline: {
            stagger: { each: 0.08 },
          },
        },
        desktop: {
          timeline: {
            stagger: { each: 0.1 },
          },
        },
      },
    },
    {
      id: 'gallery-hover-effect',
      name: 'Gallery Hover Effect',
      description: 'Scale and shadow effect on gallery item hover',
      selector: '[data-gallery-item]',
      trigger: {
        type: 'hover',
      },
      to: {
        scale: 1.05,
        y: -10,
        filter: 'drop-shadow(0 20px 40px rgba(0,0,0,0.3))',
      },
      timeline: {
        duration: 0.3,
        ease: 'power2.out',
      },
    },
  ],
  defaultAnimation: 'gallery-items-reveal',
};

// ==================== SCROLL-BASED CONFIGURATIONS ====================

export const SCROLL_ANIMATIONS: GSAPConfig[] = [
  {
    id: 'section-fade-in',
    name: 'Section Fade In',
    description: 'Generic section fade-in on scroll',
    selector: '[data-scroll-section]',
    trigger: {
      type: 'intersection',
      threshold: 0.2,
      once: true,
    },
    from: {
      opacity: 0,
      y: 50,
    },
    to: {
      opacity: 1,
      y: 0,
    },
    timeline: {
      duration: 0.8,
      ease: 'power2.out',
    },
    responsive: {
      mobile: {
        from: { y: 30 },
        timeline: { duration: 0.6 },
      },
      tablet: {
        from: { y: 40 },
        timeline: { duration: 0.7 },
      },
      desktop: {
        from: { y: 50 },
        timeline: { duration: 0.8 },
      },
    },
  },
  {
    id: 'parallax-background',
    name: 'Parallax Background',
    description: 'Smooth parallax effect for background elements',
    selector: '[data-parallax]',
    trigger: {
      type: 'scroll',
    },
    to: {
      yPercent: -50,
    },
    scrollTrigger: {
      start: 'top bottom',
      end: 'bottom top',
      scrub: 1,
    },
  },
  {
    id: 'text-reveal-scroll',
    name: 'Text Reveal on Scroll',
    description: 'Text reveals character by character on scroll',
    selector: '[data-text-reveal]',
    trigger: {
      type: 'intersection',
      threshold: 0.5,
      once: true,
    },
    from: {
      opacity: 0,
      y: 20,
      skewY: 7,
    },
    to: {
      opacity: 1,
      y: 0,
      skewY: 0,
    },
    timeline: {
      duration: 0.8,
      ease: 'power2.out',
    },
  },
];

// ==================== MULTI-TENANT ADMIN CONFIGURATIONS ====================

export const ADMIN_ANIMATION_CONFIGS: AdminAnimationConfig[] = [
  {
    tenantId: 'neon-voltage-band',
    component: 'hero',
    variant: 'electronic',
    animations: [HERO_ANIMATION_CONFIGS.animations[0]], // Electronic hero config
    isActive: true,
    version: 1,
    createdBy: 'admin-user-id',
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-20'),
  },
  {
    tenantId: 'rock-band-example',
    component: 'hero',
    variant: 'rock',
    animations: [ROCK_HERO_CONFIG],
    isActive: true,
    version: 1,
    createdBy: 'admin-user-id',
    createdAt: new Date('2024-01-16'),
    updatedAt: new Date('2024-01-16'),
  },
  {
    tenantId: 'jazz-ensemble',
    component: 'hero',
    variant: 'jazz',
    animations: [JAZZ_HERO_CONFIG],
    isActive: true,
    version: 1,
    createdBy: 'admin-user-id',
    createdAt: new Date('2024-01-17'),
    updatedAt: new Date('2024-01-17'),
  },
];

// ==================== PERFORMANCE-OPTIMIZED CONFIGURATIONS ====================

export const LOW_PERFORMANCE_CONFIG: GSAPConfig = {
  id: 'hero-title-low-performance',
  name: 'Hero Title (Low Performance)',
  description: 'Simplified animation for low-performance devices',
  selector: '[data-hero-title]',
  trigger: {
    type: 'load',
    delay: 0.1,
  },
  from: {
    opacity: 0,
  },
  to: {
    opacity: 1,
  },
  timeline: {
    duration: 0.5,
    ease: 'power1.out',
  },
  performance: {
    quality: 'low',
    respectReducedMotion: true,
    useGPUAcceleration: false,
  },
};

export const HIGH_PERFORMANCE_CONFIG: GSAPConfig = {
  id: 'hero-title-high-performance',
  name: 'Hero Title (High Performance)',
  description: 'Full-featured animation for high-performance devices',
  selector: '[data-hero-title]',
  trigger: {
    type: 'load',
    delay: 0.2,
  },
  from: {
    opacity: 0,
    scale: 0.5,
    rotationY: 90,
    filter: 'blur(20px) brightness(2)',
    transformOrigin: 'center center',
  },
  to: {
    opacity: 1,
    scale: 1,
    rotationY: 0,
    filter: 'blur(0px) brightness(1)',
  },
  timeline: {
    duration: 2.0,
    ease: 'elastic.out(1, 0.3)',
  },
  performance: {
    quality: 'high',
    useGPUAcceleration: true,
  },
};

// ==================== ACCESSIBILITY CONFIGURATIONS ====================

export const REDUCED_MOTION_CONFIG: GSAPConfig = {
  id: 'hero-title-reduced-motion',
  name: 'Hero Title (Reduced Motion)',
  description: 'Minimal animation respecting reduced motion preferences',
  selector: '[data-hero-title]',
  trigger: {
    type: 'load',
    delay: 0.1,
  },
  from: {
    opacity: 0,
  },
  to: {
    opacity: 1,
  },
  timeline: {
    duration: 0.2,
    ease: 'none',
  },
  performance: {
    respectReducedMotion: true,
  },
};

// ==================== UTILITY FUNCTIONS ====================

/**
 * Get animation configuration by genre
 */
export function getAnimationConfigByGenre(genre: string): GSAPConfig {
  const configs = {
    rock: ROCK_HERO_CONFIG,
    jazz: JAZZ_HERO_CONFIG,
    classical: CLASSICAL_HERO_CONFIG,
    electronic: HERO_ANIMATION_CONFIGS.animations[0],
  };

  return configs[genre as keyof typeof configs] || HERO_ANIMATION_CONFIGS.animations[0];
}

/**
 * Get animation configuration by performance level
 */
export function getAnimationConfigByPerformance(level: 'low' | 'medium' | 'high'): GSAPConfig {
  switch (level) {
    case 'low':
      return LOW_PERFORMANCE_CONFIG;
    case 'high':
      return HIGH_PERFORMANCE_CONFIG;
    default:
      return HERO_ANIMATION_CONFIGS.animations[0];
  }
}

/**
 * Create tenant-specific animation configuration
 */
export function createTenantAnimationConfig(
  tenantId: string,
  component: string,
  genre: string,
  customizations?: Partial<GSAPConfig>
): AdminAnimationConfig {
  const baseConfig = getAnimationConfigByGenre(genre);
  const customConfig = customizations ? { ...baseConfig, ...customizations } : baseConfig;

  return {
    tenantId,
    component,
    variant: genre,
    animations: [customConfig],
    isActive: true,
    version: 1,
    createdBy: 'system',
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

export default {
  HERO_ANIMATION_CONFIGS,
  GALLERY_ANIMATION_CONFIG,
  SCROLL_ANIMATIONS,
  ADMIN_ANIMATION_CONFIGS,
  getAnimationConfigByGenre,
  getAnimationConfigByPerformance,
  createTenantAnimationConfig,
};