/**
 * CMS Content - Main Content Area Router
 * Professional content routing with smooth transitions and world-class UX
 */

"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useCMS } from "@/contexts/cms-provider";
import {
  BarChart3,
  Activity,
  Users,
  Eye,
  TrendingUp,
  Clock,
  Zap,
  Image,
  Palette,
  FileText,
  Settings,
  ArrowUp,
  ArrowDown,
  Minus,
} from "lucide-react";
import { CMSMediaLibrary } from "./media/cms-media-library";
import { PageBuilder } from "./page-builder/page-builder";
import { FontSelector } from "./theme/font-selector";
import { ColorPicker } from "./theme/color-picker";
import { WYSIWYGEditor } from "./editor/wysiwyg-editor";
import { cn } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

// Dashboard Analytics Cards
const analyticsCards = [
  {
    title: "Total Visitors",
    value: "12,543",
    change: "+12.3%",
    trend: "up",
    icon: Users,
    color: "text-blue-400",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/20",
  },
  {
    title: "Page Views",
    value: "45,231",
    change: "+8.1%",
    trend: "up",
    icon: Eye,
    color: "text-green-400",
    bgColor: "bg-green-500/10",
    borderColor: "border-green-500/20",
  },
  {
    title: "Engagement Rate",
    value: "68.4%",
    change: "+4.7%",
    trend: "up",
    icon: TrendingUp,
    color: "text-orange-400",
    bgColor: "bg-orange-500/10",
    borderColor: "border-orange-500/20",
  },
  {
    title: "Avg. Session",
    value: "3m 42s",
    change: "-2.1%",
    trend: "down",
    icon: Clock,
    color: "text-purple-400",
    bgColor: "bg-purple-500/10",
    borderColor: "border-purple-500/20",
  },
];

// Quick Stats
const quickStats = [
  {
    label: "Total Pages",
    value: "12",
    status: "live",
    testId: "total-pages-count",
  },
  {
    label: "Total Posts",
    value: "34",
    status: "healthy",
    testId: "total-posts-count",
  },
  {
    label: "Total Media",
    value: "156",
    status: "excellent",
    testId: "total-media-count",
  },
  {
    label: "Active Sessions",
    value: "47",
    status: "recent",
    testId: "active-sessions-count",
  },
];

// Dashboard View
function DashboardView() {
  return (
    <motion.div
      className="space-y-6"
      data-testid="dashboard-overview"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white mb-2">
            Dashboard Overview
          </h1>
          <p className="text-gray-400">
            Monitor your website performance and analytics
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge
            variant="outline"
            className="border-green-500/50 text-green-400"
          >
            <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse" />
            Live
          </Badge>
          <Button
            variant="outline"
            className="border-orange-500/50 text-orange-400 hover:bg-orange-500/10"
          >
            <Activity className="w-4 h-4 mr-2" />
            View Analytics
          </Button>
        </div>
      </div>

      {/* Quick Stats Bar */}
      <div className="grid grid-cols-4 gap-4">
        {quickStats.map((stat, index) => (
          <motion.div
            key={stat.label}
            className="bg-gray-800/30 backdrop-blur-sm border border-gray-700/50 rounded-lg p-4 hover:border-gray-600/50 transition-colors"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
          >
            <div className="text-xs text-gray-400 uppercase tracking-wider mb-1">
              {stat.label}
            </div>
            <div
              className="text-lg font-semibold text-white"
              data-testid={stat.testId}
            >
              {stat.value}
            </div>
            <div
              className={cn(
                "w-2 h-2 rounded-full mt-2",
                stat.status === "live" && "bg-green-400 animate-pulse",
                stat.status === "healthy" && "bg-green-400",
                stat.status === "excellent" && "bg-blue-400",
                stat.status === "recent" && "bg-orange-400",
              )}
            />
          </motion.div>
        ))}
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-2 gap-6" data-testid="analytics-summary">
        {analyticsCards.map((card, index) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }}
          >
            <Card
              className={cn(
                "bg-gray-800/30 backdrop-blur-sm border-gray-700/50 hover:border-gray-600/50 transition-all duration-300 group",
                card.borderColor,
              )}
            >
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-300">
                  {card.title}
                </CardTitle>
                <div
                  className={cn(
                    "p-2 rounded-lg transition-all duration-200 group-hover:scale-110",
                    card.bgColor,
                  )}
                >
                  <card.icon className={cn("w-4 h-4", card.color)} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-white mb-1">
                  {card.value}
                </div>
                <div
                  className={cn(
                    "text-xs flex items-center",
                    card.trend === "up" ? "text-green-400" : "text-red-400",
                  )}
                >
                  {card.trend === "up" ? (
                    <ArrowUp className="w-3 h-3 mr-1" />
                  ) : card.trend === "down" ? (
                    <ArrowDown className="w-3 h-3 mr-1" />
                  ) : (
                    <Minus className="w-3 h-3 mr-1" />
                  )}
                  {card.change} from last month
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.8 }}
        data-testid="recent-activity"
      >
        <Card className="bg-gray-800/30 backdrop-blur-sm border-gray-700/50">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <Activity className="w-5 h-5 mr-2 text-orange-400" />
              Recent Activity
            </CardTitle>
            <CardDescription className="text-gray-400">
              Latest updates and system events
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                {
                  action: "New media uploaded",
                  time: "2 minutes ago",
                  type: "media",
                  icon: Image,
                },
                {
                  action: "Page content updated",
                  time: "15 minutes ago",
                  type: "content",
                  icon: FileText,
                },
                {
                  action: "Theme colors changed",
                  time: "1 hour ago",
                  type: "theme",
                  icon: Palette,
                },
                {
                  action: "Analytics report generated",
                  time: "3 hours ago",
                  type: "system",
                  icon: BarChart3,
                },
              ].map((activity, index) => (
                <motion.div
                  key={index}
                  className="flex items-center justify-between py-3 px-4 rounded-lg bg-gray-900/30 border border-gray-700/30 hover:border-gray-600/50 transition-colors"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.9 + index * 0.1 }}
                >
                  <div className="flex items-center space-x-3">
                    <div
                      className={cn(
                        "w-8 h-8 rounded-lg flex items-center justify-center",
                        activity.type === "media" &&
                          "bg-purple-500/20 text-purple-400",
                        activity.type === "content" &&
                          "bg-green-500/20 text-green-400",
                        activity.type === "theme" &&
                          "bg-orange-500/20 text-orange-400",
                        activity.type === "system" &&
                          "bg-blue-500/20 text-blue-400",
                      )}
                    >
                      <activity.icon className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-gray-300 font-medium">
                        {activity.action}
                      </span>
                      <div className="text-xs text-gray-500 mt-0.5">
                        {activity.time}
                      </div>
                    </div>
                  </div>
                  <div
                    className={cn(
                      "w-2 h-2 rounded-full",
                      activity.type === "media" && "bg-purple-400",
                      activity.type === "content" && "bg-green-400",
                      activity.type === "theme" && "bg-orange-400",
                      activity.type === "system" && "bg-blue-400",
                    )}
                  />
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}

// Placeholder views for other sections
function ComingSoonView({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <motion.div
      className="flex flex-col items-center justify-center h-96 text-center"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.5 }}
    >
      <motion.div
        className="w-20 h-20 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-orange-500/25"
        whileHover={{ scale: 1.1, rotate: 5 }}
        transition={{ type: "spring", stiffness: 300 }}
      >
        <Icon className="w-10 h-10 text-white" />
      </motion.div>
      <h2 className="text-2xl font-bold text-white mb-3">{title}</h2>
      <p className="text-gray-400 mb-8 max-w-md leading-relaxed">
        {description}
      </p>
      <Badge
        variant="outline"
        className="border-orange-500/50 text-orange-400 px-4 py-2"
      >
        <Zap className="w-4 h-4 mr-2" />
        Coming Soon - Professional Implementation
      </Badge>
    </motion.div>
  );
}

export function CMSContent() {
  const { activeView } = useCMS();

  const renderView = () => {
    switch (activeView) {
      case "dashboard":
        return <DashboardView />;

      case "page-builder":
        return (
          <motion.div
            className="h-full"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
          >
            <PageBuilder />
          </motion.div>
        );

      case "media":
        return (
          <motion.div
            className="h-full"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
          >
            <CMSMediaLibrary />
          </motion.div>
        );

      case "theme":
        return (
          <motion.div
            className="h-full flex"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
          >
            <div className="w-1/2 border-r border-gray-800">
              <FontSelector />
            </div>
            <div className="w-1/2">
              <ColorPicker />
            </div>
          </motion.div>
        );

      case "content":
        return (
          <motion.div
            className="h-full"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
          >
            <WYSIWYGEditor />
          </motion.div>
        );

      case "settings":
        return (
          <ComingSoonView
            title="System Settings"
            description="Comprehensive system configuration including user management, deployment settings, security options, and performance optimization"
            icon={Settings}
          />
        );

      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="flex-1 overflow-auto" data-testid="cms-content">
      <div className="p-6">
        <AnimatePresence mode="wait" key={activeView}>
          {renderView()}
        </AnimatePresence>
      </div>
    </div>
  );
}
