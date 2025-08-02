/**
 * Real-time Preview System for Admin Interface
 * Handles live preview of animations and effects without affecting the main site
 */

import { GSAPConfig, AnimationBinding } from '@/types/animation';
import { EffectsConfig } from '@/types/effects';
import { ConfigurableGSAP } from '@/lib/gsap/configurable-gsap';

export interface PreviewState {
  isActive: boolean;
  animationId?: string;
  element?: HTMLElement;
  originalStyles?: CSSStyleDeclaration;
  previewBinding?: AnimationBinding;
}

export interface PreviewOptions {
  duration?: number;
  loop?: boolean;
  isolatePreview?: boolean;
  resetOnComplete?: boolean;
}

/**
 * Preview System for real-time animation testing
 */
export class PreviewSystem {
  private previewContainer: HTMLElement | null = null;
  private previewStates: Map<string, PreviewState> = new Map();
  private gsapInstance: ConfigurableGSAP;
  private isInitialized = false;

  constructor() {
    this.gsapInstance = new ConfigurableGSAP({
      maxAnimations: 20,
      quality: 'high',
      respectReducedMotion: false, // Admin previews ignore reduced motion
      useGPUAcceleration: true
    });
  }

  /**
   * Initialize the preview system
   */
  public initialize(): void {
    if (typeof window === 'undefined' || this.isInitialized) return;

    this.createPreviewContainer();
    this.setupEventListeners();
    this.isInitialized = true;
  }

  /**
   * Create isolated preview container
   */
  private createPreviewContainer(): void {
    this.previewContainer = document.createElement('div');
    this.previewContainer.id = 'admin-preview-container';
    this.previewContainer.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 9999;
      overflow: hidden;
    `;
    document.body.appendChild(this.previewContainer);
  }

  /**
   * Setup event listeners for cleanup
   */
  private setupEventListeners(): void {
    // Cleanup on page unload
    window.addEventListener('beforeunload', () => {
      this.cleanup();
    });

    // Cleanup on visibility change
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.pauseAllPreviews();
      } else {
        this.resumeAllPreviews();
      }
    });
  }

  /**
   * Preview animation configuration
   */
  public previewAnimation(
    config: GSAPConfig,
    targetSelector: string,
    options: PreviewOptions = {}
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        // Find target element
        const targetElement = document.querySelector(targetSelector) as HTMLElement;
        if (!targetElement) {
          reject(new Error(`Target element not found: ${targetSelector}`));
          return;
        }

        // Stop any existing preview for this element
        this.stopPreview(config.id);

        // Create preview configuration
        const previewConfig: GSAPConfig = {
          ...config,
          id: `preview-${config.id}`,
          timeline: {
            ...config.timeline,
            duration: options.duration || config.timeline?.duration || 1,
            repeat: options.loop ? -1 : 0,
            onComplete: () => {
              if (options.resetOnComplete) {
                this.resetElementStyles(config.id);
              }
              resolve();
            }
          }
        };

        // Store original styles for reset
        const originalStyles = this.captureElementStyles(targetElement);

        // Create animation binding
        const binding = this.gsapInstance.create(previewConfig, targetElement);
        
        if (!binding) {
          reject(new Error('Failed to create animation binding'));
          return;
        }

        // Store preview state
        const previewState: PreviewState = {
          isActive: true,
          animationId: config.id,
          element: targetElement,
          originalStyles,
          previewBinding: binding
        };

        this.previewStates.set(config.id, previewState);

        // Auto-cleanup after duration if not looping
        if (!options.loop) {
          const totalDuration = (previewConfig.timeline?.duration || 1) * 1000;
          setTimeout(() => {
            this.stopPreview(config.id);
          }, totalDuration + 100);
        }

      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Preview effects configuration
   */
  public previewEffect(
    effectType: keyof EffectsConfig,
    config: any,
    targetSelector: string,
    duration: number = 3000
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        const targetElement = document.querySelector(targetSelector) as HTMLElement;
        if (!targetElement) {
          reject(new Error(`Target element not found: ${targetSelector}`));
          return;
        }

        const previewId = `effect-${effectType}-${Date.now()}`;

        // Apply effect based on type
        switch (effectType) {
          case 'aurora':
            this.previewAuroraEffect(previewId, config, targetElement, duration);
            break;
          case 'magnetic':
            this.previewMagneticEffect(previewId, config, targetElement, duration);
            break;
          case 'wavyText':
            this.previewWavyTextEffect(previewId, config, targetElement, duration);
            break;
          case 'particles':
            this.previewParticlesEffect(previewId, config, targetElement, duration);
            break;
          case 'glowCursor':
            this.previewGlowCursorEffect(previewId, config, targetElement, duration);
            break;
          default:
            reject(new Error(`Unsupported effect type: ${effectType}`));
            return;
        }

        // Auto-cleanup
        setTimeout(() => {
          this.stopPreview(previewId);
          resolve();
        }, duration);

      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Preview Aurora effect
   */
  private previewAuroraEffect(
    previewId: string,
    config: any,
    element: HTMLElement,
    duration: number
  ): void {
    const originalBackground = element.style.background;
    
    // Create gradient animation
    const colors = config.colors || ['#FF0080', '#00FFFF', '#8A2BE2'];
    const gradientKeyframes = colors.map((color, index) => ({
      offset: index / (colors.length - 1),
      background: `linear-gradient(45deg, ${color}40, ${colors[(index + 1) % colors.length]}40)`
    }));

    const animation = element.animate([
      { background: originalBackground },
      ...gradientKeyframes,
      { background: originalBackground }
    ], {
      duration,
      iterations: 1,
      easing: 'ease-in-out'
    });

    this.previewStates.set(previewId, {
      isActive: true,
      element,
      originalStyles: { background: originalBackground } as any
    });

    animation.onfinish = () => {
      element.style.background = originalBackground;
    };
  }

  /**
   * Preview Magnetic effect
   */
  private previewMagneticEffect(
    previewId: string,
    config: any,
    element: HTMLElement,
    duration: number
  ): void {
    const originalTransform = element.style.transform;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      if (elapsed >= duration) {
        element.style.transform = originalTransform;
        return;
      }

      const progress = elapsed / duration;
      const intensity = config.magneticStrength || 0.3;
      const x = Math.sin(progress * Math.PI * 4) * 20 * intensity;
      const y = Math.cos(progress * Math.PI * 6) * 10 * intensity;
      const scale = 1 + Math.sin(progress * Math.PI * 2) * 0.05 * intensity;

      element.style.transform = `${originalTransform} translate(${x}px, ${y}px) scale(${scale})`;
      requestAnimationFrame(animate);
    };

    this.previewStates.set(previewId, {
      isActive: true,
      element,
      originalStyles: { transform: originalTransform } as any
    });

    animate();
  }

  /**
   * Preview Wavy Text effect
   */
  private previewWavyTextEffect(
    previewId: string,
    config: any,
    element: HTMLElement,
    duration: number
  ): void {
    const originalHTML = element.innerHTML;
    const text = element.textContent || '';
    const amplitude = config.waveAmplitude || 10;
    const frequency = config.waveFrequency || 0.1;

    // Wrap each character in a span
    const wrappedChars = text.split('').map((char, index) => 
      `<span style="display: inline-block; transition: transform 0.3s ease;">${char}</span>`
    ).join('');

    element.innerHTML = wrappedChars;
    const spans = element.querySelectorAll('span');

    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      if (elapsed >= duration) {
        element.innerHTML = originalHTML;
        return;
      }

      const time = elapsed * 0.005;
      spans.forEach((span, index) => {
        const y = Math.sin(time + index * frequency) * amplitude;
        (span as HTMLElement).style.transform = `translateY(${y}px)`;
      });

      requestAnimationFrame(animate);
    };

    this.previewStates.set(previewId, {
      isActive: true,
      element,
      originalStyles: { innerHTML: originalHTML } as any
    });

    animate();
  }

  /**
   * Preview Particles effect
   */
  private previewParticlesEffect(
    previewId: string,
    config: any,
    element: HTMLElement,
    duration: number
  ): void {
    const particleContainer = document.createElement('div');
    particleContainer.style.cssText = `
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      overflow: hidden;
    `;

    const rect = element.getBoundingClientRect();
    particleContainer.style.width = `${rect.width}px`;
    particleContainer.style.height = `${rect.height}px`;

    const particleCount = Math.min(config.particleCount || 20, 50); // Limit for preview
    const particles: HTMLElement[] = [];

    // Create particles
    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement('div');
      particle.style.cssText = `
        position: absolute;
        width: 4px;
        height: 4px;
        background: ${config.colors?.[i % config.colors.length] || '#00FFFF'};
        border-radius: 50%;
        pointer-events: none;
      `;

      particle.style.left = `${Math.random() * 100}%`;
      particle.style.top = `${Math.random() * 100}%`;

      particleContainer.appendChild(particle);
      particles.push(particle);
    }

    element.style.position = 'relative';
    element.appendChild(particleContainer);

    // Animate particles
    const startTime = Date.now();
    const animate = () => {
      const elapsed = Date.now() - startTime;
      if (elapsed >= duration) {
        element.removeChild(particleContainer);
        return;
      }

      particles.forEach((particle, index) => {
        const time = elapsed * 0.001;
        const x = Math.sin(time + index) * (config.floatRange || 30);
        const y = Math.cos(time + index * 0.7) * (config.floatRange || 30);
        particle.style.transform = `translate(${x}px, ${y}px)`;
      });

      requestAnimationFrame(animate);
    };

    this.previewStates.set(previewId, {
      isActive: true,
      element,
      originalStyles: {} as any
    });

    animate();
  }

  /**
   * Preview Glow Cursor effect
   */
  private previewGlowCursorEffect(
    previewId: string,
    config: any,
    element: HTMLElement,
    duration: number
  ): void {
    const glowElement = document.createElement('div');
    const glowSize = config.glowSize || 20;
    
    glowElement.style.cssText = `
      position: fixed;
      width: ${glowSize * 2}px;
      height: ${glowSize * 2}px;
      background: radial-gradient(circle, ${config.colors?.[0] || '#FF0080'}40, transparent 70%);
      border-radius: 50%;
      pointer-events: none;
      z-index: 10000;
      mix-blend-mode: screen;
      transition: transform 0.1s ease;
    `;

    document.body.appendChild(glowElement);

    const rect = element.getBoundingClientRect();
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      if (elapsed >= duration) {
        document.body.removeChild(glowElement);
        return;
      }

      // Simulate cursor movement in a pattern
      const progress = elapsed / duration;
      const x = rect.left + rect.width * (0.5 + 0.3 * Math.sin(progress * Math.PI * 4));
      const y = rect.top + rect.height * (0.5 + 0.3 * Math.cos(progress * Math.PI * 3));

      glowElement.style.left = `${x - glowSize}px`;
      glowElement.style.top = `${y - glowSize}px`;

      requestAnimationFrame(animate);
    };

    this.previewStates.set(previewId, {
      isActive: true,
      element,
      originalStyles: {} as any
    });

    animate();
  }

  /**
   * Stop specific preview
   */
  public stopPreview(previewId: string): void {
    const previewState = this.previewStates.get(previewId);
    if (!previewState) return;

    // Kill GSAP animation if exists
    if (previewState.previewBinding) {
      previewState.previewBinding.cleanup?.();
    }

    // Reset element styles
    if (previewState.element && previewState.originalStyles) {
      this.resetElementStyles(previewId);
    }

    previewState.isActive = false;
    this.previewStates.delete(previewId);
  }

  /**
   * Stop all active previews
   */
  public stopAllPreviews(): void {
    this.previewStates.forEach((_, previewId) => {
      this.stopPreview(previewId);
    });
  }

  /**
   * Pause all previews
   */
  public pauseAllPreviews(): void {
    this.previewStates.forEach((state) => {
      if (state.previewBinding?.timeline) {
        state.previewBinding.timeline.pause();
      } else if (state.previewBinding?.tween) {
        state.previewBinding.tween.pause();
      }
    });
  }

  /**
   * Resume all previews
   */
  public resumeAllPreviews(): void {
    this.previewStates.forEach((state) => {
      if (state.previewBinding?.timeline) {
        state.previewBinding.timeline.resume();
      } else if (state.previewBinding?.tween) {
        state.previewBinding.tween.resume();
      }
    });
  }

  /**
   * Capture element styles for restoration
   */
  private captureElementStyles(element: HTMLElement): CSSStyleDeclaration {
    const styles: any = {};
    const computedStyles = window.getComputedStyle(element);
    
    // Capture key animatable properties
    const properties = [
      'transform', 'opacity', 'background', 'color', 'filter',
      'width', 'height', 'left', 'top', 'margin', 'padding'
    ];

    properties.forEach(prop => {
      styles[prop] = computedStyles.getPropertyValue(prop);
    });

    return styles;
  }

  /**
   * Reset element to original styles
   */
  private resetElementStyles(previewId: string): void {
    const previewState = this.previewStates.get(previewId);
    if (!previewState?.element || !previewState.originalStyles) return;

    const element = previewState.element;
    const styles = previewState.originalStyles;

    Object.keys(styles).forEach(prop => {
      (element.style as any)[prop] = (styles as any)[prop];
    });
  }

  /**
   * Get active preview count
   */
  public getActivePreviewCount(): number {
    return Array.from(this.previewStates.values()).filter(state => state.isActive).length;
  }

  /**
   * Check if preview is active
   */
  public isPreviewActive(previewId: string): boolean {
    return this.previewStates.get(previewId)?.isActive || false;
  }

  /**
   * Cleanup all resources
   */
  public cleanup(): void {
    this.stopAllPreviews();
    
    if (this.previewContainer && this.previewContainer.parentNode) {
      this.previewContainer.parentNode.removeChild(this.previewContainer);
    }

    this.gsapInstance.destroy();
    this.isInitialized = false;
  }

  /**
   * Get preview system status
   */
  public getStatus(): {
    initialized: boolean;
    activePreviewCount: number;
    totalPreviewsCreated: number;
  } {
    return {
      initialized: this.isInitialized,
      activePreviewCount: this.getActivePreviewCount(),
      totalPreviewsCreated: this.previewStates.size
    };
  }
}

// Singleton instance
let previewSystemInstance: PreviewSystem | null = null;

/**
 * Get or create preview system instance
 */
export function getPreviewSystem(): PreviewSystem {
  if (!previewSystemInstance) {
    previewSystemInstance = new PreviewSystem();
    if (typeof window !== 'undefined') {
      previewSystemInstance.initialize();
    }
  }
  return previewSystemInstance;
}

export default PreviewSystem;