/**
 * Effects Configuration Management
 * 
 * Centralized configuration system for ReactBits-inspired effects
 * Integrates with GSAP and supports theme-based customization
 */

import { gsap } from 'gsap';
import { 
  EffectsConfig, 
  NEON_VOLTAGE_DEFAULTS, 
  NEON_VOLTAGE_COLORS,
  PerformanceMetrics 
} from '@/types/effects';
import { MusicGenre } from '@/lib/themes/theme-config';

/**
 * Performance monitoring and optimization
 */
class PerformanceMonitor {
  private frameCount = 0;
  private lastTime = performance.now();
  private currentFPS = 60;
  private isThrottled = false;

  getFPS(): number {
    return this.currentFPS;
  }

  update(): void {
    // Only run in browser environment
    if (typeof window === 'undefined') return;
    
    this.frameCount++;
    const currentTime = performance.now();
    
    if (currentTime >= this.lastTime + 1000) {
      this.currentFPS = Math.round((this.frameCount * 1000) / (currentTime - this.lastTime));
      this.frameCount = 0;
      this.lastTime = currentTime;
      
      // Auto-throttle if performance is poor
      this.isThrottled = this.currentFPS < 30;
    }
    
    requestAnimationFrame(() => this.update());
  }

  shouldThrottle(): boolean {
    return this.isThrottled;
  }

  getMetrics(): PerformanceMetrics {
    return {
      fps: this.currentFPS,
      frameTime: 1000 / this.currentFPS,
      isThrottled: this.isThrottled,
      memoryUsage: (performance as any).memory?.usedJSHeapSize || undefined
    };
  }
}

/**
 * Device capability detection
 */
export const detectDeviceCapabilities = () => {
  // Check if we're in the browser environment
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return {
      hasWebGL: false,
      hasTouchScreen: false,
      isRetina: false,
      cores: 4,
      memory: 4,
      prefersReducedMotion: false,
      isIOS: false,
      isMobile: false
    };
  }

  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
  
  return {
    hasWebGL: !!gl,
    hasTouchScreen: 'ontouchstart' in window,
    isRetina: window.devicePixelRatio > 1,
    cores: navigator.hardwareConcurrency || 4,
    memory: (navigator as any).deviceMemory || 4,
    prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    isIOS: /iPad|iPhone|iPod/.test(navigator.userAgent),
    isMobile: window.innerWidth < 768
  };
};

/**
 * Genre-specific effect configurations
 */
export const genreEffectConfigs: Record<MusicGenre, Partial<EffectsConfig>> = {
  electronic: {
    aurora: {
      colors: [NEON_VOLTAGE_COLORS.primary.electricCyan, NEON_VOLTAGE_COLORS.primary.voltPurple, NEON_VOLTAGE_COLORS.accent.synthBlue],
      intensity: 'high',
      animationDuration: 6,
      blendMode: 'screen'
    },
    magnetic: {
      intensity: 'high',
      magneticStrength: 0.4,
      scaleFactor: 1.1,
      rotationIntensity: 3
    },
    wavyText: {
      intensity: 'high',
      waveAmplitude: 15,
      animationSpeed: 3,
      rotationRange: 8
    },
    particles: {
      particleCount: 75,
      shapes: ['circle', 'diamond'],
      colors: [NEON_VOLTAGE_COLORS.primary.electricCyan, NEON_VOLTAGE_COLORS.primary.voltPurple]
    }
  },
  
  rock: {
    aurora: {
      colors: ['#FF0000', '#FF4500', '#FFD700'],
      intensity: 'high',
      animationDuration: 4,
      blendMode: 'multiply'
    },
    magnetic: {
      intensity: 'high',
      magneticStrength: 0.5,
      scaleFactor: 1.15,
      rotationIntensity: 5
    },
    wavyText: {
      intensity: 'medium',
      waveAmplitude: 8,
      animationSpeed: 2,
      rotationRange: 3
    },
    particles: {
      particleCount: 40,
      shapes: ['square', 'diamond'],
      colors: ['#FF0000', '#FF4500']
    }
  },

  pop: {
    aurora: {
      colors: ['#FF69B4', '#00CED1', '#FFD700'],
      intensity: 'medium',
      animationDuration: 10,
      blendMode: 'overlay'
    },
    magnetic: {
      intensity: 'medium',
      magneticStrength: 0.25,
      scaleFactor: 1.08,
      rotationIntensity: 2
    },
    wavyText: {
      intensity: 'medium',
      waveAmplitude: 12,
      animationSpeed: 1.5,
      rotationRange: 6
    },
    particles: {
      particleCount: 60,
      shapes: ['circle'],
      colors: ['#FF69B4', '#00CED1', '#FFD700']
    }
  },

  jazz: {
    aurora: {
      colors: ['#DAA520', '#CD853F', '#DEB887'],
      intensity: 'low',
      animationDuration: 15,
      blendMode: 'soft-light'
    },
    magnetic: {
      intensity: 'low',
      magneticStrength: 0.15,
      scaleFactor: 1.03,
      rotationIntensity: 1
    },
    wavyText: {
      intensity: 'low',
      waveAmplitude: 5,
      animationSpeed: 0.8,
      rotationRange: 2
    },
    particles: {
      particleCount: 20,
      shapes: ['circle'],
      colors: ['#DAA520', '#CD853F']
    }
  },

  classical: {
    aurora: {
      colors: ['#800080', '#4B0082', '#9370DB'],
      intensity: 'low',
      animationDuration: 20,
      blendMode: 'normal'
    },
    magnetic: {
      intensity: 'low',
      magneticStrength: 0.1,
      scaleFactor: 1.02,
      rotationIntensity: 0.5
    },
    wavyText: {
      intensity: 'low',
      waveAmplitude: 3,
      animationSpeed: 0.5,
      rotationRange: 1
    },
    particles: {
      particleCount: 15,
      shapes: ['circle'],
      colors: ['#800080', '#9370DB']
    }
  },

  neutral: NEON_VOLTAGE_DEFAULTS
};

/**
 * Main Effects Configuration Manager
 */
export class EffectsConfigManager {
  private config: EffectsConfig;
  private performanceMonitor: PerformanceMonitor;
  private deviceCapabilities: ReturnType<typeof detectDeviceCapabilities>;

  constructor(initialConfig?: Partial<EffectsConfig>) {
    this.deviceCapabilities = detectDeviceCapabilities();
    this.performanceMonitor = new PerformanceMonitor();
    this.config = this.mergeConfigs(NEON_VOLTAGE_DEFAULTS, initialConfig || {});
    
    // Only auto-optimize on client side to avoid hydration mismatch
    if (typeof window !== 'undefined') {
      this.optimizeForDevice();
    }
    
    // Start performance monitoring only on client
    if (typeof window !== 'undefined') {
      this.performanceMonitor.update();
    }
  }

  /**
   * Get current configuration
   */
  getConfig(): EffectsConfig {
    return { ...this.config };
  }

  /**
   * Update configuration
   */
  updateConfig(updates: Partial<EffectsConfig>): void {
    this.config = this.mergeConfigs(this.config, updates);
    this.optimizeForDevice();
  }

  /**
   * Get genre-specific configuration
   */
  getGenreConfig(genre: MusicGenre): EffectsConfig {
    const genreConfig = genreEffectConfigs[genre] || {};
    return this.mergeConfigs(this.config, genreConfig);
  }

  /**
   * Apply genre-specific configuration
   */
  applyGenreConfig(genre: MusicGenre): void {
    const genreConfig = genreEffectConfigs[genre] || {};
    this.updateConfig(genreConfig);
  }

  /**
   * Get performance metrics
   */
  getPerformanceMetrics(): PerformanceMetrics {
    return this.performanceMonitor.getMetrics();
  }

  /**
   * Auto-optimize configuration based on device capabilities
   */
  private optimizeForDevice(): void {
    const caps = this.deviceCapabilities;
    
    // Reduce effects on low-end devices
    if (caps.cores < 4 || caps.memory < 4) {
      this.config.globalSettings.performanceMode = 'low';
      this.reduceEffectIntensity();
    }
    
    // Disable effects if user prefers reduced motion
    if (caps.prefersReducedMotion) {
      this.config.globalSettings.reduceMotion = true;
      this.disableMotionEffects();
    }
    
    // Optimize for mobile devices
    if (caps.isMobile) {
      this.optimizeForMobile();
    }
    
    // Disable WebGL-dependent effects if not supported
    if (!caps.hasWebGL) {
      this.disableWebGLEffects();
    }
  }

  /**
   * Reduce effect intensity for performance
   */
  private reduceEffectIntensity(): void {
    this.config.aurora.intensity = 'low';
    this.config.particles.particleCount = Math.floor(this.config.particles.particleCount * 0.5);
    this.config.magnetic.intensity = 'low';
    this.config.wavyText.intensity = 'low';
  }

  /**
   * Disable motion effects for accessibility
   */
  private disableMotionEffects(): void {
    this.config.aurora.enabled = false;
    this.config.wavyText.enabled = false;
    this.config.particles.enabled = false;
    this.config.magnetic.enabled = false;
  }

  /**
   * Optimize for mobile devices
   */
  private optimizeForMobile(): void {
    this.config.particles.particleCount = Math.floor(this.config.particles.particleCount * 0.6);
    this.config.aurora.gradientCount = Math.min(this.config.aurora.gradientCount, 2);
    this.config.glowCursor.enabled = false; // No cursor on mobile
  }

  /**
   * Disable WebGL-dependent effects
   */
  private disableWebGLEffects(): void {
    // Currently all effects use CSS, but this is for future WebGL effects
    this.config.globalSettings.performanceMode = 'medium';
  }

  /**
   * Deep merge configuration objects
   */
  private mergeConfigs(base: EffectsConfig, override: Partial<EffectsConfig>): EffectsConfig {
    const result = { ...base };
    
    Object.keys(override).forEach(key => {
      const typedKey = key as keyof EffectsConfig;
      if (typeof override[typedKey] === 'object' && override[typedKey] !== null) {
        result[typedKey] = { ...base[typedKey], ...override[typedKey] } as any;
      } else if (override[typedKey] !== undefined) {
        result[typedKey] = override[typedKey] as any;
      }
    });
    
    return result;
  }

  /**
   * Create GSAP-optimized settings
   */
  getGSAPSettings() {
    const metrics = this.performanceMonitor.getMetrics();
    
    return {
      force3D: true,
      transformOrigin: 'center center',
      ease: this.config.globalSettings.performanceMode === 'high' ? 'power2.out' : 'linear',
      duration: metrics.fps < 30 ? 0.1 : undefined, // Speed up if performance is poor
      lazy: metrics.fps < 45, // Enable lazy rendering on slower devices
    };
  }

  /**
   * Get CSS custom properties for theming
   */
  getCSSCustomProperties(): Record<string, string> {
    // Use consistent values to avoid hydration mismatch
    const performanceMode = this.config.globalSettings.performanceMode;
    
    return {
      '--effect-aurora-opacity': this.config.aurora.opacity?.toString() || '0.8',
      '--effect-aurora-speed': this.config.aurora.speed.toString(),
      '--effect-magnetic-strength': this.config.magnetic.magneticStrength.toString(),
      '--effect-particles-count': this.config.particles.particleCount.toString(),
      '--effect-glow-size': this.config.glowCursor.glowSize.toString() + 'px',
      '--effect-performance-mode': performanceMode,
      '--neon-pink': NEON_VOLTAGE_COLORS.primary.neonPink,
      '--electric-cyan': NEON_VOLTAGE_COLORS.primary.electricCyan,
      '--volt-purple': NEON_VOLTAGE_COLORS.primary.voltPurple,
      '--neon-green': NEON_VOLTAGE_COLORS.primary.neonGreen,
    };
  }
}

// Singleton instance
let effectsManager: EffectsConfigManager | null = null;

/**
 * Get the global effects configuration manager
 */
export const getEffectsManager = (initialConfig?: Partial<EffectsConfig>): EffectsConfigManager => {
  if (!effectsManager) {
    effectsManager = new EffectsConfigManager(initialConfig);
  }
  return effectsManager;
};

/**
 * Hook for React components to use effects configuration
 */
export const useEffectsConfig = () => {
  const manager = getEffectsManager();
  
  return {
    config: manager.getConfig(),
    updateConfig: (updates: Partial<EffectsConfig>) => manager.updateConfig(updates),
    applyGenreConfig: (genre: MusicGenre) => manager.applyGenreConfig(genre),
    getGenreConfig: (genre: MusicGenre) => manager.getGenreConfig(genre),
    getPerformanceMetrics: () => manager.getPerformanceMetrics(),
    getCSSCustomProperties: () => manager.getCSSCustomProperties(),
    getGSAPSettings: () => manager.getGSAPSettings()
  };
};

export default EffectsConfigManager;