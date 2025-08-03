/**
 * useScrollTrigger - Scroll-based animation hook with advanced trigger configuration
 * Provides scroll-triggered animations with performance optimization and responsive support
 */

'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type {
  GSAPConfig,
  ScrollTriggerConfig,
  UseScrollTriggerOptions,
  UseScrollTriggerReturn,
} from '@/types/animation';

// Register ScrollTrigger plugin
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * Hook for scroll-triggered animations
 */
export function useScrollTrigger(
  options: UseScrollTriggerOptions
): UseScrollTriggerReturn {
  const {
    config,
    animation,
    dependencies = [],
    enabled = true,
  } = options;

  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const animationRef = useRef<gsap.core.Timeline | gsap.core.Tween | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [progress, setProgress] = useState(0);

  /**
   * Create scroll trigger animation
   */
  const createScrollTrigger = useCallback(() => {
    if (!enabled || typeof window === 'undefined') return;

    // Kill existing scroll trigger
    if (scrollTriggerRef.current) {
      scrollTriggerRef.current.kill();
      scrollTriggerRef.current = null;
    }

    // Kill existing animation
    if (animationRef.current) {
      animationRef.current.kill();
      animationRef.current = null;
    }

    try {
      // Find trigger element
      const triggerElement = config.trigger 
        ? document.querySelector(config.trigger)
        : document.body;

      if (!triggerElement) {
        console.warn('ScrollTrigger trigger element not found:', config.trigger);
        return;
      }

      // Create animation if provided
      if (animation) {
        const targetElement = document.querySelector(animation.selector);
        if (!targetElement) {
          console.warn('Animation target element not found:', animation.selector);
          return;
        }

        // Create GSAP animation
        if (animation.from && animation.to) {
          animationRef.current = gsap.fromTo(targetElement, animation.from, {
            ...animation.to,
            duration: animation.timeline?.duration || 1,
            ease: animation.timeline?.ease || 'power2.out',
            paused: true, // Let ScrollTrigger control playback
          });
        } else if (animation.to) {
          animationRef.current = gsap.to(targetElement, {
            ...animation.to,
            duration: animation.timeline?.duration || 1,
            ease: animation.timeline?.ease || 'power2.out',
            paused: true,
          });
        } else if (animation.from) {
          animationRef.current = gsap.from(targetElement, {
            ...animation.from,
            duration: animation.timeline?.duration || 1,
            ease: animation.timeline?.ease || 'power2.out',
            paused: true,
          });
        }
      }

      // Create ScrollTrigger
      scrollTriggerRef.current = ScrollTrigger.create({
        trigger: triggerElement,
        start: config.start || 'top 80%',
        end: config.end || 'bottom 20%',
        scrub: config.scrub || false,
        pin: config.pin || false,
        pinSpacing: config.pinSpacing !== false,
        snap: config.snap === true ? "labels" : config.snap === false ? undefined : config.snap,
        markers: config.markers || false,
        toggleActions: config.toggleActions || 'play none none none',
        refreshPriority: config.refreshPriority || 0,
        invalidateOnRefresh: config.invalidateOnRefresh || false,
        animation: animationRef.current || undefined,
        
        // Event callbacks
        onEnter: () => {
          setIsActive(true);
          if (config.onEnter) {
            const fn = new Function('return ' + config.onEnter)();
            if (typeof fn === 'function') fn();
          }
        },
        
        onLeave: () => {
          setIsActive(false);
          if (config.onLeave) {
            const fn = new Function('return ' + config.onLeave)();
            if (typeof fn === 'function') fn();
          }
        },
        
        onEnterBack: () => {
          setIsActive(true);
          if (config.onEnterBack) {
            const fn = new Function('return ' + config.onEnterBack)();
            if (typeof fn === 'function') fn();
          }
        },
        
        onLeaveBack: () => {
          setIsActive(false);
          if (config.onLeaveBack) {
            const fn = new Function('return ' + config.onLeaveBack)();
            if (typeof fn === 'function') fn();
          }
        },
        
        onToggle: (self) => {
          setIsActive(self.isActive);
          if (config.onToggle) {
            const fn = new Function('self', 'return ' + config.onToggle)(self);
            if (typeof fn === 'function') fn(self);
          }
        },
        
        onUpdate: (self) => {
          setProgress(self.progress);
          if (config.onUpdate) {
            const fn = new Function('self', 'return ' + config.onUpdate)(self);
            if (typeof fn === 'function') fn(self);
          }
        },
      });

    } catch (error) {
      console.error('Failed to create ScrollTrigger:', error);
    }
  }, [config, animation, enabled]);

  /**
   * Refresh scroll trigger
   */
  const refresh = useCallback(() => {
    if (scrollTriggerRef.current) {
      scrollTriggerRef.current.refresh();
    } else {
      ScrollTrigger.refresh();
    }
  }, []);

  /**
   * Kill scroll trigger
   */
  const kill = useCallback(() => {
    if (scrollTriggerRef.current) {
      scrollTriggerRef.current.kill();
      scrollTriggerRef.current = null;
    }
    
    if (animationRef.current) {
      animationRef.current.kill();
      animationRef.current = null;
    }
    
    setIsActive(false);
    setProgress(0);
  }, []);

  /**
   * Create scroll trigger when dependencies change
   */
  useEffect(() => {
    createScrollTrigger();

    return () => {
      kill();
    };
  }, [createScrollTrigger, kill, ...dependencies]);

  /**
   * Handle window resize
   */
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    const handleResize = () => {
      refresh();
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [enabled, refresh]);

  /**
   * Handle route changes (for SPA navigation)
   */
  useEffect(() => {
    if (!enabled) return;

    // Refresh ScrollTriggers after route changes
    const timeoutId = setTimeout(() => {
      refresh();
    }, 100);

    return () => clearTimeout(timeoutId);
  }, [enabled, refresh]);

  return {
    scrollTrigger: scrollTriggerRef.current,
    refresh,
    kill,
    isActive,
    progress,
  };
}

/**
 * Hook for batch scroll triggers
 */
export function useBatchScrollTrigger(
  triggers: Array<{
    config: ScrollTriggerConfig;
    animation?: GSAPConfig;
    id?: string;
  }>,
  options?: {
    enabled?: boolean;
    dependencies?: any[];
  }
) {
  const { enabled = true, dependencies = [] } = options || {};
  const triggersRef = useRef<Map<string, ScrollTrigger>>(new Map());
  const [activeCount, setActiveCount] = useState(0);

  /**
   * Create batch scroll triggers
   */
  const createTriggers = useCallback(() => {
    if (!enabled || typeof window === 'undefined') return;

    // Kill existing triggers
    triggersRef.current.forEach((trigger) => {
      trigger.kill();
    });
    triggersRef.current.clear();

    // Create new triggers
    triggers.forEach((triggerDef, index) => {
      const id = triggerDef.id || `trigger-${index}`;
      
      try {
        const triggerElement = triggerDef.config.trigger 
          ? document.querySelector(triggerDef.config.trigger)
          : document.body;

        if (!triggerElement) {
          console.warn('ScrollTrigger element not found:', triggerDef.config.trigger);
          return;
        }

        let animation: gsap.core.Timeline | gsap.core.Tween | undefined;

        // Create animation if provided
        if (triggerDef.animation) {
          const targetElement = document.querySelector(triggerDef.animation.selector);
          if (targetElement) {
            if (triggerDef.animation.from && triggerDef.animation.to) {
              animation = gsap.fromTo(targetElement, triggerDef.animation.from, {
                ...triggerDef.animation.to,
                duration: triggerDef.animation.timeline?.duration || 1,
                ease: triggerDef.animation.timeline?.ease || 'power2.out',
                paused: true,
              });
            } else if (triggerDef.animation.to) {
              animation = gsap.to(targetElement, {
                ...triggerDef.animation.to,
                duration: triggerDef.animation.timeline?.duration || 1,
                ease: triggerDef.animation.timeline?.ease || 'power2.out',
                paused: true,
              });
            }
          }
        }

        const { onEnter, onLeave, onEnterBack, onLeaveBack, onToggle, onUpdate, snap, ...cleanConfig } = triggerDef.config;
        
        const scrollTrigger = ScrollTrigger.create({
          ...cleanConfig,
          trigger: triggerElement,
          animation,
          snap: snap === true ? "labels" : snap === false ? undefined : snap,
          onToggle: (self) => {
            setActiveCount(prev => {
              const newCount = self.isActive ? prev + 1 : Math.max(0, prev - 1);
              return newCount;
            });
          },
        });

        triggersRef.current.set(id, scrollTrigger);

      } catch (error) {
        console.error(`Failed to create ScrollTrigger ${id}:`, error);
      }
    });
  }, [triggers, enabled]);

  /**
   * Refresh all triggers
   */
  const refreshAll = useCallback(() => {
    ScrollTrigger.refresh();
  }, []);

  /**
   * Kill all triggers
   */
  const killAll = useCallback(() => {
    triggersRef.current.forEach((trigger) => {
      trigger.kill();
    });
    triggersRef.current.clear();
    setActiveCount(0);
  }, []);

  /**
   * Get specific trigger by ID
   */
  const getTrigger = useCallback((id: string) => {
    return triggersRef.current.get(id) || null;
  }, []);

  /**
   * Create triggers when dependencies change
   */
  useEffect(() => {
    createTriggers();

    return () => {
      killAll();
    };
  }, [createTriggers, killAll, ...dependencies]);

  return {
    triggers: triggersRef.current,
    activeCount,
    refreshAll,
    killAll,
    getTrigger,
  };
}

/**
 * Hook for parallax effects
 */
export function useParallax(
  selector: string,
  speed: number = 0.5,
  options?: {
    enabled?: boolean;
    start?: string;
    end?: string;
    scrub?: boolean | number;
  }
) {
  const {
    enabled = true,
    start = 'top bottom',
    end = 'bottom top',
    scrub = 1,
  } = options || {};

  return useScrollTrigger({
    config: {
      trigger: selector,
      start,
      end,
      scrub,
    },
    animation: {
      id: `parallax-${selector}`,
      name: 'Parallax Effect',
      selector,
      trigger: { type: 'scroll' as const },
      to: {
        yPercent: -50 * speed,
      },
    },
    enabled,
  });
}

/**
 * Hook for reveal animations on scroll
 */
export function useRevealOnScroll(
  selector: string,
  direction: 'up' | 'down' | 'left' | 'right' = 'up',
  options?: {
    enabled?: boolean;
    distance?: number;
    duration?: number;
    start?: string;
    once?: boolean;
  }
) {
  const {
    enabled = true,
    distance = 50,
    duration = 0.8,
    start = 'top 80%',
    once = true,
  } = options || {};

  const directionMap = {
    up: { y: distance },
    down: { y: -distance },
    left: { x: distance },
    right: { x: -distance },
  };

  return useScrollTrigger({
    config: {
      trigger: selector,
      start,
      toggleActions: once ? 'play none none none' : 'play none none reverse',
    },
    animation: {
      id: `reveal-${selector}`,
      name: `Reveal ${direction}`,
      selector,
      trigger: { type: 'scroll' as const },
      from: {
        opacity: 0,
        ...directionMap[direction],
      },
      to: {
        opacity: 1,
        x: 0,
        y: 0,
      },
      timeline: {
        duration,
        ease: 'power2.out',
      },
    },
    enabled,
  });
}

/**
 * Hook for pinned sections
 */
export function usePinnedSection(
  selector: string,
  options?: {
    enabled?: boolean;
    start?: string;
    end?: string;
    pinSpacing?: boolean;
  }
) {
  const {
    enabled = true,
    start = 'top top',
    end = '+=100%',
    pinSpacing = true,
  } = options || {};

  return useScrollTrigger({
    config: {
      trigger: selector,
      start,
      end,
      pin: true,
      pinSpacing,
    },
    enabled,
  });
}

export default useScrollTrigger;