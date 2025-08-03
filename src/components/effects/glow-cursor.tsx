'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { GlowCursorProps, NEON_VOLTAGE_COLORS } from '@/types/effects';
import { useEffectsConfig } from '@/lib/effects/effects-config';

/**
 * Glow Cursor Component
 * 
 * Custom cursor with neon glow effect that follows mouse movement
 * Features smooth transitions, color changes, and click effects
 * Optimized for performance with requestAnimationFrame
 */
export function GlowCursor({
  config: configOverride,
  className
}: GlowCursorProps) {
  const { config } = useEffectsConfig();
  const cursorRef = useRef<HTMLDivElement>(null);
  const trailRefs = useRef<HTMLDivElement[]>([]);
  const [isVisible, setIsVisible] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [currentColor, setCurrentColor] = useState<string>(NEON_VOLTAGE_COLORS.primary.neonPink);
  const mousePosition = useRef({ x: 0, y: 0 });
  const targetPosition = useRef({ x: 0, y: 0 });
  const animationFrame = useRef<number | null>(null);

  // Merge configuration with overrides
  const glowConfig = {
    ...config.glowCursor,
    ...configOverride
  };

  // Colors for different interactive states
  const cursorColors = {
    default: glowConfig.colors?.[0] || NEON_VOLTAGE_COLORS.primary.neonPink,
    hover: NEON_VOLTAGE_COLORS.primary.electricCyan,
    click: NEON_VOLTAGE_COLORS.primary.voltPurple,
    text: NEON_VOLTAGE_COLORS.accent.synthBlue
  };

  // Update cursor position with smooth interpolation
  const updateCursorPosition = useCallback(() => {
    if (!cursorRef.current || !glowConfig.enabled) return;

    // Smooth interpolation for natural movement
    const lerp = 0.15;
    targetPosition.current.x += (mousePosition.current.x - targetPosition.current.x) * lerp;
    targetPosition.current.y += (mousePosition.current.y - targetPosition.current.y) * lerp;

    const cursor = cursorRef.current;
    cursor.style.transform = `translate3d(${targetPosition.current.x}px, ${targetPosition.current.y}px, 0)`;

    // Update trail positions
    trailRefs.current.forEach((trail, index) => {
      if (!trail) return;
      
      const delay = (index + 1) * 0.1;
      const trailX = targetPosition.current.x + Math.sin(Date.now() * 0.001 + index) * 2;
      const trailY = targetPosition.current.y + Math.cos(Date.now() * 0.001 + index) * 2;
      
      trail.style.transform = `translate3d(${trailX}px, ${trailY}px, 0)`;
      trail.style.opacity = `${0.6 - (index * 0.1)}`;
    });

    animationFrame.current = requestAnimationFrame(updateCursorPosition);
  }, [glowConfig.enabled]);

  // Handle mouse movement
  const handleMouseMove = useCallback((e: MouseEvent) => {
    mousePosition.current.x = e.clientX;
    mousePosition.current.y = e.clientY;
    
    if (!isVisible) setIsVisible(true);
  }, [isVisible]);

  // Handle mouse enter/leave
  const handleMouseEnter = useCallback(() => setIsVisible(true), []);
  const handleMouseLeave = useCallback(() => setIsVisible(false), []);

  // Handle click effects
  const handleMouseDown = useCallback(() => {
    setIsClicking(true);
    if (glowConfig.clickEffect) {
      setCurrentColor(cursorColors.click);
    }
  }, [glowConfig.clickEffect, cursorColors.click]);

  const handleMouseUp = useCallback(() => {
    setIsClicking(false);
    setCurrentColor(cursorColors.default);
  }, [cursorColors.default]);

  // Detect hover states for color changes
  const handleElementHover = useCallback((e: MouseEvent) => {
    const target = e.target as HTMLElement;
    
    if (target.tagName === 'BUTTON' || target.tagName === 'A' || target.getAttribute('role') === 'button') {
      setCurrentColor(cursorColors.hover);
    } else if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.contentEditable === 'true') {
      setCurrentColor(cursorColors.text);
    } else {
      setCurrentColor(cursorColors.default);
    }
  }, [cursorColors]);

  // Initialize cursor tracking
  useEffect(() => {
    // Only run in browser environment
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    if (!glowConfig.enabled || config.globalSettings.reduceMotion) return;

    // Hide default cursor
    document.body.style.cursor = 'none';
    
    // Add event listeners
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseenter', handleMouseEnter);
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('mouseover', handleElementHover);

    // Start animation loop
    updateCursorPosition();

    return () => {
      // Restore default cursor
      document.body.style.cursor = '';
      
      // Remove event listeners
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseenter', handleMouseEnter);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('mouseover', handleElementHover);

      // Cancel animation
      if (animationFrame.current) {
        cancelAnimationFrame(animationFrame.current);
      }
    };
  }, [
    glowConfig.enabled,
    config.globalSettings.reduceMotion,
    handleMouseMove,
    handleMouseEnter,
    handleMouseLeave,
    handleMouseDown,
    handleMouseUp,
    handleElementHover,
    updateCursorPosition
  ]);

  // Don't render on mobile or if disabled
  if (!glowConfig.enabled || 
      config.globalSettings.reduceMotion || 
      (typeof window !== 'undefined' && 'ontouchstart' in window)) {
    return null;
  }

  return (
    <div className="glow-cursor-container">
      {/* Main cursor */}
      <div
        ref={cursorRef}
        className={cn(
          'glow-cursor',
          'fixed top-0 left-0 pointer-events-none z-[9999]',
          'will-change-transform',
          isVisible ? 'opacity-100' : 'opacity-0',
          isClicking && 'glow-cursor-clicking',
          className
        )}
        style={{
          '--cursor-size': `${glowConfig.glowSize}px`,
          '--cursor-color': currentColor,
          '--blur-radius': `${glowConfig.blurRadius}px`,
          transition: glowConfig.colorTransition ? 'color 0.3s ease' : 'none',
        } as React.CSSProperties}
      >
        {/* Core cursor dot */}
        <div
          className="glow-cursor-core"
          style={{
            width: '4px',
            height: '4px',
            backgroundColor: currentColor,
            borderRadius: '50%',
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            boxShadow: `0 0 ${glowConfig.blurRadius}px ${currentColor}`,
          }}
        />

        {/* Outer glow ring */}
        <div
          className="glow-cursor-ring"
          style={{
            width: `${glowConfig.glowSize}px`,
            height: `${glowConfig.glowSize}px`,
            border: `1px solid ${currentColor}40`,
            borderRadius: '50%',
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            background: `radial-gradient(circle, ${currentColor}10 0%, transparent 70%)`,
            boxShadow: `0 0 ${glowConfig.blurRadius * 2}px ${currentColor}30`,
          }}
        />
      </div>

      {/* Cursor trail */}
      {glowConfig.trailLength > 0 && Array.from({ length: glowConfig.trailLength }, (_, index) => (
        <div
          key={`trail-${index}`}
          ref={(el) => {
            if (el) trailRefs.current[index] = el;
          }}
          className={cn(
            'glow-cursor-trail',
            'fixed top-0 left-0 pointer-events-none z-[9998]',
            'will-change-transform',
            isVisible ? 'opacity-100' : 'opacity-0'
          )}
          style={{
            width: `${Math.max(2, glowConfig.glowSize * 0.3 - index)}px`,
            height: `${Math.max(2, glowConfig.glowSize * 0.3 - index)}px`,
            backgroundColor: currentColor,
            borderRadius: '50%',
            transform: 'translate(-50%, -50%)',
            opacity: Math.max(0.1, 0.6 - (index * 0.1)),
            filter: `blur(${index}px)`,
            transition: 'opacity 0.3s ease',
          }}
        />
      ))}

      {/* Enhanced styles */}
      <style jsx>{`
        .glow-cursor-container {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 9999;
        }

        .glow-cursor {
          transition: opacity 0.3s ease, transform 0.1s ease;
        }

        .glow-cursor-clicking {
          animation: cursor-click-pulse 0.3s ease-out;
        }

        .glow-cursor-core {
          animation: cursor-core-pulse 2s ease-in-out infinite;
        }

        .glow-cursor-ring {
          animation: cursor-ring-rotate 4s linear infinite;
        }

        .glow-cursor-trail {
          animation: cursor-trail-float 2s ease-in-out infinite;
        }

        @keyframes cursor-click-pulse {
          0% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.5);
          }
          100% {
            transform: scale(1);
          }
        }

        @keyframes cursor-core-pulse {
          0%, 100% {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1);
          }
          50% {
            opacity: 0.8;
            transform: translate(-50%, -50%) scale(1.1);
          }
        }

        @keyframes cursor-ring-rotate {
          from {
            transform: translate(-50%, -50%) rotate(0deg);
          }
          to {
            transform: translate(-50%, -50%) rotate(360deg);
          }
        }

        @keyframes cursor-trail-float {
          0%, 100% {
            transform: translate(-50%, -50%) scale(1);
          }
          50% {
            transform: translate(-50%, -50%) scale(1.05);
          }
        }

        /* Hover state adjustments */
        .glow-cursor:hover .glow-cursor-core {
          animation-duration: 1s;
        }

        .glow-cursor:hover .glow-cursor-ring {
          animation-duration: 2s;
        }

        /* Performance optimizations */
        .glow-cursor,
        .glow-cursor-trail {
          backface-visibility: hidden;
          perspective: 1000px;
        }

        /* Accessibility: Hide for users who prefer reduced motion */
        @media (prefers-reduced-motion: reduce) {
          .glow-cursor-container {
            display: none !important;
          }
        }

        /* Hide on touch devices */
        @media (hover: none) {
          .glow-cursor-container {
            display: none !important;
          }
        }

        /* High contrast mode adjustments */
        @media (prefers-contrast: high) {
          .glow-cursor-core,
          .glow-cursor-ring {
            filter: none;
            box-shadow: none;
          }
        }
      `}</style>
    </div>
  );
}

// Preset cursor variants
export function NeonGlowCursor(props: Omit<GlowCursorProps, 'config'>) {
  return (
    <GlowCursor
      config={{
        glowSize: 30,
        trailLength: 8,
        blurRadius: 20,
        colors: [NEON_VOLTAGE_COLORS.primary.neonPink],
        colorTransition: true,
        clickEffect: true,
        intensity: 'high'
      }}
      {...props}
    />
  );
}

export function SubtleGlowCursor(props: Omit<GlowCursorProps, 'config'>) {
  return (
    <GlowCursor
      config={{
        glowSize: 15,
        trailLength: 3,
        blurRadius: 8,
        colors: ['rgba(255, 255, 255, 0.6)'],
        colorTransition: false,
        clickEffect: false,
        intensity: 'low'
      }}
      {...props}
    />
  );
}

export function IntenseGlowCursor(props: Omit<GlowCursorProps, 'config'>) {
  return (
    <GlowCursor
      config={{
        glowSize: 50,
        trailLength: 15,
        blurRadius: 30,
        colors: [
          NEON_VOLTAGE_COLORS.primary.neonPink,
          NEON_VOLTAGE_COLORS.primary.electricCyan,
          NEON_VOLTAGE_COLORS.primary.voltPurple
        ],
        colorTransition: true,
        clickEffect: true,
        intensity: 'high'
      }}
      {...props}
    />
  );
}