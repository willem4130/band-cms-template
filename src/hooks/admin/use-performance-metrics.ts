/**
 * Performance Metrics Hook
 * Real-time performance monitoring for admin interface
 */

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { getPerformanceMonitor, PerformanceSnapshot, PerformanceAlert, PerformanceReport } from '@/lib/admin/performance-monitor';
import { useAdminConfig } from './use-admin-config';

export interface MetricsState {
  isMonitoring: boolean;
  currentSnapshot: PerformanceSnapshot | null;
  alerts: PerformanceAlert[];
  report: PerformanceReport | null;
  history: PerformanceSnapshot[];
  isLoading: boolean;
}

export interface PerformanceThresholds {
  fps: { warning: number; error: number };
  memory: { warning: number; error: number };
  animations: { warning: number; error: number };
}

/**
 * Hook for performance metrics monitoring
 */
export function usePerformanceMetrics() {
  const { config: adminConfig } = useAdminConfig();
  const [metricsState, setMetricsState] = useState<MetricsState>({
    isMonitoring: false,
    currentSnapshot: null,
    alerts: [],
    report: null,
    history: [],
    isLoading: false
  });

  const performanceMonitorRef = useRef(getPerformanceMonitor());
  const updateIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const snapshotUnsubscribeRef = useRef<(() => void) | null>(null);
  const alertUnsubscribeRef = useRef<(() => void) | null>(null);

  // Custom thresholds based on admin config
  const thresholds: PerformanceThresholds = {
    fps: { warning: 45, error: 30 },
    memory: { warning: 150, error: 300 },
    animations: { warning: 8, error: 15 }
  };

  // Start monitoring
  const startMonitoring = useCallback(() => {
    if (metricsState.isMonitoring) return;

    const monitor = performanceMonitorRef.current;
    monitor.start();

    // Subscribe to snapshots
    snapshotUnsubscribeRef.current = monitor.onSnapshot((snapshot) => {
      setMetricsState(prev => ({
        ...prev,
        currentSnapshot: snapshot,
        history: [...prev.history.slice(-59), snapshot] // Keep last 60 snapshots
      }));
    });

    // Subscribe to alerts
    alertUnsubscribeRef.current = monitor.onAlert((alert) => {
      setMetricsState(prev => ({
        ...prev,
        alerts: [...prev.alerts.slice(-19), alert] // Keep last 20 alerts
      }));
    });

    // Update reports periodically
    updateIntervalRef.current = setInterval(() => {
      const report = monitor.getReport('last-minute');
      setMetricsState(prev => ({ ...prev, report }));
    }, adminConfig.performance.metricsUpdateInterval || 5000);

    setMetricsState(prev => ({ ...prev, isMonitoring: true }));
  }, [metricsState.isMonitoring, adminConfig.performance.metricsUpdateInterval]);

  // Stop monitoring
  const stopMonitoring = useCallback(() => {
    if (!metricsState.isMonitoring) return;

    const monitor = performanceMonitorRef.current;
    monitor.stop();

    // Cleanup subscriptions
    if (snapshotUnsubscribeRef.current) {
      snapshotUnsubscribeRef.current();
      snapshotUnsubscribeRef.current = null;
    }

    if (alertUnsubscribeRef.current) {
      alertUnsubscribeRef.current();
      alertUnsubscribeRef.current = null;
    }

    if (updateIntervalRef.current) {
      clearInterval(updateIntervalRef.current);
      updateIntervalRef.current = null;
    }

    setMetricsState(prev => ({ ...prev, isMonitoring: false }));
  }, [metricsState.isMonitoring]);

  // Toggle monitoring
  const toggleMonitoring = useCallback(() => {
    if (metricsState.isMonitoring) {
      stopMonitoring();
    } else {
      startMonitoring();
    }
  }, [metricsState.isMonitoring, startMonitoring, stopMonitoring]);

  // Get detailed report for specific period
  const getDetailedReport = useCallback(async (period: PerformanceReport['period'] = 'last-minute') => {
    setMetricsState(prev => ({ ...prev, isLoading: true }));
    
    try {
      // Simulate async operation for more complex reporting
      await new Promise(resolve => setTimeout(resolve, 200));
      
      const monitor = performanceMonitorRef.current;
      const report = monitor.getReport(period);
      
      setMetricsState(prev => ({ ...prev, report, isLoading: false }));
      return report;
    } catch (error) {
      setMetricsState(prev => ({ ...prev, isLoading: false }));
      throw error;
    }
  }, []);

  // Resolve alert
  const resolveAlert = useCallback((alertId: string) => {
    const monitor = performanceMonitorRef.current;
    monitor.resolveAlert(alertId);
    
    setMetricsState(prev => ({
      ...prev,
      alerts: prev.alerts.filter(alert => alert.id !== alertId)
    }));
  }, []);

  // Clear all alerts
  const clearAlerts = useCallback(() => {
    setMetricsState(prev => ({ ...prev, alerts: [] }));
  }, []);

  // Clear performance history
  const clearHistory = useCallback(() => {
    const monitor = performanceMonitorRef.current;
    monitor.clear();
    
    setMetricsState(prev => ({
      ...prev,
      history: [],
      currentSnapshot: null,
      report: null
    }));
  }, []);

  // Get performance score with color coding
  const getPerformanceScore = useCallback(() => {
    if (!metricsState.currentSnapshot) return { score: 0, status: 'unknown', color: '#666' };

    const snapshot = metricsState.currentSnapshot;
    let score = 100;

    // FPS impact (40% of score)
    const fpsRatio = Math.min(snapshot.fps / 60, 1);
    score -= (1 - fpsRatio) * 40;

    // Memory impact (30% of score)
    const memoryPenalty = Math.max(0, (snapshot.memoryUsage - 100) / 200 * 30);
    score -= memoryPenalty;

    // Animation count impact (20% of score)
    const animPenalty = Math.max(0, (snapshot.activeAnimations - 5) / 10 * 20);
    score -= animPenalty;

    // Dropped frames impact (10% of score)
    const droppedPenalty = Math.min(snapshot.droppedFrames / 5 * 10, 10);
    score -= droppedPenalty;

    const finalScore = Math.max(0, Math.min(100, score));

    let status: string;
    let color: string;

    if (finalScore >= 90) {
      status = 'Excellent';
      color = '#00FF88';
    } else if (finalScore >= 75) {
      status = 'Good';
      color = '#FFD700';
    } else if (finalScore >= 60) {
      status = 'Fair';
      color = '#FF8800';
    } else if (finalScore >= 40) {
      status = 'Poor';
      color = '#FF4400';
    } else {
      status = 'Critical';
      color = '#FF0044';
    }

    return { score: finalScore, status, color };
  }, [metricsState.currentSnapshot]);

  // Get alerts by severity
  const getAlertsBySeverity = useCallback(() => {
    const alerts = metricsState.alerts;
    return {
      critical: alerts.filter(a => a.severity >= 4),
      warning: alerts.filter(a => a.severity === 3),
      info: alerts.filter(a => a.severity <= 2)
    };
  }, [metricsState.alerts]);

  // Check if performance is healthy
  const isPerformanceHealthy = useCallback(() => {
    if (!metricsState.currentSnapshot) return true;

    const snapshot = metricsState.currentSnapshot;
    return (
      snapshot.fps >= thresholds.fps.warning &&
      snapshot.memoryUsage <= thresholds.memory.warning &&
      snapshot.activeAnimations <= thresholds.animations.warning
    );
  }, [metricsState.currentSnapshot, thresholds]);

  // Get trend analysis
  const getTrendAnalysis = useCallback(() => {
    if (metricsState.history.length < 10) {
      return { fps: 'stable', memory: 'stable', trend: 'insufficient-data' };
    }

    const recent = metricsState.history.slice(-10);
    const older = metricsState.history.slice(-20, -10);

    const recentAvgFps = recent.reduce((sum, s) => sum + s.fps, 0) / recent.length;
    const olderAvgFps = older.reduce((sum, s) => sum + s.fps, 0) / older.length;

    const recentAvgMemory = recent.reduce((sum, s) => sum + s.memoryUsage, 0) / recent.length;
    const olderAvgMemory = older.reduce((sum, s) => sum + s.memoryUsage, 0) / older.length;

    const fpsTrend = recentAvgFps > olderAvgFps * 1.05 ? 'improving' : 
                    recentAvgFps < olderAvgFps * 0.95 ? 'declining' : 'stable';

    const memoryTrend = recentAvgMemory > olderAvgMemory * 1.1 ? 'increasing' : 
                       recentAvgMemory < olderAvgMemory * 0.9 ? 'decreasing' : 'stable';

    let overallTrend: 'improving' | 'declining' | 'stable';
    if (fpsTrend === 'improving' && memoryTrend !== 'increasing') {
      overallTrend = 'improving';
    } else if (fpsTrend === 'declining' || memoryTrend === 'increasing') {
      overallTrend = 'declining';
    } else {
      overallTrend = 'stable';
    }

    return {
      fps: fpsTrend,
      memory: memoryTrend,
      trend: overallTrend,
      recentAvgFps: recentAvgFps.toFixed(1),
      recentAvgMemory: recentAvgMemory.toFixed(1)
    };
  }, [metricsState.history]);

  // Export performance data
  const exportMetrics = useCallback(() => {
    const exportData = {
      timestamp: Date.now(),
      currentSnapshot: metricsState.currentSnapshot,
      history: metricsState.history,
      alerts: metricsState.alerts,
      report: metricsState.report,
      performanceScore: getPerformanceScore(),
      trendAnalysis: getTrendAnalysis()
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `performance-metrics-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [metricsState, getPerformanceScore, getTrendAnalysis]);

  // Auto-start monitoring if enabled
  useEffect(() => {
    if (adminConfig.performance.enablePerformanceWarnings && !metricsState.isMonitoring) {
      startMonitoring();
    }
  }, [adminConfig.performance.enablePerformanceWarnings]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopMonitoring();
    };
  }, [stopMonitoring]);

  return {
    // State
    ...metricsState,
    performanceScore: getPerformanceScore(),
    isHealthy: isPerformanceHealthy(),
    alertsBySeverity: getAlertsBySeverity(),
    trendAnalysis: getTrendAnalysis(),
    thresholds,

    // Actions
    startMonitoring,
    stopMonitoring,
    toggleMonitoring,
    getDetailedReport,
    resolveAlert,
    clearAlerts,
    clearHistory,
    exportMetrics
  };
}

/**
 * Simplified hook for basic performance monitoring
 */
export function useBasicPerformanceMetrics() {
  const {
    isMonitoring,
    currentSnapshot,
    performanceScore,
    isHealthy,
    alerts,
    startMonitoring,
    stopMonitoring
  } = usePerformanceMetrics();

  return {
    isMonitoring,
    currentFPS: currentSnapshot?.fps || 0,
    memoryUsage: currentSnapshot?.memoryUsage || 0,
    activeAnimations: currentSnapshot?.activeAnimations || 0,
    performanceScore,
    isHealthy,
    alertCount: alerts.length,
    start: startMonitoring,
    stop: stopMonitoring
  };
}

/**
 * Hook for performance alerts only
 */
export function usePerformanceAlerts() {
  const {
    alerts,
    alertsBySeverity,
    resolveAlert,
    clearAlerts
  } = usePerformanceMetrics();

  return {
    alerts,
    alertsBySeverity,
    totalAlerts: alerts.length,
    criticalAlerts: alertsBySeverity.critical.length,
    warningAlerts: alertsBySeverity.warning.length,
    resolve: resolveAlert,
    clearAll: clearAlerts
  };
}

/**
 * Hook for performance reporting
 */
export function usePerformanceReporting() {
  const {
    report,
    history,
    getDetailedReport,
    exportMetrics,
    trendAnalysis,
    isLoading
  } = usePerformanceMetrics();

  return {
    report,
    history,
    trendAnalysis,
    isLoading,
    getReport: getDetailedReport,
    exportData: exportMetrics
  };
}

export default usePerformanceMetrics;