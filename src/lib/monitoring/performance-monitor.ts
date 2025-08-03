/**
 * Performance Monitoring System
 * Real-time performance tracking and optimization recommendations
 */

import { z } from "zod";
import { PrismaClient } from "@prisma/client";

// Performance metric schema
export const PerformanceMetricSchema = z.object({
  id: z.string().optional(),
  tenantId: z.string().optional(),
  metricType: z.enum([
    "page_load_time",
    "api_response_time",
    "database_query_time",
    "memory_usage",
    "cpu_usage",
    "disk_io",
    "network_latency",
    "cache_hit_rate",
    "error_rate",
    "throughput",
    "concurrent_users",
    "bundle_size",
    "time_to_first_byte",
    "cumulative_layout_shift",
    "first_contentful_paint",
    "largest_contentful_paint",
  ]),
  value: z.number(),
  unit: z.string(),
  timestamp: z.date(),
  metadata: z.record(z.string(), z.unknown()).optional(),
  threshold: z
    .object({
      warning: z.number(),
      critical: z.number(),
    })
    .optional(),
});

export type PerformanceMetric = z.infer<typeof PerformanceMetricSchema>;

// Performance alert schema
export const PerformanceAlertSchema = z.object({
  id: z.string(),
  metricType: z.string(),
  severity: z.enum(["info", "warning", "critical"]),
  message: z.string(),
  value: z.number(),
  threshold: z.number(),
  timestamp: z.date(),
  resolved: z.boolean().default(false),
  resolvedAt: z.date().optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export type PerformanceAlert = z.infer<typeof PerformanceAlertSchema>;

// Performance thresholds configuration
export interface PerformanceThresholds {
  pageLoadTime: { warning: number; critical: number };
  apiResponseTime: { warning: number; critical: number };
  databaseQueryTime: { warning: number; critical: number };
  memoryUsage: { warning: number; critical: number };
  cpuUsage: { warning: number; critical: number };
  errorRate: { warning: number; critical: number };
  cacheHitRate: { warning: number; critical: number };
}

// Default performance thresholds
export const DEFAULT_THRESHOLDS: PerformanceThresholds = {
  pageLoadTime: { warning: 3000, critical: 5000 }, // ms
  apiResponseTime: { warning: 1000, critical: 2000 }, // ms
  databaseQueryTime: { warning: 500, critical: 1000 }, // ms
  memoryUsage: { warning: 80, critical: 90 }, // percentage
  cpuUsage: { warning: 70, critical: 85 }, // percentage
  errorRate: { warning: 1, critical: 5 }, // percentage
  cacheHitRate: { warning: 80, critical: 70 }, // percentage (inverted - lower is worse)
};

/**
 * Performance Monitor Class
 */
export class PerformanceMonitor {
  private readonly prisma: PrismaClient;
  private readonly thresholds: PerformanceThresholds;
  private readonly alertHandlers: Map<
    string,
    (alert: PerformanceAlert) => void
  > = new Map();
  private readonly metrics: Map<string, PerformanceMetric[]> = new Map();
  private isCollecting: boolean = false;

  constructor(
    prisma: PrismaClient,
    thresholds: Partial<PerformanceThresholds> = {},
  ) {
    this.prisma = prisma;
    this.thresholds = { ...DEFAULT_THRESHOLDS, ...thresholds };
  }

  /**
   * Start performance monitoring
   */
  async startMonitoring(): Promise<void> {
    if (this.isCollecting) return;

    console.log("📊 Starting performance monitoring...");
    this.isCollecting = true;

    // Start system metrics collection
    this.startSystemMetricsCollection();

    // Start web vitals collection (if in browser)
    if (typeof window !== "undefined") {
      this.startWebVitalsCollection();
    }

    console.log("✅ Performance monitoring started");
  }

  /**
   * Stop performance monitoring
   */
  stopMonitoring(): void {
    console.log("⏹️ Stopping performance monitoring...");
    this.isCollecting = false;
  }

  /**
   * Record a performance metric
   */
  async recordMetric(
    metric: Omit<PerformanceMetric, "id" | "timestamp">,
  ): Promise<void> {
    const fullMetric: PerformanceMetric = {
      ...metric,
      timestamp: new Date(),
    };

    // Store in memory for immediate access
    if (!this.metrics.has(metric.metricType)) {
      this.metrics.set(metric.metricType, []);
    }

    const metricList = this.metrics.get(metric.metricType)!;
    metricList.push(fullMetric);

    // Keep only last 1000 metrics per type in memory
    if (metricList.length > 1000) {
      metricList.shift();
    }

    // Store in database (async, don't wait)
    this.storeMetricInDatabase(fullMetric).catch((error) => {
      console.error("Failed to store performance metric:", error);
    });

    // Check thresholds and trigger alerts
    await this.checkThresholds(fullMetric);
  }

  /**
   * Store metric in database
   */
  private async storeMetricInDatabase(
    metric: PerformanceMetric,
  ): Promise<void> {
    try {
      await this.prisma.$executeRaw`
        INSERT INTO "PerformanceMetrics" (
          tenant_id,
          metric_type,
          metric_value,
          unit,
          timestamp,
          metadata
        ) VALUES (
          ${metric.tenantId || null},
          ${metric.metricType},
          ${metric.value},
          ${metric.unit},
          ${metric.timestamp},
          ${JSON.stringify(metric.metadata || {})}
        )
      `;
    } catch (error) {
      // Silent fail - don't let monitoring break the app
      console.warn("Failed to store performance metric:", error);
    }
  }

  /**
   * Check performance thresholds
   */
  private async checkThresholds(metric: PerformanceMetric): Promise<void> {
    const threshold = this.getThresholdForMetric(metric.metricType);
    if (!threshold) return;

    let severity: "info" | "warning" | "critical" | null = null;
    let thresholdValue: number = 0;

    // Special handling for cache hit rate (lower is worse)
    if (metric.metricType === "cache_hit_rate") {
      if (metric.value < threshold.critical) {
        severity = "critical";
        thresholdValue = threshold.critical;
      } else if (metric.value < threshold.warning) {
        severity = "warning";
        thresholdValue = threshold.warning;
      }
    } else if (metric.value > threshold.critical) {
      // Normal metrics (higher is worse)
      severity = "critical";
      thresholdValue = threshold.critical;
    } else if (metric.value > threshold.warning) {
      severity = "warning";
      thresholdValue = threshold.warning;
    }

    if (severity) {
      const alert: PerformanceAlert = {
        id: `alert_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`,
        metricType: metric.metricType,
        severity,
        message: this.generateAlertMessage(metric, severity, thresholdValue),
        value: metric.value,
        threshold: thresholdValue,
        timestamp: new Date(),
        resolved: false,
        metadata: metric.metadata,
      };

      await this.triggerAlert(alert);
    }
  }

  /**
   * Get threshold for metric type
   */
  private getThresholdForMetric(
    metricType: string,
  ): { warning: number; critical: number } | null {
    const thresholdMap: Record<string, keyof PerformanceThresholds> = {
      page_load_time: "pageLoadTime",
      api_response_time: "apiResponseTime",
      database_query_time: "databaseQueryTime",
      memory_usage: "memoryUsage",
      cpu_usage: "cpuUsage",
      error_rate: "errorRate",
      cache_hit_rate: "cacheHitRate",
    };

    const thresholdKey = thresholdMap[metricType];
    return thresholdKey ? this.thresholds[thresholdKey] : null;
  }

  /**
   * Generate alert message
   */
  private generateAlertMessage(
    metric: PerformanceMetric,
    severity: string,
    threshold: number,
  ): string {
    const metricName = metric.metricType.replace(/_/g, " ").toUpperCase();

    if (metric.metricType === "cache_hit_rate") {
      return `${metricName} is below ${severity} threshold: ${metric.value}${metric.unit} (threshold: ${threshold}${metric.unit})`;
    }

    return `${metricName} exceeded ${severity} threshold: ${metric.value}${metric.unit} (threshold: ${threshold}${metric.unit})`;
  }

  /**
   * Trigger performance alert
   */
  private async triggerAlert(alert: PerformanceAlert): Promise<void> {
    console.warn(
      `🚨 Performance Alert [${alert.severity.toUpperCase()}]: ${alert.message}`,
    );

    // Call registered alert handlers
    for (const [name, handler] of this.alertHandlers) {
      try {
        handler(alert);
      } catch (error) {
        console.error(`Alert handler '${name}' failed:`, error);
      }
    }

    // Store alert in database (optional)
    try {
      // Note: This would require an alerts table in the database
      // For now, we'll just log it
    } catch (error) {
      console.error("Failed to store alert:", error);
    }
  }

  /**
   * Register alert handler
   */
  registerAlertHandler(
    name: string,
    handler: (alert: PerformanceAlert) => void,
  ): void {
    this.alertHandlers.set(name, handler);
  }

  /**
   * Remove alert handler
   */
  removeAlertHandler(name: string): void {
    this.alertHandlers.delete(name);
  }

  /**
   * Start system metrics collection
   */
  private startSystemMetricsCollection(): void {
    if (typeof process === "undefined") return;

    const collectSystemMetrics = () => {
      if (!this.isCollecting) return;

      // Memory usage
      const memoryUsage = process.memoryUsage();
      const totalMemory = memoryUsage.heapTotal;
      const usedMemory = memoryUsage.heapUsed;
      const memoryUsagePercent = (usedMemory / totalMemory) * 100;

      this.recordMetric({
        metricType: "memory_usage",
        value: memoryUsagePercent,
        unit: "%",
        metadata: {
          heapUsed: usedMemory,
          heapTotal: totalMemory,
          external: memoryUsage.external,
        },
      });

      // Schedule next collection
      setTimeout(collectSystemMetrics, 30000); // Every 30 seconds
    };

    // Start collection
    setTimeout(collectSystemMetrics, 1000);
  }

  /**
   * Start web vitals collection (browser only)
   */
  private startWebVitalsCollection(): void {
    if (typeof window === "undefined") return;

    // Performance Observer for navigation timing
    if ("PerformanceObserver" in window) {
      try {
        const observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.entryType === "navigation") {
              const navEntry = entry as PerformanceNavigationTiming;

              // Page load time
              this.recordMetric({
                metricType: "page_load_time",
                value: navEntry.loadEventEnd - navEntry.fetchStart,
                unit: "ms",
                metadata: {
                  domContentLoaded:
                    navEntry.domContentLoadedEventEnd - navEntry.fetchStart,
                  firstByte: navEntry.responseStart - navEntry.fetchStart,
                },
              });

              // Time to first byte
              this.recordMetric({
                metricType: "time_to_first_byte",
                value: navEntry.responseStart - navEntry.fetchStart,
                unit: "ms",
              });
            }
          }
        });

        observer.observe({ entryTypes: ["navigation"] });
      } catch (error) {
        console.warn("Performance Observer not supported:", error);
      }
    }

    // Web Vitals (if available)
    this.collectWebVitals();
  }

  /**
   * Collect Web Vitals metrics
   */
  private collectWebVitals(): void {
    // This would integrate with web-vitals library in a real implementation
    // For now, we'll simulate some metrics

    const simulateWebVitals = () => {
      if (!this.isCollecting || typeof window === "undefined") return;

      // Simulate FCP (First Contentful Paint)
      this.recordMetric({
        metricType: "first_contentful_paint",
        value: Math.random() * 2000 + 500, // 500-2500ms
        unit: "ms",
      });

      // Simulate LCP (Largest Contentful Paint)
      this.recordMetric({
        metricType: "largest_contentful_paint",
        value: Math.random() * 3000 + 1000, // 1000-4000ms
        unit: "ms",
      });

      // Simulate CLS (Cumulative Layout Shift)
      this.recordMetric({
        metricType: "cumulative_layout_shift",
        value: Math.random() * 0.25, // 0-0.25
        unit: "score",
      });

      // Schedule next collection
      setTimeout(simulateWebVitals, 60000); // Every minute
    };

    setTimeout(simulateWebVitals, 5000);
  }

  /**
   * Get recent metrics
   */
  getRecentMetrics(
    metricType: string,
    timeRangeMs: number = 3600000, // 1 hour
  ): PerformanceMetric[] {
    const metrics = this.metrics.get(metricType) || [];
    const cutoff = new Date(Date.now() - timeRangeMs);

    return metrics.filter((metric) => metric.timestamp >= cutoff);
  }

  /**
   * Get metric statistics
   */
  getMetricStatistics(
    metricType: string,
    timeRangeMs: number = 3600000,
  ): {
    avg: number;
    min: number;
    max: number;
    count: number;
    p50: number;
    p95: number;
    p99: number;
  } | null {
    const metrics = this.getRecentMetrics(metricType, timeRangeMs);

    if (metrics.length === 0) return null;

    const values = metrics.map((m) => m.value).sort((a, b) => a - b);
    const sum = values.reduce((a, b) => a + b, 0);

    return {
      avg: sum / values.length,
      min: values[0],
      max: values[values.length - 1],
      count: values.length,
      p50: values[Math.floor(values.length * 0.5)],
      p95: values[Math.floor(values.length * 0.95)],
      p99: values[Math.floor(values.length * 0.99)],
    };
  }

  /**
   * Get performance summary
   */
  async getPerformanceSummary(): Promise<{
    summary: Record<string, unknown>;
    alerts: PerformanceAlert[];
    recommendations: string[];
  }> {
    const summary: Record<string, unknown> = {};
    const alerts: PerformanceAlert[] = []; // Would be fetched from database
    const recommendations: string[] = [];

    // Generate summary for each metric type
    for (const metricType of Object.keys(this.metrics)) {
      const stats = this.getMetricStatistics(metricType);
      if (stats) {
        summary[metricType] = stats;

        // Generate recommendations
        const threshold = this.getThresholdForMetric(metricType);
        if (threshold && stats.avg > threshold.warning) {
          recommendations.push(this.generateRecommendation(metricType));
        }
      }
    }

    return { summary, alerts, recommendations };
  }

  /**
   * Generate performance recommendation
   */
  private generateRecommendation(metricType: string): string {
    const recommendations: Record<string, string> = {
      page_load_time:
        "Consider optimizing images, enabling compression, or implementing code splitting to reduce page load time.",
      api_response_time:
        "Review database queries, add caching, or optimize API endpoints to improve response times.",
      database_query_time:
        "Add database indexes, optimize complex queries, or implement connection pooling.",
      memory_usage:
        "Review memory leaks, optimize data structures, or increase server memory allocation.",
      cpu_usage:
        "Optimize CPU-intensive operations, implement caching, or scale horizontally.",
      error_rate:
        "Review error logs, fix bugs, and implement better error handling.",
      cache_hit_rate:
        "Review cache configuration, increase cache size, or improve cache key strategies.",
    };

    return (
      recommendations[metricType] ||
      `Optimize ${metricType.replace(/_/g, " ")} performance.`
    );
  }

  /**
   * Clean up old metrics
   */
  async cleanupOldMetrics(retentionDays: number = 30): Promise<void> {
    const cutoff = new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000);

    try {
      await this.prisma.$executeRaw`
        DELETE FROM "PerformanceMetrics" 
        WHERE timestamp < ${cutoff}
      `;

      console.log(
        `✅ Cleaned up performance metrics older than ${retentionDays} days`,
      );
    } catch (error) {
      console.error("Failed to cleanup old metrics:", error);
    }
  }
}

// Export singleton instance
let performanceMonitor: PerformanceMonitor | null = null;

export const getPerformanceMonitor = (): PerformanceMonitor => {
  if (!performanceMonitor) {
    const prisma = new PrismaClient();
    performanceMonitor = new PerformanceMonitor(prisma);
  }
  return performanceMonitor;
};

// Utility functions
export const startPerformanceMonitoring = async (): Promise<void> => {
  const monitor = getPerformanceMonitor();
  await monitor.startMonitoring();
};

export const recordPerformanceMetric = async (
  metric: Omit<PerformanceMetric, "id" | "timestamp">,
): Promise<void> => {
  const monitor = getPerformanceMonitor();
  await monitor.recordMetric(metric);
};

export const getPerformanceStats = (
  metricType: string,
  timeRangeMs?: number,
) => {
  const monitor = getPerformanceMonitor();
  return monitor.getMetricStatistics(metricType, timeRangeMs);
};

// API timing middleware
export const withPerformanceTracking = <T extends unknown[], R>(
  fn: (...args: T) => Promise<R>,
  metricType: string = "api_response_time",
) => {
  return async (...args: T): Promise<R> => {
    const startTime = Date.now();

    try {
      const result = await fn(...args);
      const duration = Date.now() - startTime;

      await recordPerformanceMetric({
        metricType: metricType as PerformanceMetric["metricType"],
        value: duration,
        unit: "ms",
        metadata: {
          success: true,
          args: args.length,
        },
      });

      return result;
    } catch (error) {
      const duration = Date.now() - startTime;

      await recordPerformanceMetric({
        metricType: metricType as PerformanceMetric["metricType"],
        value: duration,
        unit: "ms",
        metadata: {
          success: false,
          error: error instanceof Error ? error.message : String(error),
          args: args.length,
        },
      });

      throw error;
    }
  };
};
