/**
 * ReactBits-inspired Visual Effects Components
 * 
 * Export all effect components and their variants for easy importing
 * Integrated with GSAP and configurable through the effects system
 */

// Main effect components
export { 
  AuroraBackground,
  NeonVoltageAurora,
  SubtleAurora,
  IntenseAurora
} from './aurora-background';

export { 
  MagneticButton,
  NeonMagneticButton,
  SubtleMagneticButton,
  IntenseMagneticButton
} from './magnetic-button';

export { 
  WavyText,
  NeonWavyText,
  SubtleWavyText,
  IntenseWavyText,
  BandNameWavyText
} from './wavy-text';

export { 
  FloatingParticles,
  NeonParticles,
  SubtleParticles,
  IntenseParticles
} from './floating-particles';

export { 
  GlowCursor,
  NeonGlowCursor,
  SubtleGlowCursor,
  IntenseGlowCursor
} from './glow-cursor';

// Re-export types for convenience
export type {
  AuroraBackgroundProps,
  MagneticButtonProps,
  WavyTextProps,
  FloatingParticlesProps,
  GlowCursorProps
} from '@/types/effects';