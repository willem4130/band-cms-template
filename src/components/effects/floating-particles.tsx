'use client';

import React, { useRef, useEffect, useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import { FloatingParticlesProps, NEON_VOLTAGE_COLORS } from '@/types/effects';
import { useEffectsConfig } from '@/lib/effects/effects-config';

/**
 * Floating Particles Component
 * 
 * Background particle system with geometric shapes
 * CSS-only animations for optimal performance
 * Intersection Observer optimization and configurable density
 */
export function FloatingParticles({
  config: configOverride,
  className,
  containerRef
}: FloatingParticlesProps) {
  const { config } = useEffectsConfig();
  const particlesRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [isClient, setIsClient] = useState(false);
  
  // Only render on client to avoid hydration mismatch
  useEffect(() => {
    setIsClient(true);
  }, []);
  
  // Merge configuration with overrides
  const particlesConfig = {
    ...config.particles,
    ...configOverride
  };

  // Create a stable seed for reproducible randomness
  const createSeededRandom = (seed: number) => {
    let x = Math.sin(seed) * 10000;
    return () => {
      x = Math.sin(++seed) * 10000;
      return x - Math.floor(x);
    };
  };

  // Generate particles data with seeded random for consistency
  const particles = useMemo(() => {
    if (!particlesConfig.enabled || !isClient) return [];

    const count = particlesConfig.particleCount;
    const shapes = particlesConfig.shapes || ['circle', 'diamond'];
    const colors = particlesConfig.colors || [
      NEON_VOLTAGE_COLORS.primary.electricCyan,
      NEON_VOLTAGE_COLORS.primary.voltPurple
    ];

    return Array.from({ length: count }, (_, index) => {
      const random = createSeededRandom(index + 1000); // Stable seed per particle
      const size = random() * (particlesConfig.particleSize.max - particlesConfig.particleSize.min) + particlesConfig.particleSize.min;
      
      return {
        id: `particle-${index}`,
        x: random() * 100, // Percentage
        y: random() * 100, // Percentage
        size,
        shape: shapes[Math.floor(random() * shapes.length)],
        color: colors[Math.floor(random() * colors.length)],
        opacity: random() * 0.8 + 0.2,
        animationDelay: random() * 10, // Seconds
        animationDuration: random() * 20 + 10, // 10-30 seconds
        rotationSpeed: (random() - 0.5) * 2, // -1 to 1
        floatDirection: random() > 0.5 ? 1 : -1,
        floatAmplitude: random() * particlesConfig.floatRange + 10,
        pulsePhase: random() * Math.PI * 2, // Random phase for pulse animation
      };
    });
  }, [particlesConfig, isClient]);

  // Intersection Observer for performance optimization
  useEffect(() => {
    if (!particlesRef.current || config.globalSettings.reduceMotion || typeof window === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setIsVisible(entry.isIntersecting);
        });
      },
      { 
        threshold: 0,
        rootMargin: '50px' // Start animating slightly before visible
      }
    );

    observer.observe(particlesRef.current);

    return () => observer.disconnect();
  }, [config.globalSettings.reduceMotion]);

  // Generate shape SVG based on type
  const generateShapeContent = (shape: string, size: number, color: string) => {
    const baseProps = {
      width: size,
      height: size,
      className: 'particle-shape'
    };

    switch (shape) {
      case 'circle':
        return (
          <svg {...baseProps} viewBox="0 0 10 10">
            <circle
              cx="5"
              cy="5"
              r="4"
              fill={color}
              className="particle-fill"
            />
          </svg>
        );
      
      case 'square':
        return (
          <svg {...baseProps} viewBox="0 0 10 10">
            <rect
              x="1"
              y="1"
              width="8"
              height="8"
              fill={color}
              className="particle-fill"
            />
          </svg>
        );
      
      case 'triangle':
        return (
          <svg {...baseProps} viewBox="0 0 10 10">
            <polygon
              points="5,1 9,8 1,8"
              fill={color}
              className="particle-fill"
            />
          </svg>
        );
      
      case 'diamond':
        return (
          <svg {...baseProps} viewBox="0 0 10 10">
            <polygon
              points="5,1 9,5 5,9 1,5"
              fill={color}
              className="particle-fill"
            />
          </svg>
        );
      
      default:
        return (
          <div
            style={{
              width: size,
              height: size,
              backgroundColor: color,
              borderRadius: '50%'
            }}
            className="particle-shape particle-fill"
          />
        );
    }
  };

  // Don't render if disabled, reduced motion, or not client-side
  if (!particlesConfig.enabled || config.globalSettings.reduceMotion || !isClient) {
    return null;
  }

  return (
    <div
      ref={particlesRef}
      className={cn(
        'fixed inset-0 pointer-events-none overflow-hidden',
        'particles-container',
        !isVisible && 'particles-paused',
        className
      )}
      style={{
        '--particles-intensity': particlesConfig.intensity,
        '--particles-speed': particlesConfig.speed,
        '--particles-float-range': `${particlesConfig.floatRange}px`,
        '--particles-rotation-speed': particlesConfig.rotationSpeed,
        zIndex: -1, // Behind content
      } as React.CSSProperties}
    >
      {particles.map((particle) => (
        <div
          key={particle.id}
          className={cn(
            'absolute particle',
            `particle-${particle.shape}`,
            particlesConfig.fadeInOut && 'particle-fade',
            isVisible ? 'particle-animate' : 'particle-pause'
          )}
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            opacity: particle.opacity,
            animationDelay: `${particle.animationDelay}s`,
            animationDuration: `${particle.animationDuration}s`,
            '--particle-float-amplitude': `${particle.floatAmplitude}px`,
            '--particle-rotation-speed': `${particle.rotationSpeed}s`,
            '--particle-float-direction': particle.floatDirection,
            '--particle-pulse-phase': `${particle.pulsePhase}rad`,
          } as React.CSSProperties}
        >
          {generateShapeContent(particle.shape, particle.size, particle.color)}
        </div>
      ))}

      {/* Enhanced CSS Animations */}
      <style jsx>{`
        .particles-container {
          will-change: opacity;
        }

        .particle {
          will-change: transform, opacity;
          transform-origin: center center;
          backface-visibility: hidden;
          perspective: 1000px;
        }

        .particle-animate {
          animation: 
            particle-float var(--animation-duration, 20s) ease-in-out infinite,
            particle-rotate var(--particle-rotation-speed, 10s) linear infinite,
            particle-drift var(--animation-duration, 25s) ease-in-out infinite;
        }

        .particle-fade {
          animation: 
            particle-float var(--animation-duration, 20s) ease-in-out infinite,
            particle-rotate var(--particle-rotation-speed, 10s) linear infinite,
            particle-drift var(--animation-duration, 25s) ease-in-out infinite,
            particle-pulse calc(var(--animation-duration, 20s) * 0.5) ease-in-out infinite;
        }

        .particle-pause {
          animation-play-state: paused;
        }

        .particles-paused .particle {
          animation-play-state: paused;
        }

        .particle-shape {
          filter: drop-shadow(0 0 2px currentColor);
        }

        .particle-fill {
          transition: fill 0.3s ease;
        }

        /* Hover effects for interactive particles */
        @media (hover: hover) {
          .particles-container:hover .particle {
            animation-duration: calc(var(--animation-duration, 20s) * 0.7);
          }
          
          .particles-container:hover .particle-shape {
            filter: drop-shadow(0 0 4px currentColor);
          }
        }

        /* Core animations */
        @keyframes particle-float {
          0%, 100% {
            transform: translateY(0px) translateX(0px);
          }
          25% {
            transform: 
              translateY(calc(var(--particle-float-amplitude) * var(--particle-float-direction))) 
              translateX(calc(var(--particle-float-amplitude) * 0.5));
          }
          50% {
            transform: 
              translateY(calc(var(--particle-float-amplitude) * var(--particle-float-direction) * 0.5)) 
              translateX(calc(var(--particle-float-amplitude) * var(--particle-float-direction)));
          }
          75% {
            transform: 
              translateY(calc(var(--particle-float-amplitude) * var(--particle-float-direction) * -0.5)) 
              translateX(calc(var(--particle-float-amplitude) * 0.3));
          }
        }

        @keyframes particle-rotate {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(calc(360deg * var(--particle-float-direction)));
          }
        }

        @keyframes particle-drift {
          0%, 100% {
            transform: translate(0px, 0px);
          }
          33% {
            transform: translate(20px, -15px);
          }
          66% {
            transform: translate(-15px, 20px);
          }
        }

        @keyframes particle-pulse {
          0%, 100% {
            opacity: var(--base-opacity, 0.6);
            transform: scale(1);
          }
          50% {
            opacity: calc(var(--base-opacity, 0.6) * 1.5);
            transform: scale(1.1);
          }
        }

        /* Shape-specific animations */
        .particle-circle .particle-shape {
          animation: particle-glow 4s ease-in-out infinite;
        }

        .particle-diamond .particle-shape {
          animation: particle-sparkle 3s ease-in-out infinite;
        }

        .particle-triangle .particle-shape {
          animation: particle-spin-slow 8s linear infinite;
        }

        .particle-square .particle-shape {
          animation: particle-morph 6s ease-in-out infinite;
        }

        @keyframes particle-glow {
          0%, 100% {
            filter: drop-shadow(0 0 2px currentColor);
          }
          50% {
            filter: drop-shadow(0 0 8px currentColor) brightness(1.2);
          }
        }

        @keyframes particle-sparkle {
          0%, 100% {
            filter: drop-shadow(0 0 2px currentColor);
            transform: scale(1);
          }
          25% {
            filter: drop-shadow(0 0 6px currentColor) brightness(1.3);
            transform: scale(1.1);
          }
          75% {
            filter: drop-shadow(0 0 4px currentColor);
            transform: scale(0.95);
          }
        }

        @keyframes particle-spin-slow {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes particle-morph {
          0%, 100% {
            border-radius: 0%;
          }
          50% {
            border-radius: 50%;
          }
        }

        /* Performance optimizations */
        @media (max-width: 768px) {
          .particle {
            animation-duration: calc(var(--animation-duration, 20s) * 1.5) !important;
          }
        }

        /* Reduced motion support */
        @media (prefers-reduced-motion: reduce) {
          .particle {
            animation: none !important;
            opacity: 0.3;
          }
        }

        /* High contrast mode */
        @media (prefers-contrast: high) {
          .particle-shape {
            filter: none;
          }
        }

        /* Print styles */
        @media print {
          .particles-container {
            display: none;
          }
        }
      `}</style>
    </div>
  );
}

// Preset particle variants
export function NeonParticles(props: Omit<FloatingParticlesProps, 'config'>) {
  return (
    <FloatingParticles
      config={{
        particleCount: 60,
        particleSize: { min: 3, max: 12 },
        shapes: ['circle', 'diamond'],
        colors: [
          NEON_VOLTAGE_COLORS.primary.neonPink + '80', // 50% opacity
          NEON_VOLTAGE_COLORS.primary.electricCyan + '80',
          NEON_VOLTAGE_COLORS.primary.voltPurple + '80'
        ],
        floatRange: 80,
        rotationSpeed: 1.5,
        fadeInOut: true,
        intensity: 'high'
      }}
      {...props}
    />
  );
}

export function SubtleParticles(props: Omit<FloatingParticlesProps, 'config'>) {
  return (
    <FloatingParticles
      config={{
        particleCount: 20,
        particleSize: { min: 2, max: 6 },
        shapes: ['circle'],
        colors: ['rgba(255, 255, 255, 0.1)', 'rgba(255, 255, 255, 0.05)'],
        floatRange: 30,
        rotationSpeed: 0.5,
        fadeInOut: true,
        intensity: 'low'
      }}
      {...props}
    />
  );
}

export function IntenseParticles(props: Omit<FloatingParticlesProps, 'config'>) {
  return (
    <FloatingParticles
      config={{
        particleCount: 100,
        particleSize: { min: 4, max: 16 },
        shapes: ['circle', 'diamond', 'triangle', 'square'],
        colors: [
          NEON_VOLTAGE_COLORS.primary.neonPink,
          NEON_VOLTAGE_COLORS.primary.electricCyan,
          NEON_VOLTAGE_COLORS.primary.voltPurple,
          NEON_VOLTAGE_COLORS.primary.neonGreen
        ],
        floatRange: 120,
        rotationSpeed: 2,
        fadeInOut: true,
        intensity: 'high'
      }}
      {...props}
    />
  );
}