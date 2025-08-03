/**
 * Admin Configuration System
 * Central configuration and utilities for the animation admin interface
 */

import { GSAPConfig, PerformanceConfig, AnimationMetrics } from '@/types/animation';
import { EffectsConfig } from '@/types/effects';

// Admin interface configuration
export interface AdminConfig {
  ui: {
    theme: 'dark' | 'light' | 'neon';
    panelWidth: number;
    compactMode: boolean;
    showAdvanced: boolean;
    autoSave: boolean;
    previewDelay: number;
  };
  permissions: {
    canEditAnimations: boolean;
    canEditEffects: boolean;
    canManagePresets: boolean;
    canViewMetrics: boolean;
    canExportConfigs: boolean;
  };
  performance: {
    enableRealTimePreview: boolean;
    maxPreviewAnimations: number;
    metricsUpdateInterval: number;
    enablePerformanceWarnings: boolean;
  };
}

// Real-time configuration update interface
export interface ConfigurationUpdate {
  type: 'animation' | 'effect' | 'preset' | 'performance';
  target: string;
  property: string;
  value: unknown;
  timestamp: number;
  preview?: boolean;
}

// Admin animation preset categories
export const ADMIN_PRESET_CATEGORIES = {
  entrance: {
    name: 'Entrance Animations',
    description: 'Animations for elements entering the viewport',
    icon: '→',
    color: '#00FF88'
  },
  exit: {
    name: 'Exit Animations', 
    description: 'Animations for elements leaving the viewport',
    icon: '←',
    color: '#FF0088'
  },
  attention: {
    name: 'Attention Seekers',
    description: 'Animations to draw user attention',
    icon: '✨',
    color: '#FFD700'
  },
  scroll: {
    name: 'Scroll-Triggered',
    description: 'Animations triggered by scroll position',
    icon: '↕',
    color: '#00FFFF'
  },
  hover: {
    name: 'Hover Effects',
    description: 'Interactive hover animations',
    icon: '👆',
    color: '#8A2BE2'
  },
  interaction: {
    name: 'User Interactions',
    description: 'Click, touch, and gesture animations',
    icon: '🤲',
    color: '#FF6600'
  }
} as const;

// Performance thresholds for admin warnings
export const PERFORMANCE_THRESHOLDS = {
  fps: {
    excellent: 58,
    good: 45,
    fair: 30,
    poor: 20
  },
  memory: {
    excellent: 50, // MB
    good: 100,
    fair: 200,
    poor: 400
  },
  animationCount: {
    excellent: 5,
    good: 10,
    fair: 15,
    poor: 20
  }
} as const;

// Genre-specific animation intensity mappings
export const GENRE_INTENSITY_MAPPING = {
  rock: {
    default: 'high',
    effects: ['magnetic', 'particles', 'glow'],
    colors: ['#FF0080', '#FF3300', '#FFFF00']
  },
  electronic: {
    default: 'high',
    effects: ['aurora', 'wavyText', 'glow', 'particles'],
    colors: ['#00FFFF', '#8A2BE2', '#39FF14']
  },
  jazz: {
    default: 'medium',
    effects: ['magnetic', 'wavyText'],
    colors: ['#FFD700', '#8B4513', '#2F4F4F']
  },
  classical: {
    default: 'low',
    effects: ['particles'],
    colors: ['#F5F5DC', '#8B4513', '#2F4F4F']
  },
  pop: {
    default: 'medium',
    effects: ['magnetic', 'wavyText', 'particles'],
    colors: ['#FF69B4', '#00CED1', '#FF1493']
  },
  neutral: {
    default: 'medium',
    effects: ['magnetic'],
    colors: ['#808080', '#D3D3D3', '#696969']
  }
} as const;

// Default admin configuration
export const DEFAULT_ADMIN_CONFIG: AdminConfig = {
  ui: {
    theme: 'neon',
    panelWidth: 400,
    compactMode: false,
    showAdvanced: false,
    autoSave: true,
    previewDelay: 300
  },
  permissions: {
    canEditAnimations: true,
    canEditEffects: true,
    canManagePresets: true,
    canViewMetrics: true,
    canExportConfigs: true
  },
  performance: {
    enableRealTimePreview: true,
    maxPreviewAnimations: 3,
    metricsUpdateInterval: 1000,
    enablePerformanceWarnings: true
  }
};

// Animation property constraints for UI controls
export const ANIMATION_CONSTRAINTS = {
  duration: { min: 0.1, max: 10, step: 0.1, default: 1 },
  delay: { min: 0, max: 5, step: 0.1, default: 0 },
  opacity: { min: 0, max: 1, step: 0.01, default: 1 },
  scale: { min: 0.1, max: 3, step: 0.01, default: 1 },
  rotation: { min: -360, max: 360, step: 1, default: 0 },
  x: { min: -1000, max: 1000, step: 1, default: 0 },
  y: { min: -1000, max: 1000, step: 1, default: 0 },
  blur: { min: 0, max: 20, step: 0.5, default: 0 }
} as const;

// Effects property constraints
export const EFFECTS_CONSTRAINTS = {
  aurora: {
    intensity: { min: 0, max: 2, step: 0.1, default: 1 },
    speed: { min: 0.1, max: 3, step: 0.1, default: 1 },
    opacity: { min: 0.1, max: 1, step: 0.05, default: 0.8 },
    gradientCount: { min: 1, max: 5, step: 1, default: 3 },
    waveAmplitude: { min: 20, max: 200, step: 10, default: 100 },
    waveFrequency: { min: 0.01, max: 0.1, step: 0.005, default: 0.02 }
  },
  magnetic: {
    magneticStrength: { min: 0.1, max: 1, step: 0.05, default: 0.3 },
    attractionRadius: { min: 50, max: 300, step: 10, default: 100 },
    returnSpeed: { min: 0.1, max: 2, step: 0.1, default: 0.8 },
    scaleFactor: { min: 1, max: 1.5, step: 0.01, default: 1.05 },
    rotationIntensity: { min: 0, max: 10, step: 0.5, default: 2 }
  },
  particles: {
    particleCount: { min: 10, max: 200, step: 5, default: 50 },
    floatRange: { min: 20, max: 150, step: 5, default: 50 },
    rotationSpeed: { min: 0.1, max: 5, step: 0.1, default: 1 }
  },
  wavyText: {
    waveAmplitude: { min: 2, max: 30, step: 1, default: 10 },
    waveFrequency: { min: 0.05, max: 0.3, step: 0.01, default: 0.1 },
    animationSpeed: { min: 0.5, max: 5, step: 0.1, default: 2 },
    staggerDelay: { min: 0.02, max: 0.3, step: 0.01, default: 0.1 }
  },
  glowCursor: {
    glowSize: { min: 10, max: 50, step: 2, default: 20 },
    trailLength: { min: 3, max: 20, step: 1, default: 10 },
    blurRadius: { min: 5, max: 30, step: 1, default: 15 }
  }
} as const;

// Common GSAP easing functions for admin UI
export const GSAP_EASING_OPTIONS = [
  { value: 'none', label: 'None (Linear)' },
  { value: 'power1.out', label: 'Power 1 Out' },
  { value: 'power2.out', label: 'Power 2 Out (Default)' },
  { value: 'power3.out', label: 'Power 3 Out' },
  { value: 'power4.out', label: 'Power 4 Out' },
  { value: 'power1.in', label: 'Power 1 In' },
  { value: 'power2.in', label: 'Power 2 In' },
  { value: 'power3.in', label: 'Power 3 In' },
  { value: 'power4.in', label: 'Power 4 In' },
  { value: 'power1.inOut', label: 'Power 1 In Out' },
  { value: 'power2.inOut', label: 'Power 2 In Out' },
  { value: 'power3.inOut', label: 'Power 3 In Out' },
  { value: 'power4.inOut', label: 'Power 4 In Out' },
  { value: 'back.out', label: 'Back Out' },
  { value: 'back.in', label: 'Back In' },
  { value: 'back.inOut', label: 'Back In Out' },
  { value: 'elastic.out', label: 'Elastic Out' },
  { value: 'elastic.in', label: 'Elastic In' },
  { value: 'elastic.inOut', label: 'Elastic In Out' },
  { value: 'bounce.out', label: 'Bounce Out' },
  { value: 'bounce.in', label: 'Bounce In' },
  { value: 'bounce.inOut', label: 'Bounce In Out' },
  { value: 'circ.out', label: 'Circular Out' },
  { value: 'circ.in', label: 'Circular In' },
  { value: 'circ.inOut', label: 'Circular In Out' }
] as const;

// Utility functions for admin interface
export const adminUtils = {
  /**
   * Format animation duration for display
   */
  formatDuration: (seconds: number): string => {
    return `${seconds.toFixed(1)}s`;
  },

  /**
   * Format performance score
   */
  formatPerformanceScore: (score: number): { text: string; color: string; status: string } => {
    if (score >= 90) return { text: `${score.toFixed(1)}%`, color: '#00FF88', status: 'Excellent' };
    if (score >= 70) return { text: `${score.toFixed(1)}%`, color: '#FFD700', status: 'Good' };
    if (score >= 50) return { text: `${score.toFixed(1)}%`, color: '#FF8800', status: 'Fair' };
    return { text: `${score.toFixed(1)}%`, color: '#FF0088', status: 'Poor' };
  },

  /**
   * Format memory usage
   */
  formatMemoryUsage: (bytes: number): string => {
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(1)} MB`;
  },

  /**
   * Get animation complexity score
   */
  getAnimationComplexity: (config: GSAPConfig): { score: number; factors: string[] } => {
    let score = 1;
    const factors: string[] = [];

    if (config.scrollTrigger) {
      score += 2;
      factors.push('ScrollTrigger');
    }

    if (config.timeline?.stagger) {
      score += 1;
      factors.push('Staggered');
    }

    if (config.from && config.to) {
      score += 1;
      factors.push('FromTo');
    }

    const heavyProperties = ['filter', 'boxShadow', 'textShadow', 'clipPath'];
    const hasHeavyProps = heavyProperties.some(prop => 
      config.to && prop in config.to
    );
    if (hasHeavyProps) {
      score += 2;
      factors.push('Heavy Properties');
    }

    return { score: Math.min(score, 10), factors };
  },

  /**
   * Generate unique animation ID
   */
  generateAnimationId: (prefix: string = 'anim'): string => {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  },

  /**
   * Validate color hex format
   */
  isValidHexColor: (color: string): boolean => {
    return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(color);
  },

  /**
   * Get contrast color for background
   */
  getContrastColor: (hexColor: string): string => {
    const r = parseInt(hexColor.slice(1, 3), 16);
    const g = parseInt(hexColor.slice(3, 5), 16);
    const b = parseInt(hexColor.slice(5, 7), 16);
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    return brightness > 128 ? '#000000' : '#FFFFFF';
  }
};

export default adminUtils;