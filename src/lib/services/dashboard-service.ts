/**
 * Dashboard Service
 * Centralized service for managing dashboard data aggregation and analytics
 */

import { db } from '@/lib/db/client';
import { z } from 'zod';

// Validation schemas
export const dashboardQuerySchema = z.object({
  tenantId: z.string().min(1, 'Tenant ID is required'),
  period: z.enum(['7d', '30d', '90d', '1y']).default('30d'),
});

export type DashboardQuery = z.infer<typeof dashboardQuerySchema>;

// Response types
export interface DashboardOverview {
  totalPages: number;
  publishedPages: number;
  draftPages: number;
  totalPosts: number;
  publishedPosts: number;
  draftPosts: number;
  totalMedia: number;
  storageUsed: number;
}

export interface AnalyticsMetrics {
  pageViews: {
    current: number;
    change: number;
  };
  uniqueVisitors: {
    current: number;
    change: number;
  };
  sessions: {
    current: number;
    change: number;
  };
  bounceRate: number;
  avgDuration: number;
}

export interface ChartDataPoint {
  date: string;
  pageViews: number;
  uniqueVisitors: number;
  sessions: number;
}

export interface TopPageData {
  page: string;
  pageViews: number;
}

export interface RecentActivityData {
  pages: Array<{
    id: string;
    title: string;
    slug: string;
    isPublished: boolean;
    createdAt: Date;
    updatedAt: Date;
  }>;
  posts: Array<{
    id: string;
    title: string;
    slug: string;
    isPublished: boolean;
    createdAt: Date;
    updatedAt: Date;
  }>;
  media: Array<{
    id: string;
    filename: string;
    originalName: string;
    mimeType: string;
    size: number;
    url: string;
    thumbnailUrl: string | null;
    createdAt: Date;
    type: 'image' | 'video' | 'audio' | 'document';
  }>;
}

export interface SystemStatus {
  storageUsed: number;
  storageLimit: number;
  mediaCount: number;
  lastUpdated: string;
}

export interface QuickStats {
  pendingPosts: number;
  unpublishedPages: number;
  recentUploads: number;
}

export interface DashboardData {
  overview: DashboardOverview;
  analytics: AnalyticsMetrics;
  chartData: ChartDataPoint[];
  topPages: TopPageData[];
  recentActivity: RecentActivityData;
  system: SystemStatus;
  quickStats: QuickStats;
}

export class DashboardService {
  /**
   * Helper function to get date based on period
   */
  private getDateFromPeriod(period: string): Date {
    const now = new Date();
    switch (period) {
      case '7d':
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      case '30d':
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      case '90d':
        return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      case '1y':
        return new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
      default:
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }
  }

  /**
   * Calculate percentage change between two values
   */
  private calculateChange(current: number, previous: number): number {
    if (previous === 0) return current > 0 ? 100 : 0;
    return Math.round(((current - previous) / previous) * 100);
  }

  /**
   * Get comprehensive dashboard data
   */
  async getDashboardData(query: DashboardQuery): Promise<DashboardData> {
    const startDate = this.getDateFromPeriod(query.period);
    const now = new Date();

    // Run all queries in parallel for better performance
    const [
      // Content stats
      pageStats,
      postStats,
      mediaStats,
      
      // Analytics summary
      analyticsSummary,
      recentAnalytics,
      
      // Recent activity
      recentPages,
      recentPosts,
      recentMedia,
      
      // System health
      totalStorage,
    ] = await Promise.all([
      // Page statistics
      db.page.aggregate({
        where: { tenantId: query.tenantId },
        _count: { _all: true },
      }),
      
      // Post statistics
      db.post.aggregate({
        where: { tenantId: query.tenantId },
        _count: { _all: true },
      }),
      
      // Media statistics
      db.media.aggregate({
        where: { tenantId: query.tenantId },
        _count: { _all: true },
        _sum: { size: true },
      }),
      
      // Analytics summary
      db.analytics.aggregate({
        where: {
          tenantId: query.tenantId,
          date: { gte: startDate },
        },
        _sum: {
          pageViews: true,
          uniqueVisitors: true,
          sessions: true,
        },
        _avg: {
          bounceRate: true,
          avgDuration: true,
        },
      }),
      
      // Recent analytics (last 7 days for trend)
      db.analytics.findMany({
        where: {
          tenantId: query.tenantId,
          date: { gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) },
        },
        orderBy: { date: 'desc' },
        take: 7,
      }),
      
      // Recent pages
      db.page.findMany({
        where: { tenantId: query.tenantId },
        select: {
          id: true,
          title: true,
          slug: true,
          isPublished: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: { updatedAt: 'desc' },
        take: 5,
      }),
      
      // Recent posts
      db.post.findMany({
        where: { tenantId: query.tenantId },
        select: {
          id: true,
          title: true,
          slug: true,
          isPublished: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: { updatedAt: 'desc' },
        take: 5,
      }),
      
      // Recent media
      db.media.findMany({
        where: { tenantId: query.tenantId },
        select: {
          id: true,
          filename: true,
          originalName: true,
          mimeType: true,
          size: true,
          url: true,
          thumbnailUrl: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
      
      // Total storage used
      db.media.aggregate({
        where: { tenantId: query.tenantId },
        _sum: { size: true },
      }),
    ]);

    // Calculate trends (compare with previous period)
    const previousPeriodStart = new Date(startDate.getTime() - (now.getTime() - startDate.getTime()));
    const previousAnalytics = await db.analytics.aggregate({
      where: {
        tenantId: query.tenantId,
        date: { gte: previousPeriodStart, lt: startDate },
      },
      _sum: {
        pageViews: true,
        uniqueVisitors: true,
        sessions: true,
      },
    });

    const currentPageViews = analyticsSummary._sum.pageViews || 0;
    const currentVisitors = analyticsSummary._sum.uniqueVisitors || 0;
    const currentSessions = analyticsSummary._sum.sessions || 0;

    const previousPageViews = previousAnalytics._sum.pageViews || 0;
    const previousVisitors = previousAnalytics._sum.uniqueVisitors || 0;
    const previousSessions = previousAnalytics._sum.sessions || 0;

    // Get published vs draft counts
    const [publishedPages, publishedPosts] = await Promise.all([
      db.page.count({
        where: { tenantId: query.tenantId, isPublished: true },
      }),
      db.post.count({
        where: { tenantId: query.tenantId, isPublished: true },
      }),
    ]);

    // Top performing pages
    const topPages = await db.analytics.groupBy({
      by: ['page'],
      where: {
        tenantId: query.tenantId,
        date: { gte: startDate },
        page: { not: null },
      },
      _sum: { pageViews: true },
      orderBy: { _sum: { pageViews: 'desc' } },
      take: 5,
    });

    // Quick stats
    const [pendingPosts, unpublishedPages, recentUploads] = await Promise.all([
      db.post.count({
        where: { tenantId: query.tenantId, isPublished: false },
      }),
      db.page.count({
        where: { tenantId: query.tenantId, isPublished: false },
      }),
      db.media.count({
        where: {
          tenantId: query.tenantId,
          createdAt: { gte: new Date(now.getTime() - 24 * 60 * 60 * 1000) },
        },
      }),
    ]);

    // Format the response
    return {
      // Overview metrics
      overview: {
        totalPages: pageStats._count._all,
        publishedPages,
        draftPages: pageStats._count._all - publishedPages,
        totalPosts: postStats._count._all,
        publishedPosts,
        draftPosts: postStats._count._all - publishedPosts,
        totalMedia: mediaStats._count._all,
        storageUsed: totalStorage._sum.size || 0,
      },

      // Analytics metrics with trends
      analytics: {
        pageViews: {
          current: currentPageViews,
          change: this.calculateChange(currentPageViews, previousPageViews),
        },
        uniqueVisitors: {
          current: currentVisitors,
          change: this.calculateChange(currentVisitors, previousVisitors),
        },
        sessions: {
          current: currentSessions,
          change: this.calculateChange(currentSessions, previousSessions),
        },
        bounceRate: analyticsSummary._avg.bounceRate || 0,
        avgDuration: analyticsSummary._avg.avgDuration || 0,
      },

      // Chart data for the last 7 days
      chartData: recentAnalytics.reverse().map(day => ({
        date: day.date.toISOString().split('T')[0],
        pageViews: day.pageViews,
        uniqueVisitors: day.uniqueVisitors,
        sessions: day.sessions,
      })),

      // Top performing pages
      topPages: topPages.map(page => ({
        page: page.page || '',
        pageViews: page._sum.pageViews || 0,
      })),

      // Recent activity
      recentActivity: {
        pages: recentPages,
        posts: recentPosts,
        media: recentMedia.map(media => ({
          ...media,
          type: media.mimeType.startsWith('image/') ? 'image' as const
               : media.mimeType.startsWith('video/') ? 'video' as const
               : media.mimeType.startsWith('audio/') ? 'audio' as const
               : 'document' as const,
        })),
      },

      // System status
      system: {
        storageUsed: totalStorage._sum.size || 0,
        storageLimit: 5 * 1024 * 1024 * 1024, // 5GB limit
        mediaCount: mediaStats._count._all,
        lastUpdated: now.toISOString(),
      },
      
      // Quick actions data
      quickStats: {
        pendingPosts,
        unpublishedPages,
        recentUploads,
      },
    };
  }

  /**
   * Get basic dashboard statistics
   */
  async getBasicStats(tenantId: string): Promise<DashboardOverview> {
    const [pageStats, postStats, mediaStats, publishedPages, publishedPosts] = await Promise.all([
      db.page.aggregate({
        where: { tenantId },
        _count: { _all: true },
      }),
      db.post.aggregate({
        where: { tenantId },
        _count: { _all: true },
      }),
      db.media.aggregate({
        where: { tenantId },
        _count: { _all: true },
        _sum: { size: true },
      }),
      db.page.count({
        where: { tenantId, isPublished: true },
      }),
      db.post.count({
        where: { tenantId, isPublished: true },
      }),
    ]);

    return {
      totalPages: pageStats._count._all,
      publishedPages,
      draftPages: pageStats._count._all - publishedPages,
      totalPosts: postStats._count._all,
      publishedPosts,
      draftPosts: postStats._count._all - publishedPosts,
      totalMedia: mediaStats._count._all,
      storageUsed: mediaStats._sum.size || 0,
    };
  }

  /**
   * Get analytics data for a specific period
   */
  async getAnalyticsData(tenantId: string, period: string = '30d'): Promise<AnalyticsMetrics> {
    const startDate = this.getDateFromPeriod(period);
    const now = new Date();

    const [currentAnalytics, previousAnalytics] = await Promise.all([
      db.analytics.aggregate({
        where: {
          tenantId,
          date: { gte: startDate },
        },
        _sum: {
          pageViews: true,
          uniqueVisitors: true,
          sessions: true,
        },
        _avg: {
          bounceRate: true,
          avgDuration: true,
        },
      }),
      db.analytics.aggregate({
        where: {
          tenantId,
          date: { 
            gte: new Date(startDate.getTime() - (now.getTime() - startDate.getTime())), 
            lt: startDate 
          },
        },
        _sum: {
          pageViews: true,
          uniqueVisitors: true,
          sessions: true,
        },
      }),
    ]);

    const currentPageViews = currentAnalytics._sum.pageViews || 0;
    const currentVisitors = currentAnalytics._sum.uniqueVisitors || 0;
    const currentSessions = currentAnalytics._sum.sessions || 0;

    const previousPageViews = previousAnalytics._sum.pageViews || 0;
    const previousVisitors = previousAnalytics._sum.uniqueVisitors || 0;
    const previousSessions = previousAnalytics._sum.sessions || 0;

    return {
      pageViews: {
        current: currentPageViews,
        change: this.calculateChange(currentPageViews, previousPageViews),
      },
      uniqueVisitors: {
        current: currentVisitors,
        change: this.calculateChange(currentVisitors, previousVisitors),
      },
      sessions: {
        current: currentSessions,
        change: this.calculateChange(currentSessions, previousSessions),
      },
      bounceRate: currentAnalytics._avg.bounceRate || 0,
      avgDuration: currentAnalytics._avg.avgDuration || 0,
    };
  }
}

export const dashboardService = new DashboardService();
export default dashboardService;