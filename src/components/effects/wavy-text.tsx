'use client';

import React, { useRef, useEffect, useMemo, useState } from 'react';
import { gsap } from 'gsap';
import { cn } from '@/lib/utils';
import { WavyTextProps } from '@/types/effects';
import { useEffectsConfig } from '@/lib/effects/effects-config';

/**
 * Wavy Text Component
 * 
 * Animated text with wave effects using GSAP
 * Features configurable wave patterns, stagger animations,
 * and performance-optimized character-by-character animation
 */
export function WavyText({
  text,
  config: configOverride,
  className,
  as: Component = 'span',
  ...props
}: WavyTextProps) {
  const { config, getGSAPSettings } = useEffectsConfig();
  const containerRef = useRef<HTMLElement>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  
  // Merge configuration with overrides
  const wavyConfig = {
    ...config.wavyText,
    ...configOverride
  };

  // GSAP timeline for wave animations
  const waveTimeline = useRef<gsap.core.Timeline | null>(null);
  const hoverTimeline = useRef<gsap.core.Timeline | null>(null);

  // Split text into characters for individual animation
  const characters = useMemo(() => {
    return text.split('').map((char, index) => ({
      char: char === ' ' ? '\u00A0' : char, // Non-breaking space
      index,
      id: `char-${index}`,
      isSpace: char === ' '
    }));
  }, [text]);

  // Initialize GSAP animations
  useEffect(() => {
    if (!containerRef.current || !wavyConfig.enabled || config.globalSettings.reduceMotion) {
      return;
    }

    const chars = containerRef.current.querySelectorAll('.wavy-char');
    if (chars.length === 0) return;

    // Create main wave timeline
    waveTimeline.current = gsap.timeline({ 
      repeat: -1,
      yoyo: true,
      paused: false
    });

    // Create hover timeline
    hoverTimeline.current = gsap.timeline({ paused: true });

    // Set initial state for all characters
    gsap.set(chars, {
      ...getGSAPSettings(),
      transformOrigin: 'center bottom'
    });

    // Create wave animation
    chars.forEach((char, index) => {
      const delay = index * wavyConfig.staggerDelay;
      const amplitude = wavyConfig.waveAmplitude;
      const frequency = wavyConfig.waveFrequency;
      const rotationRange = wavyConfig.rotationRange;
      
      // Main wave motion
      waveTimeline.current?.to(char, {
        y: `${Math.sin(index * frequency) * amplitude}px`,
        rotation: `${Math.sin(index * frequency + Math.PI / 4) * rotationRange}deg`,
        duration: wavyConfig.animationSpeed,
        ease: 'sine.inOut',
        delay: delay
      }, 0);

      // Hover enhancement
      hoverTimeline.current?.to(char, {
        scale: 1.1,
        y: `${Math.sin(index * frequency) * amplitude * 1.5}px`,
        rotation: `${Math.sin(index * frequency + Math.PI / 4) * rotationRange * 1.5}deg`,
        color: 'rgba(var(--primary-rgb, 255, 255, 255), 1)',
        textShadow: '0 0 10px rgba(var(--primary-rgb, 255, 255, 255), 0.5)',
        duration: 0.3,
        ease: 'power2.out',
        delay: delay * 0.5
      }, 0);
    });

    setIsAnimating(true);

    return () => {
      waveTimeline.current?.kill();
      hoverTimeline.current?.kill();
      setIsAnimating(false);
    };
  }, [wavyConfig, config.globalSettings.reduceMotion, characters.length, getGSAPSettings]);

  // Handle mouse enter
  const handleMouseEnter = () => {
    if (!wavyConfig.enabled || config.globalSettings.reduceMotion) return;
    
    setIsHovered(true);
    hoverTimeline.current?.play();
    
    // Temporarily speed up the wave animation
    waveTimeline.current?.timeScale(1.5);
  };

  // Handle mouse leave
  const handleMouseLeave = () => {
    if (!wavyConfig.enabled || config.globalSettings.reduceMotion) return;
    
    setIsHovered(false);
    hoverTimeline.current?.reverse();
    
    // Return to normal speed
    waveTimeline.current?.timeScale(1);
  };

  // Handle animation intensity based on visibility
  useEffect(() => {
    if (!waveTimeline.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            waveTimeline.current?.play();
          } else {
            waveTimeline.current?.pause();
          }
        });
      },
      { threshold: 0.1 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // Don't apply wave effects if disabled or reduced motion
  if (!wavyConfig.enabled || config.globalSettings.reduceMotion) {
    return React.createElement(
      Component as any,
      {
        ref: containerRef,
        className,
        ...props
      },
      text
    );
  }

  return React.createElement(
    Component as any,
    {
      ref: containerRef,
      className: cn(
        'wavy-text-container',
        'inline-block',
        'will-change-transform',
        isHovered && 'wavy-text-hovered',
        className
      ),
      onMouseEnter: handleMouseEnter,
      onMouseLeave: handleMouseLeave,
      style: {
        '--wave-amplitude': `${wavyConfig.waveAmplitude}px`,
        '--wave-frequency': wavyConfig.waveFrequency,
        '--animation-speed': `${wavyConfig.animationSpeed}s`,
        '--stagger-delay': `${wavyConfig.staggerDelay}s`,
        '--rotation-range': `${wavyConfig.rotationRange}deg`,
      } as React.CSSProperties,
      ...props
    },
    characters.map(({ char, index, id, isSpace }) => (
      <span
        key={id}
        className={cn(
          'wavy-char',
          'inline-block',
          'will-change-transform',
          isSpace && 'wavy-space'
        )}
        data-char={char}
        data-index={index}
        style={{
          animationDelay: `${index * wavyConfig.staggerDelay}s`,
        }}
      >
        {char}
      </span>
    )),
    
    // Enhanced styles
    <style jsx key="wavy-styles">{`
      .wavy-text-container {
        position: relative;
        display: inline-block;
      }

      .wavy-char {
        position: relative;
        display: inline-block;
        transition: none; /* Use GSAP instead */
      }

      .wavy-space {
        width: 0.25em;
      }

      /* CSS fallback for non-GSAP animations */
      @media (prefers-reduced-motion: no-preference) {
        .wavy-text-container:not(.gsap-enabled) .wavy-char {
          animation: wavy-fallback var(--animation-speed) ease-in-out infinite;
          animation-delay: calc(var(--stagger-delay) * var(--char-index, 0));
        }
      }

      @keyframes wavy-fallback {
        0%, 100% {
          transform: translateY(0) rotate(0deg);
        }
        25% {
          transform: translateY(calc(var(--wave-amplitude) * -0.5)) rotate(calc(var(--rotation-range) * 0.5));
        }
        50% {
          transform: translateY(calc(var(--wave-amplitude) * -1)) rotate(0deg);
        }
        75% {
          transform: translateY(calc(var(--wave-amplitude) * -0.5)) rotate(calc(var(--rotation-range) * -0.5));
        }
      }

      /* Hover enhancement */
      .wavy-text-hovered .wavy-char {
        filter: drop-shadow(0 0 5px rgba(var(--primary-rgb, 255, 255, 255), 0.3));
      }

      /* Performance optimizations */
      .wavy-char {
        backface-visibility: hidden;
        perspective: 1000px;
      }

      /* Accessibility: Respect reduced motion */
      @media (prefers-reduced-motion: reduce) {
        .wavy-char {
          animation: none !important;
          transform: none !important;
        }
      }

      /* High contrast mode adjustments */
      @media (prefers-contrast: high) {
        .wavy-text-hovered .wavy-char {
          filter: none;
          text-shadow: none;
        }
      }

      /* Mobile optimizations */
      @media (max-width: 768px) {
        .wavy-char {
          animation-duration: calc(var(--animation-speed) * 1.5);
        }
      }
    `}</style>
  );
}

// Preset wavy text variants
export function NeonWavyText({ text, ...props }: Omit<WavyTextProps, 'config'>) {
  return (
    <WavyText
      text={text}
      config={{
        waveAmplitude: 15,
        waveFrequency: 0.15,
        animationSpeed: 2,
        staggerDelay: 0.1,
        rotationRange: 8,
        intensity: 'high'
      }}
      className={cn(
        'text-transparent',
        'bg-clip-text',
        'bg-gradient-to-r from-pink-500 via-cyan-400 to-purple-500',
        'font-bold',
        props.className
      )}
      {...props}
    />
  );
}

export function SubtleWavyText({ text, ...props }: Omit<WavyTextProps, 'config'>) {
  return (
    <WavyText
      text={text}
      config={{
        waveAmplitude: 5,
        waveFrequency: 0.05,
        animationSpeed: 4,
        staggerDelay: 0.2,
        rotationRange: 2,
        intensity: 'low'
      }}
      {...props}
    />
  );
}

export function IntenseWavyText({ text, ...props }: Omit<WavyTextProps, 'config'>) {
  return (
    <WavyText
      text={text}
      config={{
        waveAmplitude: 25,
        waveFrequency: 0.2,
        animationSpeed: 1.5,
        staggerDelay: 0.05,
        rotationRange: 12,
        intensity: 'high'
      }}
      className={cn(
        'font-black',
        'text-shadow-lg',
        props.className
      )}
      {...props}
    />
  );
}

// Specialized variant for band names
export function BandNameWavyText({ text, ...props }: Omit<WavyTextProps, 'config'>) {
  return (
    <WavyText
      text={text}
      config={{
        waveAmplitude: 20,
        waveFrequency: 0.12,
        animationSpeed: 2.5,
        staggerDelay: 0.08,
        rotationRange: 6,
        intensity: 'high'
      }}
      className={cn(
        'text-6xl md:text-8xl lg:text-9xl',
        'font-black',
        'text-transparent',
        'bg-clip-text',
        'bg-gradient-to-r from-pink-500 via-cyan-400 to-purple-500',
        'drop-shadow-2xl',
        props.className
      )}
      as="h1"
      {...props}
    />
  );
}