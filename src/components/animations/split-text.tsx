/**
 * Split Text Animation Component
 * Research-backed split text effects with performance optimizations
 * Features: Character/word/line splitting, staggered animations, accessibility support
 */

'use client';

import React, { useRef, useEffect } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { 
  researchEasings, 
  researchTimings,
  enhancedA11yUtils
} from '@/lib/animations/gsap-config';
import { cn } from '@/lib/utils';

// Split text animation types
export type SplitTextVariant = 
  | 'chars'           // Character by character
  | 'words'           // Word by word
  | 'lines'           // Line by line
  | 'chars-words'     // Characters grouped by words
  | 'typewriter'      // Typewriter effect
  | 'glitch'          // Glitch reveal effect
  | 'wave'            // Wave motion effect
  | 'rotate'          // 3D rotation reveal
  | 'scale'           // Scale-in effect
  | 'slide'           // Slide-in from direction
  | 'fade'            // Fade-in stagger
  | 'elastic';        // Elastic bounce

// Animation configuration
interface SplitTextConfig {
  variant?: SplitTextVariant;
  stagger?: number;
  delay?: number;
  duration?: number;
  easing?: keyof typeof researchEasings;
  direction?: 'left' | 'right' | 'up' | 'down';
  distance?: number;
  rotation?: number;
  scale?: number;
  
  // Scroll trigger options
  trigger?: string | HTMLElement;
  start?: string;
  end?: string;
  scrub?: boolean | number;
  once?: boolean;
  
  // Performance options
  lazy?: boolean;
  batch?: boolean;
  
  // Accessibility
  respectReducedMotion?: boolean;
  preserveWhitespace?: boolean;
}

// Component props
interface SplitTextProps {
  children: string;
  config?: SplitTextConfig;
  className?: string;
  as?: keyof JSX.IntrinsicElements;
  style?: React.CSSProperties;
  onComplete?: () => void;
  onStart?: () => void;
}

// Default configurations for each variant
const variantConfigs: Record<SplitTextVariant, SplitTextConfig> = {
  chars: {
    variant: 'chars',
    stagger: 0.02,
    duration: researchTimings.short,
    easing: 'smooth',
    start: 'top 85%'
  },
  words: {
    variant: 'words',
    stagger: 0.1,
    duration: researchTimings.medium,
    easing: 'smooth',
    start: 'top 85%'
  },
  lines: {
    variant: 'lines',
    stagger: 0.2,
    duration: researchTimings.medium,
    easing: 'smooth',
    start: 'top 85%'
  },
  'chars-words': {
    variant: 'chars-words',
    stagger: 0.015,
    duration: researchTimings.short,
    easing: 'bounce',
    start: 'top 85%'
  },
  typewriter: {
    variant: 'typewriter',
    stagger: 0.05,
    duration: 0.1,
    easing: 'natural',
    start: 'top 85%'
  },
  glitch: {
    variant: 'glitch',
    stagger: 0.03,
    duration: researchTimings.micro,
    easing: 'dramatic',
    start: 'top 85%'
  },
  wave: {
    variant: 'wave',
    stagger: 0.1,
    duration: researchTimings.extended,
    easing: 'gentle',
    start: 'top 85%'
  },
  rotate: {
    variant: 'rotate',
    stagger: 0.05,
    duration: researchTimings.medium,
    easing: 'elastic',
    rotation: 90,
    start: 'top 85%'
  },
  scale: {
    variant: 'scale',
    stagger: 0.05,
    duration: researchTimings.medium,
    easing: 'bounce',
    scale: 0.5,
    start: 'top 85%'
  },
  slide: {
    variant: 'slide',
    stagger: 0.03,
    duration: researchTimings.medium,
    easing: 'smooth',
    direction: 'left',
    distance: 50,
    start: 'top 85%'
  },
  fade: {
    variant: 'fade',
    stagger: 0.05,
    duration: researchTimings.medium,
    easing: 'smooth',
    start: 'top 85%'
  },
  elastic: {
    variant: 'elastic',
    stagger: 0.08,
    duration: researchTimings.extended,
    easing: 'elastic',
    scale: 0.3,
    start: 'top 85%'
  }
};

export function SplitText({
  children,
  config = {},
  className,
  as: Component = 'div',
  style,
  onComplete,
  onStart
}: SplitTextProps) {
  const elementRef = useRef<HTMLElement>(null);
  const variant = config.variant || 'chars';
  const mergedConfig = { ...variantConfigs[variant], ...config };

  // Check for reduced motion preference
  const prefersReducedMotion = enhancedA11yUtils.prefersReducedMotion?.() || false;

  // Split text into appropriate units
  const splitText = (text: string, splitType: SplitTextVariant) => {
    switch (splitType) {
      case 'chars':
      case 'glitch':
      case 'typewriter':
      case 'rotate':
      case 'scale':
      case 'slide':
      case 'fade':
      case 'elastic':
        return text.split('').map((char, index) => ({
          content: char,
          type: 'char',
          index
        }));
        
      case 'words':
      case 'wave':
        return text.split(' ').map((word, index) => ({
          content: word,
          type: 'word', 
          index
        }));
        
      case 'lines':
        return text.split('\n').map((line, index) => ({
          content: line,
          type: 'line',
          index
        }));
        
      case 'chars-words':
        const words = text.split(' ');
        const charElements: { content: string; type: string; index: number; wordIndex: number }[] = [];
        let charIndex = 0;
        
        words.forEach((word, wordIndex) => {
          word.split('').forEach((char) => {
            charElements.push({
              content: char,
              type: 'char',
              index: charIndex++,
              wordIndex
            });
          });
          // Add space after word (except last word)
          if (wordIndex < words.length - 1) {
            charElements.push({
              content: ' ',
              type: 'space',
              index: charIndex++,
              wordIndex
            });
          }
        });
        
        return charElements;
        
      default:
        return [{ content: text, type: 'text', index: 0 }];
    }
  };

  useGSAP(() => {
    if (!elementRef.current || prefersReducedMotion) {
      // If animations are disabled, ensure content is visible
      if (elementRef.current && prefersReducedMotion) {
        gsap.set(elementRef.current, { opacity: 1 });
        gsap.set(elementRef.current.children, { 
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
      stagger = 0.05,
      delay = 0,
      duration = researchTimings.medium,
      easing = 'smooth',
      direction = 'left',
      distance = 50,
      rotation = 0,
      scale = 1,
      trigger,
      start = 'top 85%',
      end = 'bottom 15%',
      scrub = false,
      once = true,
      lazy = true,
      batch = false
    } = mergedConfig;

    // Create animation based on variant
    const createSplitAnimation = () => {
      const children = Array.from(element.children);
      if (children.length === 0) return;

      const fromVars: gsap.TweenVars = { opacity: 0 };
      const toVars: gsap.TweenVars = { 
        opacity: 1,
        duration,
        ease: researchEasings[easing] || researchEasings.smooth,
        stagger,
        delay,
        onStart: onStart,
        onComplete: onComplete
      };

      // Apply variant-specific transformations
      switch (variant) {
        case 'chars':
        case 'words':
        case 'lines':
        case 'fade':
          // Simple fade-in stagger
          break;

        case 'chars-words':
          toVars.stagger = {
            amount: stagger * children.length,
            from: 'start',
            ease: 'none'
          };
          break;

        case 'typewriter':
          fromVars.width = 0;
          fromVars.opacity = 1;
          toVars.width = 'auto';
          toVars.ease = 'none';
          break;

        case 'glitch':
          fromVars.x = () => Math.random() * 20 - 10;
          fromVars.y = () => Math.random() * 10 - 5;
          fromVars.skewX = () => Math.random() * 20 - 10;
          toVars.x = 0;
          toVars.y = 0;
          toVars.skewX = 0;
          break;

        case 'wave':
          fromVars.y = distance;
          toVars.y = 0;
          toVars.stagger = {
            amount: stagger * children.length,
            ease: 'sine.inOut',
            from: 'start'
          };
          break;

        case 'rotate':
          fromVars.rotationY = rotation;
          fromVars.transformOrigin = 'center center';
          toVars.rotationY = 0;
          break;

        case 'scale':
          fromVars.scale = scale;
          fromVars.transformOrigin = 'center center';
          toVars.scale = 1;
          break;

        case 'slide':
          switch (direction) {
            case 'left':
              fromVars.x = -distance;
              break;
            case 'right':
              fromVars.x = distance;
              break;
            case 'up':
              fromVars.y = -distance;
              break;
            case 'down':
              fromVars.y = distance;
              break;
          }
          toVars.x = 0;
          toVars.y = 0;
          break;

        case 'elastic':
          fromVars.scale = scale;
          fromVars.y = distance;
          toVars.scale = 1;
          toVars.y = 0;
          break;
      }

      // Create the animation
      const animation = gsap.fromTo(children, fromVars, {
        ...toVars,
        scrollTrigger: trigger || start ? {
          trigger: trigger || element,
          start,
          end,
          scrub,
          once,
          invalidateOnRefresh: true,
          // Performance optimizations
          anticipatePin: 0,
          refreshPriority: batch ? -1 : 0,
          // Lazy loading for performance
          ...(lazy && { toggleActions: 'play none none none' })
        } : undefined
      });

      return animation;
    };

    return createSplitAnimation();

  }, { scope: elementRef, dependencies: [variant, mergedConfig, prefersReducedMotion] });

  // Render split text elements
  const textElements = splitText(children, variant);

  return (
    <Component
      ref={elementRef}
      className={cn('inline-block', className)}
      style={{
        ...style,
        opacity: prefersReducedMotion ? 1 : 0,
        willChange: prefersReducedMotion ? 'auto' : 'transform, opacity'
      }}
    >
      {textElements.map((element, index) => (
        <span
          key={index}
          className={cn(
            'inline-block',
            element.type === 'space' ? 'w-[0.25em]' : '',
            variant === 'typewriter' ? 'overflow-hidden whitespace-nowrap' : ''
          )}
          style={{
            opacity: prefersReducedMotion ? 1 : 0,
            ...(element.type === 'char' && { minWidth: element.content === ' ' ? '0.25em' : 'auto' })
          }}
        >
          {element.content}
        </span>
      ))}
    </Component>
  );
}

// Hook for programmatic split text animations
export function useSplitText(config: SplitTextConfig = {}) {
  const elementRef = useRef<HTMLElement>(null);

  const animate = (customConfig: Partial<SplitTextConfig> = {}) => {
    if (!elementRef.current) return;

    const finalConfig = { ...config, ...customConfig };
    const variant = finalConfig.variant || 'chars';
    
    // This would integrate with the main animation system
    console.log('Animating split text:', { variant, element: elementRef.current });
  };

  return { elementRef, animate };
}

// Preset configurations for common use cases
export const splitTextPresets = {
  heroTitle: {
    variant: 'chars' as SplitTextVariant,
    stagger: 0.03,
    duration: researchTimings.medium,
    easing: 'bounce' as keyof typeof researchEasings,
    start: 'top 90%'
  },
  
  sectionHeading: {
    variant: 'words' as SplitTextVariant,
    stagger: 0.1,
    duration: researchTimings.medium,
    easing: 'smooth' as keyof typeof researchEasings,
    start: 'top 85%'
  },
  
  musicTitle: {
    variant: 'chars-words' as SplitTextVariant,
    stagger: 0.02,
    duration: researchTimings.short,
    easing: 'elastic' as keyof typeof researchEasings,
    start: 'top 85%'
  },
  
  typewriterEffect: {
    variant: 'typewriter' as SplitTextVariant,
    stagger: 0.08,
    duration: 0.1,
    easing: 'natural' as keyof typeof researchEasings,
    start: 'top 85%'
  },
  
  glitchReveal: {
    variant: 'glitch' as SplitTextVariant,
    stagger: 0.02,
    duration: researchTimings.micro,
    easing: 'dramatic' as keyof typeof researchEasings,
    start: 'top 85%'
  },
  
  waveMotion: {
    variant: 'wave' as SplitTextVariant,
    stagger: 0.15,
    duration: researchTimings.extended,
    easing: 'gentle' as keyof typeof researchEasings,
    distance: 30,
    start: 'top 85%'
  }
} as const;

export default SplitText;