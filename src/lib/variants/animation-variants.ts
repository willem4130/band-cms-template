import { cva, type VariantProps } from "class-variance-authority";

/**
 * Animation Variants System
 * 
 * GSAP-optimized animation variants with genre-specific timing:
 * - Genre: Base animation personality and timing curves
 * - Type: Animation categories (entrance, hover, scroll, etc.)
 * - Intensity: Animation strength and duration
 * - Trigger: When animations activate
 * - Performance: Optimization level for different devices
 */

export const animationVariants = cva(
  // Base animation classes for performance
  "transition-all transform-gpu will-change-transform",
  {
    variants: {
      // Genre-based animation personalities
      genre: {
        rock: "[--animation-curve:power2.out] [--animation-power:high] [--base-duration:0.6s]",
        electronic: "[--animation-curve:elastic.out(1,0.3)] [--animation-power:medium] [--base-duration:0.8s]",
        jazz: "[--animation-curve:power3.inOut] [--animation-power:low] [--base-duration:1.2s]",
        classical: "[--animation-curve:sine.inOut] [--animation-power:minimal] [--base-duration:1.5s]",
        pop: "[--animation-curve:back.out(1.7)] [--animation-power:high] [--base-duration:0.5s]",
        neutral: "[--animation-curve:power1.inOut] [--animation-power:medium] [--base-duration:0.3s]"
      },

      // Animation types
      type: {
        // Entrance animations
        fadeIn: "opacity-0 animate-fade-in",
        slideUp: "translate-y-8 opacity-0 animate-slide-up",
        slideDown: "translate-y-[-2rem] opacity-0 animate-slide-down", 
        slideLeft: "translate-x-8 opacity-0 animate-slide-left",
        slideRight: "translate-x-[-2rem] opacity-0 animate-slide-right",
        scaleIn: "scale-95 opacity-0 animate-scale-in",
        rotateIn: "rotate-12 scale-95 opacity-0 animate-rotate-in",
        
        // Hover animations
        lift: "hover:-translate-y-2 hover:scale-105",
        tilt: "hover:rotate-3 hover:scale-105",
        glow: "hover:[filter:drop-shadow(0_0_20px_currentColor)]",
        pulse: "hover:animate-pulse-once",
        bounce: "hover:animate-bounce-once",
        wiggle: "hover:animate-wiggle",
        
        // Scroll-triggered animations
        parallax: "[transform:translateZ(0)] [will-change:transform]",
        reveal: "opacity-0 translate-y-12 [transition:all_0.8s_ease-out]",
        stagger: "[animation-delay:var(--stagger-delay,0ms)]",
        
        // Continuous animations
        float: "animate-float",
        rotate: "animate-spin-slow",
        gradient: "animate-gradient-x bg-gradient-to-r bg-[length:200%_100%]",
        
        // Interactive animations
        clickScale: "active:scale-95 transition-transform duration-150",
        ripple: "relative overflow-hidden before:absolute before:inset-0 before:scale-0 before:rounded-full before:bg-current before:opacity-20 active:before:scale-100 before:transition-transform before:duration-300"
      },

      // Animation intensity levels
      intensity: {
        minimal: "duration-700 ease-out [--animation-scale:1.02] [--animation-distance:0.5rem]",
        subtle: "duration-500 ease-out [--animation-scale:1.05] [--animation-distance:1rem]", 
        medium: "duration-300 ease-in-out [--animation-scale:1.08] [--animation-distance:1.5rem]",
        high: "duration-200 ease-in-out [--animation-scale:1.12] [--animation-distance:2rem]",
        extreme: "duration-150 ease-out [--animation-scale:1.15] [--animation-distance:3rem]"
      },

      // Animation triggers
      trigger: {
        immediate: "[animation-delay:0ms]",
        short: "[animation-delay:100ms]",
        medium: "[animation-delay:200ms]",
        long: "[animation-delay:400ms]",
        hover: "",
        scroll: "[animation-timeline:view()] [animation-range:entry_0%_entry_50%]",
        click: ""
      },

      // Performance optimization levels
      performance: {
        // High performance - CSS only
        css: "[transform:translateZ(0)] [will-change:transform,opacity]",
        
        // Medium performance - Simple GSAP
        gsap: "[data-gsap='true'] [will-change:transform,opacity,filter]",
        
        // Full performance - Complex GSAP with ScrollTrigger
        full: "[data-gsap='full'] [will-change:transform,opacity,filter,clip-path]",
        
        // Reduced motion compliance
        reduced: "motion-reduce:transition-none motion-reduce:animate-none"
      },

      // Stagger delay for sequential animations
      stagger: {
        none: "",
        fast: "[--stagger-increment:50ms]",
        medium: "[--stagger-increment:100ms]", 
        slow: "[--stagger-increment:200ms]",
        dramatic: "[--stagger-increment:400ms]"
      }
    },

    // Genre-specific compound variants
    compoundVariants: [
      // Rock genre animations - Powerful and direct
      {
        genre: "rock",
        type: "slideUp",
        class: "animate-[slideUp_0.6s_cubic-bezier(0.68,-0.55,0.265,1.55)]"
      },
      {
        genre: "rock",
        intensity: "high",
        class: "[--animation-power:extreme] [filter:contrast(110%)] hover:[filter:contrast(120%)_saturate(120%)]"
      },
      {
        genre: "rock",
        type: "lift",
        class: "hover:-translate-y-3 hover:rotate-1 hover:scale-110 hover:[filter:drop-shadow(0_10px_30px_rgba(0,0,0,0.3))]"
      },

      // Electronic genre animations - Glitchy and futuristic
      {
        genre: "electronic",
        type: "fadeIn",
        class: "animate-[fadeIn_0.8s_cubic-bezier(0.25,0.46,0.45,0.94)] [filter:hue-rotate(0deg)] hover:[filter:hue-rotate(15deg)]"
      },
      {
        genre: "electronic",
        type: "glow",
        class: "hover:[filter:drop-shadow(0_0_20px_theme(colors.cyan.500))_drop-shadow(0_0_40px_theme(colors.purple.500))]"
      },
      {
        genre: "electronic",
        intensity: "high",
        class: "[--glitch-intensity:high] hover:animate-glitch-subtle [animation-duration:0.3s]"
      },

      // Jazz genre animations - Smooth and elegant
      {
        genre: "jazz",
        type: "slideUp",
        class: "animate-[slideUp_1.2s_cubic-bezier(0.25,0.46,0.45,0.94)]"
      },
      {
        genre: "jazz",
        type: "lift",
        class: "hover:-translate-y-1 hover:scale-105 transition-all duration-700 ease-[cubic-bezier(0.25,0.46,0.45,0.94)]"
      },
      {
        genre: "jazz",
        intensity: "subtle",
        class: "[--animation-easing:ease-in-out] [filter:sepia(10%)] hover:[filter:sepia(20%)_brightness(110%)]"
      },

      // Classical genre animations - Refined and subtle
      {
        genre: "classical",
        type: "fadeIn", 
        class: "animate-[fadeIn_1.5s_ease-in-out] [filter:contrast(95%)]"
      },
      {
        genre: "classical",
        type: "lift",
        class: "hover:-translate-y-0.5 hover:scale-102 transition-all duration-1000 ease-in-out"
      },
      {
        genre: "classical",
        intensity: "minimal",
        class: "[--animation-subtlety:maximum] opacity-90 hover:opacity-100"
      },

      // Pop genre animations - Bouncy and colorful
      {
        genre: "pop",
        type: "scaleIn",
        class: "animate-[scaleIn_0.5s_cubic-bezier(0.68,-0.55,0.265,1.55)]"
      },
      {
        genre: "pop",
        type: "bounce",
        class: "hover:animate-bounce-fun hover:scale-110 hover:[filter:hue-rotate(15deg)_saturate(120%)]"
      },
      {
        genre: "pop",
        intensity: "extreme",
        class: "[--pop-energy:maximum] hover:animate-rainbow-shift [animation-duration:2s]"
      },

      // Performance-based combinations
      {
        performance: "css",
        type: "parallax",
        class: "[transform:translate3d(0,0,0)] [backface-visibility:hidden]"
      },
      {
        performance: "gsap",
        stagger: "medium",
        class: "[data-gsap-stagger='0.1'] [data-gsap-duration='0.6']"
      },
      {
        performance: "full",
        type: "reveal",
        class: "[data-gsap-scrolltrigger='true'] [data-gsap-scrub='1']"
      },

      // Accessibility combinations
      {
        performance: "reduced",
        type: "fadeIn",
        class: "motion-reduce:opacity-100 motion-reduce:translate-y-0"
      }
    ],

    defaultVariants: {
      genre: "neutral",
      type: "fadeIn",
      intensity: "medium",
      trigger: "scroll",
      performance: "gsap",
      stagger: "none"
    }
  }
);

// Export types
export type AnimationVariantProps = VariantProps<typeof animationVariants>;

// GSAP timeline presets by genre
export const gsapGenrePresets = {
  rock: {
    entrance: {
      duration: 0.6,
      ease: "power2.out",
      stagger: 0.1,
      effects: ["y: 50", "opacity: 0", "scale: 0.95", "rotation: 5"]
    },
    hover: {
      duration: 0.3,
      ease: "back.out(1.7)",
      effects: ["scale: 1.1", "y: -10", "rotation: 2"]
    },
    scroll: {
      duration: 1,
      ease: "power3.inOut", 
      scrub: 1,
      effects: ["y: 100", "opacity: 0"]
    }
  },

  electronic: {
    entrance: {
      duration: 0.8,
      ease: "elastic.out(1, 0.3)",
      stagger: 0.15,
      effects: ["scale: 0.8", "opacity: 0", "filter: hue-rotate(180deg)"]
    },
    hover: {
      duration: 0.4,
      ease: "power2.inOut",
      effects: ["scale: 1.08", "filter: brightness(120%) contrast(110%)"]
    },
    glitch: {
      duration: 0.1,
      ease: "steps(10)",
      repeat: 3,
      effects: ["x: random(-5, 5)", "skewX: random(-10, 10)"]
    }
  },

  jazz: {
    entrance: {
      duration: 1.2,
      ease: "power3.inOut",
      stagger: 0.2,
      effects: ["y: 30", "opacity: 0", "filter: blur(2px)"]
    },
    hover: {
      duration: 0.7,
      ease: "sine.inOut",
      effects: ["scale: 1.05", "y: -5", "filter: sepia(20%)"]
    },
    smooth: {
      duration: 2,
      ease: "sine.inOut",
      effects: ["rotation: 360", "scale: 1.02"]
    }
  },

  classical: {
    entrance: {
      duration: 1.5,
      ease: "sine.inOut",
      stagger: 0.3,
      effects: ["y: 20", "opacity: 0", "filter: contrast(80%)"]
    },
    hover: {
      duration: 1,
      ease: "power1.inOut",
      effects: ["scale: 1.02", "filter: contrast(100%)"]
    },
    elegant: {
      duration: 3,
      ease: "sine.inOut",
      effects: ["letterSpacing: 0.1em", "opacity: 1"]
    }
  },

  pop: {
    entrance: {
      duration: 0.5,
      ease: "back.out(1.7)",
      stagger: 0.08,
      effects: ["scale: 0.5", "opacity: 0", "rotation: 45"]
    },
    hover: {
      duration: 0.2,
      ease: "back.out(2)",
      effects: ["scale: 1.15", "rotation: -5", "filter: hue-rotate(30deg)"]
    },
    bounce: {
      duration: 0.6,
      ease: "bounce.out",
      effects: ["y: -20", "scale: 1.1"]
    }
  }
} as const;

// Animation utility functions
export function getAnimationVariantClasses(props: AnimationVariantProps) {
  return animationVariants(props);
}

export function getGSAPPreset(genre: keyof typeof gsapGenrePresets, animationType: keyof typeof gsapGenrePresets[keyof typeof gsapGenrePresets]) {
  return gsapGenrePresets[genre]?.[animationType];
}

// Stagger delay calculator
export function calculateStaggerDelay(index: number, increment: number = 100): string {
  return `${index * increment}ms`;
}

// Performance-optimized animation classes
export const performanceAnimationClasses = {
  // GPU-accelerated transforms
  gpu: "transform-gpu will-change-transform backface-visibility-hidden",
  
  // Reduced motion support
  accessible: "motion-reduce:transition-none motion-reduce:animate-none",
  
  // Battery-aware animations
  powerSaver: "[prefers-reduced-motion:no-preference]:animate-fade-in [prefers-reduced-motion:reduce]:opacity-100",
  
  // High-performance entrance
  fastEntrance: "animate-[fadeIn_0.3s_ease-out] [animation-fill-mode:both]",
  
  // Smooth 60fps animations
  smooth60fps: "[animation-timing-function:cubic-bezier(0.4,0,0.2,1)] [animation-duration:0.3s]"
} as const;

// CSS keyframes for custom animations (to be added to global CSS)
export const customKeyframes = `
@keyframes glitch-subtle {
  0%, 100% { transform: translate(0); }
  10% { transform: translate(-2px, 1px); }
  20% { transform: translate(1px, -1px); }
  30% { transform: translate(-1px, 2px); }
  40% { transform: translate(2px, -2px); }
  50% { transform: translate(-2px, -1px); }
  60% { transform: translate(1px, 1px); }
  70% { transform: translate(-1px, -2px); }
  80% { transform: translate(2px, 1px); }
  90% { transform: translate(-1px, -1px); }
}

@keyframes bounce-fun {
  0%, 100% { transform: translateY(0) scale(1); }
  25% { transform: translateY(-10px) scale(1.05); }
  50% { transform: translateY(0) scale(1.1); }
  75% { transform: translateY(-5px) scale(1.05); }
}

@keyframes rainbow-shift {
  0% { filter: hue-rotate(0deg); }
  25% { filter: hue-rotate(90deg); }
  50% { filter: hue-rotate(180deg); }
  75% { filter: hue-rotate(270deg); }
  100% { filter: hue-rotate(360deg); }
}

@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
}

@keyframes wiggle {
  0%, 100% { transform: rotate(0deg); }
  25% { transform: rotate(5deg); }
  75% { transform: rotate(-5deg); }
}
` as const;