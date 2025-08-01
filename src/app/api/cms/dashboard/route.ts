/**
 * CMS Dashboard API
 * Production-ready dashboard data aggregation
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db/client';

// Validation schema
const dashboardQuerySchema = z.object({
  tenantId: z.string().min(1, 'Tenant ID is required'),
  period: z.enum(['7d', '30d', '90d', '1y']).default('30d'),
});

// Helper function to get date based on period
function getDateFromPeriod(period: string): Date {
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

// GET /api/cms/dashboard - Get dashboard overview
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = dashboardQuerySchema.parse(Object.fromEntries(searchParams));

    const startDate = getDateFromPeriod(query.period);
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

    // Calculate percentage changes
    const calculateChange = (current: number, previous: number): number => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return Math.round(((current - previous) / previous) * 100);
    };

    const currentPageViews = analyticsSummary._sum.pageViews || 0;
    const currentVisitors = analyticsSummary._sum.uniqueVisitors || 0;
    const currentSessions = analyticsSummary._sum.sessions || 0;

    const previousPageViews = previousAnalytics._sum.pageViews || 0;
    const previousVisitors = previousAnalytics._sum.uniqueVisitors || 0;
    const previousSessions = previousAnalytics._sum.sessions || 0;

    // Published vs draft counts
    const publishedPages = await db.page.count({
      where: { tenantId: query.tenantId, isPublished: true },
    });
    
    const publishedPosts = await db.post.count({
      where: { tenantId: query.tenantId, isPublished: true },
    });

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

    // Format the response
    const dashboardData = {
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
          change: calculateChange(currentPageViews, previousPageViews),
        },
        uniqueVisitors: {
          current: currentVisitors,
          change: calculateChange(currentVisitors, previousVisitors),
        },
        sessions: {
          current: currentSessions,
          change: calculateChange(currentSessions, previousSessions),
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
        page: page.page,
        pageViews: page._sum.pageViews || 0,
      })),

      // Recent activity
      recentActivity: {
        pages: recentPages,
        posts: recentPosts,
        media: recentMedia.map(media => ({
          ...media,
          type: media.mimeType.startsWith('image/') ? 'image' 
               : media.mimeType.startsWith('video/') ? 'video'
               : media.mimeType.startsWith('audio/') ? 'audio'
               : 'document',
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
        pendingPosts: await db.post.count({
          where: { tenantId: query.tenantId, isPublished: false },
        }),
        unpublishedPages: await db.page.count({
          where: { tenantId: query.tenantId, isPublished: false },
        }),
        recentUploads: await db.media.count({
          where: {
            tenantId: query.tenantId,
            createdAt: { gte: new Date(now.getTime() - 24 * 60 * 60 * 1000) },
          },
        }),
      },
    };

    return NextResponse.json({
      success: true,
      data: dashboardData,
    });
  } catch (error) {
    console.error('Dashboard GET error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid query parameters', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}