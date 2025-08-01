/**
 * useGSAPTimeline - Timeline management hook for complex sequential animations
 * Provides advanced timeline control with dynamic animation addition/removal
 */

'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import { gsap } from 'gsap';
import type {
  GSAPConfig,
  UseGSAPTimelineOptions,
  UseGSAPTimelineReturn,
  AnimationState,
} from '@/types/animation';

/**
 * Hook for managing GSAP timelines with dynamic content
 */
export function useGSAPTimeline(
  options: UseGSAPTimelineOptions = {}
): UseGSAPTimelineReturn {
  const {
    paused = false,
    delay = 0,
    onComplete,
    onUpdate,
    autoRemoveChildren = false,
  } = options;

  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const [progress, setProgress] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const animationRefs = useRef<Map<string, gsap.core.Tween>>(new Map());

  /**
   * Initialize timeline
   */
  const initializeTimeline = useCallback(() => {
    if (timelineRef.current) {
      timelineRef.current.kill();
    }

    timelineRef.current = gsap.timeline({
      paused,
      delay,
      onComplete: () => {
        setIsActive(false);
        setProgress(1);
        onComplete?.();
      },
      onUpdate: () => {
        if (timelineRef.current) {
          setProgress(timelineRef.current.progress());
          setIsActive(timelineRef.current.isActive());
        }
        onUpdate?.();
      },
    });

    return timelineRef.current;
  }, [paused, delay, onComplete, onUpdate]);

  /**
   * Add animation to timeline
   */
  const add = useCallback((config: GSAPConfig, position?: string | number) => {
    if (!timelineRef.current) {
      initializeTimeline();
    }

    const timeline = timelineRef.current!;
    const element = document.querySelector(config.selector);
    
    if (!element) {
      console.warn(`Element not found for selector: ${config.selector}`);
      return;
    }

    try {
      let tween: gsap.core.Tween;

      // Create tween based on configuration
      if (config.from && config.to) {
        tween = gsap.fromTo(element, config.from, {
          ...config.to,
          duration: config.timeline?.duration || 1,
          ease: config.timeline?.ease || 'power2.out',
        });
      } else if (config.to) {
        tween = gsap.to(element, {
          ...config.to,
          duration: config.timeline?.duration || 1,
          ease: config.timeline?.ease || 'power2.out',
        });
      } else if (config.from) {
        tween = gsap.from(element, {
          ...config.from,
          duration: config.timeline?.duration || 1,
          ease: config.timeline?.ease || 'power2.out',
        });
      } else {
        console.warn('No animation properties specified for config:', config.id);
        return;
      }

      // Add to timeline
      timeline.add(tween, position);
      
      // Store reference for cleanup
      animationRefs.current.set(config.id, tween);

      // Handle stagger if specified
      if (config.timeline?.stagger && config.children) {
        const children = element.querySelectorAll(config.children);
        if (children.length > 0) {
          let staggerTween: gsap.core.Tween;

          if (config.from && config.to) {
            staggerTween = gsap.fromTo(children, config.from, {
              ...config.to,
              duration: config.timeline.duration || 1,
              ease: config.timeline.ease || 'power2.out',
              stagger: config.timeline.stagger,
            });
          } else if (config.to) {
            staggerTween = gsap.to(children, {
              ...config.to,
              duration: config.timeline.duration || 1,
              ease: config.timeline.ease || 'power2.out',
              stagger: config.timeline.stagger,
            });
          } else {
            staggerTween = gsap.from(children, {
              ...config.from!,
              duration: config.timeline.duration || 1,
              ease: config.timeline.ease || 'power2.out',
              stagger: config.timeline.stagger,
            });
          }

          timeline.add(staggerTween, position);
          animationRefs.current.set(`${config.id}-stagger`, staggerTween);
        }
      }

    } catch (error) {
      console.error('Failed to add animation to timeline:', config.id, error);
    }
  }, [initializeTimeline]);

  /**
   * Remove animation from timeline
   */
  const remove = useCallback((animationId: string) => {
    const tween = animationRefs.current.get(animationId);
    if (tween && timelineRef.current) {
      timelineRef.current.remove(tween);
      tween.kill();
      animationRefs.current.delete(animationId);
    }
  }, []);

  /**
   * Play timeline
   */
  const play = useCallback(() => {
    if (timelineRef.current) {
      timelineRef.current.play();
      setIsActive(true);
    }
  }, []);

  /**
   * Pause timeline
   */
  const pause = useCallback(() => {
    if (timelineRef.current) {
      timelineRef.current.pause();
      setIsActive(false);
    }
  }, []);

  /**
   * Reverse timeline
   */
  const reverse = useCallback(() => {
    if (timelineRef.current) {
      timelineRef.current.reverse();
    }
  }, []);

  /**
   * Restart timeline
   */
  const restart = useCallback(() => {
    if (timelineRef.current) {
      timelineRef.current.restart();
      setIsActive(true);
      setProgress(0);
    }
  }, []);

  /**
   * Kill timeline
   */
  const kill = useCallback(() => {
    if (timelineRef.current) {
      timelineRef.current.kill();
      timelineRef.current = null;
    }
    animationRefs.current.clear();
    setIsActive(false);
    setProgress(0);
  }, []);

  /**
   * Clear all animations from timeline
   */
  const clear = useCallback(() => {
    if (timelineRef.current) {
      timelineRef.current.clear();
    }
    animationRefs.current.clear();
    setProgress(0);
  }, []);

  /**
   * Seek to specific time or progress
   */
  const seek = useCallback((position: number | string) => {
    if (timelineRef.current) {
      if (typeof position === 'number') {
        // Seek to progress (0-1)
        timelineRef.current.progress(position);
        setProgress(position);
      } else {
        // Seek to time or label
        timelineRef.current.seek(position);
        setProgress(timelineRef.current.progress());
      }
    }
  }, []);

  /**
   * Add label to timeline
   */
  const addLabel = useCallback((label: string, position?: string | number) => {
    if (timelineRef.current) {
      timelineRef.current.addLabel(label, position);
    }
  }, []);

  /**
   * Set timeline time scale
   */
  const timeScale = useCallback((value?: number) => {
    if (!timelineRef.current) return 1;

    if (value === undefined) {
      return timelineRef.current.timeScale();
    }

    timelineRef.current.timeScale(value);
    return value;
  }, []);

  /**
   * Get timeline duration
   */
  const duration = useCallback(() => {
    return timelineRef.current?.duration() || 0;
  }, []);

  /**
   * Initialize timeline on mount
   */
  useEffect(() => {
    initializeTimeline();

    return () => {
      kill();
    };
  }, [initializeTimeline, kill]);

  /**
   * Auto-remove completed children if enabled
   */
  useEffect(() => {
    if (!autoRemoveChildren || !timelineRef.current) return;

    const timeline = timelineRef.current;
    const originalOnComplete = timeline.eventCallback('onComplete');

    timeline.eventCallback('onComplete', () => {
      // Remove all tweens that have completed
      animationRefs.current.forEach((tween, id) => {
        if (tween.progress() >= 1) {
          timeline.remove(tween);
          tween.kill();
          animationRefs.current.delete(id);
        }
      });

      originalOnComplete?.();
    });

    return () => {
      timeline.eventCallback('onComplete', originalOnComplete);
    };
  }, [autoRemoveChildren]);

  return {
    timeline: timelineRef.current,
    add,
    remove,
    play,
    pause,
    reverse,
    restart,
    kill,
    clear,
    seek,
    addLabel,
    timeScale,
    duration,
    progress,
    isActive,
  };
}

/**
 * Hook for sequence animations with automatic timeline management
 */
export function useSequenceAnimation(
  configs: GSAPConfig[],
  options?: UseGSAPTimelineOptions & { 
    autoPlay?: boolean;
    gap?: number;
  }
) {
  const { autoPlay = true, gap = 0, ...timelineOptions } = options || {};
  const timeline = useGSAPTimeline(timelineOptions);

  /**
   * Build sequence automatically
   */
  useEffect(() => {
    if (configs.length === 0) return;

    // Clear existing timeline
    timeline.clear();

    // Add animations in sequence
    configs.forEach((config, index) => {
      const position = index === 0 ? 0 : `+=${gap}`;
      timeline.add(config, position);
    });

    // Auto-play if enabled
    if (autoPlay) {
      timeline.play();
    }
  }, [configs, gap, autoPlay, timeline]);

  return timeline;
}

/**
 * Hook for parallel animations with timeline synchronization
 */
export function useParallelAnimation(
  configs: GSAPConfig[],
  options?: UseGSAPTimelineOptions & { 
    autoPlay?: boolean;
  }
) {
  const { autoPlay = true, ...timelineOptions } = options || {};
  const timeline = useGSAPTimeline(timelineOptions);

  /**
   * Build parallel animations
   */
  useEffect(() => {
    if (configs.length === 0) return;

    // Clear existing timeline
    timeline.clear();

    // Add all animations at the same time
    configs.forEach((config) => {
      timeline.add(config, 0); // All start at position 0
    });

    // Auto-play if enabled
    if (autoPlay) {
      timeline.play();
    }
  }, [configs, autoPlay, timeline]);

  return timeline;
}

/**
 * Hook for complex timeline with custom positioning
 */
export function useComplexTimeline(
  animationDefinitions: Array<{
    config: GSAPConfig;
    position?: string | number;
    label?: string;
  }>,
  options?: UseGSAPTimelineOptions & { 
    autoPlay?: boolean;
  }
) {
  const { autoPlay = true, ...timelineOptions } = options || {};
  const timeline = useGSAPTimeline(timelineOptions);

  /**
   * Build complex timeline
   */
  useEffect(() => {
    if (animationDefinitions.length === 0) return;

    // Clear existing timeline
    timeline.clear();

    // Add animations with custom positioning and labels
    animationDefinitions.forEach(({ config, position, label }) => {
      if (label) {
        timeline.addLabel(label, position);
        timeline.add(config, label);
      } else {
        timeline.add(config, position);
      }
    });

    // Auto-play if enabled
    if (autoPlay) {
      timeline.play();
    }
  }, [animationDefinitions, autoPlay, timeline]);

  return timeline;
}

export default useGSAPTimeline;