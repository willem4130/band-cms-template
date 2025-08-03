/**
 * TypeScript definitions for configurable GSAP animation system
 * Multi-tenant band website platform
 */

import type { gsap } from 'gsap';

// ==================== CORE ANIMATION TYPES ====================

export interface AnimationTrigger {
  type: 'load' | 'scroll' | 'hover' | 'click' | 'intersection' | 'manual';
  delay?: number;
  threshold?: number; // For intersection trigger
  once?: boolean;
  element?: string; // CSS selector for trigger element
}

export interface ResponsiveConfig {
  mobile?: Partial<GSAPConfig>;
  tablet?: Partial<GSAPConfig>;
  desktop?: Partial<GSAPConfig>;
  breakpoints?: {
    mobile: number;
    tablet: number;
    desktop: number;
  };
}

export interface PerformanceConfig {
  maxAnimations?: number;
  quality?: 'low' | 'medium' | 'high';
  respectReducedMotion?: boolean;
  useGPUAcceleration?: boolean;
  batchSize?: number;
  lazyLoad?: boolean;
}

// ==================== GSAP CONFIGURATION ====================

export interface GSAPTweenConfig {
  // Transform properties
  x?: number | string;
  y?: number | string;
  z?: number;
  xPercent?: number;
  yPercent?: number;
  rotation?: number;
  rotationX?: number;
  rotationY?: number;
  rotationZ?: number;
  scaleX?: number;
  scaleY?: number;
  scale?: number;
  skewX?: number;
  skewY?: number;
  
  // Display properties
  opacity?: number;
  visibility?: 'visible' | 'hidden';
  
  // Filter effects (for modern browsers)
  filter?: string;
  backdropFilter?: string;
  
  // Color and styling
  backgroundColor?: string;
  color?: string;
  borderColor?: string;
  
  // SVG properties
  strokeDasharray?: number;
  strokeDashoffset?: number;
  fill?: string;
  stroke?: string;
  
  // Text properties
  textShadow?: string;
  letterSpacing?: string;
  
  // Custom CSS properties
  css?: Record<string, any>;
  
  // GSAP-specific properties
  transformOrigin?: string;
  perspective?: number;
  transformPerspective?: number;
  force3D?: boolean;
  willChange?: string;
}

export interface GSAPTimelineConfig {
  delay?: number;
  duration?: number;
  ease?: string;
  repeat?: number;
  repeatDelay?: number;
  yoyo?: boolean;
  paused?: boolean;
  reversed?: boolean;
  timeScale?: number;
  onComplete?: string; // Function name as string for serialization
  onUpdate?: string;
  onStart?: string;
  onRepeat?: string;
  stagger?: {
    amount?: number;
    each?: number;
    from?: 'start' | 'center' | 'edges' | 'random' | 'end' | number;
    grid?: [number, number];
    axis?: 'x' | 'y';
  };
}

export interface ScrollTriggerConfig {
  trigger?: string; // CSS selector
  start?: string;
  end?: string;
  scrub?: boolean | number;
  pin?: boolean | string;
  pinSpacing?: boolean;
  snap?: boolean | number | { snapTo: number; duration: number };
  markers?: boolean;
  toggleActions?: string;
  onEnter?: string;
  onLeave?: string;
  onEnterBack?: string;
  onLeaveBack?: string;
  onToggle?: string;
  onUpdate?: string;
  refreshPriority?: number;
  invalidateOnRefresh?: boolean;
}

export interface GSAPConfig {
  // Animation identification
  id: string;
  name: string;
  description?: string;
  
  // Target configuration
  selector: string;
  children?: string; // For animating child elements
  
  // Animation configuration
  from?: GSAPTweenConfig;
  to: GSAPTweenConfig;
  timeline?: GSAPTimelineConfig;
  scrollTrigger?: ScrollTriggerConfig;
  
  // Trigger configuration
  trigger: AnimationTrigger;
  
  // Performance and responsive
  responsive?: ResponsiveConfig;
  performance?: PerformanceConfig;
  
  // Genre and variant specific
  genre?: string;
  variant?: string;
  intensity?: 'low' | 'medium' | 'high';
  
  // State management
  enabled?: boolean;
  version?: number;
  
  // Metadata
  createdAt?: string;
  updatedAt?: string;
  tags?: string[];
}

// ==================== ANIMATION PRESETS ====================

export interface AnimationPreset {
  id: string;
  name: string;
  description: string;
  category: 'entrance' | 'exit' | 'attention' | 'scroll' | 'hover' | 'interaction';
  genre?: string[];
  config: Omit<GSAPConfig, 'id' | 'name' | 'selector'>;
  preview?: {
    thumbnail?: string;
    video?: string;
    duration: number;
  };
  performance: {
    impact: 'low' | 'medium' | 'high';
    compatibility: string[];
    minVersion?: string;
  };
}

export interface PresetLibrary {
  version: string;
  presets: AnimationPreset[];
  categories: {
    [key: string]: {
      name: string;
      description: string;
      icon?: string;
    };
  };
}

// ==================== COMPONENT INTEGRATION ====================

export interface ComponentAnimationConfig {
  component: string;
  variant?: string;
  animations: GSAPConfig[];
  defaultAnimation?: string; // Animation ID to use by default
  states?: {
    [stateName: string]: GSAPConfig[];
  };
}

export interface AnimationBinding {
  element: HTMLElement;
  config: GSAPConfig;
  timeline?: gsap.core.Timeline;
  tween?: gsap.core.Tween;
  cleanup?: () => void;
  isActive: boolean;
}

// ==================== HOOK INTERFACES ====================

export interface UseConfigurableGSAPOptions {
  config: GSAPConfig | GSAPConfig[];
  dependencies?: any[];
  enabled?: boolean;
  autoPlay?: boolean;
  debug?: boolean;
}

export interface UseConfigurableGSAPReturn {
  play: () => void;
  pause: () => void;
  reverse: () => void;
  restart: () => void;
  kill: () => void;
  isActive: boolean;
  progress: number;
  timeScale: (value?: number) => number | void;
  updateConfig: (newConfig: Partial<GSAPConfig>) => void;
}

export interface UseGSAPTimelineOptions {
  paused?: boolean;
  delay?: number;
  onComplete?: () => void;
  onUpdate?: () => void;
  autoRemoveChildren?: boolean;
}

export interface UseGSAPTimelineReturn {
  timeline: gsap.core.Timeline | null;
  add: (config: GSAPConfig, position?: string | number) => void;
  remove: (animationId: string) => void;
  play: () => void;
  pause: () => void;
  reverse: () => void;
  restart: () => void;
  kill: () => void;
  clear: () => void;
  seek: (time: number) => void;
  addLabel: (label: string, position?: string | number) => void;
  timeScale: (scale?: number) => number;
  duration: () => number;
  progress: number;
  isActive: boolean;
}

export interface UseScrollTriggerOptions {
  config: ScrollTriggerConfig;
  animation?: GSAPConfig;
  dependencies?: any[];
  enabled?: boolean;
}

export interface UseScrollTriggerReturn {
  scrollTrigger: ScrollTrigger | null;
  refresh: () => void;
  kill: () => void;
  isActive: boolean;
  progress: number;
}

export interface UseResponsiveAnimationOptions {
  configs: ResponsiveConfig;
  baseConfig: GSAPConfig;
  breakpoints?: {
    mobile: number;
    tablet: number;
    desktop: number;
  };
}

export interface UseResponsiveAnimationReturn extends UseConfigurableGSAPReturn {
  currentBreakpoint: 'mobile' | 'tablet' | 'desktop';
  activeConfig: GSAPConfig;
}

// ==================== PERFORMANCE MONITORING ====================

export interface AnimationMetrics {
  id: string;
  name: string;
  startTime: number;
  endTime?: number;
  duration: number;
  fps: number[];
  memoryUsage?: number;
  cpuUsage?: number;
  dropped_frames: number;
  performance_score: number;
}

export interface PerformanceMonitor {
  startMonitoring: (animationId: string) => void;
  stopMonitoring: (animationId: string) => AnimationMetrics;
  getMetrics: () => AnimationMetrics[];
  clearMetrics: () => void;
  onPerformanceIssue?: (metrics: AnimationMetrics) => void;
}

// ==================== ADMIN CONFIGURATION ====================

export interface AdminAnimationConfig {
  tenantId: string;
  component: string;
  variant?: string;
  animations: GSAPConfig[];
  isActive: boolean;
  version: number;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AnimationConfigValidation {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  performance: {
    score: number;
    recommendations: string[];
  };
}

// ==================== ERROR HANDLING ====================

export interface AnimationError {
  id: string;
  type: 'config' | 'runtime' | 'performance' | 'compatibility';
  message: string;
  details?: any;
  timestamp: Date;
  animationId?: string;
  selector?: string;
}

export interface ErrorHandler {
  onError: (error: AnimationError) => void;
  onWarning: (warning: AnimationError) => void;
  getErrors: () => AnimationError[];
  clearErrors: () => void;
}

// ==================== UTILITY TYPES ====================

export type AnimationState = 'idle' | 'running' | 'paused' | 'completed' | 'error';

export type AnimationPhase = 'beforeStart' | 'start' | 'progress' | 'complete' | 'reversed';

export type DeviceCapability = {
  hasWebGL: boolean;
  cores: number;
  memory: number;
  supportedFeatures: string[];
  recommendedQuality: 'low' | 'medium' | 'high';
};

// ==================== CONFIGURATION SCHEMA ====================

export interface ConfigurationSchema {
  $schema: string;
  version: string;
  type: 'object';
  properties: Record<string, any>;
  required: string[];
  additionalProperties: boolean;
}

// ==================== EXPORT COLLECTION ====================

export type {
  // Re-export GSAP types
  gsap,
};

// Default exports for common use cases
export const DEFAULT_PERFORMANCE_CONFIG: PerformanceConfig = {
  maxAnimations: 10,
  quality: 'medium',
  respectReducedMotion: true,
  useGPUAcceleration: true,
  batchSize: 5,
  lazyLoad: true,
};

export const DEFAULT_BREAKPOINTS = {
  mobile: 768,
  tablet: 1024,
  desktop: 1280,
} as const;

export const DEFAULT_TIMELINE_CONFIG: GSAPTimelineConfig = {
  delay: 0,
  duration: 1,
  ease: 'power2.out',
  repeat: 0,
  repeatDelay: 0,
  yoyo: false,
  paused: false,
  reversed: false,
  timeScale: 1,
};

export const DEFAULT_SCROLL_TRIGGER_CONFIG: ScrollTriggerConfig = {
  start: 'top 80%',
  end: 'bottom 20%',
  scrub: false,
  pin: false,
  markers: false,
  toggleActions: 'play none none none',
  refreshPriority: 0,
  invalidateOnRefresh: false,
};