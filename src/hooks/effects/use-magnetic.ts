'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { UseMagneticReturn, MagneticConfig, NEON_VOLTAGE_DEFAULTS } from '@/types/effects';
import { useEffectsConfig } from '@/lib/effects/effects-config';

/**
 * Magnetic Effect Hook
 * 
 * Provides state management for magnetic button interactions
 * Handles mouse tracking, magnetic calculations, and style generation
 */
export function useMagnetic(initialConfig?: Partial<MagneticConfig>): UseMagneticReturn {
  const { config, updateConfig: updateGlobalConfig } = useEffectsConfig();
  
  // Local magnetic configuration state
  const [localConfig, setLocalConfig] = useState<MagneticConfig>({
    ...NEON_VOLTAGE_DEFAULTS.magnetic,
    ...config.magnetic,
    ...initialConfig
  });

  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [magneticStyle, setMagneticStyle] = useState<React.CSSProperties>({});
  
  const elementRef = useRef<HTMLElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Update local config when global config changes
  useEffect(() => {
    setLocalConfig(prev => ({
      ...prev,
      ...config.magnetic,
      ...initialConfig
    }));
  }, [config.magnetic, initialConfig]);

  // Update configuration
  const updateConfig = useCallback((newConfig: Partial<MagneticConfig>) => {
    setLocalConfig(prev => {
      const updated = { ...prev, ...newConfig };
      
      // Update global config as well
      updateGlobalConfig({
        magnetic: updated
      });
      
      return updated;
    });
  }, [updateGlobalConfig]);

  // Calculate magnetic effect
  const calculateMagneticEffect = useCallback((
    mouseX: number, 
    mouseY: number, 
    elementRect: DOMRect
  ) => {
    if (!localConfig.enabled || !isHovered) {
      return {
        transform: 'translate3d(0, 0, 0) scale(1) rotate(0deg)',
        transition: `transform ${localConfig.returnSpeed}s ease-out`
      };
    }

    const centerX = elementRect.left + elementRect.width / 2;
    const centerY = elementRect.top + elementRect.height / 2;
    
    const deltaX = mouseX - centerX;
    const deltaY = mouseY - centerY;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    
    // Only apply effect within attraction radius
    if (distance > localConfig.attractionRadius) {
      return {
        transform: 'translate3d(0, 0, 0) scale(1) rotate(0deg)',
        transition: `transform ${localConfig.returnSpeed}s ease-out`
      };
    }

    // Calculate magnetic pull
    const strength = localConfig.magneticStrength;
    const pullX = deltaX * strength;
    const pullY = deltaY * strength;
    
    // Calculate rotation based on mouse position
    const rotationAmount = (deltaX * localConfig.rotationIntensity) / elementRect.width;
    
    // Calculate scale based on hover state and distance
    const proximityFactor = 1 - (distance / localConfig.attractionRadius);
    const scale = 1 + (proximityFactor * (localConfig.scaleFactor - 1));

    return {
      transform: `translate3d(${pullX}px, ${pullY}px, 0) scale(${scale}) rotate(${rotationAmount}deg)`,
      transition: 'none' // Smooth real-time following
    };
  }, [localConfig, isHovered]);

  // Handle mouse movement
  const handleMouseMove = useCallback((event: MouseEvent) => {
    if (!elementRef.current || !localConfig.enabled) return;

    const rect = elementRef.current.getBoundingClientRect();
    const mouseX = event.clientX;
    const mouseY = event.clientY;
    
    setMousePosition({ x: mouseX, y: mouseY });
    
    // Calculate and apply magnetic effect
    const newStyle = calculateMagneticEffect(mouseX, mouseY, rect);
    setMagneticStyle(newStyle);
  }, [localConfig.enabled, calculateMagneticEffect]);

  // Handle mouse enter
  const handleMouseEnter = useCallback(() => {
    if (!localConfig.enabled) return;
    
    setIsHovered(true);
    
    // Add mouse move listener for precise tracking
    document.addEventListener('mousemove', handleMouseMove);
  }, [localConfig.enabled, handleMouseMove]);

  // Handle mouse leave
  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
    
    // Remove mouse move listener
    document.removeEventListener('mousemove', handleMouseMove);
    
    // Return to original position
    setMagneticStyle({
      transform: 'translate3d(0, 0, 0) scale(1) rotate(0deg)',
      transition: `transform ${localConfig.returnSpeed}s cubic-bezier(0.175, 0.885, 0.32, 1.275)`
    });
  }, [localConfig.returnSpeed, handleMouseMove]);

  // Bind element reference
  const bindElement = useCallback((element: HTMLElement | null) => {
    if (elementRef.current) {
      elementRef.current.removeEventListener('mouseenter', handleMouseEnter);
      elementRef.current.removeEventListener('mouseleave', handleMouseLeave);
    }
    
    elementRef.current = element;
    
    if (element && localConfig.enabled) {
      element.addEventListener('mouseenter', handleMouseEnter);
      element.addEventListener('mouseleave', handleMouseLeave);
    }
  }, [localConfig.enabled, handleMouseEnter, handleMouseLeave]);

  // Cleanup on unmount or config change
  useEffect(() => {
    return () => {
      if (elementRef.current) {
        elementRef.current.removeEventListener('mouseenter', handleMouseEnter);
        elementRef.current.removeEventListener('mouseleave', handleMouseLeave);
      }
      document.removeEventListener('mousemove', handleMouseMove);
      
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [handleMouseEnter, handleMouseLeave, handleMouseMove]);

  // Performance optimization: throttle updates on low-end devices
  useEffect(() => {
    if (!localConfig.enabled) return;

    const checkPerformance = () => {
      const connection = (navigator as any).connection;
      const isSlowConnection = connection && connection.effectiveType === '2g';
      const isLowEndDevice = navigator.hardwareConcurrency <= 2;
      
      if (isSlowConnection || isLowEndDevice) {
        updateConfig({ 
          magneticStrength: Math.min(localConfig.magneticStrength, 0.2),
          rotationIntensity: Math.min(localConfig.rotationIntensity, 1)
        });
      }
    };

    checkPerformance();
  }, [localConfig.enabled, localConfig.magneticStrength, localConfig.rotationIntensity, updateConfig]);

  // Auto-disable on reduced motion preference
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    
    const handleReducedMotion = (e: MediaQueryListEvent) => {
      if (e.matches) {
        updateConfig({ enabled: false });
      }
    };

    mediaQuery.addEventListener('change', handleReducedMotion);
    
    if (mediaQuery.matches) {
      updateConfig({ enabled: false });
    }

    return () => {
      mediaQuery.removeEventListener('change', handleReducedMotion);
    };
  }, [updateConfig]);

  return {
    config: localConfig,
    updateConfig,
    mousePosition,
    isHovered,
    magneticStyle,
    bindElement
  };
}