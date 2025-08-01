/**
 * CMS Analytics Component
 * Website analytics and performance metrics dashboard
 */

'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BarChart3,
  TrendingUp,
  TrendingDown,
  Users,
  Eye,
  Clock,
  Globe,
  Smartphone,
  Monitor,
  MapPin,
  Calendar,
  Download,
  Share,
  RefreshCw
} from 'lucide-react';

// Mock analytics data
const analyticsData = {
  overview: {
    totalVisitors: 12845,
    pageViews: 34562,
    averageSessionDuration: '3:42',
    bounceRate: 35.2,
    newVisitors: 67.8,
    returningVisitors: 32.2
  },
  trends: {
    visitors: [
      { date: '2024-01-01', visitors: 450 },
      { date: '2024-01-02', visitors: 532 },
      { date: '2024-01-03', visitors: 628 },
      { date: '2024-01-04', visitors: 741 },
      { date: '2024-01-05', visitors: 856 },
      { date: '2024-01-06', visitors: 923 },
      { date: '2024-01-07', visitors: 1045 }
    ],
    pageViews: [
      { date: '2024-01-01', views: 1250 },
      { date: '2024-01-02', views: 1432 },
      { date: '2024-01-03', views: 1678 },
      { date: '2024-01-04', views: 1834 },
      { date: '2024-01-05', views: 2145 },
      { date: '2024-01-06', views: 2356 },
      { date: '2024-01-07', views: 2687 }
    ]
  },
  topPages: [
    { path: '/', views: 8945, title: 'Home Page' },
    { path: '/music', views: 5632, title: 'Music' },
    { path: '/about', views: 3421, title: 'About' },
    { path: '/tours', views: 2856, title: 'Tour Dates' },
    { path: '/contact', views: 1734, title: 'Contact' }
  ],
  devices: [
    { type: 'Desktop', percentage: 45.2, count: 5802 },
    { type: 'Mobile', percentage: 42.8, count: 5498 },
    { type: 'Tablet', percentage: 12.0, count: 1543 }
  ],
  locations: [
    { country: 'United States', visitors: 4532, percentage: 35.3 },
    { country: 'United Kingdom', visitors: 2145, percentage: 16.7 },
    { country: 'Canada', visitors: 1834, percentage: 14.3 },
    { country: 'Australia', visitors: 1245, percentage: 9.7 },
    { country: 'Germany', visitors: 987, percentage: 7.7 }
  ],
  referrers: [
    { source: 'Direct', visitors: 4523, percentage: 35.2 },
    { source: 'Google', visitors: 3421, percentage: 26.6 },
    { source: 'Facebook', visitors: 2134, percentage: 16.6 },
    { source: 'Instagram', visitors: 1567, percentage: 12.2 },
    { source: 'YouTube', visitors: 1200, percentage: 9.3 }
  ]
};

export function CMSAnalytics() {
  const [dateRange, setDateRange] = useState('7d');
  const [isLoading, setIsLoading] = useState(false);

  const refreshData = () => {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 1000);
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  const StatCard = ({ 
    title, 
    value, 
    change, 
    icon: Icon, 
    trend 
  }: { 
    title: string;
    value: string | number;
    change: string;
    icon: any;
    trend: 'up' | 'down' | 'neutral';
  }) => (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
            <div className="flex items-center mt-2">
              {trend === 'up' ? (
                <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
              ) : trend === 'down' ? (
                <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
              ) : (
                <div className="w-4 h-4 mr-1" />
              )}
              <span className={`text-sm ${
                trend === 'up' ? 'text-green-600' : 
                trend === 'down' ? 'text-red-600' : 
                'text-gray-600'
              }`}>
                {change}
              </span>
            </div>
          </div>
          <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-full">
            <Icon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Analytics</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Track your website performance and visitor insights
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Tabs value={dateRange} onValueChange={setDateRange}>
            <TabsList>
              <TabsTrigger value="7d">7 Days</TabsTrigger>
              <TabsTrigger value="30d">30 Days</TabsTrigger>
              <TabsTrigger value="90d">90 Days</TabsTrigger>
            </TabsList>
          </Tabs>
          <Button variant="outline" onClick={refreshData} disabled={isLoading}>
            <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Visitors"
          value={formatNumber(analyticsData.overview.totalVisitors)}
          change="+12.5%"
          icon={Users}
          trend="up"
        />
        <StatCard
          title="Page Views"
          value={formatNumber(analyticsData.overview.pageViews)}
          change="+8.3%"
          icon={Eye}
          trend="up"
        />
        <StatCard
          title="Avg. Session Duration"
          value={analyticsData.overview.averageSessionDuration}
          change="+0:23"
          icon={Clock}
          trend="up"
        />
        <StatCard
          title="Bounce Rate"
          value={`${analyticsData.overview.bounceRate}%`}
          change="-2.1%"
          icon={TrendingDown}
          trend="up"
        />
      </div>

      {/* Charts and Data */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Visitor Trends */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Visitor Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 bg-gray-50 dark:bg-gray-800 rounded-lg flex items-center justify-center">
                <div className="text-center text-gray-500">
                  <BarChart3 className="w-12 h-12 mx-auto mb-2" />
                  <p>Visitor trends chart would be rendered here</p>
                  <p className="text-sm mt-1">Integration with charts library needed</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Top Pages */}
        <Card>
          <CardHeader>
            <CardTitle>Top Pages</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analyticsData.topPages.map((page, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {page.title}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      {page.path}
                    </p>
                  </div>
                  <div className="ml-2 text-right">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {formatNumber(page.views)}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">views</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Device Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Monitor className="w-5 h-5" />
              <span>Device Breakdown</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analyticsData.devices.map((device, index) => {
                const Icon = device.type === 'Desktop' ? Monitor : 
                           device.type === 'Mobile' ? Smartphone : 
                           Monitor;
                return (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Icon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                      <span className="font-medium">{device.type}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-24 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${device.percentage}%` }}
                        />
                      </div>
                      <span className="text-sm font-semibold w-12 text-right">
                        {device.percentage}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Traffic Sources */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Globe className="w-5 h-5" />
              <span>Traffic Sources</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analyticsData.referrers.map((referrer, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center">
                      <span className="text-xs font-semibold">
                        {referrer.source[0]}
                      </span>
                    </div>
                    <span className="font-medium">{referrer.source}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-green-600 h-2 rounded-full"
                        style={{ width: `${referrer.percentage}%` }}
                      />
                    </div>
                    <span className="text-sm font-semibold w-12 text-right">
                      {referrer.percentage}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Geographic Data */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <MapPin className="w-5 h-5" />
            <span>Visitor Locations</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900 dark:text-white">Top Countries</h3>
              {analyticsData.locations.map((location, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-6 h-4 bg-gray-300 dark:bg-gray-600 rounded-sm flex items-center justify-center">
                      <span className="text-xs">🌍</span>
                    </div>
                    <span className="font-medium">{location.country}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {formatNumber(location.visitors)}
                    </span>
                    <Badge variant="outline">{location.percentage}%</Badge>
                  </div>
                </div>
              ))}
            </div>
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg h-64 flex items-center justify-center">
              <div className="text-center text-gray-500">
                <MapPin className="w-12 h-12 mx-auto mb-2" />
                <p>World map visualization</p>
                <p className="text-sm mt-1">Would integrate with mapping library</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Real-time Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span>Real-time Activity</span>
            </div>
            <Badge variant="outline">Live</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-green-600">23</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Active Users</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-blue-600">156</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Page Views (last hour)</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-purple-600">2:34</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Avg. Session (live)</p>
            </div>
          </div>
          
          <div className="mt-6">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Recent Page Views</h3>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {[
                { page: 'Home Page', user: 'Anonymous', time: '2 seconds ago' },
                { page: 'Music', user: 'Anonymous', time: '15 seconds ago' },
                { page: 'About', user: 'Anonymous', time: '32 seconds ago' },
                { page: 'Tour Dates', user: 'Anonymous', time: '1 minute ago' },
                { page: 'Contact', user: 'Anonymous', time: '2 minutes ago' }
              ].map((activity, index) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full" />
                    <span className="font-medium">{activity.page}</span>
                    <span className="text-gray-500">by {activity.user}</span>
                  </div>
                  <span className="text-gray-400">{activity.time}</span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}