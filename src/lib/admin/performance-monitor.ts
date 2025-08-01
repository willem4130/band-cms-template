/**
 * Performance Monitor for Admin Interface
 * Real-time performance tracking and optimization recommendations
 */

import { AnimationMetrics, PerformanceConfig } from '@/types/animation';
import { PERFORMANCE_THRESHOLDS } from './admin-config';

export interface PerformanceSnapshot {
  timestamp: number;
  fps: number;
  memoryUsage: number;
  cpuUsage: number;
  activeAnimations: number;
  droppedFrames: number;
  renderTime: number;
  isThrottling: boolean;
}

export interface PerformanceAlert {
  id: string;
  type: 'warning' | 'error' | 'info';
  category: 'fps' | 'memory' | 'cpu' | 'animations' | 'general';
  message: string;
  recommendation: string;
  timestamp: number;
  severity: 1 | 2 | 3 | 4 | 5; // 1 = info, 5 = critical
  autoResolve?: boolean;
}

export interface PerformanceReport {
  period: 'last-minute' | 'last-5-minutes' | 'last-hour' | 'session';
  averageFps: number;
  minFps: number;
  maxFps: number;
  averageMemory: number;
  peakMemory: number;
  totalDroppedFrames: number;
  performanceScore: number;
  alerts: PerformanceAlert[];
  recommendations: string[];
}

/**
 * Real-time performance monitoring system
 */
export class PerformanceMonitor {
  private snapshots: PerformanceSnapshot[] = [];
  private alerts: PerformanceAlert[] = [];
  private isMonitoring = false;
  private monitoringInterval: number | null = null;
  private frameCounter = 0;
  private lastFrameTime = 0;
  private fpsHistory: number[] = [];
  private memoryHistory: number[] = [];
  private observers: Set<(snapshot: PerformanceSnapshot) => void> = new Set();
  private alertObservers: Set<(alert: PerformanceAlert) => void> = new Set();

  constructor(private config: PerformanceConfig) {}

  /**
   * Start performance monitoring
   */
  public start(): void {
    if (this.isMonitoring) return;

    this.isMonitoring = true;
    this.setupFrameRateMonitoring();
    this.setupMemoryMonitoring();
    this.startPeriodicSnapshots();

    // Setup performance observer if available
    if ('PerformanceObserver' in window) {
      this.setupPerformanceObserver();
    }
  }

  /**
   * Stop performance monitoring
   */
  public stop(): void {
    this.isMonitoring = false;
    
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }

    this.observers.clear();
    this.alertObservers.clear();
  }

  /**
   * Setup frame rate monitoring
   */
  private setupFrameRateMonitoring(): void {
    const measureFPS = (timestamp: number) => {
      if (!this.isMonitoring) return;

      if (this.lastFrameTime) {
        const delta = timestamp - this.lastFrameTime;
        const fps = 1000 / delta;
        
        this.fpsHistory.push(fps);
        
        // Keep only last 60 frames for rolling average
        if (this.fpsHistory.length > 60) {
          this.fpsHistory = this.fpsHistory.slice(-60);
        }

        // Check for performance issues
        this.checkFPSThresholds(fps);
      }

      this.lastFrameTime = timestamp;
      this.frameCounter++;
      
      requestAnimationFrame(measureFPS);
    };

    requestAnimationFrame(measureFPS);
  }

  /**
   * Setup memory monitoring
   */
  private setupMemoryMonitoring(): void {
    if (!('memory' in performance)) return;

    const checkMemory = () => {
      if (!this.isMonitoring) return;

      const memory = (performance as any).memory;
      if (memory) {
        const memoryMB = memory.usedJSHeapSize / (1024 * 1024);
        this.memoryHistory.push(memoryMB);

        // Keep only last 100 readings
        if (this.memoryHistory.length > 100) {
          this.memoryHistory = this.memoryHistory.slice(-100);
        }

        this.checkMemoryThresholds(memoryMB);
      }
    };

    // Check memory every 2 seconds
    setInterval(checkMemory, 2000);
  }

  /**
   * Start periodic performance snapshots
   */
  private startPeriodicSnapshots(): void {
    const takeSnapshot = () => {
      if (!this.isMonitoring) return;

      const snapshot = this.createSnapshot();
      this.snapshots.push(snapshot);

      // Keep only last 300 snapshots (5 minutes at 1Hz)
      if (this.snapshots.length > 300) {
        this.snapshots = this.snapshots.slice(-300);
      }

      // Notify observers
      this.observers.forEach(observer => observer(snapshot));
    };

    this.monitoringInterval = window.setInterval(takeSnapshot, 1000);
  }

  /**
   * Setup Performance Observer API
   */
  private setupPerformanceObserver(): void {
    try {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach(entry => {
          if (entry.entryType === 'measure' && entry.name.includes('animation')) {
            // Track animation-specific performance
            this.trackAnimationPerformance(entry);
          }
        });
      });

      observer.observe({ entryTypes: ['measure', 'navigation', 'paint'] });
    } catch (error) {
      console.warn('PerformanceObserver not fully supported:', error);
    }
  }

  /**
   * Create performance snapshot
   */
  private createSnapshot(): PerformanceSnapshot {
    const currentFPS = this.getCurrentFPS();
    const currentMemory = this.getCurrentMemory();
    const activeAnimations = this.getActiveAnimationCount();

    return {
      timestamp: Date.now(),
      fps: currentFPS,
      memoryUsage: currentMemory,
      cpuUsage: this.estimateCPUUsage(),
      activeAnimations,
      droppedFrames: this.getDroppedFrameCount(),
      renderTime: this.getAverageRenderTime(),
      isThrottling: this.detectThrottling()
    };
  }

  /**
   * Get current FPS
   */
  private getCurrentFPS(): number {
    if (this.fpsHistory.length === 0) return 60;
    
    const recent = this.fpsHistory.slice(-30); // Last 30 frames
    return recent.reduce((sum, fps) => sum + fps, 0) / recent.length;
  }

  /**
   * Get current memory usage
   */
  private getCurrentMemory(): number {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      return memory.usedJSHeapSize / (1024 * 1024);
    }
    return 0;
  }

  /**
   * Estimate CPU usage based on frame timing
   */
  private estimateCPUUsage(): number {
    const currentFPS = this.getCurrentFPS();
    const targetFPS = 60;
    
    // Simple estimation: lower FPS = higher CPU usage
    const cpuLoad = Math.max(0, (targetFPS - currentFPS) / targetFPS * 100);
    return Math.min(100, cpuLoad);
  }

  /**
   * Get active animation count
   */
  private getActiveAnimationCount(): number {
    // This would integrate with your ConfigurableGSAP instance
    const gsapTimelines = (window as any).gsap?.globalTimeline?.getChildren?.() || [];
    return gsapTimelines.filter((tl: any) => tl.isActive()).length;
  }

  /**
   * Get dropped frame count
   */
  private getDroppedFrameCount(): number {
    return this.fpsHistory.filter(fps => fps < 30).length;
  }

  /**
   * Get average render time
   */
  private getAverageRenderTime(): number {
    if (this.fpsHistory.length === 0) return 16.67; // 60fps baseline
    
    const recent = this.fpsHistory.slice(-10);
    const avgFPS = recent.reduce((sum, fps) => sum + fps, 0) / recent.length;
    return 1000 / avgFPS;
  }

  /**
   * Detect if rendering is being throttled
   */
  private detectThrottling(): boolean {
    const currentFPS = this.getCurrentFPS();
    return currentFPS < 30 && this.getActiveAnimationCount() > 0;
  }

  /**
   * Check FPS thresholds and create alerts
   */
  private checkFPSThresholds(fps: number): void {
    const thresholds = PERFORMANCE_THRESHOLDS.fps;

    if (fps < thresholds.poor) {
      this.createAlert({
        type: 'error',
        category: 'fps',
        message: `Critical FPS drop: ${fps.toFixed(1)} FPS`,
        recommendation: 'Consider reducing animation complexity or quantity',
        severity: 5
      });
    } else if (fps < thresholds.fair) {
      this.createAlert({
        type: 'warning',
        category: 'fps',
        message: `Low FPS detected: ${fps.toFixed(1)} FPS`,
        recommendation: 'Review active animations for optimization opportunities',
        severity: 3
      });
    }
  }

  /**
   * Check memory thresholds and create alerts
   */
  private checkMemoryThresholds(memoryMB: number): void {
    const thresholds = PERFORMANCE_THRESHOLDS.memory;

    if (memoryMB > thresholds.poor) {
      this.createAlert({
        type: 'error',
        category: 'memory',
        message: `High memory usage: ${memoryMB.toFixed(1)} MB`,
        recommendation: 'Consider cleaning up unused animations and reducing particle counts',
        severity: 4
      });
    } else if (memoryMB > thresholds.fair) {
      this.createAlert({
        type: 'warning',
        category: 'memory',
        message: `Elevated memory usage: ${memoryMB.toFixed(1)} MB`,
        recommendation: 'Monitor memory growth and consider optimization',
        severity: 2
      });
    }
  }

  /**
   * Track animation-specific performance
   */
  private trackAnimationPerformance(entry: PerformanceEntry): void {
    if (entry.duration > 16.67) { // Longer than one frame at 60fps
      this.createAlert({
        type: 'warning',
        category: 'animations',
        message: `Slow animation detected: ${entry.name}`,
        recommendation: 'Consider optimizing animation properties or reducing complexity',
        severity: 2,
        autoResolve: true
      });
    }
  }

  /**
   * Create performance alert
   */
  private createAlert(alertData: Omit<PerformanceAlert, 'id' | 'timestamp'>): void {
    const alert: PerformanceAlert = {
      id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      ...alertData
    };

    // Check for duplicate alerts (same category and message in last 30 seconds)
    const isDuplicate = this.alerts.some(existingAlert => 
      existingAlert.category === alert.category &&
      existingAlert.message === alert.message &&
      (Date.now() - existingAlert.timestamp) < 30000
    );

    if (!isDuplicate) {
      this.alerts.push(alert);
      
      // Keep only last 50 alerts
      if (this.alerts.length > 50) {
        this.alerts = this.alerts.slice(-50);
      }

      // Notify alert observers
      this.alertObservers.forEach(observer => observer(alert));

      // Auto-resolve if specified
      if (alert.autoResolve) {
        setTimeout(() => {
          this.resolveAlert(alert.id);
        }, 10000); // Auto-resolve after 10 seconds
      }
    }
  }

  /**
   * Resolve/dismiss an alert
   */
  public resolveAlert(alertId: string): void {
    this.alerts = this.alerts.filter(alert => alert.id !== alertId);
  }

  /**
   * Get performance report
   */
  public getReport(period: PerformanceReport['period'] = 'last-minute'): PerformanceReport {
    const now = Date.now();
    const periodMs = this.getPeriodMs(period);
    const relevantSnapshots = this.snapshots.filter(
      snapshot => now - snapshot.timestamp <= periodMs
    );

    if (relevantSnapshots.length === 0) {
      return this.getEmptyReport(period);
    }

    const fpsValues = relevantSnapshots.map(s => s.fps);
    const memoryValues = relevantSnapshots.map(s => s.memoryUsage);
    const droppedFrames = relevantSnapshots.reduce((sum, s) => sum + s.droppedFrames, 0);

    const averageFps = fpsValues.reduce((sum, fps) => sum + fps, 0) / fpsValues.length;
    const minFps = Math.min(...fpsValues);
    const maxFps = Math.max(...fpsValues);
    const averageMemory = memoryValues.reduce((sum, mem) => sum + mem, 0) / memoryValues.length;
    const peakMemory = Math.max(...memoryValues);

    const performanceScore = this.calculatePerformanceScore(averageFps, averageMemory, droppedFrames);

    return {
      period,
      averageFps,
      minFps,
      maxFps,
      averageMemory,
      peakMemory,
      totalDroppedFrames: droppedFrames,
      performanceScore,
      alerts: this.getRecentAlerts(periodMs),
      recommendations: this.generateRecommendations(averageFps, averageMemory, droppedFrames)
    };
  }

  /**
   * Get period in milliseconds
   */
  private getPeriodMs(period: PerformanceReport['period']): number {
    switch (period) {
      case 'last-minute': return 60 * 1000;
      case 'last-5-minutes': return 5 * 60 * 1000;
      case 'last-hour': return 60 * 60 * 1000;
      case 'session': return Date.now() - (this.snapshots[0]?.timestamp || Date.now());
      default: return 60 * 1000;
    }
  }

  /**
   * Get empty report for periods with no data
   */
  private getEmptyReport(period: PerformanceReport['period']): PerformanceReport {
    return {
      period,
      averageFps: 0,
      minFps: 0,
      maxFps: 0,
      averageMemory: 0,
      peakMemory: 0,
      totalDroppedFrames: 0,
      performanceScore: 0,
      alerts: [],
      recommendations: ['Start monitoring to collect performance data']
    };
  }

  /**
   * Calculate overall performance score
   */
  private calculatePerformanceScore(avgFps: number, avgMemory: number, droppedFrames: number): number {
    let score = 100;

    // FPS impact (40% of score)
    const fpsRatio = Math.min(avgFps / 60, 1);
    score -= (1 - fpsRatio) * 40;

    // Memory impact (30% of score)
    const memoryPenalty = Math.max(0, (avgMemory - 100) / 300 * 30);
    score -= memoryPenalty;

    // Dropped frames impact (30% of score)
    const droppedFramesPenalty = Math.min(droppedFrames / 10 * 30, 30);
    score -= droppedFramesPenalty;

    return Math.max(0, Math.min(100, score));
  }

  /**
   * Get recent alerts for reporting
   */
  private getRecentAlerts(periodMs: number): PerformanceAlert[] {
    const now = Date.now();
    return this.alerts.filter(alert => now - alert.timestamp <= periodMs);
  }

  /**
   * Generate performance recommendations
   */
  private generateRecommendations(avgFps: number, avgMemory: number, droppedFrames: number): string[] {
    const recommendations: string[] = [];

    if (avgFps < 30) {
      recommendations.push('Consider reducing animation complexity or quantity');
      recommendations.push('Use CSS transforms instead of changing layout properties');
      recommendations.push('Enable hardware acceleration with will-change or transform3d');
    }

    if (avgMemory > 200) {
      recommendations.push('Clean up unused animation instances regularly');
      recommendations.push('Reduce particle counts in effects');
      recommendations.push('Consider lazy loading animations');
    }

    if (droppedFrames > 10) {
      recommendations.push('Review animation timing and easing functions');
      recommendations.push('Consider using requestAnimationFrame for custom animations');
      recommendations.push('Optimize expensive CSS properties (shadows, filters)');
    }

    if (recommendations.length === 0) {
      recommendations.push('Performance looks good!');
      recommendations.push('Consider testing with more complex animations');
    }

    return recommendations;
  }

  /**
   * Subscribe to performance snapshots
   */
  public onSnapshot(callback: (snapshot: PerformanceSnapshot) => void): () => void {
    this.observers.add(callback);
    return () => this.observers.delete(callback);
  }

  /**
   * Subscribe to performance alerts
   */
  public onAlert(callback: (alert: PerformanceAlert) => void): () => void {
    this.alertObservers.add(callback);
    return () => this.alertObservers.delete(callback);
  }

  /**
   * Get current status
   */
  public getStatus(): {
    isMonitoring: boolean;
    snapshotCount: number;
    alertCount: number;
    currentFPS: number;
    currentMemory: number;
  } {
    return {
      isMonitoring: this.isMonitoring,
      snapshotCount: this.snapshots.length,
      alertCount: this.alerts.length,
      currentFPS: this.getCurrentFPS(),
      currentMemory: this.getCurrentMemory()
    };
  }

  /**
   * Clear all data
   */
  public clear(): void {
    this.snapshots = [];
    this.alerts = [];
    this.fpsHistory = [];
    this.memoryHistory = [];
  }
}

// Singleton instance
let performanceMonitorInstance: PerformanceMonitor | null = null;

/**
 * Get or create performance monitor instance
 */
export function getPerformanceMonitor(config?: PerformanceConfig): PerformanceMonitor {
  if (!performanceMonitorInstance) {
    performanceMonitorInstance = new PerformanceMonitor(config || {
      maxAnimations: 10,
      quality: 'medium',
      respectReducedMotion: true,
      useGPUAcceleration: true
    });
  }
  return performanceMonitorInstance;
}

export default PerformanceMonitor;