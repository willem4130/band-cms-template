/**
 * Preview Mode Hook
 * Manages real-time preview functionality for admin interface
 */

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { GSAPConfig } from '@/types/animation';
import { EffectsConfig } from '@/types/effects';
import { getPreviewSystem, PreviewOptions } from '@/lib/admin/preview-system';
import { useAdminConfig } from './use-admin-config';

export interface PreviewState {
  isActive: boolean;
  currentPreview: string | null;
  previewType: 'animation' | 'effect' | null;
  isLoading: boolean;
  error: string | null;
  duration: number;
  loop: boolean;
}

export interface PreviewQueueItem {
  id: string;
  type: 'animation' | 'effect';
  config: GSAPConfig | Partial<EffectsConfig>;
  targetSelector: string;
  options: PreviewOptions;
  timestamp: number;
}

/**
 * Hook for managing preview mode functionality
 */
export function usePreviewMode() {
  const { previewMode, config: adminConfig } = useAdminConfig();
  const [previewState, setPreviewState] = useState<PreviewState>({
    isActive: false,
    currentPreview: null,
    previewType: null,
    isLoading: false,
    error: null,
    duration: 2000,
    loop: false
  });

  const [previewQueue, setPreviewQueue] = useState<PreviewQueueItem[]>([]);
  const previewSystemRef = useRef(getPreviewSystem());
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize preview system
  useEffect(() => {
    if (typeof window !== 'undefined') {
      previewSystemRef.current.initialize();
    }

    return () => {
      previewSystemRef.current.cleanup();
    };
  }, []);

  // Auto-stop previews when preview mode is disabled
  useEffect(() => {
    if (!previewMode && previewState.isActive) {
      stopPreview();
    }
  }, [previewMode]);

  // Process preview queue
  useEffect(() => {
    if (previewQueue.length === 0 || previewState.isLoading) return;

    const nextPreview = previewQueue[0];
    setPreviewQueue(prev => prev.slice(1));

    if (previewMode && adminConfig.performance.enableRealTimePreview) {
      executePreview(nextPreview);
    }
  }, [previewQueue, previewState.isLoading, previewMode, adminConfig.performance.enableRealTimePreview]);

  /**
   * Execute a preview item
   */
  const executePreview = useCallback(async (item: PreviewQueueItem) => {
    if (!previewMode) return;

    setPreviewState(prev => ({
      ...prev,
      isLoading: true,
      error: null,
      currentPreview: item.id,
      previewType: item.type
    }));

    try {
      const previewSystem = previewSystemRef.current;

      if (item.type === 'animation') {
        await previewSystem.previewAnimation(
          item.config as GSAPConfig,
          item.targetSelector,
          item.options
        );
      } else if (item.type === 'effect') {
        // Extract effect type from config
        const effectConfig = item.config as Partial<EffectsConfig>;
        const effectType = Object.keys(effectConfig)[0] as keyof EffectsConfig;
        
        if (effectType && effectConfig[effectType]) {
          await previewSystem.previewEffect(
            effectType,
            effectConfig[effectType],
            item.targetSelector,
            item.options.duration || 3000
          );
        }
      }

      setPreviewState(prev => ({
        ...prev,
        isActive: true,
        isLoading: false
      }));

      // Auto-stop after duration if not looping
      if (!item.options.loop) {
        timeoutRef.current = setTimeout(() => {
          stopPreview();
        }, item.options.duration || 2000);
      }

    } catch (error) {
      setPreviewState(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Preview failed',
        isActive: false
      }));
    }
  }, [previewMode]);

  /**
   * Preview animation configuration
   */
  const previewAnimation = useCallback((
    config: GSAPConfig,
    targetSelector: string = '.animated-element',
    options: Partial<PreviewOptions> = {}
  ) => {
    if (!previewMode || !adminConfig.performance.enableRealTimePreview) return;

    // Check preview limits
    const activeCount = previewSystemRef.current.getActivePreviewCount();
    if (activeCount >= adminConfig.performance.maxPreviewAnimations) {
      console.warn('Maximum preview animations reached');
      return;
    }

    const previewItem: PreviewQueueItem = {
      id: `anim-${config.id}-${Date.now()}`,
      type: 'animation',
      config,
      targetSelector,
      options: {
        duration: previewState.duration,
        loop: previewState.loop,
        isolatePreview: true,
        resetOnComplete: true,
        ...options
      },
      timestamp: Date.now()
    };

    // Clear existing debounce
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    // Debounce rapid changes
    debounceRef.current = setTimeout(() => {
      setPreviewQueue(prev => [...prev, previewItem]);
    }, adminConfig.ui.previewDelay);
  }, [previewMode, adminConfig, previewState.duration, previewState.loop]);

  /**
   * Preview effect configuration
   */
  const previewEffect = useCallback((
    effectType: keyof EffectsConfig,
    effectConfig: any,
    targetSelector: string = '.effect-target',
    options: Partial<PreviewOptions> = {}
  ) => {
    if (!previewMode || !adminConfig.performance.enableRealTimePreview) return;

    const previewItem: PreviewQueueItem = {
      id: `effect-${effectType}-${Date.now()}`,
      type: 'effect',
      config: { [effectType]: effectConfig },
      targetSelector,
      options: {
        duration: previewState.duration,
        loop: previewState.loop,
        ...options
      },
      timestamp: Date.now()
    };

    // Clear existing debounce
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    // Debounce rapid changes
    debounceRef.current = setTimeout(() => {
      setPreviewQueue(prev => [...prev, previewItem]);
    }, adminConfig.ui.previewDelay);
  }, [previewMode, adminConfig, previewState.duration, previewState.loop]);

  /**
   * Preview animation property change
   */
  const previewAnimationProperty = useCallback((
    animationId: string,
    property: string,
    value: any,
    baseConfig: GSAPConfig
  ) => {
    if (!previewMode) return;

    // Create updated config with the changed property
    const updatedConfig = { ...baseConfig };
    
    // Handle nested property updates
    if (property.includes('.')) {
      const [parent, child] = property.split('.');
      if (parent === 'timeline') {
        updatedConfig.timeline = { ...updatedConfig.timeline, [child]: value };
      } else if (parent === 'to') {
        updatedConfig.to = { ...updatedConfig.to, [child]: value };
      } else if (parent === 'from') {
        updatedConfig.from = { ...updatedConfig.from, [child]: value };
      }
    } else {
      (updatedConfig as any)[property] = value;
    }

    previewAnimation(updatedConfig, baseConfig.selector);
  }, [previewMode, previewAnimation]);

  /**
   * Preview effect property change
   */
  const previewEffectProperty = useCallback((
    effectType: keyof EffectsConfig,
    property: string,
    value: any,
    baseConfig: any
  ) => {
    if (!previewMode) return;

    const updatedConfig = { ...baseConfig, [property]: value };
    previewEffect(effectType, updatedConfig);
  }, [previewMode, previewEffect]);

  /**
   * Stop current preview
   */
  const stopPreview = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }

    previewSystemRef.current.stopAllPreviews();
    
    setPreviewState(prev => ({
      ...prev,
      isActive: false,
      currentPreview: null,
      previewType: null,
      error: null
    }));

    // Clear queue
    setPreviewQueue([]);
  }, []);

  /**
   * Set preview duration
   */
  const setPreviewDuration = useCallback((duration: number) => {
    setPreviewState(prev => ({ ...prev, duration }));
  }, []);

  /**
   * Set preview loop mode
   */
  const setPreviewLoop = useCallback((loop: boolean) => {
    setPreviewState(prev => ({ ...prev, loop }));
  }, []);

  /**
   * Clear preview queue
   */
  const clearPreviewQueue = useCallback(() => {
    setPreviewQueue([]);
  }, []);

  /**
   * Get preview system status
   */
  const getPreviewSystemStatus = useCallback(() => {
    return previewSystemRef.current.getStatus();
  }, []);

  /**
   * Preview multiple animations in sequence
   */
  const previewSequence = useCallback((
    animations: Array<{
      config: GSAPConfig;
      targetSelector?: string;
      delay?: number;
    }>
  ) => {
    if (!previewMode) return;

    animations.forEach((anim, index) => {
      setTimeout(() => {
        previewAnimation(anim.config, anim.targetSelector, {
          duration: previewState.duration,
          resetOnComplete: index === animations.length - 1
        });
      }, (anim.delay || 0) + index * 500);
    });
  }, [previewMode, previewAnimation, previewState.duration]);

  /**
   * Batch preview multiple effects
   */
  const previewEffectsBatch = useCallback((
    effects: Array<{
      type: keyof EffectsConfig;
      config: any;
      targetSelector?: string;
    }>
  ) => {
    if (!previewMode) return;

    effects.forEach((effect, index) => {
      setTimeout(() => {
        previewEffect(effect.type, effect.config, effect.targetSelector);
      }, index * 200);
    });
  }, [previewMode, previewEffect]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      previewSystemRef.current.cleanup();
    };
  }, []);

  return {
    // State
    previewState,
    previewQueue,
    previewSystemStatus: getPreviewSystemStatus(),
    isPreviewEnabled: previewMode && adminConfig.performance.enableRealTimePreview,

    // Actions
    previewAnimation,
    previewEffect,
    previewAnimationProperty,
    previewEffectProperty,
    previewSequence,
    previewEffectsBatch,
    stopPreview,
    setPreviewDuration,
    setPreviewLoop,
    clearPreviewQueue,

    // Utilities
    getPreviewSystemStatus
  };
}

/**
 * Simplified hook for basic preview functionality
 */
export function useBasicPreview() {
  const {
    previewState,
    previewAnimation,
    previewEffect,
    stopPreview,
    isPreviewEnabled
  } = usePreviewMode();

  return {
    isActive: previewState.isActive,
    isLoading: previewState.isLoading,
    error: previewState.error,
    isEnabled: isPreviewEnabled,
    previewAnimation,
    previewEffect,
    stopPreview
  };
}

/**
 * Hook for preview controls
 */
export function usePreviewControls() {
  const {
    previewState,
    setPreviewDuration,
    setPreviewLoop,
    stopPreview,
    clearPreviewQueue
  } = usePreviewMode();

  return {
    duration: previewState.duration,
    loop: previewState.loop,
    isActive: previewState.isActive,
    setDuration: setPreviewDuration,
    setLoop: setPreviewLoop,
    stop: stopPreview,
    clearQueue: clearPreviewQueue
  };
}

export default usePreviewMode;