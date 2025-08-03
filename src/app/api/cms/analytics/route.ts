/**
 * CMS Analytics API
 * Production-ready analytics tracking and reporting
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db/client';

// Validation schemas
const trackingSchema = z.object({
  tenantId: z.string().min(1, 'Tenant ID is required'),
  page: z.string().optional(),
  event: z.enum(['page_view', 'session_start', 'session_end']).default('page_view'),
  data: z.record(z.string(), z.unknown()).optional(),
  referrer: z.string().optional(),
  device: z.string().optional(),
  browser: z.string().optional(),
  country: z.string().optional(),
});

const analyticsQuerySchema = z.object({
  tenantId: z.string().min(1, 'Tenant ID is required'),
  startDate: z.string().refine(date => !isNaN(Date.parse(date)), 'Invalid start date'),
  endDate: z.string().refine(date => !isNaN(Date.parse(date)), 'Invalid end date'),
  page: z.string().optional(),
  granularity: z.enum(['day', 'week', 'month']).default('day'),
});

// Helper function to get date range based on granularity
function getDateRange(startDate: Date, endDate: Date, granularity: string) {
  const dates: Date[] = [];
  const current = new Date(startDate);
  
  while (current <= endDate) {
    dates.push(new Date(current));
    
    switch (granularity) {
      case 'day':
        current.setDate(current.getDate() + 1);
        break;
      case 'week':
        current.setDate(current.getDate() + 7);
        break;
      case 'month':
        current.setMonth(current.getMonth() + 1);
        break;
    }
  }
  
  return dates;
}

// POST /api/cms/analytics - Track analytics event
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = trackingSchema.parse(body);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check if analytics record exists for today and page
    const existingRecord = await db.analytics.findUnique({
      where: {
        tenantId_date_page: {
          tenantId: data.tenantId,
          date: today,
          page: data.page ?? '',
        },
      },
    });

    if (existingRecord) {
      // Update existing record
      const updatedRecord = await db.analytics.update({
        where: {
          id: existingRecord.id,
        },
        data: {
          pageViews: { increment: 1 },
          // Note: In a real implementation, you'd need more sophisticated
          // logic to track unique visitors and sessions
          uniqueVisitors: { increment: 1 },
          sessions: { increment: data.event === 'session_start' ? 1 : 0 },
          data: data.data ? { ...(existingRecord.data as any || {}), ...data.data } : existingRecord.data,
        },
      });

      return NextResponse.json({
        success: true,
        data: updatedRecord,
      });
    } else {
      // Create new record
      const newRecord = await db.analytics.create({
        data: {
          tenantId: data.tenantId,
          date: today,
          page: data.page ?? '',
          pageViews: 1,
          uniqueVisitors: 1,
          sessions: data.event === 'session_start' ? 1 : 0,
          bounceRate: 0, // Calculate this based on session data
          avgDuration: 0, // Calculate this based on session data
          referrer: data.referrer,
          device: data.device,
          browser: data.browser,
          country: data.country,
          data: data.data as any || {},
        },
      });

      return NextResponse.json({
        success: true,
        data: newRecord,
      }, { status: 201 });
    }
  } catch (error) {
    console.error('Analytics POST error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request data', details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET /api/cms/analytics - Get analytics data
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = analyticsQuerySchema.parse(Object.fromEntries(searchParams));

    const startDate = new Date(query.startDate);
    const endDate = new Date(query.endDate);

    const where: Record<string, unknown> = {
      tenantId: query.tenantId,
      date: {
        gte: startDate,
        lte: endDate,
      },
    };

    if (query.page) {
      where.page = query.page;
    }

    // Get raw analytics data
    const analyticsData = await db.analytics.findMany({
      where,
      orderBy: { date: 'asc' },
    });

    // Get summary statistics
    const summary = await db.analytics.aggregate({
      where,
      _sum: {
        pageViews: true,
        uniqueVisitors: true,
        sessions: true,
      },
      _avg: {
        bounceRate: true,
        avgDuration: true,
      },
    });

    // Get top pages
    const topPages = await db.analytics.groupBy({
      by: ['page'],
      where: {
        tenantId: query.tenantId,
        date: { gte: startDate, lte: endDate },
        page: { not: null },
      },
      _sum: {
        pageViews: true,
        uniqueVisitors: true,
      },
      orderBy: {
        _sum: {
          pageViews: 'desc',
        },
      },
      take: 10,
    });

    // Get traffic sources
    const trafficSources = await db.analytics.groupBy({
      by: ['referrer'],
      where: {
        tenantId: query.tenantId,
        date: { gte: startDate, lte: endDate },
        referrer: { not: null },
      },
      _sum: {
        pageViews: true,
      },
      orderBy: {
        _sum: {
          pageViews: 'desc',
        },
      },
      take: 10,
    });

    // Get device/browser stats
    const deviceStats = await db.analytics.groupBy({
      by: ['device'],
      where: {
        tenantId: query.tenantId,
        date: { gte: startDate, lte: endDate },
        device: { not: null },
      },
      _sum: {
        pageViews: true,
      },
      orderBy: {
        _sum: {
          pageViews: 'desc',
        },
      },
    });

    const browserStats = await db.analytics.groupBy({
      by: ['browser'],
      where: {
        tenantId: query.tenantId,
        date: { gte: startDate, lte: endDate },
        browser: { not: null },
      },
      _sum: {
        pageViews: true,
      },
      orderBy: {
        _sum: {
          pageViews: 'desc',
        },
      },
    });

    // Format time series data based on granularity
    const dateRange = getDateRange(startDate, endDate, query.granularity);
    const timeSeries = dateRange.map(date => {
      const dayData = analyticsData.filter(d => {
        const recordDate = new Date(d.date);
        switch (query.granularity) {
          case 'day':
            return recordDate.toDateString() === date.toDateString();
          case 'week':
            const weekStart = new Date(date);
            const weekEnd = new Date(date);
            weekEnd.setDate(weekEnd.getDate() + 6);
            return recordDate >= weekStart && recordDate <= weekEnd;
          case 'month':
            return recordDate.getMonth() === date.getMonth() && 
                   recordDate.getFullYear() === date.getFullYear();
          default:
            return false;
        }
      });

      return {
        date: date.toISOString().split('T')[0],
        pageViews: dayData.reduce((sum, d) => sum + d.pageViews, 0),
        uniqueVisitors: dayData.reduce((sum, d) => sum + d.uniqueVisitors, 0),
        sessions: dayData.reduce((sum, d) => sum + d.sessions, 0),
        bounceRate: dayData.length > 0 
          ? dayData.reduce((sum, d) => sum + d.bounceRate, 0) / dayData.length 
          : 0,
      };
    });

    return NextResponse.json({
      success: true,
      data: {
        summary: {
          totalPageViews: summary._sum.pageViews || 0,
          totalUniqueVisitors: summary._sum.uniqueVisitors || 0,
          totalSessions: summary._sum.sessions || 0,
          avgBounceRate: summary._avg.bounceRate || 0,
          avgDuration: summary._avg.avgDuration || 0,
        },
        timeSeries,
        topPages: topPages.map(p => ({
          page: p.page,
          pageViews: p._sum.pageViews || 0,
          uniqueVisitors: p._sum.uniqueVisitors || 0,
        })),
        trafficSources: trafficSources.map(t => ({
          source: t.referrer,
          pageViews: t._sum.pageViews || 0,
        })),
        deviceStats: deviceStats.map(d => ({
          device: d.device,
          pageViews: d._sum.pageViews || 0,
        })),
        browserStats: browserStats.map(b => ({
          browser: b.browser,
          pageViews: b._sum.pageViews || 0,
        })),
      },
    });
  } catch (error) {
    console.error('Analytics GET error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid query parameters', details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}