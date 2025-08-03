/**
 * Analytics Dashboard Component
 * Comprehensive analytics and reporting interface
 */

"use client";

/* eslint-disable @typescript-eslint/no-unused-vars */

import React, { useState, useEffect, useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
// import { Calendar } from "@/components/ui/calendar"; // TODO: Install react-day-picker
// import {
//   Popover,
//   PopoverContent,
//   PopoverTrigger,
// } from "@/components/ui/popover"; // TODO: Create Popover component
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadialBarChart,
  RadialBar,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  Users,
  Eye,
  MousePointer,
  Clock,
  Globe,
  Smartphone,
  Monitor,
  Calendar as CalendarIcon,
  Download,
  Share,
  Filter,
  BarChart3,
  PieChart as PieChartIcon,
  Activity,
  Zap,
  Target,
  Award,
} from "lucide-react";
import { format, subDays, startOfDay, endOfDay } from "date-fns";

// Types
interface AnalyticsData {
  overview: {
    totalVisitors: number;
    uniqueVisitors: number;
    pageViews: number;
    bounceRate: number;
    avgSessionDuration: number;
    conversionRate: number;
    topPages: Array<{ path: string; views: number; title: string }>;
    topReferrers: Array<{ source: string; visitors: number }>;
  };
  traffic: {
    daily: Array<{
      date: string;
      visitors: number;
      pageViews: number;
      sessions: number;
    }>;
    hourly: Array<{ hour: number; visitors: number }>;
    realTime: {
      activeUsers: number;
      currentPage: string;
      recentActions: Array<{ action: string; timestamp: Date; page: string }>;
    };
  };
  audience: {
    demographics: {
      countries: Array<{
        country: string;
        visitors: number;
        percentage: number;
      }>;
      cities: Array<{ city: string; visitors: number }>;
      devices: Array<{ device: string; visitors: number; percentage: number }>;
      browsers: Array<{
        browser: string;
        visitors: number;
        percentage: number;
      }>;
    };
    behavior: {
      newVsReturning: { new: number; returning: number };
      sessionDuration: Array<{ range: string; count: number }>;
      pagesPerSession: Array<{ pages: string; count: number }>;
    };
  };
  performance: {
    pageLoadTimes: Array<{ page: string; avgTime: number; p95Time: number }>;
    coreWebVitals: {
      lcp: { value: number; rating: "good" | "needs-improvement" | "poor" };
      fid: { value: number; rating: "good" | "needs-improvement" | "poor" };
      cls: { value: number; rating: "good" | "needs-improvement" | "poor" };
    };
    errors: Array<{ error: string; count: number; lastSeen: Date }>;
  };
  conversion: {
    goals: Array<{
      name: string;
      completions: number;
      rate: number;
      value: number;
    }>;
    funnels: Array<{ step: string; visitors: number; dropOffRate: number }>;
    events: Array<{ event: string; count: number; avgValue: number }>;
  };
}

interface DateRange {
  from: Date;
  to: Date;
}

// Mock data generator
const generateMockData = (dateRange: DateRange): AnalyticsData => {
  const days = Math.ceil(
    (dateRange.to.getTime() - dateRange.from.getTime()) / (1000 * 60 * 60 * 24),
  );

  return {
    overview: {
      totalVisitors: Math.floor(Math.random() * 10000) + 5000,
      uniqueVisitors: Math.floor(Math.random() * 8000) + 4000,
      pageViews: Math.floor(Math.random() * 25000) + 15000,
      bounceRate: Math.floor(Math.random() * 30) + 35,
      avgSessionDuration: Math.floor(Math.random() * 180) + 120,
      conversionRate: Math.floor(Math.random() * 5) + 2,
      topPages: [
        { path: "/", views: 2500, title: "Home" },
        { path: "/about", views: 1800, title: "About Us" },
        { path: "/music", views: 1600, title: "Music" },
        { path: "/tours", views: 1200, title: "Tour Dates" },
        { path: "/contact", views: 900, title: "Contact" },
      ],
      topReferrers: [
        { source: "Google", visitors: 3200 },
        { source: "Facebook", visitors: 1800 },
        { source: "Direct", visitors: 1500 },
        { source: "Twitter", visitors: 800 },
        { source: "YouTube", visitors: 600 },
      ],
    },
    traffic: {
      daily: Array.from({ length: days }, (_, i) => {
        const date = new Date(dateRange.from);
        date.setDate(date.getDate() + i);
        return {
          date: format(date, "yyyy-MM-dd"),
          visitors: Math.floor(Math.random() * 500) + 200,
          pageViews: Math.floor(Math.random() * 1200) + 600,
          sessions: Math.floor(Math.random() * 400) + 150,
        };
      }),
      hourly: Array.from({ length: 24 }, (_, hour) => ({
        hour,
        visitors: Math.floor(Math.random() * 100) + 20,
      })),
      realTime: {
        activeUsers: Math.floor(Math.random() * 50) + 10,
        currentPage: "/",
        recentActions: [
          { action: "Page View", timestamp: new Date(), page: "/music" },
          {
            action: "Click",
            timestamp: new Date(Date.now() - 30000),
            page: "/tours",
          },
          {
            action: "Form Submit",
            timestamp: new Date(Date.now() - 60000),
            page: "/contact",
          },
        ],
      },
    },
    audience: {
      demographics: {
        countries: [
          { country: "United States", visitors: 4500, percentage: 45 },
          { country: "United Kingdom", visitors: 1500, percentage: 15 },
          { country: "Canada", visitors: 1000, percentage: 10 },
          { country: "Germany", visitors: 800, percentage: 8 },
          { country: "Australia", visitors: 600, percentage: 6 },
        ],
        cities: [
          { city: "New York", visitors: 1200 },
          { city: "London", visitors: 800 },
          { city: "Los Angeles", visitors: 700 },
          { city: "Toronto", visitors: 500 },
          { city: "Berlin", visitors: 400 },
        ],
        devices: [
          { device: "Desktop", visitors: 5500, percentage: 55 },
          { device: "Mobile", visitors: 3500, percentage: 35 },
          { device: "Tablet", visitors: 1000, percentage: 10 },
        ],
        browsers: [
          { browser: "Chrome", visitors: 6000, percentage: 60 },
          { browser: "Safari", visitors: 2000, percentage: 20 },
          { browser: "Firefox", visitors: 1200, percentage: 12 },
          { browser: "Edge", visitors: 800, percentage: 8 },
        ],
      },
      behavior: {
        newVsReturning: { new: 7000, returning: 3000 },
        sessionDuration: [
          { range: "0-30s", count: 2000 },
          { range: "30s-1m", count: 1800 },
          { range: "1-3m", count: 2500 },
          { range: "3-10m", count: 2200 },
          { range: "10m+", count: 1500 },
        ],
        pagesPerSession: [
          { pages: "1", count: 3000 },
          { pages: "2-3", count: 2800 },
          { pages: "4-6", count: 2200 },
          { pages: "7-10", count: 1500 },
          { pages: "10+", count: 500 },
        ],
      },
    },
    performance: {
      pageLoadTimes: [
        { page: "/", avgTime: 1.2, p95Time: 2.1 },
        { page: "/about", avgTime: 1.5, p95Time: 2.8 },
        { page: "/music", avgTime: 2.1, p95Time: 3.5 },
        { page: "/tours", avgTime: 1.8, p95Time: 3.2 },
        { page: "/contact", avgTime: 1.3, p95Time: 2.4 },
      ],
      coreWebVitals: {
        lcp: { value: 2.1, rating: "good" },
        fid: { value: 85, rating: "good" },
        cls: { value: 0.08, rating: "needs-improvement" },
      },
      errors: [
        { error: "404 Not Found", count: 45, lastSeen: new Date() },
        { error: "JS Runtime Error", count: 12, lastSeen: new Date() },
        { error: "CSS Load Failed", count: 8, lastSeen: new Date() },
      ],
    },
    conversion: {
      goals: [
        { name: "Newsletter Signup", completions: 230, rate: 4.2, value: 1150 },
        { name: "Music Purchase", completions: 89, rate: 1.8, value: 2670 },
        { name: "Contact Form", completions: 156, rate: 3.1, value: 780 },
        { name: "Social Follow", completions: 445, rate: 8.9, value: 890 },
      ],
      funnels: [
        { step: "Landing Page", visitors: 5000, dropOffRate: 0 },
        { step: "Product View", visitors: 3500, dropOffRate: 30 },
        { step: "Add to Cart", visitors: 1200, dropOffRate: 66 },
        { step: "Checkout", visitors: 800, dropOffRate: 33 },
        { step: "Purchase", visitors: 650, dropOffRate: 19 },
      ],
      events: [
        { event: "Play Music", count: 2500, avgValue: 0 },
        { event: "Download", count: 890, avgValue: 5.99 },
        { event: "Share", count: 445, avgValue: 0 },
        { event: "Video Play", count: 1230, avgValue: 0 },
      ],
    },
  };
};

// Chart color palette
const colors = {
  primary: "#3b82f6",
  secondary: "#8b5cf6",
  success: "#10b981",
  warning: "#f59e0b",
  danger: "#ef4444",
  info: "#06b6d4",
  muted: "#6b7280",
};

const chartColors = [
  colors.primary,
  colors.secondary,
  colors.success,
  colors.warning,
  colors.danger,
  colors.info,
];

export default function AnalyticsDashboard() {
  const [dateRange, setDateRange] = useState<DateRange>({
    from: subDays(new Date(), 30),
    to: new Date(),
  });
  const [selectedTab, setSelectedTab] = useState("overview");
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState<AnalyticsData | null>(null);

  // Load data when date range changes
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setData(generateMockData(dateRange));
      setIsLoading(false);
    };

    loadData();
  }, [dateRange]);

  // Memoized calculations
  const chartData = useMemo(() => {
    if (!data) return null;

    return {
      trafficTrend: data.traffic.daily.map((d) => ({
        ...d,
        date: format(new Date(d.date), "MMM dd"),
      })),
      devicePie: data.audience.demographics.devices.map((d, i) => ({
        ...d,
        fill: chartColors[i % chartColors.length],
      })),
      performanceRadial: [
        {
          name: "LCP",
          value: data.performance.coreWebVitals.lcp.value,
          fill: colors.primary,
        },
        {
          name: "FID",
          value: data.performance.coreWebVitals.fid.value / 100,
          fill: colors.secondary,
        },
        {
          name: "CLS",
          value: data.performance.coreWebVitals.cls.value * 100,
          fill: colors.success,
        },
      ],
    };
  }, [data]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
          <div className="flex gap-2">
            <div className="w-32 h-10 bg-gray-200 animate-pulse rounded" />
            <div className="w-24 h-10 bg-gray-200 animate-pulse rounded" />
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="space-y-2">
                  <div className="w-20 h-4 bg-gray-200 animate-pulse rounded" />
                  <div className="w-16 h-8 bg-gray-200 animate-pulse rounded" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Analytics Dashboard
          </h1>
          <p className="text-muted-foreground">
            {format(dateRange.from, "MMM dd, yyyy")} -{" "}
            {format(dateRange.to, "MMM dd, yyyy")}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* TODO: Create Popover component */}
          <Button variant="outline" size="sm" disabled>
            <CalendarIcon className="h-4 w-4 mr-2" />
            Date Range (Coming Soon)
          </Button>

          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>

          <Button variant="outline" size="sm">
            <Share className="h-4 w-4 mr-2" />
            Share
          </Button>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Total Visitors
                </p>
                <p className="text-2xl font-bold">
                  {data.overview.totalVisitors.toLocaleString()}
                </p>
              </div>
              <Users className="h-8 w-8 text-muted-foreground" />
            </div>
            <div className="flex items-center mt-4">
              <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
              <span className="text-sm text-green-500">+12.5%</span>
              <span className="text-sm text-muted-foreground ml-1">
                vs last period
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Page Views
                </p>
                <p className="text-2xl font-bold">
                  {data.overview.pageViews.toLocaleString()}
                </p>
              </div>
              <Eye className="h-8 w-8 text-muted-foreground" />
            </div>
            <div className="flex items-center mt-4">
              <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
              <span className="text-sm text-green-500">+8.2%</span>
              <span className="text-sm text-muted-foreground ml-1">
                vs last period
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Bounce Rate
                </p>
                <p className="text-2xl font-bold">
                  {data.overview.bounceRate}%
                </p>
              </div>
              <MousePointer className="h-8 w-8 text-muted-foreground" />
            </div>
            <div className="flex items-center mt-4">
              <TrendingDown className="h-4 w-4 text-green-500 mr-1" />
              <span className="text-sm text-green-500">-3.1%</span>
              <span className="text-sm text-muted-foreground ml-1">
                vs last period
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Avg. Session
                </p>
                <p className="text-2xl font-bold">
                  {Math.floor(data.overview.avgSessionDuration / 60)}m{" "}
                  {data.overview.avgSessionDuration % 60}s
                </p>
              </div>
              <Clock className="h-8 w-8 text-muted-foreground" />
            </div>
            <div className="flex items-center mt-4">
              <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
              <span className="text-sm text-green-500">+5.7%</span>
              <span className="text-sm text-muted-foreground ml-1">
                vs last period
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="traffic">Traffic</TabsTrigger>
          <TabsTrigger value="audience">Audience</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="conversion">Conversion</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Traffic Overview Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Traffic Overview
                </CardTitle>
                <CardDescription>Daily visitors and page views</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={chartData?.trafficTrend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="visitors"
                      stackId="1"
                      stroke={colors.primary}
                      fill={colors.primary}
                      fillOpacity={0.6}
                    />
                    <Area
                      type="monotone"
                      dataKey="pageViews"
                      stackId="1"
                      stroke={colors.secondary}
                      fill={colors.secondary}
                      fillOpacity={0.6}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Top Pages */}
            <Card>
              <CardHeader>
                <CardTitle>Top Pages</CardTitle>
                <CardDescription>Most visited pages</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {data.overview.topPages.map((page, index) => (
                  <div
                    key={page.path}
                    className="flex items-center justify-between"
                  >
                    <div>
                      <p className="font-medium">{page.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {page.path}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">
                        {page.views.toLocaleString()}
                      </p>
                      <Progress
                        value={
                          (page.views / data.overview.topPages[0].views) * 100
                        }
                        className="w-20 mt-1"
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Real-time Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Real-time Activity
                <Badge variant="secondary" className="ml-2">
                  {data.traffic.realTime.activeUsers} active users
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {data.traffic.realTime.recentActions.map((action, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between py-2 border-b last:border-b-0"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                      <span>{action.action}</span>
                      <Badge variant="outline">{action.page}</Badge>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {format(action.timestamp, "HH:mm:ss")}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="traffic" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Hourly Traffic */}
            <Card>
              <CardHeader>
                <CardTitle>Hourly Traffic</CardTitle>
                <CardDescription>Visitors by hour of day</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={data.traffic.hourly}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="hour" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="visitors" fill={colors.primary} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Traffic Sources */}
            <Card>
              <CardHeader>
                <CardTitle>Traffic Sources</CardTitle>
                <CardDescription>Top referrers</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={data.overview.topReferrers}
                      dataKey="visitors"
                      nameKey="source"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      label={({ source, visitors }) => `${source}: ${visitors}`}
                    >
                      {data.overview.topReferrers.map((_, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={chartColors[index % chartColors.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="audience" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Device Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Monitor className="h-5 w-5" />
                  Device Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={chartData?.devicePie}
                      dataKey="visitors"
                      nameKey="device"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      label={({ device, percentage }) =>
                        `${device}: ${percentage}%`
                      }
                    >
                      {chartData?.devicePie.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Geographic Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Geographic Distribution
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {data.audience.demographics.countries
                  .slice(0, 5)
                  .map((country) => (
                    <div
                      key={country.country}
                      className="flex items-center justify-between"
                    >
                      <span>{country.country}</span>
                      <div className="flex items-center gap-2">
                        <Progress value={country.percentage} className="w-20" />
                        <span className="text-sm font-medium w-12 text-right">
                          {country.percentage}%
                        </span>
                      </div>
                    </div>
                  ))}
              </CardContent>
            </Card>
          </div>

          {/* New vs Returning Visitors */}
          <Card>
            <CardHeader>
              <CardTitle>New vs Returning Visitors</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-600">
                    {data.audience.behavior.newVsReturning.new.toLocaleString()}
                  </p>
                  <p className="text-sm text-muted-foreground">New Visitors</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">
                    {data.audience.behavior.newVsReturning.returning.toLocaleString()}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Returning Visitors
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Core Web Vitals */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  Core Web Vitals
                </CardTitle>
                <CardDescription>Performance metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span>LCP (Largest Contentful Paint)</span>
                    <Badge
                      variant={
                        data.performance.coreWebVitals.lcp.rating === "good"
                          ? "default"
                          : "destructive"
                      }
                    >
                      {data.performance.coreWebVitals.lcp.value}s
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>FID (First Input Delay)</span>
                    <Badge
                      variant={
                        data.performance.coreWebVitals.fid.rating === "good"
                          ? "default"
                          : "destructive"
                      }
                    >
                      {data.performance.coreWebVitals.fid.value}ms
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>CLS (Cumulative Layout Shift)</span>
                    <Badge
                      variant={
                        data.performance.coreWebVitals.cls.rating === "good"
                          ? "default"
                          : "secondary"
                      }
                    >
                      {data.performance.coreWebVitals.cls.value}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Page Load Times */}
            <Card>
              <CardHeader>
                <CardTitle>Page Load Times</CardTitle>
                <CardDescription>Average and 95th percentile</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={data.performance.pageLoadTimes}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="page" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar
                      dataKey="avgTime"
                      fill={colors.primary}
                      name="Average"
                    />
                    <Bar
                      dataKey="p95Time"
                      fill={colors.secondary}
                      name="95th Percentile"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Error Tracking */}
          <Card>
            <CardHeader>
              <CardTitle>Error Tracking</CardTitle>
              <CardDescription>Most frequent errors</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.performance.errors.map((error, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 border rounded"
                  >
                    <div>
                      <p className="font-medium">{error.error}</p>
                      <p className="text-sm text-muted-foreground">
                        Last seen: {format(error.lastSeen, "MMM dd, HH:mm")}
                      </p>
                    </div>
                    <Badge variant="destructive">{error.count}</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="conversion" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Conversion Goals */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Conversion Goals
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {data.conversion.goals.map((goal, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{goal.name}</span>
                      <Badge>{goal.rate}%</Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>{goal.completions} completions</span>
                      <span>${goal.value}</span>
                    </div>
                    <Progress value={goal.rate * 10} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Conversion Funnel */}
            <Card>
              <CardHeader>
                <CardTitle>Conversion Funnel</CardTitle>
                <CardDescription>User journey breakdown</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={data.conversion.funnels} layout="horizontal">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="step" type="category" width={100} />
                    <Tooltip />
                    <Bar dataKey="visitors" fill={colors.primary} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Event Tracking */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5" />
                Event Tracking
              </CardTitle>
              <CardDescription>User interactions and events</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.conversion.events.map((event, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 border rounded"
                  >
                    <div>
                      <p className="font-medium">{event.event}</p>
                      <p className="text-sm text-muted-foreground">
                        {event.count} events
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">${event.avgValue}</p>
                      <p className="text-sm text-muted-foreground">
                        Avg. value
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
