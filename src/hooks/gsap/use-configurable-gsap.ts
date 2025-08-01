/**
 * useConfigurableGSAP - Main React hook for configurable GSAP animations
 * Provides component-level animation management with JSON configuration support
 */

'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import { getConfigurableGSAP } from '@/lib/gsap/configurable-gsap';
import type {
  GSAPConfig,
  UseConfigurableGSAPOptions,
  UseConfigurableGSAPReturn,
  AnimationBinding,
  AnimationState,
} from '@/types/animation';

/**
 * Main hook for configurable GSAP animations
 */
export function useConfigurableGSAP(
  options: UseConfigurableGSAPOptions
): UseConfigurableGSAPReturn {
  const {
    config,
    dependencies = [],
    enabled = true,
    autoPlay = true,
    debug = false,
  } = options;

  const bindingsRef = useRef<Map<string, AnimationBinding>>(new Map());
  const gsapInstanceRef = useRef(getConfigurableGSAP());
  const [isActive, setIsActive] = useState(false);
  const [progress, setProgress] = useState(0);

  // Convert single config to array for uniform handling
  const configs = Array.isArray(config) ? config : [config];

  /**
   * Create animations from configurations
   */
  const createAnimations = useCallback(() => {
    if (!enabled || typeof window === 'undefined') return;

    // Clear existing animations
    bindingsRef.current.forEach((binding, id) => {
      binding.cleanup?.();
      bindingsRef.current.delete(id);
    });

    // Create new animations
    configs.forEach((cfg) => {
      try {
        const binding = gsapInstanceRef.current.create(cfg);
        if (binding) {
          bindingsRef.current.set(cfg.id, binding);
          
          if (debug) {
            console.log('Created animation:', cfg.id, binding);
          }
        }
      } catch (error) {
        console.error('Failed to create animation:', cfg.id, error);
      }
    });

    // Auto-play if enabled
    if (autoPlay) {
      play();
    }
  }, [configs, enabled, autoPlay, debug]);

  /**
   * Play all animations
   */
  const play = useCallback(() => {
    bindingsRef.current.forEach((binding, id) => {
      gsapInstanceRef.current.play(id);
    });
    setIsActive(true);
  }, []);

  /**
   * Pause all animations
   */
  const pause = useCallback(() => {
    bindingsRef.current.forEach((binding, id) => {
      gsapInstanceRef.current.pause(id);
    });
    setIsActive(false);
  }, []);

  /**
   * Reverse all animations
   */
  const reverse = useCallback(() => {
    bindingsRef.current.forEach((binding) => {
      if (binding.timeline) {
        binding.timeline.reverse();
      } else if (binding.tween) {
        binding.tween.reverse();
      }
    });
  }, []);

  /**
   * Restart all animations
   */
  const restart = useCallback(() => {
    bindingsRef.current.forEach((binding) => {
      if (binding.timeline) {
        binding.timeline.restart();
      } else if (binding.tween) {
        binding.tween.restart();
      }
    });
    setIsActive(true);
  }, []);

  /**
   * Kill all animations
   */
  const kill = useCallback(() => {
    bindingsRef.current.forEach((binding, id) => {
      gsapInstanceRef.current.kill(id);
    });
    bindingsRef.current.clear();
    setIsActive(false);
    setProgress(0);
  }, []);

  /**
   * Update time scale for all animations
   */
  const timeScale = useCallback((value?: number) => {
    if (value === undefined) {
      // Return current time scale of first animation
      const firstBinding = bindingsRef.current.values().next().value;
      if (firstBinding?.timeline) {
        return firstBinding.timeline.timeScale();
      } else if (firstBinding?.tween) {
        return firstBinding.tween.timeScale();
      }
      return 1;
    }

    // Set time scale for all animations
    bindingsRef.current.forEach((binding) => {
      if (binding.timeline) {
        binding.timeline.timeScale(value);
      } else if (binding.tween) {
        binding.tween.timeScale(value);
      }
    });
  }, []);

  /**
   * Update animation configuration
   */
  const updateConfig = useCallback((newConfig: Partial<GSAPConfig>) => {
    configs.forEach((cfg) => {
      const updatedConfig = { ...cfg, ...newConfig };
      gsapInstanceRef.current.updateConfig(cfg.id, updatedConfig);
    });
  }, [configs]);

  /**
   * Update progress state
   */
  const updateProgress = useCallback(() => {
    if (bindingsRef.current.size === 0) {
      setProgress(0);
      return;
    }

    let totalProgress = 0;
    let activeCount = 0;

    bindingsRef.current.forEach((binding, id) => {
      const animProgress = gsapInstanceRef.current.getProgress(id);
      totalProgress += animProgress;
      
      if (gsapInstanceRef.current.getState(id) === 'running') {
        activeCount++;
      }
    });

    setProgress(totalProgress / bindingsRef.current.size);
    setIsActive(activeCount > 0);
  }, []);

  /**
   * Setup progress monitoring
   */
  useEffect(() => {
    if (!enabled || bindingsRef.current.size === 0) return;

    const interval = setInterval(updateProgress, 100);
    return () => clearInterval(interval);
  }, [enabled, updateProgress]);

  /**
   * Create animations when dependencies change
   */
  useEffect(() => {
    createAnimations();

    return () => {
      // Cleanup on unmount
      bindingsRef.current.forEach((binding) => {
        binding.cleanup?.();
      });
      bindingsRef.current.clear();
    };
  }, [createAnimations, ...dependencies]);

  /**
   * Handle window resize for responsive animations
   */
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    const handleResize = () => {
      // Refresh ScrollTriggers and responsive configurations
      gsapInstanceRef.current.refreshScrollTriggers();
      
      // Recreate animations if they have responsive configs
      const hasResponsive = configs.some(cfg => cfg.responsive);
      if (hasResponsive) {
        createAnimations();
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [enabled, configs, createAnimations]);

  /**
   * Handle visibility change for performance optimization
   */
  useEffect(() => {
    if (!enabled || typeof document === 'undefined') return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        pause();
      } else if (autoPlay) {
        play();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [enabled, autoPlay, pause, play]);

  return {
    play,
    pause,
    reverse,
    restart,
    kill,
    isActive,
    progress,
    timeScale,
    updateConfig,
  };
}

/**
 * Hook for single animation with element reference
 */
export function useAnimationRef<T extends HTMLElement = HTMLElement>(
  config: GSAPConfig,
  options?: Omit<UseConfigurableGSAPOptions, 'config'>
) {
  const elementRef = useRef<T>(null);
  const [elementConfig, setElementConfig] = useState<GSAPConfig | null>(null);

  // Update config with element reference when element is available
  useEffect(() => {
    if (elementRef.current) {
      setElementConfig({
        ...config,
        selector: '', // Override selector since we have direct element reference
      });
    }
  }, [config]);

  const animation = useConfigurableGSAP({
    config: elementConfig || config,
    ...options,
    enabled: !!elementRef.current && (options?.enabled ?? true),
  });

  // Override create function to use element reference
  useEffect(() => {
    if (elementRef.current && elementConfig) {
      const gsapInstance = getConfigurableGSAP();
      gsapInstance.create(elementConfig, elementRef.current);
    }
  }, [elementRef.current, elementConfig]);

  return {
    ref: elementRef,
    ...animation,
  };
}

/**
 * Hook for multiple animations with automatic stagger
 */
export function useStaggeredAnimation(
  baseConfig: Omit<GSAPConfig, 'id'>,
  elements: (HTMLElement | null)[],
  staggerDelay: number = 0.1,
  options?: Omit<UseConfigurableGSAPOptions, 'config'>
) {
  const configs = elements
    .filter((el): el is HTMLElement => el !== null)
    .map((element, index) => ({
      ...baseConfig,
      id: `${baseConfig.name}-${index}`,
      selector: '', // Will use element reference directly
      timeline: {
        ...baseConfig.timeline,
        delay: (baseConfig.timeline?.delay || 0) + (index * staggerDelay),
      },
    }));

  const animation = useConfigurableGSAP({
    config: configs,
    ...options,
  });

  // Create animations with element references
  useEffect(() => {
    const gsapInstance = getConfigurableGSAP();
    
    elements.forEach((element, index) => {
      if (element && configs[index]) {
        gsapInstance.create(configs[index], element);
      }
    });
  }, [elements, configs]);

  return animation;
}

/**
 * Hook for scroll-triggered animations
 */
export function useScrollAnimation(
  config: GSAPConfig & { scrollTrigger: NonNullable<GSAPConfig['scrollTrigger']> },
  options?: Omit<UseConfigurableGSAPOptions, 'config'>
) {
  return useConfigurableGSAP({
    config: {
      ...config,
      trigger: { type: 'scroll' },
    },
    ...options,
  });
}

/**
 * Hook for hover animations
 */
export function useHoverAnimation<T extends HTMLElement = HTMLElement>(
  enterConfig: GSAPConfig,
  leaveConfig?: GSAPConfig,
  options?: Omit<UseConfigurableGSAPOptions, 'config'>
) {
  const elementRef = useRef<T>(null);
  const gsapInstanceRef = useRef(getConfigurableGSAP());
  
  const enterAnimation = useConfigurableGSAP({
    config: enterConfig,
    autoPlay: false,
    ...options,
  });

  const leaveAnimation = useConfigurableGSAP({
    config: leaveConfig || {
      ...enterConfig,
      id: `${enterConfig.id}-leave`,
      to: enterConfig.from || {},
      from: enterConfig.to,
    },
    autoPlay: false,
    ...options,
  });

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const handleMouseEnter = () => {
      leaveAnimation.kill();
      enterAnimation.play();
    };

    const handleMouseLeave = () => {
      enterAnimation.kill();
      leaveAnimation.play();
    };

    element.addEventListener('mouseenter', handleMouseEnter);
    element.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      element.removeEventListener('mouseenter', handleMouseEnter);
      element.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [enterAnimation, leaveAnimation]);

  return {
    ref: elementRef,
    enter: enterAnimation,
    leave: leaveAnimation,
  };
}

export default useConfigurableGSAP;