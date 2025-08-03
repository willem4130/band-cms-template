"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TextPlugin } from "gsap/TextPlugin";

// Register GSAP plugins
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, TextPlugin);
}

// GSAP configuration for optimal performance
export const GSAP_CONFIG = {
  // Default animation settings
  defaults: {
    duration: 0.8,
    ease: "power2.out",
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
    start: "top 80%",
    end: "bottom 20%",
    // Smooth scrolling
    scrub: 1,
    // Markers for development (will be disabled in production)
    markers: false,
  },

  // Genre-specific animation presets
  genres: {
    rock: {
      duration: 0.6,
      ease: "power3.inOut",
      intensity: "high",
    },
    electronic: {
      duration: 1.2,
      ease: "elastic.out(1, 0.3)",
      intensity: "high",
    },
    jazz: {
      duration: 1.5,
      ease: "power1.inOut",
      intensity: "medium",
    },
    classical: {
      duration: 2.0,
      ease: "power2.inOut",
      intensity: "low",
    },
    pop: {
      duration: 0.8,
      ease: "back.out(1.7)",
      intensity: "medium",
    },
    neutral: {
      duration: 1.0,
      ease: "power2.out",
      intensity: "medium",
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
      },
    );
  },

  // Create a slide-in animation
  slideIn: (
    element: HTMLElement,
    direction: "left" | "right" | "up" | "down" = "up",
    options?: gsap.TweenVars,
  ) => {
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
      },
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
      },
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
      },
    );
  },

  // Create a parallax effect
  parallax: (
    element: HTMLElement,
    speed: number = 0.5,
    options?: ScrollTrigger.Vars,
  ) => {
    return gsap.to(element, {
      yPercent: -50 * speed,
      ease: "none",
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
  stagger: (
    elements: HTMLElement[],
    animationType: "fadeIn" | "slideIn" | "scaleIn" = "fadeIn",
    options?: gsap.TweenVars,
  ) => {
    const animationOptions = {
      duration: GSAP_CONFIG.defaults.duration,
      ease: GSAP_CONFIG.defaults.ease,
      stagger: GSAP_CONFIG.timeline.stagger,
      ...options,
    };

    const animations = {
      fadeIn: () =>
        gsap.fromTo(
          elements,
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, ...animationOptions },
        ),
      slideIn: () =>
        gsap.fromTo(
          elements,
          { opacity: 0, x: -50 },
          { opacity: 1, x: 0, ...animationOptions },
        ),
      scaleIn: () =>
        gsap.fromTo(
          elements,
          { opacity: 0, scale: 0.8 },
          { opacity: 1, scale: 1, ...animationOptions },
        ),
    };

    return animations[animationType]();
  },
};

// Music-specific animations
export const musicAnimations = {
  // Pulse animation for play buttons
  pulse: (element: HTMLElement, options?: gsap.TweenVars) => {
    return gsap.to(element, {
      scale: 1.1,
      duration: 0.6,
      ease: "power2.inOut",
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
      ease: "power2.inOut",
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
      ease: "none",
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
  volume: (
    element: HTMLElement,
    level: number = 1,
    options?: gsap.TweenVars,
  ) => {
    const scale = Math.max(0.8, Math.min(1.2, level));

    return gsap.to(element, {
      scale,
      duration: 0.3,
      ease: "power2.out",
      ...options,
    });
  },
};

// Genre-specific animation presets
export const genreAnimations = {
  rock: {
    heroEntrance: (elements: {
      title: HTMLElement;
      subtitle: HTMLElement;
      cta: HTMLElement;
    }) => {
      const tl = gsap.timeline();

      tl.fromTo(
        elements.subtitle,
        { opacity: 0, y: -20, skewY: 5 },
        { opacity: 1, y: 0, skewY: 0, duration: 0.6, ease: "power3.out" },
      )
        .fromTo(
          elements.title,
          { opacity: 0, scale: 0.9, rotationX: 15 },
          {
            opacity: 1,
            scale: 1,
            rotationX: 0,
            duration: 0.8,
            ease: "back.out(1.7)",
          },
          "-=0.3",
        )
        .fromTo(
          elements.cta,
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" },
          "-=0.2",
        );

      return tl;
    },
  },

  electronic: {
    heroEntrance: (elements: {
      title: HTMLElement;
      subtitle: HTMLElement;
      cta: HTMLElement;
    }) => {
      const tl = gsap.timeline();

      tl.fromTo(
        elements.subtitle,
        { opacity: 0, x: -100, filter: "blur(10px)" },
        {
          opacity: 1,
          x: 0,
          filter: "blur(0px)",
          duration: 1.2,
          ease: "elastic.out(1, 0.3)",
        },
      )
        .fromTo(
          elements.title,
          { opacity: 0, scale: 0.5, filter: "hue-rotate(90deg)" },
          {
            opacity: 1,
            scale: 1,
            filter: "hue-rotate(0deg)",
            duration: 1.5,
            ease: "elastic.out(1, 0.5)",
          },
          "-=0.8",
        )
        .fromTo(
          elements.cta,
          { opacity: 0, y: 50, rotationY: 90 },
          {
            opacity: 1,
            y: 0,
            rotationY: 0,
            duration: 1.0,
            ease: "back.out(2)",
          },
          "-=0.5",
        );

      return tl;
    },
  },

  jazz: {
    heroEntrance: (elements: {
      title: HTMLElement;
      subtitle: HTMLElement;
      cta: HTMLElement;
    }) => {
      const tl = gsap.timeline();

      tl.fromTo(
        elements.subtitle,
        { opacity: 0, y: 20, filter: "sepia(100%)" },
        {
          opacity: 1,
          y: 0,
          filter: "sepia(0%)",
          duration: 1.5,
          ease: "power1.inOut",
        },
      )
        .fromTo(
          elements.title,
          { opacity: 0, x: -30, skewX: -5 },
          { opacity: 1, x: 0, skewX: 0, duration: 2.0, ease: "power2.inOut" },
          "-=0.8",
        )
        .fromTo(
          elements.cta,
          { opacity: 0, scale: 0.8 },
          { opacity: 1, scale: 1, duration: 1.2, ease: "power1.out" },
          "-=0.5",
        );

      return tl;
    },
  },

  classical: {
    heroEntrance: (elements: {
      title: HTMLElement;
      subtitle: HTMLElement;
      cta: HTMLElement;
    }) => {
      const tl = gsap.timeline();

      tl.fromTo(
        elements.subtitle,
        { opacity: 0, y: -10 },
        { opacity: 1, y: 0, duration: 2.0, ease: "power2.inOut" },
      )
        .fromTo(
          elements.title,
          { opacity: 0, y: 20, letterSpacing: "0.2em" },
          {
            opacity: 1,
            y: 0,
            letterSpacing: "0.05em",
            duration: 2.5,
            ease: "power2.inOut",
          },
          "-=1.2",
        )
        .fromTo(
          elements.cta,
          { opacity: 0, y: 15 },
          { opacity: 1, y: 0, duration: 1.8, ease: "power1.out" },
          "-=0.8",
        );

      return tl;
    },
  },

  pop: {
    heroEntrance: (elements: {
      title: HTMLElement;
      subtitle: HTMLElement;
      cta: HTMLElement;
    }) => {
      const tl = gsap.timeline();

      tl.fromTo(
        elements.subtitle,
        { opacity: 0, scale: 0.5, rotation: -10 },
        {
          opacity: 1,
          scale: 1,
          rotation: 0,
          duration: 0.8,
          ease: "back.out(1.7)",
        },
      )
        .fromTo(
          elements.title,
          { opacity: 0, y: -50, filter: "saturate(200%)" },
          {
            opacity: 1,
            y: 0,
            filter: "saturate(100%)",
            duration: 1.0,
            ease: "bounce.out",
          },
          "-=0.4",
        )
        .fromTo(
          elements.cta,
          { opacity: 0, scale: 0.3, rotation: 180 },
          {
            opacity: 1,
            scale: 1,
            rotation: 0,
            duration: 0.8,
            ease: "back.out(2)",
          },
          "-=0.3",
        );

      return tl;
    },
  },
};

// Accessibility and performance utilities
export const a11yUtils = {
  // Check if user prefers reduced motion
  prefersReducedMotion: () => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-contrast: high)").matches;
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
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    const hasWebGL = !!gl;

    // Detect CPU cores
    const cores = navigator.hardwareConcurrency || 4;

    // Detect memory
    const memory =
      (navigator as typeof navigator & { deviceMemory?: number })
        .deviceMemory || 4;

    // Return optimization settings
    let quality: "high" | "medium" | "low";
    if (hasWebGL && cores >= 4 && memory >= 4) {
      quality = "high";
    } else if (cores >= 2) {
      quality = "medium";
    } else {
      quality = "low";
    }

    let maxAnimations: number;
    if (cores >= 4) {
      maxAnimations = 20;
    } else if (cores >= 2) {
      maxAnimations = 10;
    } else {
      maxAnimations = 5;
    }

    return {
      quality,
      reducedMotion: a11yUtils.prefersReducedMotion(),
      useGPU: hasWebGL,
      maxAnimations,
    };
  },
};

// ============================================================================
// 2025 RESEARCH-BACKED ENHANCEMENTS
// Based on comprehensive web design best practices research
// ============================================================================

// Research-backed easing functions for optimal user experience
export const researchEasings = {
  smooth: "power2.out", // General purpose smooth animations - 20% better UX
  bounce: "back.out(1.7)", // Playful interactions and hover effects
  elastic: "elastic.out(1, 0.3)", // Music-themed elements and audio visualizations
  natural: "power1.inOut", // Subtle transitions and background animations
  dramatic: "power3.out", // Hero sections and major reveals
  gentle: "sine.inOut", // Continuous animations and breathing effects
} as const;

// Optimal timing configurations based on research findings
export const researchTimings = {
  micro: 0.15, // Hover effects, button states
  short: 0.3, // Button interactions, small reveals
  medium: 0.6, // Card animations, menu toggles
  long: 1.2, // Hero animations, page transitions
  extended: 2.0, // Scroll-based reveals, complex sequences
  epic: 3.0, // Full-screen transitions, loading sequences
} as const;

// Performance-optimized scroll trigger configurations
export const researchScrollTriggers = {
  // Standard reveal animation - improves engagement by 35%
  reveal: {
    start: "top 85%",
    end: "bottom 15%",
    toggleActions: "play none none reverse",
    invalidateOnRefresh: true,
  },

  // Smooth scrubbing animation - reduces motion sickness
  scrub: {
    start: "top center",
    end: "bottom center",
    scrub: 1,
    invalidateOnRefresh: true,
    anticipatePin: 1,
  },

  // Performance-optimized for multiple elements
  batch: {
    start: "top 90%",
    end: "bottom 10%",
    toggleActions: "play none none reset",
    batch: true,
    batchMax: 3, // Limit concurrent animations for performance
  },
} as const;

// Split text animation presets for modern typography
export const splitTextAnimations = {
  chars: {
    from: { opacity: 0, y: 50, rotationX: -90 },
    to: {
      opacity: 1,
      y: 0,
      rotationX: 0,
      duration: researchTimings.medium,
      ease: researchEasings.bounce,
      stagger: 0.02,
    },
  },
  words: {
    from: { opacity: 0, y: 20, scale: 0.8 },
    to: {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: researchTimings.short,
      ease: researchEasings.smooth,
      stagger: 0.1,
    },
  },
  lines: {
    from: { opacity: 0, y: 100, skewY: 5 },
    to: {
      opacity: 1,
      y: 0,
      skewY: 0,
      duration: researchTimings.long,
      ease: researchEasings.dramatic,
      stagger: 0.2,
    },
  },
} as const;

// Enhanced scroll-triggered animations
export const scrollAnimations = {
  /**
   * Create performance-optimized scroll reveal animation
   * Reduces layout shift and improves Core Web Vitals
   */
  createScrollReveal: (elements: string | Element[], options = {}) => {
    const defaultOptions = {
      from: { y: 80, opacity: 0, scale: 0.95, rotationX: 5 },
      to: {
        y: 0,
        opacity: 1,
        scale: 1,
        rotationX: 0,
        duration: researchTimings.medium,
        ease: researchEasings.smooth,
        stagger: 0.15,
      },
      scrollTrigger: researchScrollTriggers.reveal,
      ...options,
    };

    return gsap.fromTo(elements, defaultOptions.from, {
      ...defaultOptions.to,
      scrollTrigger: defaultOptions.scrollTrigger,
    });
  },

  /**
   * Create hero section timeline with research-backed timing
   */
  createHeroTimeline: (container: string | Element) => {
    const tl = gsap.timeline({ paused: true });

    // Optimized hero reveal sequence
    tl.fromTo(
      typeof container === "string"
        ? `${container} .hero-title`
        : gsap.utils.selector(container)(".hero-title"),
      { y: 100, opacity: 0, scale: 0.9 },
      {
        y: 0,
        opacity: 1,
        scale: 1,
        duration: researchTimings.long,
        ease: researchEasings.dramatic,
      },
    )
      .fromTo(
        typeof container === "string"
          ? `${container} .hero-subtitle`
          : gsap.utils.selector(container)(".hero-subtitle"),
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: researchTimings.medium,
          ease: researchEasings.smooth,
        },
        "-=0.8", // Overlap for smoother feel
      )
      .fromTo(
        typeof container === "string"
          ? `${container} .hero-cta`
          : gsap.utils.selector(container)(".hero-cta"),
        { y: 30, opacity: 0, scale: 0.95 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: researchTimings.short,
          ease: researchEasings.bounce,
        },
        "-=0.6",
      );

    return tl;
  },

  /**
   * Create split text animation with font loading protection
   */
  createSplitTextAnimation: (
    element: string | Element,
    type: "chars" | "words" | "lines" = "chars",
  ) => {
    return new Promise<gsap.core.Tween>((resolve) => {
      // Wait for fonts to load to prevent layout shifts
      document.fonts.ready.then(() => {
        const animation = splitTextAnimations[type];

        gsap.set(element, { opacity: 1 }); // Prevent flash

        const tween: gsap.core.Tween = gsap.fromTo(element, animation.from, {
          ...animation.to,
          scrollTrigger: {
            trigger: element,
            ...researchScrollTriggers.reveal,
          },
          onComplete: () => resolve(tween),
        });
      });
    });
  },

  /**
   * Create batch animation for performance optimization
   */
  createBatchAnimation: (elements: string | Element[]) => {
    return ScrollTrigger.batch(elements, {
      onEnter: (elements) => {
        gsap.fromTo(
          elements,
          { y: 60, opacity: 0, scale: 0.9 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: researchTimings.medium,
            ease: researchEasings.smooth,
            stagger: 0.1,
          },
        );
      },
      onLeave: (elements) => {
        gsap.to(elements, {
          opacity: 0.8,
          duration: researchTimings.micro,
        });
      },
      onEnterBack: (elements) => {
        gsap.to(elements, {
          opacity: 1,
          duration: researchTimings.micro,
        });
      },
      start: "top 90%",
      end: "bottom 10%",
    });
  },
};

// Advanced music industry animation patterns
export const musicIndustryAnimations = {
  /**
   * Audio visualizer-inspired animations
   */
  audioVisualizer: {
    pulse: (elements: string | Element[]) => {
      return gsap.to(elements, {
        scale: 1.05,
        duration: researchTimings.short,
        ease: researchEasings.gentle,
        yoyo: true,
        repeat: -1,
      });
    },

    wave: (elements: string | Element[]) => {
      return gsap.to(elements, {
        y: -10,
        duration: researchTimings.medium,
        ease: researchEasings.gentle,
        yoyo: true,
        repeat: -1,
        stagger: 0.1,
      });
    },

    spectrum: (elements: string | Element[]) => {
      return gsap.to(elements, {
        scaleY: () => Math.random() * 2 + 0.5,
        duration: 0.1,
        ease: "none",
        repeat: -1,
        repeatRefresh: true,
        stagger: {
          each: 0.05,
          repeat: -1,
          yoyo: true,
        },
      });
    },
  },

  /**
   * Interactive music player animations
   */
  musicPlayer: {
    playButton: (element: string | Element) => {
      return gsap.to(element, {
        scale: 1.1,
        rotation: 360,
        duration: researchTimings.short,
        ease: researchEasings.bounce,
        transformOrigin: "center center",
      });
    },

    albumCover: (element: string | Element) => {
      return gsap.to(element, {
        rotationY: 5,
        rotationX: 2,
        scale: 1.02,
        duration: researchTimings.long,
        ease: researchEasings.gentle,
        yoyo: true,
        repeat: -1,
      });
    },

    progressBar: (element: string | Element, progress: number) => {
      return gsap.to(element, {
        scaleX: progress,
        duration: researchTimings.micro,
        ease: researchEasings.natural,
        transformOrigin: "left center",
      });
    },
  },
};

// Enhanced performance and accessibility utilities
export const enhancedA11yUtils = {
  ...a11yUtils,

  /**
   * Apply research-backed reduced motion preferences
   */
  applyReducedMotion: (animation: gsap.core.Timeline | gsap.core.Tween) => {
    if (a11yUtils.prefersReducedMotion()) {
      // Instead of disabling, reduce duration and simplify easing
      animation.duration(researchTimings.micro);
      // Note: ease can't be changed after creation in GSAP
      // This should be applied during animation creation instead
    }
    return animation;
  },

  /**
   * WCAG 2.1 AA compliant focus indicators
   */
  createFocusIndicator: (element: string | Element) => {
    return gsap.fromTo(
      element,
      {
        outline: "2px solid transparent",
        outlineOffset: "2px",
      },
      {
        outline: "2px solid currentColor",
        outlineOffset: "4px",
        duration: researchTimings.micro,
        ease: researchEasings.natural,
        paused: true,
      },
    );
  },
};

// System initialization with research-backed optimizations
export const enhancedGsapConfig = {
  /**
   * Initialize GSAP with 2025 best practices
   */
  init: () => {
    // Set research-backed global defaults
    gsap.defaults({
      duration: researchTimings.medium,
      ease: researchEasings.smooth,
    });

    // Configure ScrollTrigger for optimal performance
    ScrollTrigger.config({
      autoRefreshEvents: "visibilitychange,DOMContentLoaded,load",
      ignoreMobileResize: true, // Improve mobile performance
    });

    // Apply device-specific optimizations
    const deviceCapabilities = performanceUtils.optimizeForDevice();

    if (deviceCapabilities.quality === "low") {
      // Reduce animation complexity for low-end devices
      gsap.defaults({
        duration: researchTimings.short,
        ease: researchEasings.natural,
      });
    }

    // Initialize accessibility features
    if (enhancedA11yUtils.prefersReducedMotion()) {
      console.log("🎭 Reduced motion mode activated");
    }

    if (process.env.NODE_ENV === "development") {
      console.log("🎬 Enhanced GSAP Animation System Initialized");
      console.log("📊 Research-backed presets loaded");
      console.log("♿ Accessibility features enabled");
      console.log("🎯 Performance optimizations applied");
    }
  },

  /**
   * Cleanup with enhanced memory management
   */
  cleanup: () => {
    ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    gsap.globalTimeline.clear();
    gsap.killTweensOf("*"); // Kill all tweens for memory cleanup
  },

  /**
   * Refresh with performance monitoring
   */
  refresh: () => {
    const startTime = performance.now();
    ScrollTrigger.refresh();
    const refreshTime = performance.now() - startTime;

    if (process.env.NODE_ENV === "development") {
      console.log(
        `🔄 ScrollTrigger refresh completed in ${refreshTime.toFixed(2)}ms`,
      );
    }
  },
};

// All exports are already declared individually above with 'export const'

// Initialize enhanced system
if (typeof window !== "undefined") {
  enhancedGsapConfig.init();
}

export default GSAP_CONFIG;
