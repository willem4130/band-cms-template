/**
 * Performance Dashboard Component
 * Real-time performance monitoring and analytics for animations and effects
 */

"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */

import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Activity,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  TrendingDown,
  Minus,
  Play,
  Pause,
  Download,
  Trash2,
  Cpu,
  Monitor,
  Clock,
  Eye,
  X,
} from "lucide-react";

import {
  usePerformanceMetrics,
  usePerformanceAlerts,
} from "@/hooks/admin/use-performance-metrics";
import { PerformanceReport } from "@/lib/admin/performance-monitor";
import { adminUtils } from "@/lib/admin/admin-config";

interface PerformanceDashboardProps {
  compact?: boolean;
}

/**
 * Performance monitoring dashboard
 */
export default function PerformanceDashboard({
  compact = false,
}: PerformanceDashboardProps) {
  const {
    isMonitoring,
    currentSnapshot,
    performanceScore,
    isHealthy,
    report,
    trendAnalysis,
    history,
    startMonitoring,
    stopMonitoring,
    getDetailedReport,
    exportMetrics,
    clearHistory,
    isLoading,
  } = usePerformanceMetrics();

  const {
    alerts,
    alertsBySeverity,
    resolve: resolveAlert,
    clearAll: clearAllAlerts,
  } = usePerformanceAlerts();

  const [selectedPeriod, setSelectedPeriod] =
    useState<PerformanceReport["period"]>("last-minute");

  useEffect(() => {
    if (selectedPeriod) {
      getDetailedReport(selectedPeriod);
    }
  }, [selectedPeriod, getDetailedReport]);

  const getStatusColor = (score: number) => {
    if (score >= 90) return "text-green-400";
    if (score >= 75) return "text-yellow-400";
    if (score >= 50) return "text-orange-400";
    return "text-red-400";
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "improving":
        return <TrendingUp className="w-4 h-4 text-green-400" />;
      case "declining":
        return <TrendingDown className="w-4 h-4 text-red-400" />;
      default:
        return <Minus className="w-4 h-4 text-gray-400" />;
    }
  };

  const AlertItem = ({ alert }: { alert: any }) => {
    const getSeverityColor = (severity: number) => {
      if (severity >= 4) return "border-red-500 bg-red-500/10";
      if (severity === 3) return "border-yellow-500 bg-yellow-500/10";
      return "border-blue-500 bg-blue-500/10";
    };

    const getSeverityIcon = (severity: number) => {
      if (severity >= 4)
        return <AlertTriangle className="w-4 h-4 text-red-400" />;
      if (severity === 3)
        return <AlertTriangle className="w-4 h-4 text-yellow-400" />;
      return <CheckCircle className="w-4 h-4 text-blue-400" />;
    };

    return (
      <div className={`p-3 rounded border ${getSeverityColor(alert.severity)}`}>
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-2 flex-1">
            {getSeverityIcon(alert.severity)}
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-medium text-white">
                {alert.message}
              </h4>
              <p className="text-xs text-gray-400 mt-1">
                {alert.recommendation}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {new Date(alert.timestamp).toLocaleTimeString()}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => resolveAlert(alert.id)}
            className="text-gray-400 hover:text-white p-1"
          >
            <X className="w-3 h-3" />
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white">
            Performance Monitor
          </h3>
          <p className="text-sm text-gray-400">
            Real-time animation performance tracking
          </p>
        </div>
        <div className="flex items-center space-x-2">
          {isMonitoring ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={stopMonitoring}
              className="text-red-400 hover:text-red-300"
            >
              <Pause className="w-4 h-4" />
              {!compact && <span className="ml-1">Stop</span>}
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              onClick={startMonitoring}
              className="text-green-400 hover:text-green-300"
            >
              <Play className="w-4 h-4" />
              {!compact && <span className="ml-1">Start</span>}
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={exportMetrics}
            className="text-blue-400 hover:text-blue-300"
          >
            <Download className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Status Overview */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="bg-gray-900 border-gray-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-400">Performance Score</p>
                <div className="flex items-center space-x-2 mt-1">
                  <span
                    className={`text-2xl font-bold ${getStatusColor(performanceScore.score)}`}
                  >
                    {performanceScore.score.toFixed(0)}%
                  </span>
                  <Badge
                    variant={isHealthy ? "default" : "destructive"}
                    className="text-xs"
                  >
                    {performanceScore.status}
                  </Badge>
                </div>
              </div>
              <div
                className={`p-2 rounded ${isHealthy ? "bg-green-500/20" : "bg-red-500/20"}`}
              >
                {isHealthy ? (
                  <CheckCircle className="w-6 h-6 text-green-400" />
                ) : (
                  <AlertTriangle className="w-6 h-6 text-red-400" />
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-900 border-gray-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-400">Monitoring Status</p>
                <div className="flex items-center space-x-2 mt-1">
                  <div
                    className={`w-2 h-2 rounded-full ${isMonitoring ? "bg-green-400 animate-pulse" : "bg-gray-400"}`}
                  />
                  <span className="text-sm text-white">
                    {isMonitoring ? "Active" : "Inactive"}
                  </span>
                </div>
                {alerts.length > 0 && (
                  <div className="flex items-center space-x-1 mt-1">
                    <AlertTriangle className="w-3 h-3 text-red-400" />
                    <span className="text-xs text-red-400">
                      {alerts.length} alerts
                    </span>
                  </div>
                )}
              </div>
              <Activity
                className={`w-6 h-6 ${isMonitoring ? "text-green-400" : "text-gray-400"}`}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Current Metrics */}
      {isMonitoring && currentSnapshot && (
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-white text-sm flex items-center">
              <Monitor className="w-4 h-4 mr-2" />
              Live Metrics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {/* FPS */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-gray-400">FPS</span>
                  <span className="text-sm text-white">
                    {currentSnapshot.fps.toFixed(1)}
                  </span>
                </div>
                <Progress
                  value={(currentSnapshot.fps / 60) * 100}
                  className="h-2"
                  style={{
                    backgroundColor: "#374151",
                  }}
                />
              </div>

              {/* Memory */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-gray-400">Memory</span>
                  <span className="text-sm text-white">
                    {adminUtils.formatMemoryUsage(
                      currentSnapshot.memoryUsage * 1024 * 1024,
                    )}
                  </span>
                </div>
                <Progress
                  value={Math.min(
                    (currentSnapshot.memoryUsage / 200) * 100,
                    100,
                  )}
                  className="h-2"
                />
              </div>

              {/* Active Animations */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-gray-400">Animations</span>
                  <span className="text-sm text-white">
                    {currentSnapshot.activeAnimations}
                  </span>
                </div>
                <Progress
                  value={(currentSnapshot.activeAnimations / 10) * 100}
                  className="h-2"
                />
              </div>

              {/* Dropped Frames */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-gray-400">Dropped Frames</span>
                  <span className="text-sm text-white">
                    {currentSnapshot.droppedFrames}
                  </span>
                </div>
                <Progress
                  value={Math.min(
                    (currentSnapshot.droppedFrames / 20) * 100,
                    100,
                  )}
                  className="h-2"
                />
              </div>
            </div>

            {/* Quick Stats */}
            <div className="flex items-center justify-between pt-2 border-t border-gray-800">
              <div className="flex items-center space-x-4 text-xs text-gray-400">
                <div className="flex items-center space-x-1">
                  <Cpu className="w-3 h-3" />
                  <span>CPU: {currentSnapshot.cpuUsage.toFixed(1)}%</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Clock className="w-3 h-3" />
                  <span>Render: {currentSnapshot.renderTime.toFixed(1)}ms</span>
                </div>
              </div>
              {currentSnapshot.isThrottling && (
                <Badge variant="destructive" className="text-xs">
                  Throttling
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Performance Report */}
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-white text-sm flex items-center">
              <TrendingUp className="w-4 h-4 mr-2" />
              Performance Report
            </CardTitle>
            <Select
              value={selectedPeriod}
              onValueChange={(value) =>
                setSelectedPeriod(value as PerformanceReport["period"])
              }
            >
              <SelectTrigger className="w-32 bg-gray-800 border-gray-700 text-white text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-gray-800 border-gray-700">
                <SelectItem value="last-minute" className="text-white">
                  Last Minute
                </SelectItem>
                <SelectItem value="last-5-minutes" className="text-white">
                  Last 5 Min
                </SelectItem>
                <SelectItem value="last-hour" className="text-white">
                  Last Hour
                </SelectItem>
                <SelectItem value="session" className="text-white">
                  Session
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {report ? (
            <>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-xs text-gray-400">Avg FPS</p>
                  <p className="text-lg font-semibold text-white">
                    {report.averageFps.toFixed(1)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Peak Memory</p>
                  <p className="text-lg font-semibold text-white">
                    {adminUtils.formatMemoryUsage(
                      report.peakMemory * 1024 * 1024,
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Score</p>
                  <p
                    className={`text-lg font-semibold ${getStatusColor(report.performanceScore)}`}
                  >
                    {report.performanceScore.toFixed(0)}%
                  </p>
                </div>
              </div>

              {/* Trend Analysis */}
              <div className="flex items-center justify-between pt-2 border-t border-gray-800">
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-gray-400">Trend:</span>
                  {getTrendIcon(trendAnalysis.trend)}
                  <span className="text-xs text-white capitalize">
                    {trendAnalysis.trend}
                  </span>
                </div>
                {trendAnalysis.trend !== "insufficient-data" && (
                  <div className="text-xs text-gray-400">
                    FPS: {trendAnalysis.recentAvgFps} | Memory:{" "}
                    {trendAnalysis.recentAvgMemory}MB
                  </div>
                )}
              </div>

              {/* Recommendations */}
              {report.recommendations.length > 0 && (
                <div className="pt-2 border-t border-gray-800">
                  <h4 className="text-xs text-gray-400 mb-2">
                    Recommendations:
                  </h4>
                  <ul className="space-y-1">
                    {report.recommendations
                      .slice(0, compact ? 2 : 4)
                      .map((rec, index) => (
                        <li
                          key={index}
                          className="text-xs text-gray-300 flex items-start"
                        >
                          <span className="text-neon-cyan mr-2">•</span>
                          {rec}
                        </li>
                      ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-4">
              <p className="text-sm text-gray-400">
                No performance data available
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Start monitoring to see metrics
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Alerts */}
      {alerts.length > 0 && (
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-white text-sm flex items-center">
                <AlertTriangle className="w-4 h-4 mr-2 text-red-400" />
                Performance Alerts ({alerts.length})
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={clearAllAlerts}
                className="text-gray-400 hover:text-white"
              >
                <Trash2 className="w-3 h-3" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {/* Alert Summary */}
            <div className="flex items-center space-x-4 text-xs">
              {alertsBySeverity.critical.length > 0 && (
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-red-500 rounded-full" />
                  <span className="text-red-400">
                    {alertsBySeverity.critical.length} Critical
                  </span>
                </div>
              )}
              {alertsBySeverity.warning.length > 0 && (
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full" />
                  <span className="text-yellow-400">
                    {alertsBySeverity.warning.length} Warning
                  </span>
                </div>
              )}
              {alertsBySeverity.info.length > 0 && (
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-blue-500 rounded-full" />
                  <span className="text-blue-400">
                    {alertsBySeverity.info.length} Info
                  </span>
                </div>
              )}
            </div>

            {/* Alert List */}
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {alerts.slice(0, compact ? 3 : 10).map((alert) => (
                <AlertItem key={alert.id} alert={alert} />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between pt-2 border-t border-gray-800">
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={clearHistory}
            className="text-orange-400 hover:text-orange-300"
          >
            <Trash2 className="w-4 h-4" />
            {!compact && <span className="ml-1">Clear History</span>}
          </Button>
        </div>
        <div className="text-xs text-gray-500">
          {history.length} data points collected
        </div>
      </div>
    </div>
  );
}
