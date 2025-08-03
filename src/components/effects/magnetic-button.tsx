'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { gsap } from 'gsap';
import { cn } from '@/lib/utils';
import { MagneticButtonProps } from '@/types/effects';
import { useEffectsConfig } from '@/lib/effects/effects-config';
import { Button } from '@/components/ui/button';

/**
 * Magnetic Button Component
 * 
 * Interactive button with magnetic cursor effects using GSAP
 * Features smooth animations, configurable magnetic strength,
 * and performance-optimized hover interactions
 */
export function MagneticButton({
  config: configOverride,
  className,
  children,
  onClick,
  disabled = false,
  ...buttonProps
}: MagneticButtonProps) {
  const { config, getGSAPSettings } = useEffectsConfig();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  
  // Merge configuration with overrides
  const magneticConfig = {
    ...config.magnetic,
    ...configOverride
  };

  // GSAP timeline for smooth animations
  const magneticTimeline = useRef<gsap.core.Timeline | null>(null);

  // Initialize GSAP timeline
  useEffect(() => {
    if (!buttonRef.current || !magneticConfig.enabled || config.globalSettings.reduceMotion) {
      return;
    }

    magneticTimeline.current = gsap.timeline({ paused: true });
    
    // Set initial state
    gsap.set(buttonRef.current, {
      ...getGSAPSettings(),
      transformOrigin: 'center center'
    });

    return () => {
      magneticTimeline.current?.kill();
    };
  }, [magneticConfig.enabled, config.globalSettings.reduceMotion, getGSAPSettings]);

  // Handle mouse enter
  const handleMouseEnter = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    if (!buttonRef.current || disabled || !magneticConfig.enabled || config.globalSettings.reduceMotion) {
      return;
    }

    setIsHovered(true);
    
    const rect = buttonRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    // Initial magnetic attraction
    gsap.to(buttonRef.current, {
      ...getGSAPSettings(),
      scale: magneticConfig.scaleFactor,
      duration: 0.3,
      ease: 'power2.out'
    });

    // Add glow effect
    gsap.to(buttonRef.current, {
      boxShadow: `0 0 20px rgba(var(--primary-rgb, 255, 255, 255), 0.5)`,
      duration: 0.3,
      ease: 'power2.out'
    });
  }, [disabled, magneticConfig, config.globalSettings.reduceMotion, getGSAPSettings]);

  // Handle mouse leave
  const handleMouseLeave = useCallback(() => {
    if (!buttonRef.current || !magneticConfig.enabled || config.globalSettings.reduceMotion) {
      return;
    }

    setIsHovered(false);
    
    // Return to original position and scale
    gsap.to(buttonRef.current, {
      ...getGSAPSettings(),
      x: 0,
      y: 0,
      rotation: 0,
      scale: 1,
      boxShadow: 'none',
      duration: magneticConfig.returnSpeed,
      ease: 'elastic.out(1, 0.3)'
    });
  }, [magneticConfig, config.globalSettings.reduceMotion, getGSAPSettings]);

  // Handle mouse move for magnetic effect
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    if (!buttonRef.current || !isHovered || disabled || !magneticConfig.enabled || config.globalSettings.reduceMotion) {
      return;
    }

    const rect = buttonRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    // Calculate distance from center
    const deltaX = e.clientX - centerX;
    const deltaY = e.clientY - centerY;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    
    // Apply magnetic effect only within attraction radius
    if (distance < magneticConfig.attractionRadius) {
      const strength = magneticConfig.magneticStrength;
      const rotation = magneticConfig.rotationIntensity;
      
      // Calculate magnetic pull
      const pullX = deltaX * strength;
      const pullY = deltaY * strength;
      const rotationAmount = (deltaX * rotation) / rect.width;
      
      setMousePosition({ x: pullX, y: pullY });
      
      // Apply smooth magnetic transformation
      gsap.to(buttonRef.current, {
        ...getGSAPSettings(),
        x: pullX,
        y: pullY,
        rotation: rotationAmount,
        duration: 0.3,
        ease: 'power2.out'
      });
    }
  }, [isHovered, disabled, magneticConfig, config.globalSettings.reduceMotion, getGSAPSettings]);

  // Handle click with ripple effect
  const handleClick = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    if (!buttonRef.current || disabled || !magneticConfig.enabled || typeof document === 'undefined') {
      onClick?.();
      return;
    }

    // Create click ripple effect
    const rect = buttonRef.current.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;
    
    // Create ripple element
    const ripple = document.createElement('span');
    ripple.className = 'magnetic-ripple';
    ripple.style.cssText = `
      position: absolute;
      width: ${size}px;
      height: ${size}px;
      left: ${x}px;
      top: ${y}px;
      background: rgba(255, 255, 255, 0.3);
      border-radius: 50%;
      pointer-events: none;
      transform: scale(0);
      z-index: 1;
    `;
    
    buttonRef.current.appendChild(ripple);
    
    // Animate ripple
    gsap.to(ripple, {
      scale: 2,
      opacity: 0,
      duration: 0.6,
      ease: 'power2.out',
      onComplete: () => {
        ripple.remove();
      }
    });

    // Button press animation
    gsap.to(buttonRef.current, {
      scale: magneticConfig.scaleFactor * 0.95,
      duration: 0.1,
      ease: 'power2.out',
      yoyo: true,
      repeat: 1
    });

    onClick?.();
  }, [disabled, magneticConfig, onClick]);

  // Don't apply magnetic effects if disabled or reduced motion
  if (!magneticConfig.enabled || config.globalSettings.reduceMotion) {
    return (
      <Button
        ref={buttonRef}
        className={className}
        onClick={onClick}
        disabled={disabled}
        {...buttonProps}
      >
        {children}
      </Button>
    );
  }

  return (
    <Button
      ref={buttonRef}
      className={cn(
        'relative overflow-hidden',
        'transition-none', // Disable default transitions, use GSAP instead
        'will-change-transform',
        // Add magnetic cursor hint
        isHovered && 'cursor-none',
        className
      )}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseMove={handleMouseMove}
      onClick={handleClick}
      disabled={disabled}
      style={{
        // CSS custom properties for theming
        '--magnetic-strength': magneticConfig.magneticStrength,
        '--attraction-radius': `${magneticConfig.attractionRadius}px`,
        '--scale-factor': magneticConfig.scaleFactor,
      } as React.CSSProperties}
      {...buttonProps}
    >
      {children}
      
      {/* Magnetic field visualizer (only visible on hover in dev mode) */}
      {process.env.NODE_ENV === 'development' && isHovered && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(circle ${magneticConfig.attractionRadius}px at center, rgba(255,255,255,0.1) 0%, transparent 70%)`,
            transform: `translate(${mousePosition.x}px, ${mousePosition.y}px)`
          }}
        />
      )}

      {/* Enhanced styles */}
      <style jsx>{`
        .magnetic-ripple {
          animation: magnetic-ripple-animation 0.6s ease-out forwards;
        }

        @keyframes magnetic-ripple-animation {
          to {
            transform: scale(2);
            opacity: 0;
          }
        }

        /* Custom cursor for magnetic buttons */
        @media (hover: hover) and (pointer: fine) {
          .cursor-none {
            cursor: none;
          }
          
          .cursor-none::after {
            content: '';
            position: fixed;
            top: 0;
            left: 0;
            width: 20px;
            height: 20px;
            background: radial-gradient(circle, rgba(var(--primary-rgb, 255, 255, 255), 0.8) 0%, transparent 70%);
            border-radius: 50%;
            pointer-events: none;
            z-index: 9999;
            transform: translate(-50%, -50%);
            animation: magnetic-cursor-pulse 2s ease-in-out infinite;
          }
        }

        @keyframes magnetic-cursor-pulse {
          0%, 100% {
            transform: translate(-50%, -50%) scale(1);
            opacity: 0.8;
          }
          50% {
            transform: translate(-50%, -50%) scale(1.2);
            opacity: 0.6;
          }
        }

        /* Accessibility: Respect reduced motion */
        @media (prefers-reduced-motion: reduce) {
          .magnetic-ripple {
            animation: none !important;
          }
          
          .cursor-none::after {
            animation: none !important;
          }
        }
      `}</style>
    </Button>
  );
}

// Enhanced magnetic button variants
export function NeonMagneticButton({ children, ...props }: Omit<MagneticButtonProps, 'config'>) {
  return (
    <MagneticButton
      config={{
        magneticStrength: 0.4,
        attractionRadius: 120,
        scaleFactor: 1.1,
        rotationIntensity: 3,
        intensity: 'high'
      }}
      className={cn(
        'bg-gradient-to-r from-pink-500 to-cyan-500',
        'text-white font-bold',
        'shadow-lg shadow-pink-500/25',
        'border border-pink-400/50',
        props.className
      )}
      {...props}
    >
      {children}
    </MagneticButton>
  );
}

export function SubtleMagneticButton({ children, ...props }: Omit<MagneticButtonProps, 'config'>) {
  return (
    <MagneticButton
      config={{
        magneticStrength: 0.15,
        attractionRadius: 80,
        scaleFactor: 1.03,
        rotationIntensity: 1,
        intensity: 'low'
      }}
      {...props}
    >
      {children}
    </MagneticButton>
  );
}

export function IntenseMagneticButton({ children, ...props }: Omit<MagneticButtonProps, 'config'>) {
  return (
    <MagneticButton
      config={{
        magneticStrength: 0.6,
        attractionRadius: 150,
        scaleFactor: 1.15,
        rotationIntensity: 5,
        intensity: 'high',
        returnSpeed: 0.6
      }}
      className={cn(
        'transform-gpu',
        'hover:shadow-2xl',
        props.className
      )}
      {...props}
    >
      {children}
    </MagneticButton>
  );
}