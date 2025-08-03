'use client';

import React, { useEffect, useRef, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { AuroraBackgroundProps, NEON_VOLTAGE_COLORS } from '@/types/effects';
import { useEffectsConfig } from '@/lib/effects/effects-config';

/**
 * Aurora Background Component
 * 
 * Creates dynamic aurora effects with animated gradient waves
 * Optimized for 60fps performance with GPU acceleration
 * Configurable colors, intensity, and animation patterns
 */
export function AuroraBackground({ 
  config: configOverride,
  className,
  children 
}: AuroraBackgroundProps) {
  const { config, getCSSCustomProperties } = useEffectsConfig();
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Merge configuration with overrides
  const auroraConfig = useMemo(() => ({
    ...config.aurora,
    ...configOverride
  }), [config.aurora, configOverride]);

  // Create seeded random for consistent offsets
  const createSeededRandom = (seed: number) => {
    const x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
  };

  // Generate gradient stops based on configuration with seeded random
  const gradientStops = useMemo(() => {
    const colors = auroraConfig.colors || [
      NEON_VOLTAGE_COLORS.primary.neonPink,
      NEON_VOLTAGE_COLORS.primary.electricCyan,
      NEON_VOLTAGE_COLORS.primary.voltPurple
    ];
    
    return colors.map((color, index) => ({
      color,
      position: (index / (colors.length - 1)) * 100,
      offset: createSeededRandom(index + 100) * 20 - 10 // Seeded offset for consistency
    }));
  }, [auroraConfig.colors]);

  // Create CSS custom properties for the aurora
  const cssProps = useMemo(() => ({
    ...getCSSCustomProperties(),
    '--aurora-opacity': auroraConfig.opacity?.toString() || '0.8',
    '--aurora-duration': `${auroraConfig.animationDuration}s`,
    '--aurora-wave-amplitude': `${auroraConfig.waveAmplitude}px`,
    '--aurora-wave-frequency': auroraConfig.waveFrequency.toString(),
    '--aurora-gradient-count': auroraConfig.gradientCount.toString(),
    '--aurora-blend-mode': auroraConfig.blendMode,
    ...gradientStops.reduce((acc, stop, index) => ({
      ...acc,
      [`--aurora-color-${index}`]: stop.color,
      [`--aurora-position-${index}`]: `${stop.position}%`,
      [`--aurora-offset-${index}`]: `${stop.offset}px`
    }), {})
  }), [auroraConfig, gradientStops, getCSSCustomProperties]);

  // Performance optimization: update CSS variables only when needed
  useEffect(() => {
    if (!containerRef.current) return;
    
    const container = containerRef.current;
    Object.entries(cssProps).forEach(([property, value]) => {
      container.style.setProperty(property, value);
    });
  }, [cssProps]);

  // Generate aurora layers based on intensity
  const auroraLayers = useMemo(() => {
    const layerCount = auroraConfig.intensity === 'low' ? 1 : 
                     auroraConfig.intensity === 'medium' ? 2 : 3;
    
    return Array.from({ length: layerCount }, (_, index) => ({
      id: `aurora-layer-${index}`,
      delay: index * 2,
      scale: 1 + (index * 0.2),
      opacity: 1 - (index * 0.3),
      direction: index % 2 === 0 ? 'normal' : 'reverse'
    }));
  }, [auroraConfig.intensity]);

  // Don't render if disabled or reduced motion is preferred
  if (!auroraConfig.enabled || config.globalSettings.reduceMotion) {
    return (
      <div className={cn('relative', className)}>
        {children}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative overflow-hidden',
        // Base aurora container
        '[--aurora-opacity:0.8]',
        '[--aurora-duration:8s]',
        '[--aurora-wave-amplitude:100px]',
        '[--aurora-wave-frequency:0.02]',
        '[--aurora-blend-mode:screen]',
        className
      )}
      style={cssProps as React.CSSProperties}
    >
      {/* Aurora Layers */}
      {auroraLayers.map((layer) => (
        <div
          key={layer.id}
          className={cn(
            'absolute inset-0 aurora-layer',
            // GPU acceleration
            'will-change-transform',
            'backface-hidden',
            // Blend mode
            `mix-blend-${auroraConfig.blendMode}`,
            // Animation classes
            'animate-aurora-wave'
          )}
          style={{
            animationDelay: `${layer.delay}s`,
            animationDirection: layer.direction,
            opacity: layer.opacity,
            transform: `scale(${layer.scale})`
          }}
        >
          {/* Primary Aurora Gradient */}
          <div
            className={cn(
              'absolute inset-0',
              'bg-gradient-to-br',
              'animate-aurora-drift'
            )}
            style={{
              background: `
                radial-gradient(
                  ellipse 80% 50% at 50% -20%,
                  ${gradientStops[0]?.color}40 0%,
                  transparent 50%
                ),
                radial-gradient(
                  ellipse 60% 40% at 80% 50%,
                  ${gradientStops[1]?.color}30 0%,
                  transparent 50%
                ),
                radial-gradient(
                  ellipse 70% 45% at 20% 80%,
                  ${gradientStops[2]?.color}35 0%,
                  transparent 50%
                )
              `,
              animationDelay: `${layer.delay + 1}s`
            }}
          />
          
          {/* Secondary Wave Pattern */}
          <div
            className={cn(
              'absolute inset-0',
              'bg-gradient-to-t',
              'animate-aurora-pulse'
            )}
            style={{
              background: `
                linear-gradient(
                  45deg,
                  transparent 0%,
                  ${gradientStops[0]?.color}20 25%,
                  ${gradientStops[1]?.color}15 50%,
                  ${gradientStops[2]?.color}25 75%,
                  transparent 100%
                )
              `,
              animationDelay: `${layer.delay + 2}s`,
              transform: `translateY(var(--aurora-offset-${layer.id.split('-')[2] || 0}))`,
            }}
          />
        </div>
      ))}

      {/* Overlay Pattern for Texture */}
      <div 
        className={cn(
          'absolute inset-0',
          'opacity-20',
          'pointer-events-none',
          'bg-gradient-to-br from-transparent via-white/5 to-transparent',
          'animate-aurora-shimmer'
        )}
        style={{
          backgroundImage: `
            radial-gradient(circle at 20% 80%, rgba(255,255,255,0.1) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(255,255,255,0.1) 0%, transparent 50%),
            radial-gradient(circle at 40% 40%, rgba(255,255,255,0.05) 0%, transparent 50%)
          `
        }}
      />

      {/* Content Container */}
      <div className="relative z-10">
        {children}
      </div>

      {/* Responsive Performance Styles */}
      <style jsx>{`
        @keyframes aurora-wave {
          0%, 100% {
            transform: 
              translateX(0px) 
              translateY(0px) 
              rotate(0deg)
              scale(var(--scale, 1));
          }
          25% {
            transform: 
              translateX(var(--aurora-wave-amplitude)) 
              translateY(calc(var(--aurora-wave-amplitude) * 0.5)) 
              rotate(1deg)
              scale(var(--scale, 1));
          }
          50% {
            transform: 
              translateX(0px) 
              translateY(var(--aurora-wave-amplitude)) 
              rotate(0deg)
              scale(var(--scale, 1));
          }
          75% {
            transform: 
              translateX(calc(var(--aurora-wave-amplitude) * -1)) 
              translateY(calc(var(--aurora-wave-amplitude) * 0.5)) 
              rotate(-1deg)
              scale(var(--scale, 1));
          }
        }

        @keyframes aurora-drift {
          0%, 100% {
            transform: translateX(0px) translateY(0px) scale(1);
          }
          33% {
            transform: translateX(30px) translateY(-20px) scale(1.1);
          }
          66% {
            transform: translateX(-20px) translateY(30px) scale(0.9);
          }
        }

        @keyframes aurora-pulse {
          0%, 100% {
            opacity: var(--aurora-opacity);
            filter: blur(0px);
          }
          50% {
            opacity: calc(var(--aurora-opacity) * 0.7);
            filter: blur(1px);
          }
        }

        @keyframes aurora-shimmer {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }

        .aurora-layer {
          animation-duration: var(--aurora-duration);
          animation-timing-function: cubic-bezier(0.4, 0, 0.6, 1);
          animation-iteration-count: infinite;
        }

        .animate-aurora-wave {
          animation-name: aurora-wave;
        }

        .animate-aurora-drift {
          animation-name: aurora-drift;
          animation-duration: calc(var(--aurora-duration) * 1.5);
        }

        .animate-aurora-pulse {
          animation-name: aurora-pulse;
          animation-duration: calc(var(--aurora-duration) * 2);
        }

        .animate-aurora-shimmer {
          animation-name: aurora-shimmer;
          animation-duration: calc(var(--aurora-duration) * 3);
        }

        /* Performance optimizations */
        @media (prefers-reduced-motion: reduce) {
          .aurora-layer,
          .animate-aurora-wave,
          .animate-aurora-drift,
          .animate-aurora-pulse,
          .animate-aurora-shimmer {
            animation: none !important;
          }
        }

        /* Mobile optimizations */
        @media (max-width: 768px) {
          .aurora-layer {
            animation-duration: calc(var(--aurora-duration) * 1.5);
          }
        }

        /* High contrast mode */
        @media (prefers-contrast: high) {
          .aurora-layer {
            opacity: 0.5;
          }
        }
      `}</style>
    </div>
  );
}

// Preset Aurora variants for different moods
export function NeonVoltageAurora({ children, ...props }: Omit<AuroraBackgroundProps, 'config'>) {
  return (
    <AuroraBackground
      config={{
        colors: [
          NEON_VOLTAGE_COLORS.primary.neonPink,
          NEON_VOLTAGE_COLORS.primary.electricCyan,
          NEON_VOLTAGE_COLORS.primary.voltPurple
        ],
        intensity: 'high',
        animationDuration: 8,
        blendMode: 'screen'
      }}
      {...props}
    >
      {children}
    </AuroraBackground>
  );
}

export function SubtleAurora({ children, ...props }: Omit<AuroraBackgroundProps, 'config'>) {
  return (
    <AuroraBackground
      config={{
        intensity: 'low',
        opacity: 0.4,
        animationDuration: 15,
        blendMode: 'soft-light'
      }}
      {...props}
    >
      {children}
    </AuroraBackground>
  );
}

export function IntenseAurora({ children, ...props }: Omit<AuroraBackgroundProps, 'config'>) {
  return (
    <AuroraBackground
      config={{
        intensity: 'high',
        opacity: 0.9,
        animationDuration: 5,
        blendMode: 'screen',
        gradientCount: 4
      }}
      {...props}
    >
      {children}
    </AuroraBackground>
  );
}