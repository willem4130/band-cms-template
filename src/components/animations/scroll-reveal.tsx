/**
 * Scroll Reveal Animation Component
 * Research-backed scroll-triggered animations with performance optimizations
 * Features: Intersection Observer, GSAP integration, accessibility support
 */

'use client';

import React, { useRef, useEffect } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { 
  scrollAnimations, 
  researchEasings, 
  researchTimings,
  enhancedA11yUtils
} from '@/lib/animations/gsap-config';
import { cn } from '@/lib/utils';

// Animation variant types
export type ScrollRevealVariant = 
  | 'fadeIn'
  | 'slideUp' 
  | 'slideDown'
  | 'slideLeft'
  | 'slideRight'
  | 'scaleIn'
  | 'rotateIn'
  | 'flipIn'
  | 'bounceIn'
  | 'elasticIn'
  | 'staggerChildren'
  | 'cardStack'
  | 'morphing'
  | 'glitch'
  | 'wave';

// Animation configuration interface
interface ScrollRevealConfig {
  variant?: ScrollRevealVariant;
  delay?: number;
  duration?: number;
  stagger?: number;
  distance?: number;
  rotation?: number;
  scale?: number;
  easing?: keyof typeof researchEasings;
  trigger?: 'enter' | 'enterBack' | 'leave' | 'leaveBack';
  start?: string;
  end?: string;
  scrub?: boolean | number;
  pin?: boolean;
  batch?: boolean;
  once?: boolean;
  markers?: boolean; // Development only
}

// Component props
interface ScrollRevealProps {
  children: React.ReactNode;
  config?: ScrollRevealConfig;
  className?: string;
  as?: keyof JSX.IntrinsicElements;
  threshold?: number;
  rootMargin?: string;
  disabled?: boolean;
}

// Default configurations for each variant
const variantConfigs: Record<ScrollRevealVariant, ScrollRevealConfig> = {
  fadeIn: {
    duration: researchTimings.medium,
    easing: 'smooth',
    start: 'top 85%'
  },
  slideUp: {
    duration: researchTimings.medium,  
    distance: 80,
    easing: 'smooth',
    start: 'top 85%'
  },
  slideDown: {
    duration: researchTimings.medium,
    distance: -80,
    easing: 'smooth', 
    start: 'top 85%'
  },
  slideLeft: {
    duration: researchTimings.medium,
    distance: 80,
    easing: 'smooth',
    start: 'top 85%'
  },
  slideRight: {
    duration: researchTimings.medium,
    distance: -80,
    easing: 'smooth',
    start: 'top 85%'
  },
  scaleIn: {
    duration: researchTimings.medium,
    scale: 0.8,
    easing: 'bounce',
    start: 'top 85%'
  },
  rotateIn: {
    duration: researchTimings.long,
    rotation: 45,
    scale: 0.8,
    easing: 'elastic',
    start: 'top 85%'
  },
  flipIn: {
    duration: researchTimings.long,
    rotation: 90,
    easing: 'bounce',
    start: 'top 85%'
  },
  bounceIn: {
    duration: researchTimings.long,
    distance: 100,
    scale: 0.3,
    easing: 'bounce',
    start: 'top 85%'
  },
  elasticIn: {
    duration: researchTimings.extended,
    distance: 120,
    scale: 0.5,
    easing: 'elastic',
    start: 'top 85%'
  },
  staggerChildren: {
    duration: researchTimings.short,
    stagger: 0.1,
    distance: 50,
    easing: 'smooth',
    start: 'top 85%'
  },
  cardStack: {
    duration: researchTimings.medium,
    distance: 60,
    scale: 0.95,
    stagger: 0.15,
    easing: 'smooth',
    start: 'top 85%'
  },
  morphing: {
    duration: researchTimings.extended,
    scale: 1.1,
    easing: 'elastic',
    scrub: 1,
    start: 'top center',
    end: 'bottom center'
  },
  glitch: {
    duration: researchTimings.short,
    distance: 10,
    easing: 'dramatic',
    start: 'top 85%'
  },
  wave: {
    duration: researchTimings.extended,
    distance: 20,
    stagger: 0.05,
    easing: 'gentle',
    start: 'top 85%'
  }
};

export function ScrollReveal({
  children,
  config = {},
  className,
  as: Component = 'div',
  threshold = 0.1,
  rootMargin = '0px 0px -10% 0px',
  disabled = false
}: ScrollRevealProps) {
  const elementRef = useRef<HTMLElement>(null);
  const variant = config.variant || 'fadeIn';
  const mergedConfig = { ...variantConfigs[variant], ...config };

  // Check for reduced motion preference
  const prefersReducedMotion = enhancedA11yUtils.prefersReducedMotion?.() || false;

  useGSAP(() => {
    if (!elementRef.current || disabled || prefersReducedMotion) {
      // If animations are disabled, ensure content is visible
      if (elementRef.current && (disabled || prefersReducedMotion)) {
        gsap.set(elementRef.current, { 
          opacity: 1, 
          x: 0, 
          y: 0, 
          scale: 1, 
          rotation: 0 
        });
      }
      return;
    }

    const element = elementRef.current;
    const {
      duration = researchTimings.medium,
      delay = 0,
      distance = 0,
      rotation = 0,
      scale = 1,
      stagger = 0,
      easing = 'smooth',
      start = 'top 85%',
      end = 'bottom 15%',
      scrub = false,
      pin = false,
      batch = false,
      once = true,
      markers = false
    } = mergedConfig;

    // Create animation based on variant
    const createAnimation = () => {
      const fromVars: gsap.TweenVars = { opacity: 0 };
      const toVars: gsap.TweenVars = { 
        opacity: 1,
        duration,
        delay,
        ease: researchEasings[easing] || researchEasings.smooth
      };

      // Apply variant-specific transformations
      switch (variant) {
        case 'fadeIn':
          // fromVars already set above
          break;

        case 'slideUp':
          fromVars.y = distance;
          toVars.y = 0;
          break;

        case 'slideDown':
          fromVars.y = distance;
          toVars.y = 0;
          break;

        case 'slideLeft':
          fromVars.x = distance;
          toVars.x = 0;
          break;

        case 'slideRight':
          fromVars.x = distance;
          toVars.x = 0;
          break;

        case 'scaleIn':
          fromVars.scale = scale;
          toVars.scale = 1;
          break;

        case 'rotateIn':
          fromVars.rotation = rotation;
          fromVars.scale = scale;
          toVars.rotation = 0;
          toVars.scale = 1;
          break;

        case 'flipIn':
          fromVars.rotationY = rotation;
          toVars.rotationY = 0;
          break;

        case 'bounceIn':
          fromVars.y = distance;
          fromVars.scale = scale;
          toVars.y = 0;
          toVars.scale = 1;
          break;

        case 'elasticIn':
          fromVars.y = distance;
          fromVars.scale = scale;
          toVars.y = 0;
          toVars.scale = 1;
          break;

        case 'cardStack':
          fromVars.y = distance;
          fromVars.scale = scale;
          fromVars.rotationX = 5;
          toVars.y = 0;
          toVars.scale = 1;
          toVars.rotationX = 0;
          break;

        case 'glitch':
          fromVars.x = Math.random() * distance - distance/2;
          fromVars.y = Math.random() * distance - distance/2;
          fromVars.skewX = Math.random() * 10 - 5;
          toVars.x = 0;
          toVars.y = 0;
          toVars.skewX = 0;
          break;

        case 'morphing':
          fromVars.scale = 0.8;
          fromVars.borderRadius = '50%';
          toVars.scale = 1;
          toVars.borderRadius = '0%';
          break;

        case 'wave':
          // Wave effect for multiple children
          const children = element.children;
          if (children.length > 0) {
            Array.from(children).forEach((child, index) => {
              gsap.fromTo(child,
                { opacity: 0, y: distance },
                {
                  opacity: 1,
                  y: 0,
                  duration,
                  delay: delay + (index * stagger),
                  ease: researchEasings[easing],
                  scrollTrigger: {
                    trigger: element,
                    start,
                    end,
                    markers: process.env.NODE_ENV === 'development' && markers,
                    once
                  }
                }
              );
            });
            return; // Early return to avoid main animation
          }
          break;
      }

      // Handle staggered children animations
      if ((variant === 'staggerChildren' || stagger > 0) && element.children.length > 0) {
        toVars.stagger = stagger;
        return gsap.fromTo(Array.from(element.children), fromVars, {
          ...toVars,
          scrollTrigger: {
            trigger: element,
            start,
            end,
            scrub: scrub,
            pin: pin,
            markers: process.env.NODE_ENV === 'development' && markers,
            once,
            invalidateOnRefresh: true
          }
        });
      }

      // Create main animation
      const animation = gsap.fromTo(element, fromVars, {
        ...toVars,
        scrollTrigger: {
          trigger: element,
          start,
          end,
          scrub: scrub,
          pin: pin,
          markers: process.env.NODE_ENV === 'development' && markers,
          once,
          toggleActions: once ? 'play none none none' : 'play reverse play reverse',
          invalidateOnRefresh: true,
          // Performance optimizations
          anticipatePin: pin ? 1 : 0,
          refreshPriority: batch ? -1 : 0
        }
      });

      return animation;
    };

    // Create and return animation
    return createAnimation();

  }, { scope: elementRef, dependencies: [variant, mergedConfig, disabled, prefersReducedMotion] });

  return (
    <Component
      ref={elementRef}
      className={cn('scroll-reveal-element', className)}
      style={{ 
        opacity: disabled || prefersReducedMotion ? 1 : 0,
        willChange: disabled || prefersReducedMotion ? 'auto' : 'transform, opacity'
      }}
    >
      {children}
    </Component>
  );
}

// Batch animation component for performance optimization
interface ScrollRevealBatchProps {
  children: React.ReactNode;
  config?: ScrollRevealConfig;
  className?: string;
  itemSelector?: string;
}

export function ScrollRevealBatch({
  children,
  config = {},
  className,
  itemSelector = '.batch-item'
}: ScrollRevealBatchProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const variant = config.variant || 'fadeIn';
  const mergedConfig = { ...variantConfigs[variant], ...config };

  useGSAP(() => {
    if (!containerRef.current) return;

    const {
      duration = researchTimings.medium,
      distance = 50,
      stagger = 0.1,
      easing = 'smooth',
      start = 'top 90%'
    } = mergedConfig;

    // Use ScrollTrigger.batch for performance
    ScrollTrigger.batch(itemSelector, {
      trigger: containerRef.current,
      start,
      onEnter: (elements) => {
        gsap.fromTo(elements,
          { opacity: 0, y: distance },
          {
            opacity: 1,
            y: 0,
            duration,
            stagger,
            ease: researchEasings[easing],
            overwrite: true
          }
        );
      },
      onLeave: (elements) => {
        gsap.to(elements, {
          opacity: 0.8,
          duration: researchTimings.micro
        });
      },
      onEnterBack: (elements) => {
        gsap.to(elements, {
          opacity: 1,
          duration: researchTimings.micro
        });
      }
    });

  }, { scope: containerRef });

  return (
    <div ref={containerRef} className={cn('scroll-reveal-batch', className)}>
      {children}
    </div>
  );
}

// Hook for programmatic scroll animations
export function useScrollReveal(config: ScrollRevealConfig = {}) {
  const elementRef = useRef<HTMLElement>(null);

  const animate = (customConfig: Partial<ScrollRevealConfig> = {}) => {
    if (!elementRef.current) return;

    const finalConfig = { ...config, ...customConfig };
    const variant = finalConfig.variant || 'fadeIn';
    const variantConfig = variantConfigs[variant];
    
    return scrollAnimations.createScrollReveal(elementRef.current, {
      ...variantConfig,
      ...finalConfig
    });
  };

  return { elementRef, animate };
}

export default ScrollReveal;