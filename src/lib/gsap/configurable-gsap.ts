/**
 * ConfigurableGSAP - Core animation engine for multi-tenant band website platform
 * Supports JSON-driven GSAP animations with performance optimization and admin configurability
 */

"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TextPlugin } from "gsap/TextPlugin";
import type {
  GSAPConfig,
  AnimationBinding,
  PerformanceConfig,
  AnimationError,
  AnimationMetrics,
  DeviceCapability,
  AnimationState,
} from "@/types/animation";
import { DEFAULT_PERFORMANCE_CONFIG } from "@/types/animation";

// Register GSAP plugins
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, TextPlugin);
}

/**
 * Core ConfigurableGSAP class for managing JSON-driven animations
 */
export class ConfigurableGSAP {
  private bindings: Map<string, AnimationBinding> = new Map();
  private performanceConfig: PerformanceConfig;
  private deviceCapability: DeviceCapability;
  private metrics: Map<string, AnimationMetrics> = new Map();
  private errors: AnimationError[] = [];
  private isInitialized = false;

  constructor(performanceConfig?: Partial<PerformanceConfig>) {
    this.performanceConfig = {
      ...DEFAULT_PERFORMANCE_CONFIG,
      ...performanceConfig,
    };
    this.deviceCapability = this.detectDeviceCapabilities();
    this.initialize();
  }

  /**
   * Initialize the animation system
   */
  private initialize(): void {
    if (typeof window === "undefined") return;

    // Set GSAP defaults based on device capabilities
    gsap.defaults({
      duration: this.deviceCapability.recommendedQuality === "high" ? 1 : 0.6,
      ease: "power2.out",
      force3D:
        this.performanceConfig.useGPUAcceleration &&
        this.deviceCapability.hasWebGL,
    });

    // Configure ScrollTrigger for performance
    ScrollTrigger.config({
      limitCallbacks: true,
      ignoreMobileResize: true,
    });

    // Respect reduced motion preference
    if (
      this.performanceConfig.respectReducedMotion &&
      this.prefersReducedMotion()
    ) {
      gsap.globalTimeline.timeScale(0.01);
    }

    this.isInitialized = true;
  }

  /**
   * Create animation from JSON configuration
   */
  public create(
    config: GSAPConfig,
    element?: HTMLElement,
  ): AnimationBinding | null {
    try {
      // Validate configuration
      const validation = this.validateConfig(config);
      if (!validation.isValid) {
        this.handleError({
          id: `config-${config.id}`,
          type: "config",
          message: `Invalid configuration: ${validation.errors.join(", ")}`,
          timestamp: new Date(),
          animationId: config.id,
        });
        return null;
      }

      // Find target element
      const targetElement = element || document.querySelector(config.selector);
      if (!targetElement) {
        this.handleError({
          id: `element-${config.id}`,
          type: "runtime",
          message: `Element not found: ${config.selector}`,
          timestamp: new Date(),
          animationId: config.id,
          selector: config.selector,
        });
        return null;
      }

      // Check performance limits
      if (this.bindings.size >= (this.performanceConfig.maxAnimations || 10)) {
        this.handleError({
          id: `performance-${config.id}`,
          type: "performance",
          message: "Maximum animation limit reached",
          timestamp: new Date(),
          animationId: config.id,
        });
        return null;
      }

      // Create animation based on type
      const binding = this.createAnimationBinding(
        config,
        targetElement as HTMLElement,
      );

      if (binding) {
        this.bindings.set(config.id, binding);
        this.startPerformanceMonitoring(config.id);
      }

      return binding;
    } catch (error) {
      this.handleError({
        id: `runtime-${config.id}`,
        type: "runtime",
        message: error instanceof Error ? error.message : "Unknown error",
        details: error,
        timestamp: new Date(),
        animationId: config.id,
      });
      return null;
    }
  }

  /**
   * Create animation binding from configuration
   */
  private createAnimationBinding(
    config: GSAPConfig,
    element: HTMLElement,
  ): AnimationBinding {
    let timeline: gsap.core.Timeline | undefined;
    let tween: gsap.core.Tween | undefined;

    // Apply responsive configuration
    const effectiveConfig = this.getResponsiveConfig(config);

    // Create timeline or direct tween
    if (effectiveConfig.timeline || effectiveConfig.scrollTrigger) {
      timeline = this.createTimeline(effectiveConfig, element);
    } else {
      tween = this.createTween(effectiveConfig, element);
    }

    // Setup cleanup function
    const cleanup = () => {
      timeline?.kill();
      tween?.kill();
      if (effectiveConfig.scrollTrigger) {
        ScrollTrigger.getById(config.id)?.kill();
      }
      this.stopPerformanceMonitoring(config.id);
    };

    return {
      element,
      config: effectiveConfig,
      timeline,
      tween,
      cleanup,
      isActive: false,
    };
  }

  /**
   * Create GSAP timeline from configuration
   */
  private createTimeline(
    config: GSAPConfig,
    element: HTMLElement,
  ): gsap.core.Timeline {
    const timelineConfig = config.timeline || {};
    const timeline = gsap.timeline({
      delay: timelineConfig.delay,
      repeat: timelineConfig.repeat,
      repeatDelay: timelineConfig.repeatDelay,
      yoyo: timelineConfig.yoyo,
      paused: timelineConfig.paused,
      onComplete: () => this.handleTimelineComplete(config.id),
      onUpdate: () => this.updatePerformanceMetrics(config.id),
    });

    // Add main animation
    if (config.from && config.to) {
      timeline.fromTo(element, config.from, {
        ...config.to,
        duration: timelineConfig.duration || 1,
        ease: timelineConfig.ease || "power2.out",
      });
    } else if (config.to) {
      timeline.to(element, {
        ...config.to,
        duration: timelineConfig.duration || 1,
        ease: timelineConfig.ease || "power2.out",
      });
    }

    // Add ScrollTrigger if configured
    if (config.scrollTrigger) {
      const {
        onEnter,
        onLeave,
        onEnterBack,
        onLeaveBack,
        onToggle,
        onUpdate,
        snap,
        ...scrollTriggerConfig
      } = config.scrollTrigger;

      ScrollTrigger.create({
        ...scrollTriggerConfig,
        id: config.id,
        trigger: scrollTriggerConfig.trigger || element,
        animation: timeline,
        snap: snap === true ? "labels" : snap === false ? undefined : snap,
        onEnter: () => this.handleTriggerEvent(config.id, "enter"),
        onLeave: () => this.handleTriggerEvent(config.id, "leave"),
      });
    }

    return timeline;
  }

  /**
   * Create GSAP tween from configuration
   */
  private createTween(
    config: GSAPConfig,
    element: HTMLElement,
  ): gsap.core.Tween {
    const tweenConfig = {
      ...config.to,
      duration: config.timeline?.duration || 1,
      ease: config.timeline?.ease || "power2.out",
      delay: config.timeline?.delay || 0,
      onComplete: () => this.handleTweenComplete(config.id),
      onUpdate: () => this.updatePerformanceMetrics(config.id),
    };

    if (config.from) {
      return gsap.fromTo(element, config.from, tweenConfig);
    } else {
      return gsap.to(element, tweenConfig);
    }
  }

  /**
   * Get responsive configuration based on current viewport
   */
  private getResponsiveConfig(config: GSAPConfig): GSAPConfig {
    if (!config.responsive) return config;

    const viewport = this.getCurrentViewport();
    const responsiveOverride = config.responsive[viewport];

    if (responsiveOverride) {
      return {
        ...config,
        ...responsiveOverride,
        to: { ...config.to, ...responsiveOverride.to },
        from: config.from
          ? { ...config.from, ...responsiveOverride.from }
          : undefined,
      };
    }

    return config;
  }

  /**
   * Play animation by ID
   */
  public play(animationId: string): void {
    const binding = this.bindings.get(animationId);
    if (!binding) return;

    binding.isActive = true;

    if (binding.timeline) {
      binding.timeline.play();
    } else if (binding.tween) {
      binding.tween.play();
    }
  }

  /**
   * Pause animation by ID
   */
  public pause(animationId: string): void {
    const binding = this.bindings.get(animationId);
    if (!binding) return;

    binding.isActive = false;

    if (binding.timeline) {
      binding.timeline.pause();
    } else if (binding.tween) {
      binding.tween.pause();
    }
  }

  /**
   * Kill animation by ID
   */
  public kill(animationId: string): void {
    const binding = this.bindings.get(animationId);
    if (!binding) return;

    binding.cleanup?.();
    this.bindings.delete(animationId);
  }

  /**
   * Kill all animations
   */
  public killAll(): void {
    this.bindings.forEach((binding, id) => {
      binding.cleanup?.();
    });
    this.bindings.clear();
    ScrollTrigger.killAll();
  }

  /**
   * Update animation configuration
   */
  public updateConfig(
    animationId: string,
    newConfig: Partial<GSAPConfig>,
  ): void {
    const binding = this.bindings.get(animationId);
    if (!binding) return;

    // Kill existing animation
    binding.cleanup?.();

    // Create new animation with updated config
    const updatedConfig = { ...binding.config, ...newConfig };
    const newBinding = this.createAnimationBinding(
      updatedConfig,
      binding.element,
    );

    if (newBinding) {
      this.bindings.set(animationId, newBinding);
    }
  }

  /**
   * Get animation state
   */
  public getState(animationId: string): AnimationState {
    const binding = this.bindings.get(animationId);
    if (!binding) return "idle";

    const animation = binding.timeline || binding.tween;
    if (!animation) return "idle";

    if (animation.isActive()) return "running";
    if (animation.paused()) return "paused";
    if (animation.progress() >= 1) return "completed";

    return "idle";
  }

  /**
   * Get animation progress (0-1)
   */
  public getProgress(animationId: string): number {
    const binding = this.bindings.get(animationId);
    if (!binding) return 0;

    const animation = binding.timeline || binding.tween;
    return animation?.progress() || 0;
  }

  /**
   * Validate animation configuration
   */
  private validateConfig(config: GSAPConfig): {
    isValid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (!config.id) errors.push("Animation ID is required");
    if (!config.selector) errors.push("Element selector is required");
    if (!config.to && !config.timeline)
      errors.push("Animation target properties are required");

    // Validate selector syntax
    try {
      document.querySelector(config.selector);
    } catch {
      errors.push("Invalid CSS selector");
    }

    // Validate performance impact
    if (config.to) {
      const heavyProperties = ["filter", "boxShadow", "textShadow"];
      const hasHeavyProps = heavyProperties.some((prop) => prop in config.to!);

      if (hasHeavyProps && this.deviceCapability.recommendedQuality === "low") {
        errors.push("Heavy properties detected on low-performance device");
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Detect device capabilities
   */
  private detectDeviceCapabilities(): DeviceCapability {
    if (typeof window === "undefined") {
      return {
        hasWebGL: false,
        cores: 1,
        memory: 1,
        supportedFeatures: [],
        recommendedQuality: "low",
      };
    }

    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    const hasWebGL = !!gl;

    const cores = navigator.hardwareConcurrency || 2;
    const memory =
      (navigator as typeof navigator & { deviceMemory?: number })
        .deviceMemory || 2;

    const supportedFeatures: string[] = [];
    if (hasWebGL) supportedFeatures.push("webgl");
    if ("IntersectionObserver" in window)
      supportedFeatures.push("intersection-observer");
    if ("ResizeObserver" in window) supportedFeatures.push("resize-observer");

    const recommendedQuality: "low" | "medium" | "high" =
      hasWebGL && cores >= 4 && memory >= 4
        ? "high"
        : cores >= 2 && memory >= 2
          ? "medium"
          : "low";

    return {
      hasWebGL,
      cores,
      memory,
      supportedFeatures,
      recommendedQuality,
    };
  }

  /**
   * Get current viewport breakpoint
   */
  private getCurrentViewport(): "mobile" | "tablet" | "desktop" {
    if (typeof window === "undefined") return "desktop";

    const width = window.innerWidth;
    if (width < 768) return "mobile";
    if (width < 1024) return "tablet";
    return "desktop";
  }

  /**
   * Check if user prefers reduced motion
   */
  private prefersReducedMotion(): boolean {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  /**
   * Start performance monitoring for animation
   */
  private startPerformanceMonitoring(animationId: string): void {
    if (!this.performanceConfig.respectReducedMotion) return;

    const metrics: AnimationMetrics = {
      id: animationId,
      name: this.bindings.get(animationId)?.config.name || animationId,
      startTime: performance.now(),
      duration: 0,
      fps: [],
      dropped_frames: 0,
      performance_score: 0,
    };

    this.metrics.set(animationId, metrics);
  }

  /**
   * Update performance metrics
   */
  private updatePerformanceMetrics(animationId: string): void {
    const metrics = this.metrics.get(animationId);
    if (!metrics) return;

    const currentTime = performance.now();
    const fps =
      1000 /
      (currentTime -
        (metrics.fps[metrics.fps.length - 1] || metrics.startTime));

    metrics.fps.push(currentTime);
    metrics.duration = currentTime - metrics.startTime;

    // Keep only last 60 FPS readings
    if (metrics.fps.length > 60) {
      metrics.fps = metrics.fps.slice(-60);
    }

    // Count dropped frames (< 30 FPS)
    if (fps < 30) {
      metrics.dropped_frames++;
    }

    // Calculate performance score
    const avgFps =
      metrics.fps.length > 1
        ? ((metrics.fps.length - 1) * 1000) / (currentTime - metrics.fps[0])
        : 60;

    metrics.performance_score = Math.min(100, (avgFps / 60) * 100);
  }

  /**
   * Stop performance monitoring
   */
  private stopPerformanceMonitoring(animationId: string): void {
    const metrics = this.metrics.get(animationId);
    if (!metrics) return;

    metrics.endTime = performance.now();

    // Log performance issues
    if (metrics.performance_score < 50) {
      this.handleError({
        id: `performance-${animationId}`,
        type: "performance",
        message: `Poor animation performance: ${metrics.performance_score.toFixed(1)}% score`,
        details: metrics,
        timestamp: new Date(),
        animationId,
      });
    }
  }

  /**
   * Handle animation errors
   */
  private handleError(error: AnimationError): void {
    this.errors.push(error);

    // Keep only last 100 errors
    if (this.errors.length > 100) {
      this.errors = this.errors.slice(-100);
    }

    // Log to console in development
    if (process.env.NODE_ENV === "development") {
      console.warn("ConfigurableGSAP Error:", error);
    }
  }

  /**
   * Handle timeline completion
   */
  private handleTimelineComplete(animationId: string): void {
    this.stopPerformanceMonitoring(animationId);
    const binding = this.bindings.get(animationId);
    if (binding) {
      binding.isActive = false;
    }
  }

  /**
   * Handle tween completion
   */
  private handleTweenComplete(animationId: string): void {
    this.stopPerformanceMonitoring(animationId);
    const binding = this.bindings.get(animationId);
    if (binding) {
      binding.isActive = false;
    }
  }

  /**
   * Handle scroll trigger events
   */
  private handleTriggerEvent(animationId: string, event: string): void {
    if (process.env.NODE_ENV === "development") {
      console.log(`Animation ${animationId} trigger: ${event}`);
    }
  }

  /**
   * Get performance metrics
   */
  public getMetrics(): AnimationMetrics[] {
    return Array.from(this.metrics.values());
  }

  /**
   * Get error log
   */
  public getErrors(): AnimationError[] {
    return [...this.errors];
  }

  /**
   * Clear errors
   */
  public clearErrors(): void {
    this.errors = [];
  }

  /**
   * Refresh ScrollTriggers (useful for dynamic content)
   */
  public refreshScrollTriggers(): void {
    ScrollTrigger.refresh();
  }

  /**
   * Get all active animations
   */
  public getActiveAnimations(): string[] {
    return Array.from(this.bindings.entries())
      .filter(([, binding]) => binding.isActive)
      .map(([id]) => id);
  }

  /**
   * Cleanup and destroy instance
   */
  public destroy(): void {
    this.killAll();
    this.metrics.clear();
    this.errors = [];
    this.isInitialized = false;
  }
}

// Create global instance
let globalInstance: ConfigurableGSAP | null = null;

/**
 * Get or create global ConfigurableGSAP instance
 */
export function getConfigurableGSAP(
  config?: Partial<PerformanceConfig>,
): ConfigurableGSAP {
  if (!globalInstance) {
    globalInstance = new ConfigurableGSAP(config);
  }
  return globalInstance;
}

/**
 * Utility function to create animation from JSON config
 */
export function createAnimation(
  config: GSAPConfig,
  element?: HTMLElement,
): AnimationBinding | null {
  const gsapInstance = getConfigurableGSAP();
  return gsapInstance.create(config, element);
}

/**
 * Utility function to batch create animations
 */
export function createAnimationBatch(
  configs: GSAPConfig[],
): (AnimationBinding | null)[] {
  const gsapInstance = getConfigurableGSAP();
  return configs.map((config) => gsapInstance.create(config));
}

export default ConfigurableGSAP;
