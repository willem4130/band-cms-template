'use client';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TextPlugin } from 'gsap/TextPlugin';

// Register GSAP plugins
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, TextPlugin);
}

// GSAP configuration for optimal performance
export const GSAP_CONFIG = {
  // Default animation settings
  defaults: {
    duration: 0.8,
    ease: 'power2.out',
  },
  
  // Performance settings
  performance: {
    // Force GPU acceleration
    force3D: true,
    // Reduce motion for accessibility
    respectReducedMotion: true,
    // Optimize for smooth scrolling
    smoothScroll: true,
  },
  
  // Timeline settings
  timeline: {
    // Default timeline duration
    duration: 1.2,
    // Stagger timing for multiple elements
    stagger: 0.1,
    // Delay between animations
    delay: 0.2,
  },
  
  // ScrollTrigger defaults
  scrollTrigger: {
    // Default trigger points
    start: 'top 80%',
    end: 'bottom 20%',
    // Smooth scrolling
    scrub: 1,
    // Markers for development (will be disabled in production)
    markers: process.env.NODE_ENV === 'development' ? false : false,
  },
  
  // Genre-specific animation presets
  genres: {
    rock: {
      duration: 0.6,
      ease: 'power3.inOut',
      intensity: 'high',
    },
    electronic: {
      duration: 1.2,
      ease: 'elastic.out(1, 0.3)',
      intensity: 'high',
    },
    jazz: {
      duration: 1.5,
      ease: 'power1.inOut',
      intensity: 'medium',
    },
    classical: {
      duration: 2.0,
      ease: 'power2.inOut',
      intensity: 'low',
    },
    pop: {
      duration: 0.8,
      ease: 'back.out(1.7)',
      intensity: 'medium',
    },
    neutral: {
      duration: 1.0,
      ease: 'power2.out',
      intensity: 'medium',
    },
  },
};

// Animation utility functions
export const animationUtils = {
  // Create a fade-in animation
  fadeIn: (element: HTMLElement, options?: gsap.TweenVars) => {
    return gsap.fromTo(
      element,
      { opacity: 0, y: 30 },
      {
        opacity: 1,
        y: 0,
        duration: GSAP_CONFIG.defaults.duration,
        ease: GSAP_CONFIG.defaults.ease,
        ...options,
      }
    );
  },

  // Create a slide-in animation
  slideIn: (element: HTMLElement, direction: 'left' | 'right' | 'up' | 'down' = 'up', options?: gsap.TweenVars) => {
    const translateMap = {
      left: { x: -100, y: 0 },
      right: { x: 100, y: 0 },
      up: { x: 0, y: 100 },
      down: { x: 0, y: -100 },
    };

    return gsap.fromTo(
      element,
      { 
        opacity: 0,
        ...translateMap[direction],
      },
      {
        opacity: 1,
        x: 0,
        y: 0,
        duration: GSAP_CONFIG.defaults.duration,
        ease: GSAP_CONFIG.defaults.ease,
        ...options,
      }
    );
  },

  // Create a scale animation
  scaleIn: (element: HTMLElement, options?: gsap.TweenVars) => {
    return gsap.fromTo(
      element,
      { opacity: 0, scale: 0.8 },
      {
        opacity: 1,
        scale: 1,
        duration: GSAP_CONFIG.defaults.duration,
        ease: GSAP_CONFIG.defaults.ease,
        ...options,
      }
    );
  },

  // Create a text reveal animation
  textReveal: (element: HTMLElement, options?: gsap.TweenVars) => {
    return gsap.fromTo(
      element,
      { opacity: 0, y: 20, skewY: 7 },
      {
        opacity: 1,
        y: 0,
        skewY: 0,
        duration: GSAP_CONFIG.defaults.duration,
        ease: GSAP_CONFIG.defaults.ease,
        ...options,
      }
    );
  },

  // Create a parallax effect
  parallax: (element: HTMLElement, speed: number = 0.5, options?: ScrollTrigger.Vars) => {
    return gsap.to(element, {
      yPercent: -50 * speed,
      ease: 'none',
      scrollTrigger: {
        trigger: element,
        start: GSAP_CONFIG.scrollTrigger.start,
        end: GSAP_CONFIG.scrollTrigger.end,
        scrub: true,
        ...options,
      },
    });
  },

  // Create a stagger animation for multiple elements
  stagger: (elements: HTMLElement[], animationType: 'fadeIn' | 'slideIn' | 'scaleIn' = 'fadeIn', options?: gsap.TweenVars) => {
    const animations = {
      fadeIn: () => gsap.fromTo(elements, { opacity: 0, y: 30 }, { opacity: 1, y: 0 }),
      slideIn: () => gsap.fromTo(elements, { opacity: 0, x: -50 }, { opacity: 1, x: 0 }),
      scaleIn: () => gsap.fromTo(elements, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1 }),
    };

    return animations[animationType]().set({
      duration: GSAP_CONFIG.defaults.duration,
      ease: GSAP_CONFIG.defaults.ease,
      stagger: GSAP_CONFIG.timeline.stagger,
      ...options,
    });
  },
};

// Music-specific animations
export const musicAnimations = {
  // Pulse animation for play buttons
  pulse: (element: HTMLElement, options?: gsap.TweenVars) => {
    return gsap.to(element, {
      scale: 1.1,
      duration: 0.6,
      ease: 'power2.inOut',
      yoyo: true,
      repeat: -1,
      ...options,
    });
  },

  // Beat-based animation
  beat: (element: HTMLElement, bpm: number = 120, options?: gsap.TweenVars) => {
    const beatDuration = 60 / bpm; // Convert BPM to seconds
    
    return gsap.to(element, {
      scale: 1.05,
      duration: beatDuration / 2,
      ease: 'power2.inOut',
      yoyo: true,
      repeat: -1,
      ...options,
    });
  },

  // Waveform-like animation
  waveform: (elements: HTMLElement[], options?: gsap.TweenVars) => {
    return gsap.to(elements, {
      scaleY: () => Math.random() * 2 + 0.5,
      duration: 0.1,
      ease: 'none',
      repeat: -1,
      repeatRefresh: true,
      stagger: {
        each: 0.05,
        repeat: -1,
        yoyo: true,
      },
      ...options,
    });
  },

  // Volume-based scale animation
  volume: (element: HTMLElement, level: number = 1, options?: gsap.TweenVars) => {
    const scale = Math.max(0.8, Math.min(1.2, level));
    
    return gsap.to(element, {
      scale,
      duration: 0.3,
      ease: 'power2.out',
      ...options,
    });
  },
};

// Genre-specific animation presets
export const genreAnimations = {
  rock: {
    heroEntrance: (elements: { title: HTMLElement; subtitle: HTMLElement; cta: HTMLElement }) => {
      const tl = gsap.timeline();
      
      tl.fromTo(elements.subtitle, 
        { opacity: 0, y: -20, skewY: 5 }, 
        { opacity: 1, y: 0, skewY: 0, duration: 0.6, ease: 'power3.out' }
      )
      .fromTo(elements.title, 
        { opacity: 0, scale: 0.9, rotationX: 15 }, 
        { opacity: 1, scale: 1, rotationX: 0, duration: 0.8, ease: 'back.out(1.7)' }, 
        '-=0.3'
      )
      .fromTo(elements.cta, 
        { opacity: 0, y: 30 }, 
        { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }, 
        '-=0.2'
      );
      
      return tl;
    },
  },

  electronic: {
    heroEntrance: (elements: { title: HTMLElement; subtitle: HTMLElement; cta: HTMLElement }) => {
      const tl = gsap.timeline();
      
      tl.fromTo(elements.subtitle, 
        { opacity: 0, x: -100, filter: 'blur(10px)' }, 
        { opacity: 1, x: 0, filter: 'blur(0px)', duration: 1.2, ease: 'elastic.out(1, 0.3)' }
      )
      .fromTo(elements.title, 
        { opacity: 0, scale: 0.5, filter: 'hue-rotate(90deg)' }, 
        { opacity: 1, scale: 1, filter: 'hue-rotate(0deg)', duration: 1.5, ease: 'elastic.out(1, 0.5)' }, 
        '-=0.8'
      )
      .fromTo(elements.cta, 
        { opacity: 0, y: 50, rotationY: 90 }, 
        { opacity: 1, y: 0, rotationY: 0, duration: 1.0, ease: 'back.out(2)' }, 
        '-=0.5'
      );
      
      return tl;
    },
  },

  jazz: {
    heroEntrance: (elements: { title: HTMLElement; subtitle: HTMLElement; cta: HTMLElement }) => {
      const tl = gsap.timeline();
      
      tl.fromTo(elements.subtitle, 
        { opacity: 0, y: 20, filter: 'sepia(100%)' }, 
        { opacity: 1, y: 0, filter: 'sepia(0%)', duration: 1.5, ease: 'power1.inOut' }
      )
      .fromTo(elements.title, 
        { opacity: 0, x: -30, skewX: -5 }, 
        { opacity: 1, x: 0, skewX: 0, duration: 2.0, ease: 'power2.inOut' }, 
        '-=0.8'
      )
      .fromTo(elements.cta, 
        { opacity: 0, scale: 0.8 }, 
        { opacity: 1, scale: 1, duration: 1.2, ease: 'power1.out' }, 
        '-=0.5'
      );
      
      return tl;
    },
  },

  classical: {
    heroEntrance: (elements: { title: HTMLElement; subtitle: HTMLElement; cta: HTMLElement }) => {
      const tl = gsap.timeline();
      
      tl.fromTo(elements.subtitle, 
        { opacity: 0, y: -10 }, 
        { opacity: 1, y: 0, duration: 2.0, ease: 'power2.inOut' }
      )
      .fromTo(elements.title, 
        { opacity: 0, y: 20, letterSpacing: '0.2em' }, 
        { opacity: 1, y: 0, letterSpacing: '0.05em', duration: 2.5, ease: 'power2.inOut' }, 
        '-=1.2'
      )
      .fromTo(elements.cta, 
        { opacity: 0, y: 15 }, 
        { opacity: 1, y: 0, duration: 1.8, ease: 'power1.out' }, 
        '-=0.8'
      );
      
      return tl;
    },
  },

  pop: {
    heroEntrance: (elements: { title: HTMLElement; subtitle: HTMLElement; cta: HTMLElement }) => {
      const tl = gsap.timeline();
      
      tl.fromTo(elements.subtitle, 
        { opacity: 0, scale: 0.5, rotation: -10 }, 
        { opacity: 1, scale: 1, rotation: 0, duration: 0.8, ease: 'back.out(1.7)' }
      )
      .fromTo(elements.title, 
        { opacity: 0, y: -50, filter: 'saturate(200%)' }, 
        { opacity: 1, y: 0, filter: 'saturate(100%)', duration: 1.0, ease: 'bounce.out' }, 
        '-=0.4'
      )
      .fromTo(elements.cta, 
        { opacity: 0, scale: 0.3, rotation: 180 }, 
        { opacity: 1, scale: 1, rotation: 0, duration: 0.8, ease: 'back.out(2)' }, 
        '-=0.3'
      );
      
      return tl;
    },
  },
};

// Accessibility and performance utilities
export const a11yUtils = {
  // Check if user prefers reduced motion
  prefersReducedMotion: () => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  },

  // Disable animations for reduced motion preference
  respectReducedMotion: (animation: gsap.core.Timeline | gsap.core.Tween) => {
    if (a11yUtils.prefersReducedMotion()) {
      animation.duration(0.01);
    }
    return animation;
  },

  // Enable high contrast mode animations
  highContrastMode: () => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-contrast: high)').matches;
  },
};

// Performance monitoring
export const performanceUtils = {
  // Monitor animation performance
  monitorFPS: (callback: (fps: number) => void) => {
    let lastTime = performance.now();
    let frames = 0;

    const tick = () => {
      frames++;
      const currentTime = performance.now();
      
      if (currentTime >= lastTime + 1000) {
        const fps = Math.round((frames * 1000) / (currentTime - lastTime));
        callback(fps);
        frames = 0;
        lastTime = currentTime;
      }
      
      requestAnimationFrame(tick);
    };
    
    requestAnimationFrame(tick);
  },

  // Optimize animation for device performance
  optimizeForDevice: () => {
    // Detect device capabilities
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    const hasWebGL = !!gl;
    
    // Detect CPU cores
    const cores = navigator.hardwareConcurrency || 4;
    
    // Detect memory
    const memory = (navigator as any).deviceMemory || 4;
    
    // Return optimization settings
    return {
      quality: hasWebGL && cores >= 4 && memory >= 4 ? 'high' : cores >= 2 ? 'medium' : 'low',
      reducedMotion: a11yUtils.prefersReducedMotion(),
      useGPU: hasWebGL,
      maxAnimations: cores >= 4 ? 20 : cores >= 2 ? 10 : 5,
    };
  },
};

export default GSAP_CONFIG;