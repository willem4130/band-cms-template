'use client';

import React, { useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useTheme } from '@/components/layout/theme-provider';
import { animationUtils, a11yUtils, GSAP_CONFIG } from '@/lib/animations/gsap-config';
import { cn } from '@/lib/utils';

// Register GSAP plugins
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

interface GSAPSectionProps {
  children: React.ReactNode;
  className?: string;
  animationType?: 'fadeIn' | 'slideIn' | 'scaleIn' | 'stagger';
  direction?: 'left' | 'right' | 'up' | 'down';
  delay?: number;
  duration?: number;
  stagger?: number;
  enableScrollTrigger?: boolean;
  triggerStart?: string;
  triggerEnd?: string;
  scrub?: boolean | number;
  pin?: boolean;
  markers?: boolean;
}

export function GSAPSection({
  children,
  className,
  animationType = 'fadeIn',
  direction = 'up',
  delay = 0,
  duration,
  stagger = 0.1,
  enableScrollTrigger = true,
  triggerStart = 'top 80%',
  triggerEnd = 'bottom 20%',
  scrub = false,
  pin = false,
  markers = false,
}: GSAPSectionProps) {
  const { genre } = useTheme();
  const sectionRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!sectionRef.current) return;

      // Clear any existing timeline
      if (timelineRef.current) {
        timelineRef.current.kill();
      }

      // Get genre-specific settings
      const genreConfig = (GSAP_CONFIG.genres as any)[genre] || GSAP_CONFIG.genres.neutral;
      const animationDuration = duration || genreConfig.duration;

      // Get all animatable children
      const children = sectionRef.current.children;
      const childrenArray = Array.from(children) as HTMLElement[];

      let animation: gsap.core.Timeline | gsap.core.Tween;

      // Create animation based on type
      switch (animationType) {
        case 'fadeIn':
          if (childrenArray.length > 1) {
            animation = animationUtils.stagger(childrenArray, 'fadeIn', {
              duration: animationDuration,
              stagger,
              delay,
            });
          } else {
            animation = animationUtils.fadeIn(childrenArray[0], {
              duration: animationDuration,
              delay,
            });
          }
          break;

        case 'slideIn':
          if (childrenArray.length > 1) {
            animation = animationUtils.stagger(childrenArray, 'slideIn', {
              duration: animationDuration,
              stagger,
              delay,
            });
          } else {
            animation = animationUtils.slideIn(childrenArray[0], direction, {
              duration: animationDuration,
              delay,
            });
          }
          break;

        case 'scaleIn':
          if (childrenArray.length > 1) {
            animation = animationUtils.stagger(childrenArray, 'scaleIn', {
              duration: animationDuration,
              stagger,
              delay,
            });
          } else {
            animation = animationUtils.scaleIn(childrenArray[0], {
              duration: animationDuration,
              delay,
            });
          }
          break;

        case 'stagger':
          animation = gsap.fromTo(childrenArray,
            { opacity: 0, y: 50, scale: 0.9 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: animationDuration,
              stagger: stagger,
              delay,
              ease: genreConfig.ease,
            }
          );
          break;

        default:
          animation = animationUtils.fadeIn(sectionRef.current, {
            duration: animationDuration,
            delay,
          });
      }

      // Apply ScrollTrigger if enabled
      if (enableScrollTrigger && animation) {
        ScrollTrigger.create({
          trigger: sectionRef.current,
          start: triggerStart,
          end: triggerEnd,
          scrub,
          pin,
          markers: markers && process.env.NODE_ENV === 'development',
          animation: animation,
          toggleActions: scrub ? undefined : 'play none none reverse',
        });
      }

      // Store timeline reference
      if (animation instanceof gsap.core.Timeline) {
        timelineRef.current = animation;
      }

      // Respect reduced motion preferences
      if (a11yUtils.prefersReducedMotion()) {
        if (animation instanceof gsap.core.Timeline) {
          animation.duration(0.1);
        } else {
          animation.duration(0.1);
        }
      }

    }, sectionRef);

    // Cleanup
    return () => {
      ctx.revert();
      if (timelineRef.current) {
        timelineRef.current.kill();
      }
    };
  }, [genre, animationType, direction, delay, duration, stagger, enableScrollTrigger, triggerStart, triggerEnd, scrub, pin, markers]);

  return (
    <div
      ref={sectionRef}
      className={cn('gsap-section', className)}
    >
      {children}
    </div>
  );
}

// Specialized section components
export function GSAPFeaturesSection({
  children,
  className,
  ...props
}: Omit<GSAPSectionProps, 'animationType'>) {
  return (
    <GSAPSection
      className={cn('py-20', className)}
      animationType="stagger"
      stagger={0.15}
      triggerStart="top 85%"
      {...props}
    >
      {children}
    </GSAPSection>
  );
}

export function GSAPGallerySection({
  children,
  className,
  ...props
}: Omit<GSAPSectionProps, 'animationType'>) {
  const { genre } = useTheme();
  
  return (
    <GSAPSection
      className={cn('py-16', className)}
      animationType="scaleIn"
      stagger={genre === 'electronic' ? 0.05 : genre === 'rock' ? 0.08 : 0.12}
      triggerStart="top 70%"
      {...props}
    >
      {children}
    </GSAPSection>
  );
}

export function GSAPTextSection({
  children,
  className,
  ...props
}: Omit<GSAPSectionProps, 'animationType' | 'direction'>) {
  return (
    <GSAPSection
      className={cn('py-16', className)}
      animationType="slideIn"
      direction="up"
      duration={1.2}
      {...props}
    >
      {children}
    </GSAPSection>
  );
}

// Music-specific animated components
export function GSAPMusicCard({
  children,
  className,
  hoverEffect = true,
  ...props
}: GSAPSectionProps & { hoverEffect?: boolean }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const { genre } = useTheme();

  useEffect(() => {
    if (!hoverEffect || !cardRef.current) return;

    const ctx = gsap.context(() => {
      const card = cardRef.current!;
      
      // Genre-specific hover animations
      const hoverAnimation = genre === 'electronic' 
        ? gsap.to(card, { 
            scale: 1.05, 
            rotationY: 5, 
            duration: 0.3, 
            ease: 'power2.out',
            paused: true 
          })
        : genre === 'rock'
        ? gsap.to(card, { 
            scale: 1.08, 
            rotationX: 2, 
            duration: 0.2, 
            ease: 'power3.out',
            paused: true 
          })
        : gsap.to(card, { 
            scale: 1.03, 
            y: -5, 
            duration: 0.4, 
            ease: 'power2.out',
            paused: true 
          });

      const handleMouseEnter = () => hoverAnimation.play();
      const handleMouseLeave = () => hoverAnimation.reverse();

      card.addEventListener('mouseenter', handleMouseEnter);
      card.addEventListener('mouseleave', handleMouseLeave);

      return () => {
        card.removeEventListener('mouseenter', handleMouseEnter);
        card.removeEventListener('mouseleave', handleMouseLeave);
      };
    }, cardRef);

    return () => ctx.revert();
  }, [hoverEffect, genre]);

  return (
    <div ref={cardRef}>
      <GSAPSection
        className={cn('transition-all duration-300', className)}
        {...props}
      >
        {children}
      </GSAPSection>
    </div>
  );
}

// Performance monitoring component
export function GSAPPerformanceMonitor() {
  const monitorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (process.env.NODE_ENV !== 'development') return;

    let fpsCount = 0;
    const updateFPS = (fps: number) => {
      fpsCount = fps;
      if (monitorRef.current) {
        monitorRef.current.textContent = `FPS: ${fps}`;
        
        // Color code based on performance
        if (fps >= 50) {
          monitorRef.current.style.color = '#22c55e'; // green
        } else if (fps >= 30) {
          monitorRef.current.style.color = '#f59e0b'; // yellow
        } else {
          monitorRef.current.style.color = '#ef4444'; // red
        }
      }
    };

    // Simple FPS monitor
    let lastTime = performance.now();
    let frames = 0;

    const tick = () => {
      frames++;
      const currentTime = performance.now();
      
      if (currentTime >= lastTime + 1000) {
        const fps = Math.round((frames * 1000) / (currentTime - lastTime));
        updateFPS(fps);
        frames = 0;
        lastTime = currentTime;
      }
      
      requestAnimationFrame(tick);
    };
    
    requestAnimationFrame(tick);
  }, []);

  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <div
      ref={monitorRef}
      className="fixed top-4 right-4 z-50 bg-black/80 text-white px-3 py-1 rounded text-sm font-mono"
    >
      FPS: --
    </div>
  );
}