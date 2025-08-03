/**
 * Section Performance Optimization
 * Advanced performance optimizations for section management
 */

import { z } from 'zod';

// Performance metrics schema
export const PerformanceMetricsSchema = z.object({
  renderTime: z.number(),
  bundleSize: z.number(),
  memoryUsage: z.number(),
  networkRequests: z.number(),
  cacheHitRate: z.number().min(0).max(1),
  timestamp: z.date()
});

export type PerformanceMetrics = z.infer<typeof PerformanceMetricsSchema>;

// Section cache configuration
export interface SectionCacheConfig {
  enabled: boolean;
  ttl: number; // Time to live in seconds
  maxSize: number; // Maximum cache size in MB
  strategy: 'lru' | 'fifo' | 'lfu';
  invalidateOnUpdate: boolean;
  prefetchEnabled: boolean;
}

// Performance optimization configuration
export interface PerformanceConfig {
  lazyLoading: boolean;
  bundleSplitting: boolean;
  imagePrefetch: boolean;
  cacheConfig: SectionCacheConfig;
  compressionEnabled: boolean;
  minificationEnabled: boolean;
  treeshakingEnabled: boolean;
  cdnEnabled: boolean;
}

// Default performance configuration
export const DEFAULT_PERFORMANCE_CONFIG: PerformanceConfig = {
  lazyLoading: true,
  bundleSplitting: true,
  imagePrefetch: false,
  cacheConfig: {
    enabled: true,
    ttl: 3600, // 1 hour
    maxSize: 50, // 50MB
    strategy: 'lru',
    invalidateOnUpdate: true,
    prefetchEnabled: false
  },
  compressionEnabled: true,
  minificationEnabled: true,
  treeshakingEnabled: true,
  cdnEnabled: false
};

/**
 * Section Performance Optimizer
 */
export class SectionPerformanceOptimizer {
  private cache = new Map<string, { data: any; timestamp: number; hitCount: number }>();
  private metrics: PerformanceMetrics[] = [];
  private config: PerformanceConfig;

  constructor(config: Partial<PerformanceConfig> = {}) {
    this.config = { ...DEFAULT_PERFORMANCE_CONFIG, ...config };
  }

  /**
   * Optimize section bundle for performance
   */
  optimizeSectionBundle(sections: any[]): {
    optimized: any[];
    metrics: {
      originalSize: number;
      optimizedSize: number;
      reductionPercent: number;
      bundleCount: number;
    };
  } {
    const startTime = performance.now();
    
    // Group sections by type for bundle splitting
    const sectionBundles = new Map<string, any[]>();
    
    sections.forEach(section => {
      const bundleKey = this.getBundleKey(section);
      if (!sectionBundles.has(bundleKey)) {
        sectionBundles.set(bundleKey, []);
      }
      sectionBundles.get(bundleKey)!.push(section);
    });

    // Apply optimizations
    const optimized = sections.map(section => this.optimizeSection(section));
    
    // Calculate metrics
    const originalSize = this.calculateSize(sections);
    const optimizedSize = this.calculateSize(optimized);
    const reductionPercent = ((originalSize - optimizedSize) / originalSize) * 100;

    const endTime = performance.now();
    
    this.recordMetrics({
      renderTime: endTime - startTime,
      bundleSize: optimizedSize,
      memoryUsage: this.getMemoryUsage(),
      networkRequests: sectionBundles.size,
      cacheHitRate: this.getCacheHitRate(),
      timestamp: new Date()
    });

    return {
      optimized,
      metrics: {
        originalSize,
        optimizedSize,
        reductionPercent,
        bundleCount: sectionBundles.size
      }
    };
  }

  /**
   * Optimize individual section
   */
  private optimizeSection(section: any): any {
    let optimized = { ...section };

    // Apply lazy loading
    if (this.config.lazyLoading) {
      optimized = this.applyLazyLoading(optimized);
    }

    // Optimize images
    if (optimized.content?.images) {
      optimized.content.images = this.optimizeImages(optimized.content.images);
    }

    // Minify content
    if (this.config.minificationEnabled && optimized.content?.html) {
      optimized.content.html = this.minifyHtml(optimized.content.html);
    }

    // Remove unused properties
    optimized = this.removeUnusedProperties(optimized);

    return optimized;
  }

  /**
   * Apply lazy loading configuration
   */
  private applyLazyLoading(section: any): any {
    if (!section.content) return section;

    return {
      ...section,
      content: {
        ...section.content,
        lazyLoad: true,
        loadingStrategy: 'intersection-observer',
        placeholder: this.generatePlaceholder(section.type)
      }
    };
  }

  /**
   * Optimize images in section content
   */
  private optimizeImages(images: any[]): any[] {
    return images.map(image => ({
      ...image,
      // Add responsive image configurations
      srcSet: this.generateSrcSet(image.src),
      sizes: '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw',
      loading: 'lazy',
      decoding: 'async',
      // Add WebP fallback
      webpSrc: this.convertToWebP(image.src),
      // Optimize dimensions
      optimizedDimensions: this.calculateOptimalDimensions(image)
    }));
  }

  /**
   * Generate responsive image srcSet
   */
  private generateSrcSet(src: string): string {
    const sizes = [320, 640, 768, 1024, 1280, 1920];
    return sizes
      .map(size => `${this.getResizedImageUrl(src, size)} ${size}w`)
      .join(', ');
  }

  /**
   * Get resized image URL
   */
  private getResizedImageUrl(src: string, width: number): string {
    // This would integrate with your image optimization service
    const url = new URL(src, window?.location?.origin || 'http://localhost:3000');
    url.searchParams.set('w', width.toString());
    url.searchParams.set('q', '80'); // Quality 80%
    url.searchParams.set('fm', 'webp'); // Format WebP
    return url.toString();
  }

  /**
   * Convert image to WebP format
   */
  private convertToWebP(src: string): string {
    if (src.endsWith('.webp')) return src;
    return src.replace(/\.(jpg|jpeg|png)$/i, '.webp');
  }

  /**
   * Calculate optimal image dimensions
   */
  private calculateOptimalDimensions(image: any): { width: number; height: number } {
    const maxWidth = 1920;
    const maxHeight = 1080;
    
    if (!image.width || !image.height) {
      return { width: maxWidth, height: maxHeight };
    }

    const aspectRatio = image.width / image.height;
    
    if (image.width > maxWidth) {
      return {
        width: maxWidth,
        height: Math.round(maxWidth / aspectRatio)
      };
    }

    if (image.height > maxHeight) {
      return {
        width: Math.round(maxHeight * aspectRatio),
        height: maxHeight
      };
    }

    return { width: image.width, height: image.height };
  }

  /**
   * Minify HTML content
   */
  private minifyHtml(html: string): string {
    return html
      .replace(/\s+/g, ' ') // Collapse whitespace
      .replace(/>\s+</g, '><') // Remove whitespace between tags
      .replace(/<!--[\s\S]*?-->/g, '') // Remove comments
      .trim();
  }

  /**
   * Remove unused properties from section
   */
  private removeUnusedProperties(section: any): any {
    const { 
      __typename, 
      __v, 
      createdAt, 
      updatedAt, 
      ...cleanSection 
    } = section;

    // Remove empty arrays and null values
    Object.keys(cleanSection).forEach(key => {
      if (
        cleanSection[key] === null || 
        cleanSection[key] === undefined ||
        (Array.isArray(cleanSection[key]) && cleanSection[key].length === 0)
      ) {
        delete cleanSection[key];
      }
    });

    return cleanSection;
  }

  /**
   * Get bundle key for section grouping
   */
  private getBundleKey(section: any): string {
    // Group by section type and complexity
    const complexity = this.calculateSectionComplexity(section);
    return `${section.type}-${complexity}`;
  }

  /**
   * Calculate section complexity for bundle optimization
   */
  private calculateSectionComplexity(section: any): 'simple' | 'complex' {
    let complexityScore = 0;

    // Check for complex features
    if (section.content?.animations) complexityScore += 2;
    if (section.content?.videos) complexityScore += 3;
    if (section.content?.interactiveElements) complexityScore += 2;
    if (section.content?.customCode) complexityScore += 4;
    if (section.visibilityRules?.length > 0) complexityScore += 1;

    return complexityScore > 5 ? 'complex' : 'simple';
  }

  /**
   * Generate placeholder for lazy loading
   */
  private generatePlaceholder(sectionType: string): any {
    const placeholders = {
      hero: {
        type: 'skeleton',
        height: '60vh',
        elements: ['title', 'subtitle', 'button']
      },
      gallery: {
        type: 'grid',
        height: '400px',
        elements: ['image-grid']
      },
      video: {
        type: 'player',
        height: '315px',
        elements: ['play-button']
      },
      default: {
        type: 'skeleton',
        height: '200px',
        elements: ['content']
      }
    };

    return placeholders[sectionType as keyof typeof placeholders] || placeholders.default;
  }

  /**
   * Cache management
   */
  getCachedSection(sectionId: string): any | null {
    if (!this.config.cacheConfig.enabled) return null;

    const cached = this.cache.get(sectionId);
    if (!cached) return null;

    const now = Date.now();
    const age = (now - cached.timestamp) / 1000;

    if (age > this.config.cacheConfig.ttl) {
      this.cache.delete(sectionId);
      return null;
    }

    // Update hit count
    cached.hitCount++;
    return cached.data;
  }

  setCachedSection(sectionId: string, data: any): void {
    if (!this.config.cacheConfig.enabled) return;

    // Check cache size limit
    if (this.cache.size >= this.config.cacheConfig.maxSize) {
      this.evictOldestCacheEntry();
    }

    this.cache.set(sectionId, {
      data,
      timestamp: Date.now(),
      hitCount: 0
    });
  }

  invalidateCache(sectionId?: string): void {
    if (sectionId) {
      this.cache.delete(sectionId);
    } else {
      this.cache.clear();
    }
  }

  /**
   * Cache eviction based on strategy
   */
  private evictOldestCacheEntry(): void {
    const { strategy } = this.config.cacheConfig;
    
    let keyToEvict: string | undefined;

    switch (strategy) {
      case 'lru': // Least Recently Used
        keyToEvict = this.findLRUKey();
        break;
      case 'lfu': // Least Frequently Used
        keyToEvict = this.findLFUKey();
        break;
      case 'fifo': // First In, First Out
      default:
        keyToEvict = this.cache.keys().next().value;
        break;
    }

    if (keyToEvict) {
      this.cache.delete(keyToEvict);
    }
  }

  private findLRUKey(): string | undefined {
    let oldestKey: string | undefined;
    let oldestTime = Infinity;

    this.cache.forEach((value, key) => {
      if (value.timestamp < oldestTime) {
        oldestTime = value.timestamp;
        oldestKey = key;
      }
    });

    return oldestKey;
  }

  private findLFUKey(): string | undefined {
    let leastUsedKey: string | undefined;
    let leastHits = Infinity;

    this.cache.forEach((value, key) => {
      if (value.hitCount < leastHits) {
        leastHits = value.hitCount;
        leastUsedKey = key;
      }
    });

    return leastUsedKey;
  }

  /**
   * Performance metrics
   */
  private recordMetrics(metrics: PerformanceMetrics): void {
    this.metrics.push(metrics);
    
    // Keep only last 100 metrics
    if (this.metrics.length > 100) {
      this.metrics = this.metrics.slice(-100);
    }
  }

  getPerformanceMetrics(): PerformanceMetrics[] {
    return [...this.metrics];
  }

  getAverageMetrics(): Partial<PerformanceMetrics> {
    if (this.metrics.length === 0) return {};

    const totals = this.metrics.reduce(
      (acc, metric) => ({
        renderTime: acc.renderTime + metric.renderTime,
        bundleSize: acc.bundleSize + metric.bundleSize,
        memoryUsage: acc.memoryUsage + metric.memoryUsage,
        networkRequests: acc.networkRequests + metric.networkRequests,
        cacheHitRate: acc.cacheHitRate + metric.cacheHitRate
      }),
      { renderTime: 0, bundleSize: 0, memoryUsage: 0, networkRequests: 0, cacheHitRate: 0 }
    );

    const count = this.metrics.length;
    return {
      renderTime: totals.renderTime / count,
      bundleSize: totals.bundleSize / count,
      memoryUsage: totals.memoryUsage / count,
      networkRequests: totals.networkRequests / count,
      cacheHitRate: totals.cacheHitRate / count
    };
  }

  /**
   * Utility methods
   */
  private calculateSize(data: any): number {
    return new Blob([JSON.stringify(data)]).size;
  }

  private getMemoryUsage(): number {
    if (typeof window !== 'undefined' && 'memory' in performance) {
      return (performance as any).memory.usedJSHeapSize || 0;
    }
    return 0;
  }

  private getCacheHitRate(): number {
    if (this.cache.size === 0) return 0;
    
    const totalRequests = Array.from(this.cache.values())
      .reduce((sum, entry) => sum + entry.hitCount + 1, 0);
    const hits = Array.from(this.cache.values())
      .reduce((sum, entry) => sum + entry.hitCount, 0);
    
    return totalRequests > 0 ? hits / totalRequests : 0;
  }

  /**
   * Performance monitoring
   */
  startPerformanceMonitoring(): () => void {
    const observer = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      entries.forEach(entry => {
        if (entry.name.includes('section')) {
          this.recordMetrics({
            renderTime: entry.duration,
            bundleSize: 0, // Will be calculated separately
            memoryUsage: this.getMemoryUsage(),
            networkRequests: 0, // Will be tracked separately
            cacheHitRate: this.getCacheHitRate(),
            timestamp: new Date(entry.startTime)
          });
        }
      });
    });

    observer.observe({ entryTypes: ['measure', 'navigation'] });

    return () => observer.disconnect();
  }

  /**
   * Preload critical sections
   */
  preloadCriticalSections(sectionIds: string[]): Promise<void[]> {
    return Promise.all(
      sectionIds.map(async (sectionId) => {
        try {
          // This would integrate with your section loading system
          const response = await fetch(`/api/sections/${sectionId}`);
          const section = await response.json();
          this.setCachedSection(sectionId, section);
        } catch (error) {
          console.warn(`Failed to preload section ${sectionId}:`, error);
        }
      })
    );
  }
}

// Export default optimizer instance
export const sectionOptimizer = new SectionPerformanceOptimizer();

// Performance utilities
export const performanceUtils = {
  /**
   * Measure section render time
   */
  measureRenderTime: async (renderFn: () => Promise<any>): Promise<{ result: any; duration: number }> => {
    const start = performance.now();
    const result = await renderFn();
    const duration = performance.now() - start;
    return { result, duration };
  },

  /**
   * Create performance mark
   */
  mark: (name: string): void => {
    if (typeof performance !== 'undefined' && performance.mark) {
      performance.mark(name);
    }
  },

  /**
   * Measure between marks
   */
  measure: (name: string, startMark: string, endMark: string): void => {
    if (typeof performance !== 'undefined' && performance.measure) {
      performance.measure(name, startMark, endMark);
    }
  },

  /**
   * Get current memory usage
   */
  getMemoryUsage: (): number => {
    if (typeof window !== 'undefined' && 'memory' in performance) {
      return (performance as any).memory.usedJSHeapSize || 0;
    }
    return 0;
  },

  /**
   * Debounce function for performance
   */
  debounce: <T extends (...args: any[]) => any>(
    func: T,
    delay: number
  ): ((...args: Parameters<T>) => void) => {
    let timeoutId: NodeJS.Timeout;
    return (...args: Parameters<T>) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func(...args), delay);
    };
  },

  /**
   * Throttle function for performance
   */
  throttle: <T extends (...args: any[]) => any>(
    func: T,
    delay: number
  ): ((...args: Parameters<T>) => void) => {
    let lastCall = 0;
    return (...args: Parameters<T>) => {
      const now = Date.now();
      if (now - lastCall >= delay) {
        lastCall = now;
        func(...args);
      }
    };
  }
};