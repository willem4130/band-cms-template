/**
 * TypeScript definitions for ReactBits-inspired visual effects
 * Supporting the Neon Voltage brand and configurable GSAP system
 */

import React from 'react';

export interface EffectConfig {
  enabled: boolean;
  intensity: 'low' | 'medium' | 'high';
  speed: number;
  colors?: string[];
  opacity?: number;
  blur?: number;
  scale?: number;
}

// Aurora Background Effect
export interface AuroraConfig extends EffectConfig {
  gradientCount: number;
  waveAmplitude: number;
  waveFrequency: number;
  animationDuration: number;
  blendMode: 'normal' | 'multiply' | 'screen' | 'overlay' | 'soft-light';
}

// Magnetic Button Effect
export interface MagneticConfig extends EffectConfig {
  magneticStrength: number;
  attractionRadius: number;
  returnSpeed: number;
  scaleFactor: number;
  rotationIntensity: number;
}

// Wavy Text Effect
export interface WavyTextConfig extends EffectConfig {
  waveAmplitude: number;
  waveFrequency: number;
  animationSpeed: number;
  staggerDelay: number;
  rotationRange: number;
}

// Floating Particles Effect
export interface ParticlesConfig extends EffectConfig {
  particleCount: number;
  particleSize: { min: number; max: number };
  floatRange: number;
  rotationSpeed: number;
  fadeInOut: boolean;
  shapes: ('circle' | 'square' | 'triangle' | 'diamond')[];
}

// Glow Cursor Effect
export interface GlowCursorConfig extends EffectConfig {
  glowSize: number;
  trailLength: number;
  blurRadius: number;
  colorTransition: boolean;
  clickEffect: boolean;
}

// Master Effects Configuration
export interface EffectsConfig {
  aurora: AuroraConfig;
  magnetic: MagneticConfig;
  wavyText: WavyTextConfig;
  particles: ParticlesConfig;
  glowCursor: GlowCursorConfig;
  globalSettings: {
    performanceMode: 'auto' | 'high' | 'medium' | 'low';
    reduceMotion: boolean;
    preferredFrameRate: number;
  };
}

// Component Props Types
export interface AuroraBackgroundProps {
  config?: Partial<AuroraConfig>;
  className?: string;
  children?: React.ReactNode;
}

export interface MagneticButtonProps {
  config?: Partial<MagneticConfig>;
  className?: string;
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}

export interface WavyTextProps {
  text: string;
  config?: Partial<WavyTextConfig>;
  className?: string;
  as?: React.ElementType;
  style?: React.CSSProperties;
}

export interface FloatingParticlesProps {
  config?: Partial<ParticlesConfig>;
  className?: string;
  containerRef?: React.RefObject<HTMLElement>;
}

export interface GlowCursorProps {
  config?: Partial<GlowCursorConfig>;
  className?: string;
}

// Animation State Types
export interface AnimationState {
  isActive: boolean;
  progress: number;
  direction: 'forward' | 'reverse';
  iteration: number;
}

export interface PerformanceMetrics {
  fps: number;
  frameTime: number;
  memoryUsage?: number;
  isThrottled: boolean;
}

// Hook Return Types
export interface UseAuroraReturn {
  config: AuroraConfig;
  updateConfig: (newConfig: Partial<AuroraConfig>) => void;
  isActive: boolean;
  toggle: () => void;
}

export interface UseMagneticReturn {
  config: MagneticConfig;
  updateConfig: (newConfig: Partial<MagneticConfig>) => void;
  mousePosition: { x: number; y: number };
  isHovered: boolean;
  magneticStyle: React.CSSProperties;
  bindElement: (element: HTMLElement | null) => void;
}

export interface UseWavyTextReturn {
  config: WavyTextConfig;
  updateConfig: (newConfig: Partial<WavyTextConfig>) => void;
  characters: Array<{
    char: string;
    index: number;
    style: React.CSSProperties;
  }>;
  isAnimating: boolean;
}

export interface UseParticlesReturn {
  config: ParticlesConfig;
  updateConfig: (newConfig: Partial<ParticlesConfig>) => void;
  particles: Array<{
    id: string;
    x: number;
    y: number;
    size: number;
    rotation: number;
    opacity: number;
    shape: string;
    color: string;
  }>;
  isActive: boolean;
}

export interface UseGlowCursorReturn {
  config: GlowCursorConfig;
  updateConfig: (newConfig: Partial<GlowCursorConfig>) => void;
  cursorPosition: { x: number; y: number };
  isVisible: boolean;
  glowStyle: React.CSSProperties;
}

// Neon Voltage Brand Colors
export const NEON_VOLTAGE_COLORS = {
  primary: {
    neonPink: '#FF0080',
    electricCyan: '#00FFFF', 
    voltPurple: '#8A2BE2',
    neonGreen: '#39FF14'
  },
  accent: {
    synthBlue: '#0066FF',
    retroOrange: '#FF6600',
    techYellow: '#FFFF00',
    cyberRed: '#FF3300'
  },
  neutral: {
    midnightBlack: '#0A0A0A',
    carbonGray: '#1A1A1A',
    electricWhite: '#FFFFFF',
    ghostGray: '#B0B0B0'
  }
} as const;

// Default configurations for Neon Voltage theme
export const NEON_VOLTAGE_DEFAULTS: EffectsConfig = {
  aurora: {
    enabled: true,
    intensity: 'high',
    speed: 1,
    colors: [NEON_VOLTAGE_COLORS.primary.neonPink, NEON_VOLTAGE_COLORS.primary.electricCyan, NEON_VOLTAGE_COLORS.primary.voltPurple],
    opacity: 0.8,
    gradientCount: 3,
    waveAmplitude: 100,
    waveFrequency: 0.02,
    animationDuration: 8,
    blendMode: 'screen'
  },
  magnetic: {
    enabled: true,
    intensity: 'medium',
    speed: 1,
    magneticStrength: 0.3,
    attractionRadius: 100,
    returnSpeed: 0.8,
    scaleFactor: 1.05,
    rotationIntensity: 2
  },
  wavyText: {
    enabled: true,
    intensity: 'high',
    speed: 1,
    waveAmplitude: 10,
    waveFrequency: 0.1,
    animationSpeed: 2,
    staggerDelay: 0.1,
    rotationRange: 5
  },
  particles: {
    enabled: true,
    intensity: 'medium',
    speed: 1,
    particleCount: 50,
    particleSize: { min: 2, max: 8 },
    floatRange: 50,
    rotationSpeed: 1,
    fadeInOut: true,
    shapes: ['circle', 'diamond'],
    colors: [NEON_VOLTAGE_COLORS.primary.electricCyan, NEON_VOLTAGE_COLORS.primary.voltPurple]
  },
  glowCursor: {
    enabled: true,
    intensity: 'medium',
    speed: 1,
    glowSize: 20,
    trailLength: 10,
    blurRadius: 15,
    colorTransition: true,
    clickEffect: true,
    colors: [NEON_VOLTAGE_COLORS.primary.neonPink]
  },
  globalSettings: {
    performanceMode: 'auto',
    reduceMotion: false,
    preferredFrameRate: 60
  }
};

export default NEON_VOLTAGE_DEFAULTS;