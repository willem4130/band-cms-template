/**
 * useResponsiveAnimation - Device-specific animation configuration hook
 * Automatically adjusts animations based on viewport size and device capabilities
 */

'use client';

import { useEffect, useCallback, useState } from 'react';
import { useConfigurableGSAP } from './use-configurable-gsap';
import type {
  GSAPConfig,
  ResponsiveConfig,
  UseResponsiveAnimationOptions,
  UseResponsiveAnimationReturn,
} from '@/types/animation';
import { DEFAULT_BREAKPOINTS } from '@/types/animation';

/**
 * Hook for responsive animations that adapt to viewport size
 */
export function useResponsiveAnimation(
  options: UseResponsiveAnimationOptions
): UseResponsiveAnimationReturn {
  const {
    configs,
    baseConfig,
    breakpoints = DEFAULT_BREAKPOINTS,
  } = options;

  const [currentBreakpoint, setCurrentBreakpoint] = useState<'mobile' | 'tablet' | 'desktop'>('desktop');
  const [activeConfig, setActiveConfig] = useState<GSAPConfig>(baseConfig);

  /**
   * Determine current breakpoint based on viewport width
   */
  const getCurrentBreakpoint = useCallback((): 'mobile' | 'tablet' | 'desktop' => {
    if (typeof window === 'undefined') return 'desktop';
    
    const width = window.innerWidth;
    if (width < breakpoints.mobile) return 'mobile';
    if (width < breakpoints.tablet) return 'tablet';
    return 'desktop';
  }, [breakpoints]);

  /**
   * Merge responsive configuration with base configuration
   */
  const mergeResponsiveConfig = useCallback((
    base: GSAPConfig,
    responsive: ResponsiveConfig,
    breakpoint: 'mobile' | 'tablet' | 'desktop'
  ): GSAPConfig => {
    const responsiveOverride = responsive[breakpoint];
    if (!responsiveOverride) return base;

    return {
      ...base,
      ...responsiveOverride,
      // Deep merge animation properties
      from: responsiveOverride.from ? {
        ...base.from,
        ...responsiveOverride.from,
      } : base.from,
      to: {
        ...base.to,
        ...responsiveOverride.to,
      },
      timeline: responsiveOverride.timeline ? {
        ...base.timeline,
        ...responsiveOverride.timeline,
      } : base.timeline,
      scrollTrigger: responsiveOverride.scrollTrigger ? {
        ...base.scrollTrigger,
        ...responsiveOverride.scrollTrigger,
      } : base.scrollTrigger,
      responsive: undefined, // Remove responsive config from final config
    };
  }, []);

  /**
   * Update active configuration based on current breakpoint
   */
  const updateActiveConfig = useCallback(() => {
    const breakpoint = getCurrentBreakpoint();
    const mergedConfig = mergeResponsiveConfig(baseConfig, configs, breakpoint);
    
    setCurrentBreakpoint(breakpoint);
    setActiveConfig(mergedConfig);
  }, [getCurrentBreakpoint, mergeResponsiveConfig, baseConfig, configs]);

  /**
   * Handle viewport resize
   */
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Initial setup
    updateActiveConfig();

    // Debounced resize handler
    let timeoutId: NodeJS.Timeout;
    const handleResize = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(updateActiveConfig, 150);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      clearTimeout(timeoutId);
    };
  }, [updateActiveConfig]);

  // Use the main animation hook with responsive config
  const animation = useConfigurableGSAP({
    config: activeConfig,
    dependencies: [currentBreakpoint],
    enabled: true,
  });

  return {
    ...animation,
    currentBreakpoint,
    activeConfig,
  };
}

/**
 * Hook for device capability-based animations
 */
export function useDeviceCapableAnimation(
  configs: {
    high: GSAPConfig;
    medium: GSAPConfig;
    low: GSAPConfig;
  },
  options?: {
    enabled?: boolean;
    autoDetect?: boolean;
    forcedQuality?: 'high' | 'medium' | 'low';
  }
) {
  const {
    enabled = true,
    autoDetect = true,
    forcedQuality,
  } = options || {};

  const [deviceQuality, setDeviceQuality] = useState<'high' | 'medium' | 'low'>('medium');
  const [activeConfig, setActiveConfig] = useState<GSAPConfig>(configs.medium);

  /**
   * Detect device capabilities
   */
  const detectDeviceCapabilities = useCallback((): 'high' | 'medium' | 'low' => {
    if (typeof window === 'undefined') return 'medium';
    if (forcedQuality) return forcedQuality;
    if (!autoDetect) return 'medium';

    // Check for WebGL support
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    const hasWebGL = !!gl;
    
    // Check CPU cores
    const cores = navigator.hardwareConcurrency || 2;
    
    // Check memory (if available)
    const memory = (navigator as any).deviceMemory || 2;
    
    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (prefersReducedMotion) return 'low';
    if (hasWebGL && cores >= 4 && memory >= 4) return 'high';
    if (cores >= 2 && memory >= 2) return 'medium';
    return 'low';
  }, [autoDetect, forcedQuality]);

  /**
   * Update active configuration based on device capabilities
   */
  const updateDeviceConfig = useCallback(() => {
    const quality = detectDeviceCapabilities();
    const config = configs[quality];
    
    setDeviceQuality(quality);
    setActiveConfig(config);
  }, [detectDeviceCapabilities, configs]);

  /**
   * Initialize device detection
   */
  useEffect(() => {
    updateDeviceConfig();
  }, [updateDeviceConfig]);

  // Use the main animation hook with device-appropriate config
  const animation = useConfigurableGSAP({
    config: activeConfig,
    dependencies: [deviceQuality],
    enabled,
  });

  return {
    ...animation,
    deviceQuality,
    activeConfig,
    refreshCapabilities: updateDeviceConfig,
  };
}

/**
 * Hook for network-aware animations
 */
export function useNetworkAwareAnimation(
  configs: {
    fast: GSAPConfig;
    slow: GSAPConfig;
    offline: GSAPConfig;
  },
  options?: {
    enabled?: boolean;
  }
) {
  const { enabled = true } = options || {};
  
  const [connectionType, setConnectionType] = useState<'fast' | 'slow' | 'offline'>('fast');
  const [activeConfig, setActiveConfig] = useState<GSAPConfig>(configs.fast);

  /**
   * Detect network connection
   */
  const detectConnection = useCallback((): 'fast' | 'slow' | 'offline' => {
    if (typeof navigator === 'undefined') return 'fast';
    
    if (!navigator.onLine) return 'offline';
    
    const connection = (navigator as any).connection || 
                      (navigator as any).mozConnection || 
                      (navigator as any).webkitConnection;
    
    if (!connection) return 'fast';
    
    const slowConnections = ['slow-2g', '2g', '3g'];
    if (slowConnections.includes(connection.effectiveType)) return 'slow';
    
    return 'fast';
  }, []);

  /**
   * Update configuration based on network status
   */
  const updateNetworkConfig = useCallback(() => {
    const connection = detectConnection();
    const config = configs[connection];
    
    setConnectionType(connection);
    setActiveConfig(config);
  }, [detectConnection, configs]);

  /**
   * Setup network monitoring
   */
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Initial detection
    updateNetworkConfig();

    // Listen for network changes
    const handleOnline = () => updateNetworkConfig();
    const handleOffline = () => {
      setConnectionType('offline');
      setActiveConfig(configs.offline);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Listen for connection changes if available
    const connection = (navigator as any).connection;
    if (connection) {
      connection.addEventListener('change', updateNetworkConfig);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if (connection) {
        connection.removeEventListener('change', updateNetworkConfig);
      }
    };
  }, [updateNetworkConfig, configs]);

  // Use the main animation hook with network-appropriate config
  const animation = useConfigurableGSAP({
    config: activeConfig,
    dependencies: [connectionType],
    enabled,
  });

  return {
    ...animation,
    connectionType,
    activeConfig,
    refreshConnection: updateNetworkConfig,
  };
}

/**
 * Hook for accessibility-aware animations
 */
export function useAccessibleAnimation(
  configs: {
    normal: GSAPConfig;
    reduced: GSAPConfig;
    none: GSAPConfig;
  },
  options?: {
    enabled?: boolean;
    respectUserPreference?: boolean;
  }
) {
  const {
    enabled = true,
    respectUserPreference = true,
  } = options || {};

  const [motionPreference, setMotionPreference] = useState<'normal' | 'reduced' | 'none'>('normal');
  const [activeConfig, setActiveConfig] = useState<GSAPConfig>(configs.normal);

  /**
   * Detect motion preferences
   */
  const detectMotionPreference = useCallback((): 'normal' | 'reduced' | 'none' => {
    if (typeof window === 'undefined' || !respectUserPreference) return 'normal';
    
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return 'reduced';
    }
    
    if (window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
      return 'normal';
    }
    
    return 'normal';
  }, [respectUserPreference]);

  /**
   * Update configuration based on accessibility preferences
   */
  const updateAccessibilityConfig = useCallback(() => {
    const preference = detectMotionPreference();
    const config = configs[preference];
    
    setMotionPreference(preference);
    setActiveConfig(config);
  }, [detectMotionPreference, configs]);

  /**
   * Setup accessibility monitoring
   */
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Initial detection
    updateAccessibilityConfig();

    // Monitor preference changes
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = () => updateAccessibilityConfig();

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleChange);
    } else {
      // Fallback for older browsers
      mediaQuery.addListener(handleChange);
    }

    return () => {
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener('change', handleChange);
      } else {
        mediaQuery.removeListener(handleChange);
      }
    };
  }, [updateAccessibilityConfig]);

  // Use the main animation hook with accessibility-appropriate config
  const animation = useConfigurableGSAP({
    config: activeConfig,
    dependencies: [motionPreference],
    enabled,
  });

  return {
    ...animation,
    motionPreference,
    activeConfig,
    refreshPreferences: updateAccessibilityConfig,
  };
}

/**
 * Comprehensive responsive animation hook that combines all adaptive features
 */
export function useAdaptiveAnimation(
  baseConfig: GSAPConfig,
  adaptiveConfigs: {
    responsive?: ResponsiveConfig;
    device?: {
      high: Partial<GSAPConfig>;
      medium: Partial<GSAPConfig>;
      low: Partial<GSAPConfig>;
    };
    network?: {
      fast: Partial<GSAPConfig>;
      slow: Partial<GSAPConfig>;
      offline: Partial<GSAPConfig>;
    };
    accessibility?: {
      normal: Partial<GSAPConfig>;
      reduced: Partial<GSAPConfig>;
      none: Partial<GSAPConfig>;
    };
  },
  options?: {
    enabled?: boolean;
    breakpoints?: typeof DEFAULT_BREAKPOINTS;
  }
) {
  const { enabled = true, breakpoints = DEFAULT_BREAKPOINTS } = options || {};
  
  const [adaptedConfig, setAdaptedConfig] = useState<GSAPConfig>(baseConfig);
  const [adaptationState, setAdaptationState] = useState({
    breakpoint: 'desktop' as 'mobile' | 'tablet' | 'desktop',
    deviceQuality: 'medium' as 'high' | 'medium' | 'low',
    connectionType: 'fast' as 'fast' | 'slow' | 'offline',
    motionPreference: 'normal' as 'normal' | 'reduced' | 'none',
  });

  /**
   * Adapt configuration based on all factors
   */
  const adaptConfiguration = useCallback(() => {
    let config = { ...baseConfig };

    // Apply responsive adaptations
    if (adaptiveConfigs.responsive) {
      const breakpoint = getCurrentBreakpoint();
      const responsiveOverride = adaptiveConfigs.responsive[breakpoint];
      if (responsiveOverride) {
        config = { ...config, ...responsiveOverride };
      }
      setAdaptationState(prev => ({ ...prev, breakpoint }));
    }

    // Apply device capability adaptations
    if (adaptiveConfigs.device) {
      const deviceQuality = detectDeviceQuality();
      const deviceOverride = adaptiveConfigs.device[deviceQuality];
      if (deviceOverride) {
        config = { ...config, ...deviceOverride };
      }
      setAdaptationState(prev => ({ ...prev, deviceQuality }));
    }

    // Apply network adaptations
    if (adaptiveConfigs.network) {
      const connectionType = detectNetworkType();
      const networkOverride = adaptiveConfigs.network[connectionType];
      if (networkOverride) {
        config = { ...config, ...networkOverride };
      }
      setAdaptationState(prev => ({ ...prev, connectionType }));
    }

    // Apply accessibility adaptations
    if (adaptiveConfigs.accessibility) {
      const motionPreference = detectMotionPreference();
      const accessibilityOverride = adaptiveConfigs.accessibility[motionPreference];
      if (accessibilityOverride) {
        config = { ...config, ...accessibilityOverride };
      }
      setAdaptationState(prev => ({ ...prev, motionPreference }));
    }

    setAdaptedConfig(config);
  }, [baseConfig, adaptiveConfigs]);

  /**
   * Helper functions for detection
   */
  const getCurrentBreakpoint = (): 'mobile' | 'tablet' | 'desktop' => {
    if (typeof window === 'undefined') return 'desktop';
    const width = window.innerWidth;
    if (width < breakpoints.mobile) return 'mobile';
    if (width < breakpoints.tablet) return 'tablet';
    return 'desktop';
  };

  const detectDeviceQuality = (): 'high' | 'medium' | 'low' => {
    if (typeof window === 'undefined') return 'medium';
    const cores = navigator.hardwareConcurrency || 2;
    const memory = (navigator as any).deviceMemory || 2;
    if (cores >= 4 && memory >= 4) return 'high';
    if (cores >= 2) return 'medium';
    return 'low';
  };

  const detectNetworkType = (): 'fast' | 'slow' | 'offline' => {
    if (typeof navigator === 'undefined') return 'fast';
    if (!navigator.onLine) return 'offline';
    const connection = (navigator as any).connection;
    if (connection && ['slow-2g', '2g', '3g'].includes(connection.effectiveType)) {
      return 'slow';
    }
    return 'fast';
  };

  const detectMotionPreference = (): 'normal' | 'reduced' | 'none' => {
    if (typeof window === 'undefined') return 'normal';
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'reduced' : 'normal';
  };

  /**
   * Setup adaptive monitoring
   */
  useEffect(() => {
    if (typeof window === 'undefined') return;

    adaptConfiguration();

    // Setup listeners for all adaptive factors
    const handleResize = () => adaptConfiguration();
    const handleNetworkChange = () => adaptConfiguration();
    const handleMotionChange = () => adaptConfiguration();

    window.addEventListener('resize', handleResize);
    window.addEventListener('online', handleNetworkChange);
    window.addEventListener('offline', handleNetworkChange);

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.addEventListener) {
      motionQuery.addEventListener('change', handleMotionChange);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('online', handleNetworkChange);
      window.removeEventListener('offline', handleNetworkChange);
      if (motionQuery.removeEventListener) {
        motionQuery.removeEventListener('change', handleMotionChange);
      }
    };
  }, [adaptConfiguration]);

  // Use the main animation hook with fully adapted config
  const animation = useConfigurableGSAP({
    config: adaptedConfig,
    dependencies: [adaptationState],
    enabled,
  });

  return {
    ...animation,
    adaptationState,
    activeConfig: adaptedConfig,
    refreshAdaptation: adaptConfiguration,
  };
}

export default useResponsiveAnimation;