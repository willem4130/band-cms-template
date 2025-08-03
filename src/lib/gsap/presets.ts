/**
 * Animation preset library for configurable GSAP system
 * Genre-specific and component-specific animation presets
 */

import type { AnimationPreset, PresetLibrary, GSAPConfig } from '@/types/animation';

// ==================== ENTRANCE ANIMATIONS ====================

const entrancePresets: AnimationPreset[] = [
  {
    id: 'fade-in-up',
    name: 'Fade In Up',
    description: 'Element fades in while sliding up from below',
    category: 'entrance',
    config: {
      trigger: { type: 'intersection', threshold: 0.2, once: true },
      from: { opacity: 0, y: 30 },
      to: { opacity: 1, y: 0 },
      timeline: { duration: 0.8, ease: 'power2.out' },
    },
    preview: { duration: 0.8 },
    performance: { impact: 'low', compatibility: ['all'] },
  },
  {
    id: 'slide-in-left',
    name: 'Slide In Left',
    description: 'Element slides in from the left side',
    category: 'entrance',
    config: {
      trigger: { type: 'intersection', threshold: 0.2, once: true },
      from: { opacity: 0, x: -100 },
      to: { opacity: 1, x: 0 },
      timeline: { duration: 0.8, ease: 'power2.out' },
    },
    preview: { duration: 0.8 },
    performance: { impact: 'low', compatibility: ['all'] },
  },
  {
    id: 'scale-in',
    name: 'Scale In',
    description: 'Element scales up from a smaller size',
    category: 'entrance',
    config: {
      trigger: { type: 'intersection', threshold: 0.2, once: true },
      from: { opacity: 0, scale: 0.8 },
      to: { opacity: 1, scale: 1 },
      timeline: { duration: 0.6, ease: 'back.out(1.7)' },
    },
    preview: { duration: 0.6 },
    performance: { impact: 'low', compatibility: ['all'] },
  },
  {
    id: 'stagger-fade-up',
    name: 'Stagger Fade Up',
    description: 'Children elements fade in sequentially from below',
    category: 'entrance',
    config: {
      trigger: { type: 'intersection', threshold: 0.2, once: true },
      children: '> *',
      from: { opacity: 0, y: 30 },
      to: { opacity: 1, y: 0 },
      timeline: {
        duration: 0.6,
        ease: 'power2.out',
        stagger: { each: 0.1, from: 'start' },
      },
    },
    preview: { duration: 1.2 },
    performance: { impact: 'medium', compatibility: ['all'] },
  },
];

// ==================== GENRE-SPECIFIC PRESETS ====================

const rockPresets: AnimationPreset[] = [
  {
    id: 'rock-hero-entrance',
    name: 'Rock Hero Entrance',
    description: 'Aggressive entrance with rotation and scale for rock music',
    category: 'entrance',
    genre: ['rock', 'metal', 'punk'],
    config: {
      trigger: { type: 'load', delay: 0.2 },
      from: { opacity: 0, scale: 0.9, rotationX: 15, skewY: 5 },
      to: { 
        opacity: 1, 
        scale: 1, 
        rotationX: 0, 
        skewY: 0
      },
      timeline: {
        duration: 0.8, 
        ease: 'back.out(1.7)' 
      },
    },
    preview: { duration: 0.8 },
    performance: { impact: 'medium', compatibility: ['modern'] },
  },
  {
    id: 'rock-text-slam',
    name: 'Rock Text Slam',
    description: 'Text slams in with impact for rock aesthetics',
    category: 'entrance',
    genre: ['rock', 'metal'],
    config: {
      trigger: { type: 'intersection', threshold: 0.3, once: true },
      from: { opacity: 0, y: -50, skewY: 10 },
      to: { 
        opacity: 1, 
        y: 0, 
        skewY: 0
      },
      timeline: {
        duration: 0.6, 
        ease: 'power3.out' 
      },
    },
    preview: { duration: 0.6 },
    performance: { impact: 'low', compatibility: ['all'] },
  },
];

const electronicPresets: AnimationPreset[] = [
  {
    id: 'electronic-glitch-in',
    name: 'Electronic Glitch In',
    description: 'Glitchy entrance with digital effects for electronic music',
    category: 'entrance',
    genre: ['electronic', 'techno', 'edm'],
    config: {
      trigger: { type: 'intersection', threshold: 0.2, once: true },
      from: { 
        opacity: 0, 
        x: -100, 
        filter: 'blur(10px) hue-rotate(90deg)' 
      },
      to: { 
        opacity: 1, 
        x: 0, 
        filter: 'blur(0px) hue-rotate(0deg)'
      },
      timeline: {
        duration: 1.2, 
        ease: 'elastic.out(1, 0.3)' 
      },
    },
    preview: { duration: 1.2 },
    performance: { impact: 'high', compatibility: ['modern'] },
  },
  {
    id: 'electronic-wave-reveal',
    name: 'Electronic Wave Reveal',
    description: 'Wave-like reveal effect for electronic aesthetics',
    category: 'entrance',
    genre: ['electronic', 'ambient', 'synthwave'],
    config: {
      trigger: { type: 'intersection', threshold: 0.2, once: true },
      from: { opacity: 0, scale: 0.5, rotationY: 90 },
      to: { 
        opacity: 1, 
        scale: 1, 
        rotationY: 0
      },
      timeline: {
        duration: 1.5, 
        ease: 'elastic.out(1, 0.5)' 
      },
    },
    preview: { duration: 1.5 },
    performance: { impact: 'medium', compatibility: ['modern'] },
  },
];

const jazzPresets: AnimationPreset[] = [
  {
    id: 'jazz-smooth-entrance',
    name: 'Jazz Smooth Entrance',
    description: 'Smooth, elegant entrance for jazz aesthetics',
    category: 'entrance',
    genre: ['jazz', 'blues', 'soul'],
    config: {
      trigger: { type: 'intersection', threshold: 0.2, once: true },
      from: { 
        opacity: 0, 
        y: 20, 
        filter: 'sepia(100%)' 
      },
      to: { 
        opacity: 1, 
        y: 0, 
        filter: 'sepia(0%)'
      },
      timeline: {
        duration: 1.5, 
        ease: 'power1.inOut' 
      },
    },
    preview: { duration: 1.5 },
    performance: { impact: 'medium', compatibility: ['modern'] },
  },
  {
    id: 'jazz-text-flow',
    name: 'Jazz Text Flow',
    description: 'Flowing text animation with subtle skew for jazz feel',
    category: 'entrance',
    genre: ['jazz', 'blues'],
    config: {
      trigger: { type: 'intersection', threshold: 0.3, once: true },
      from: { opacity: 0, x: -30, skewX: -5 },
      to: { 
        opacity: 1, 
        x: 0, 
        skewX: 0
      },
      timeline: {
        duration: 2.0, 
        ease: 'power2.inOut' 
      },
    },
    preview: { duration: 2.0 },
    performance: { impact: 'low', compatibility: ['all'] },
  },
];

const classicalPresets: AnimationPreset[] = [
  {
    id: 'classical-elegant-rise',
    name: 'Classical Elegant Rise',
    description: 'Elegant, slow rise for classical music aesthetics',
    category: 'entrance',
    genre: ['classical', 'orchestral', 'opera'],
    config: {
      trigger: { type: 'intersection', threshold: 0.2, once: true },
      from: { opacity: 0, y: -10 },
      to: { 
        opacity: 1, 
        y: 0
      },
      timeline: {
        duration: 2.0, 
        ease: 'power2.inOut' 
      },
    },
    preview: { duration: 2.0 },
    performance: { impact: 'low', compatibility: ['all'] },
  },
  {
    id: 'classical-text-refine',
    name: 'Classical Text Refine',
    description: 'Refined text entrance with letter spacing animation',
    category: 'entrance',
    genre: ['classical', 'orchestral'],
    config: {
      trigger: { type: 'intersection', threshold: 0.3, once: true },
      from: { 
        opacity: 0, 
        y: 20, 
        letterSpacing: '0.2em' 
      },
      to: { 
        opacity: 1, 
        y: 0, 
        letterSpacing: '0.05em'
      },
      timeline: {
        duration: 2.5, 
        ease: 'power2.inOut' 
      },
    },
    preview: { duration: 2.5 },
    performance: { impact: 'low', compatibility: ['all'] },
  },
];

const popPresets: AnimationPreset[] = [
  {
    id: 'pop-bouncy-entrance',
    name: 'Pop Bouncy Entrance',
    description: 'Playful bouncy entrance for pop music',
    category: 'entrance',
    genre: ['pop', 'indie', 'alternative'],
    config: {
      trigger: { type: 'intersection', threshold: 0.2, once: true },
      from: { opacity: 0, scale: 0.5, rotation: -10 },
      to: { 
        opacity: 1, 
        scale: 1, 
        rotation: 0
      },
      timeline: {
        duration: 0.8, 
        ease: 'back.out(1.7)' 
      },
    },
    preview: { duration: 0.8 },
    performance: { impact: 'low', compatibility: ['all'] },
  },
  {
    id: 'pop-colorful-slide',
    name: 'Pop Colorful Slide',
    description: 'Colorful slide effect with saturation for pop aesthetics',
    category: 'entrance',
    genre: ['pop', 'indie'],
    config: {
      trigger: { type: 'intersection', threshold: 0.2, once: true },
      from: { 
        opacity: 0, 
        y: -50, 
        filter: 'saturate(200%)' 
      },
      to: { 
        opacity: 1, 
        y: 0, 
        filter: 'saturate(100%)'
      },
      timeline: {
        duration: 1.0, 
        ease: 'bounce.out' 
      },
    },
    preview: { duration: 1.0 },
    performance: { impact: 'medium', compatibility: ['modern'] },
  },
];

// ==================== SCROLL ANIMATIONS ====================

const scrollPresets: AnimationPreset[] = [
  {
    id: 'parallax-slow',
    name: 'Parallax Slow',
    description: 'Slow parallax movement on scroll',
    category: 'scroll',
    config: {
      trigger: { type: 'scroll' },
      to: { yPercent: -25 },
      scrollTrigger: {
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1,
      },
    },
    preview: { duration: 0 },
    performance: { impact: 'low', compatibility: ['all'] },
  },
  {
    id: 'parallax-fast',
    name: 'Parallax Fast',
    description: 'Fast parallax movement on scroll',
    category: 'scroll',
    config: {
      trigger: { type: 'scroll' },
      to: { yPercent: -50 },
      scrollTrigger: {
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.5,
      },
    },
    preview: { duration: 0 },
    performance: { impact: 'medium', compatibility: ['all'] },
  },
  {
    id: 'scale-on-scroll',
    name: 'Scale on Scroll',
    description: 'Element scales as it enters viewport',
    category: 'scroll',
    config: {
      trigger: { type: 'scroll' },
      from: { scale: 0.8 },
      to: { scale: 1 },
      scrollTrigger: {
        start: 'top 80%',
        end: 'bottom 20%',
        scrub: 1,
      },
    },
    preview: { duration: 0 },
    performance: { impact: 'low', compatibility: ['all'] },
  },
  {
    id: 'rotate-on-scroll',
    name: 'Rotate on Scroll',
    description: 'Element rotates as user scrolls',
    category: 'scroll',
    config: {
      trigger: { type: 'scroll' },
      to: { rotation: 360 },
      scrollTrigger: {
        start: 'top bottom',
        end: 'bottom top',
        scrub: 2,
      },
    },
    preview: { duration: 0 },
    performance: { impact: 'low', compatibility: ['all'] },
  },
];

// ==================== HOVER ANIMATIONS ====================

const hoverPresets: AnimationPreset[] = [
  {
    id: 'hover-scale-up',
    name: 'Hover Scale Up',
    description: 'Element scales up on hover',
    category: 'hover',
    config: {
      trigger: { type: 'hover' },
      to: { 
        scale: 1.05
      },
      timeline: {
        duration: 0.3, 
        ease: 'power2.out' 
      },
    },
    preview: { duration: 0.3 },
    performance: { impact: 'low', compatibility: ['all'] },
  },
  {
    id: 'hover-lift-shadow',
    name: 'Hover Lift with Shadow',
    description: 'Element lifts with enhanced shadow on hover',
    category: 'hover',
    config: {
      trigger: { type: 'hover' },
      to: { 
        y: -10, 
        filter: 'drop-shadow(0 20px 40px rgba(0,0,0,0.3))'
      },
      timeline: {
        duration: 0.3, 
        ease: 'power2.out' 
      },
    },
    preview: { duration: 0.3 },
    performance: { impact: 'medium', compatibility: ['modern'] },
  },
  {
    id: 'hover-glow',
    name: 'Hover Glow Effect',
    description: 'Element glows on hover with filter effects',
    category: 'hover',
    config: {
      trigger: { type: 'hover' },
      to: { 
        filter: 'brightness(1.2) saturate(1.3)'
      },
      timeline: {
        duration: 0.3, 
        ease: 'power2.out' 
      },
    },
    preview: { duration: 0.3 },
    performance: { impact: 'medium', compatibility: ['modern'] },
  },
];

// ==================== ATTENTION ANIMATIONS ====================

const attentionPresets: AnimationPreset[] = [
  {
    id: 'pulse',
    name: 'Pulse',
    description: 'Gentle pulsing animation to draw attention',
    category: 'attention',
    config: {
      trigger: { type: 'load', delay: 1 },
      to: { 
        scale: 1.05
      },
      timeline: {
        duration: 1,
        ease: 'power2.inOut',
        yoyo: true,
        repeat: -1 
      },
    },
    preview: { duration: 2 },
    performance: { impact: 'low', compatibility: ['all'] },
  },
  {
    id: 'shake',
    name: 'Shake',
    description: 'Subtle shake animation for emphasis',
    category: 'attention',
    config: {
      trigger: { type: 'manual' },
      to: { 
        x: 10
      },
      timeline: {
        duration: 0.1,
        ease: 'power2.inOut',
        yoyo: true,
        repeat: 5 
      },
    },
    preview: { duration: 1 },
    performance: { impact: 'low', compatibility: ['all'] },
  },
  {
    id: 'glow-pulse',
    name: 'Glow Pulse',
    description: 'Pulsing glow effect for call-to-action elements',
    category: 'attention',
    config: {
      trigger: { type: 'load', delay: 2 },
      to: { 
        filter: 'drop-shadow(0 0 20px rgba(255, 0, 128, 0.8))'
      },
      timeline: {
        duration: 1.5,
        ease: 'power2.inOut',
        yoyo: true,
        repeat: -1 
      },
    },
    preview: { duration: 3 },
    performance: { impact: 'medium', compatibility: ['modern'] },
  },
];

// ==================== COMPONENT-SPECIFIC PRESETS ====================

const heroPresets: AnimationPreset[] = [
  {
    id: 'hero-title-entrance',
    name: 'Hero Title Entrance',
    description: 'Dramatic title entrance for hero sections',
    category: 'entrance',
    config: {
      trigger: { type: 'load', delay: 0.3 },
      from: { opacity: 0, y: 50, scale: 0.9 },
      to: { 
        opacity: 1, 
        y: 0, 
        scale: 1
      },
      timeline: {
        duration: 1.2, 
        ease: 'power3.out',
        stagger: { each: 0.2, from: 'start' },
      },
    },
    preview: { duration: 1.4 },
    performance: { impact: 'medium', compatibility: ['all'] },
  },
  {
    id: 'hero-cta-sequence',
    name: 'Hero CTA Sequence',
    description: 'Sequential animation for hero call-to-action buttons',
    category: 'entrance',
    config: {
      trigger: { type: 'load', delay: 1 },
      children: 'button, .btn',
      from: { opacity: 0, y: 30, scale: 0.8 },
      to: { 
        opacity: 1, 
        y: 0, 
        scale: 1
      },
      timeline: {
        duration: 0.6, 
        ease: 'back.out(1.7)',
        stagger: { each: 0.15, from: 'start' },
      },
    },
    preview: { duration: 1.2 },
    performance: { impact: 'low', compatibility: ['all'] },
  },
];

const galleryPresets: AnimationPreset[] = [
  {
    id: 'gallery-item-reveal',
    name: 'Gallery Item Reveal',
    description: 'Staggered reveal for gallery items',
    category: 'entrance',
    config: {
      trigger: { type: 'intersection', threshold: 0.1, once: true },
      children: '.gallery-item, .card',
      from: { opacity: 0, y: 30, scale: 0.9 },
      to: { 
        opacity: 1, 
        y: 0, 
        scale: 1
      },
      timeline: {
        duration: 0.8, 
        ease: 'power2.out',
        stagger: { each: 0.1, from: 'start' },
      },
    },
    preview: { duration: 2 },
    performance: { impact: 'medium', compatibility: ['all'] },
  },
  {
    id: 'gallery-masonry-flow',
    name: 'Gallery Masonry Flow',
    description: 'Flowing animation for masonry gallery layouts',
    category: 'entrance',
    config: {
      trigger: { type: 'intersection', threshold: 0.1, once: true },
      children: '.gallery-item',
      from: { opacity: 0, scale: 0.8, rotation: 5 },
      to: { 
        opacity: 1, 
        scale: 1, 
        rotation: 0
      },
      timeline: {
        duration: 0.6, 
        ease: 'back.out(1.4)',
        stagger: { each: 0.08, from: 'random' },
      },
    },
    preview: { duration: 1.5 },
    performance: { impact: 'medium', compatibility: ['all'] },
  },
];

// ==================== PRESET LIBRARY ASSEMBLY ====================

export const ANIMATION_PRESET_LIBRARY: PresetLibrary = {
  version: '1.0.0',
  presets: [
    ...entrancePresets,
    ...rockPresets,
    ...electronicPresets,
    ...jazzPresets,
    ...classicalPresets,
    ...popPresets,
    ...scrollPresets,
    ...hoverPresets,
    ...attentionPresets,
    ...heroPresets,
    ...galleryPresets,
  ],
  categories: {
    entrance: {
      name: 'Entrance Animations',
      description: 'Animations for elements entering the viewport',
      icon: 'arrow-up',
    },
    exit: {
      name: 'Exit Animations',
      description: 'Animations for elements leaving the viewport',
      icon: 'arrow-down',
    },
    attention: {
      name: 'Attention Seekers',
      description: 'Animations to draw user attention',
      icon: 'eye',
    },
    scroll: {
      name: 'Scroll Animations',
      description: 'Animations triggered by scroll events',
      icon: 'scroll',
    },
    hover: {
      name: 'Hover Effects',
      description: 'Animations triggered on hover',
      icon: 'cursor-pointer',
    },
    interaction: {
      name: 'Interaction Animations',
      description: 'Animations for user interactions',
      icon: 'hand',
    },
  },
};

// ==================== UTILITY FUNCTIONS ====================

/**
 * Get presets by category
 */
export function getPresetsByCategory(category: string): AnimationPreset[] {
  return ANIMATION_PRESET_LIBRARY.presets.filter(preset => preset.category === category);
}

/**
 * Get presets by genre
 */
export function getPresetsByGenre(genre: string): AnimationPreset[] {
  return ANIMATION_PRESET_LIBRARY.presets.filter(preset => 
    preset.genre?.includes(genre) || !preset.genre
  );
}

/**
 * Get preset by ID
 */
export function getPresetById(id: string): AnimationPreset | undefined {
  return ANIMATION_PRESET_LIBRARY.presets.find(preset => preset.id === id);
}

/**
 * Convert preset to GSAPConfig
 */
export function presetToConfig(
  preset: AnimationPreset, 
  selector: string, 
  overrides?: Partial<GSAPConfig>
): GSAPConfig {
  return {
    id: `${preset.id}-${Date.now()}`,
    name: preset.name,
    selector,
    ...preset.config,
    ...overrides,
  } as GSAPConfig;
}

/**
 * Get recommended presets for a component and genre
 */
export function getRecommendedPresets(
  component: string, 
  genre?: string
): AnimationPreset[] {
  let presets = ANIMATION_PRESET_LIBRARY.presets;

  // Filter by genre if specified
  if (genre) {
    presets = presets.filter(preset => 
      !preset.genre || preset.genre.includes(genre)
    );
  }

  // Component-specific filtering
  switch (component.toLowerCase()) {
    case 'hero':
      return presets.filter(preset => 
        preset.id.includes('hero') || 
        preset.category === 'entrance'
      ).slice(0, 5);
    
    case 'gallery':
      return presets.filter(preset => 
        preset.id.includes('gallery') || 
        preset.id.includes('stagger')
      ).slice(0, 5);
    
    case 'button':
    case 'cta':
      return presets.filter(preset => 
        preset.category === 'hover' || 
        preset.category === 'attention'
      ).slice(0, 3);
    
    default:
      return presets.filter(preset => 
        preset.category === 'entrance'
      ).slice(0, 5);
  }
}

/**
 * Validate preset compatibility
 */
export function validatePresetCompatibility(
  preset: AnimationPreset, 
  deviceCapabilities: string[]
): boolean {
  if (preset.performance.compatibility.includes('all')) {
    return true;
  }
  
  return preset.performance.compatibility.some(capability => 
    deviceCapabilities.includes(capability)
  );
}

export default ANIMATION_PRESET_LIBRARY;