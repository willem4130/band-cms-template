'use client';

import { useState, useCallback, useEffect } from 'react';
import { UseAuroraReturn, AuroraConfig, NEON_VOLTAGE_DEFAULTS } from '@/types/effects';
import { useEffectsConfig } from '@/lib/effects/effects-config';

/**
 * Aurora Effect Hook
 * 
 * Provides state management and configuration for Aurora background effects
 * Handles performance optimization and dynamic configuration updates
 */
export function useAurora(initialConfig?: Partial<AuroraConfig>): UseAuroraReturn {
  const { config, updateConfig: updateGlobalConfig } = useEffectsConfig();
  
  // Local aurora configuration state
  const [localConfig, setLocalConfig] = useState<AuroraConfig>({
    ...NEON_VOLTAGE_DEFAULTS.aurora,
    ...config.aurora,
    ...initialConfig
  });

  const [isActive, setIsActive] = useState(localConfig.enabled);

  // Update local config when global config changes
  useEffect(() => {
    setLocalConfig(prev => ({
      ...prev,
      ...config.aurora,
      ...initialConfig
    }));
  }, [config.aurora, initialConfig]);

  // Update configuration
  const updateConfig = useCallback((newConfig: Partial<AuroraConfig>) => {
    setLocalConfig(prev => {
      const updated = { ...prev, ...newConfig };
      
      // Update global config as well
      updateGlobalConfig({
        aurora: updated
      });
      
      return updated;
    });
  }, [updateGlobalConfig]);

  // Toggle aurora on/off
  const toggle = useCallback(() => {
    const newState = !isActive;
    setIsActive(newState);
    updateConfig({ enabled: newState });
  }, [isActive, updateConfig]);

  // Auto-disable on performance issues
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && localConfig.enabled) {
        // Pause animations when tab is not visible
        setIsActive(false);
      } else if (!document.hidden && localConfig.enabled) {
        // Resume when tab becomes visible
        setIsActive(true);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [localConfig.enabled]);

  // Performance-based intensity adjustment
  useEffect(() => {
    let performanceTimer: NodeJS.Timeout;
    
    if (isActive) {
      performanceTimer = setInterval(() => {
        // Simple FPS detection
        const start = performance.now();
        requestAnimationFrame(() => {
          const frameTime = performance.now() - start;
          const fps = 1000 / frameTime;
          
          // Reduce intensity if FPS is low
          if (fps < 30 && localConfig.intensity === 'high') {
            updateConfig({ intensity: 'medium' });
          } else if (fps < 20 && localConfig.intensity === 'medium') {
            updateConfig({ intensity: 'low' });
          }
        });
      }, 5000); // Check every 5 seconds
    }

    return () => {
      if (performanceTimer) clearInterval(performanceTimer);
    };
  }, [isActive, localConfig.intensity, updateConfig]);

  return {
    config: localConfig,
    updateConfig,
    isActive,
    toggle
  };
}