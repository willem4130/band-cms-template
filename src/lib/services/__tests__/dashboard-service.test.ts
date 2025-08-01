/**
 * Dashboard Service Tests
 * BDD-focused unit tests for dashboard service layer
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { dashboardQuerySchema } from '../dashboard-service';

// Mock the database client with factory function
vi.mock('@/lib/db/client', () => ({
  db: {
    page: {
      aggregate: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
    },
    post: {
      aggregate: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
    },
    media: {
      aggregate: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
    },
    analytics: {
      aggregate: vi.fn(),
      findMany: vi.fn(),
      groupBy: vi.fn(),
    },
  },
}));

// Import the service after mocking
const { dashboardService } = await import('../dashboard-service');
const { db } = await import('@/lib/db/client');

const mockDb = db as any;

describe('DashboardService', () => {
  const mockTenantId = 'test-tenant-1';
  const mockQuery = { tenantId: mockTenantId, period: '30d' as const };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Schema Validation', () => {
    it('should validate correct query parameters', () => {
      const validQuery = { tenantId: 'tenant-123', period: '7d' };
      const result = dashboardQuerySchema.parse(validQuery);
      
      expect(result).toEqual(validQuery);
    });

    it('should default period to 30d when not provided', () => {
      const query = { tenantId: 'tenant-123' };
      const result = dashboardQuerySchema.parse(query);
      
      expect(result).toEqual({
        tenantId: 'tenant-123',
        period: '30d',
      });
    });

    it('should reject invalid period values', () => {
      const invalidQuery = { tenantId: 'tenant-123', period: 'invalid' };
      
      expect(() => {
        dashboardQuerySchema.parse(invalidQuery);
      }).toThrow();
    });

    it('should reject missing tenantId', () => {
      const invalidQuery = { period: '7d' };
      
      expect(() => {
        dashboardQuerySchema.parse(invalidQuery);
      }).toThrow();
    });
  });

  describe('getDashboardData', () => {
    it('should aggregate dashboard data correctly', async () => {
      // Mock database responses in the order they're called
      mockDb.page.aggregate
        .mockResolvedValueOnce({ _count: { _all: 10 } }); // pageStats
      
      mockDb.post.aggregate
        .mockResolvedValueOnce({ _count: { _all: 8 } }); // postStats
      
      mockDb.media.aggregate
        .mockResolvedValueOnce({ 
          _count: { _all: 15 }, 
          _sum: { size: 1024000 } 
        }) // mediaStats
        .mockResolvedValueOnce({ 
          _sum: { size: 1024000 } 
        }); // totalStorage
      
      mockDb.analytics.aggregate
        .mockResolvedValueOnce({
          _sum: { pageViews: 1000, uniqueVisitors: 500, sessions: 600 },
          _avg: { bounceRate: 0.4, avgDuration: 120 }
        }) // analyticsSummary
        .mockResolvedValueOnce({
          _sum: { pageViews: 800, uniqueVisitors: 400, sessions: 500 }
        }); // previousAnalytics

      mockDb.analytics.findMany.mockResolvedValueOnce([
        { date: new Date('2024-01-01'), pageViews: 100, uniqueVisitors: 50, sessions: 60 },
        { date: new Date('2024-01-02'), pageViews: 120, uniqueVisitors: 60, sessions: 70 },
      ]);

      mockDb.page.findMany.mockResolvedValueOnce([
        { id: '1', title: 'Page 1', slug: 'page-1', isPublished: true, createdAt: new Date(), updatedAt: new Date() }
      ]);

      mockDb.post.findMany.mockResolvedValueOnce([
        { id: '1', title: 'Post 1', slug: 'post-1', isPublished: true, createdAt: new Date(), updatedAt: new Date() }
      ]);

      mockDb.media.findMany.mockResolvedValueOnce([
        { 
          id: '1', 
          filename: 'image.jpg', 
          originalName: 'image.jpg',
          mimeType: 'image/jpeg',
          size: 1024,
          url: '/image.jpg',
          thumbnailUrl: '/thumb.jpg',
          createdAt: new Date()
        }
      ]);

      mockDb.page.count
        .mockResolvedValueOnce(7) // publishedPages
        .mockResolvedValueOnce(3); // unpublishedPages

      mockDb.post.count
        .mockResolvedValueOnce(5) // publishedPosts  
        .mockResolvedValueOnce(2); // pendingPosts

      mockDb.media.count.mockResolvedValueOnce(1); // recentUploads

      mockDb.analytics.groupBy.mockResolvedValueOnce([
        { page: '/home', _sum: { pageViews: 500 } },
        { page: '/about', _sum: { pageViews: 300 } },
      ]);

      const result = await dashboardService.getDashboardData(mockQuery);

      expect(result).toEqual({
        overview: {
          totalPages: 10,
          publishedPages: 7,
          draftPages: 3,
          totalPosts: 8,
          publishedPosts: 5,
          draftPosts: 3,
          totalMedia: 15,
          storageUsed: 1024000,
        },
        analytics: {
          pageViews: { current: 1000, change: 25 }, // (1000-800)/800 * 100 = 25%
          uniqueVisitors: { current: 500, change: 25 },
          sessions: { current: 600, change: 20 },
          bounceRate: 0.4,
          avgDuration: 120,
        },
        chartData: [
          { date: '2024-01-02', pageViews: 120, uniqueVisitors: 60, sessions: 70 },
          { date: '2024-01-01', pageViews: 100, uniqueVisitors: 50, sessions: 60 },
        ],
        topPages: [
          { page: '/home', pageViews: 500 },
          { page: '/about', pageViews: 300 },
        ],
        recentActivity: {
          pages: [{ id: '1', title: 'Page 1', slug: 'page-1', isPublished: true, createdAt: expect.any(Date), updatedAt: expect.any(Date) }],
          posts: [{ id: '1', title: 'Post 1', slug: 'post-1', isPublished: true, createdAt: expect.any(Date), updatedAt: expect.any(Date) }],
          media: [{
            id: '1',
            filename: 'image.jpg',
            originalName: 'image.jpg',
            mimeType: 'image/jpeg',
            size: 1024,
            url: '/image.jpg',
            thumbnailUrl: '/thumb.jpg',
            createdAt: expect.any(Date),
            type: 'image',
          }],
        },
        system: {
          storageUsed: 1024000,
          storageLimit: 5368709120, // 5GB
          mediaCount: 15,
          lastUpdated: expect.any(String),
        },
        quickStats: {
          pendingPosts: 2,
          unpublishedPages: 3,
          recentUploads: 1,
        },
      });
    });

    it('should handle zero values gracefully', async () => {
      // Reset all mocks first
      vi.clearAllMocks();
      
      mockDb.page.aggregate.mockResolvedValueOnce({ _count: { _all: 0 } });
      mockDb.post.aggregate.mockResolvedValueOnce({ _count: { _all: 0 } });
      mockDb.media.aggregate
        .mockResolvedValueOnce({ _count: { _all: 0 }, _sum: { size: null } })
        .mockResolvedValueOnce({ _sum: { size: null } }); // totalStorage
      mockDb.analytics.aggregate
        .mockResolvedValueOnce({ _sum: { pageViews: null, uniqueVisitors: null, sessions: null }, _avg: { bounceRate: null, avgDuration: null } })
        .mockResolvedValueOnce({ _sum: { pageViews: null, uniqueVisitors: null, sessions: null } });
      mockDb.analytics.findMany.mockResolvedValueOnce([]);
      mockDb.page.findMany.mockResolvedValueOnce([]);
      mockDb.post.findMany.mockResolvedValueOnce([]);
      mockDb.media.findMany.mockResolvedValueOnce([]);
      mockDb.page.count
        .mockResolvedValueOnce(0) // publishedPages
        .mockResolvedValueOnce(0); // unpublishedPages
      mockDb.post.count
        .mockResolvedValueOnce(0) // publishedPosts
        .mockResolvedValueOnce(0); // pendingPosts
      mockDb.media.count.mockResolvedValueOnce(0); // recentUploads
      mockDb.analytics.groupBy.mockResolvedValueOnce([]);

      const result = await dashboardService.getDashboardData(mockQuery);

      expect(result.overview.totalPages).toBe(0);
      expect(result.overview.storageUsed).toBe(0);
      expect(result.analytics.pageViews.current).toBe(0);
      expect(result.analytics.pageViews.change).toBe(0);
    });

    it('should handle different period options correctly', async () => {
      const sevenDayQuery = { tenantId: mockTenantId, period: '7d' as const };
      
      // Setup minimal mocks
      mockDb.page.aggregate.mockResolvedValue({ _count: { _all: 1 } });
      mockDb.post.aggregate.mockResolvedValue({ _count: { _all: 1 } });
      mockDb.media.aggregate.mockResolvedValue({ _count: { _all: 1 }, _sum: { size: 1024 } });
      mockDb.analytics.aggregate.mockResolvedValue({ 
        _sum: { pageViews: 100, uniqueVisitors: 50, sessions: 60 }, 
        _avg: { bounceRate: 0.5, avgDuration: 100 } 
      });
      mockDb.analytics.findMany.mockResolvedValue([]);
      mockDb.page.findMany.mockResolvedValue([]);
      mockDb.post.findMany.mockResolvedValue([]);
      mockDb.media.findMany.mockResolvedValue([]);
      mockDb.page.count.mockResolvedValue(1);
      mockDb.post.count.mockResolvedValue(1);
      mockDb.media.count.mockResolvedValue(1);
      mockDb.analytics.groupBy.mockResolvedValue([]);

      await dashboardService.getDashboardData(sevenDayQuery);

      // Verify analytics aggregate was called with correct date range
      expect(mockDb.analytics.aggregate).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            date: { gte: expect.any(Date) }
          })
        })
      );
    });
  });

  describe('getBasicStats', () => {
    it('should return basic overview statistics', async () => {
      mockDb.page.aggregate.mockResolvedValue({ _count: { _all: 10 } });
      mockDb.post.aggregate.mockResolvedValue({ _count: { _all: 8 } });
      mockDb.media.aggregate.mockResolvedValue({ 
        _count: { _all: 15 }, 
        _sum: { size: 2048000 } 
      });
      mockDb.page.count.mockResolvedValue(7);
      mockDb.post.count.mockResolvedValue(5);

      const result = await dashboardService.getBasicStats(mockTenantId);

      expect(result).toEqual({
        totalPages: 10,
        publishedPages: 7,
        draftPages: 3,
        totalPosts: 8,
        publishedPosts: 5,
        draftPosts: 3,
        totalMedia: 15,
        storageUsed: 2048000,
      });
    });
  });

  describe('getAnalyticsData', () => {
    it('should return analytics with trend calculations', async () => {
      mockDb.analytics.aggregate
        .mockResolvedValueOnce({
          _sum: { pageViews: 1000, uniqueVisitors: 500, sessions: 600 },
          _avg: { bounceRate: 0.35, avgDuration: 180 }
        })
        .mockResolvedValueOnce({
          _sum: { pageViews: 800, uniqueVisitors: 400, sessions: 500 }
        });

      const result = await dashboardService.getAnalyticsData(mockTenantId, '30d');

      expect(result).toEqual({
        pageViews: { 
          current: 1000, 
          change: 25 // (1000-800)/800 * 100
        },
        uniqueVisitors: { 
          current: 500, 
          change: 25 // (500-400)/400 * 100
        },
        sessions: { 
          current: 600, 
          change: 20 // (600-500)/500 * 100
        },
        bounceRate: 0.35,
        avgDuration: 180,
      });
    });

    it('should handle 100% increase when previous period has zero values', async () => {
      mockDb.analytics.aggregate
        .mockResolvedValueOnce({
          _sum: { pageViews: 100, uniqueVisitors: 50, sessions: 60 },
          _avg: { bounceRate: 0.4, avgDuration: 120 }
        })
        .mockResolvedValueOnce({
          _sum: { pageViews: 0, uniqueVisitors: 0, sessions: 0 }
        });

      const result = await dashboardService.getAnalyticsData(mockTenantId);

      expect(result.pageViews.change).toBe(100);
      expect(result.uniqueVisitors.change).toBe(100);
      expect(result.sessions.change).toBe(100);
    });
  });

  describe('Error Handling', () => {
    it('should handle database errors gracefully', async () => {
      mockDb.page.aggregate.mockRejectedValue(new Error('Database connection failed'));

      await expect(
        dashboardService.getDashboardData(mockQuery)
      ).rejects.toThrow('Database connection failed');
    });
  });

  describe('Media Type Classification', () => {
    it('should correctly classify media types', async () => {
      const testMedia = [
        { mimeType: 'image/jpeg', expectedType: 'image' },
        { mimeType: 'video/mp4', expectedType: 'video' },
        { mimeType: 'audio/mpeg', expectedType: 'audio' },
        { mimeType: 'application/pdf', expectedType: 'document' },
      ];

      for (const { mimeType, expectedType } of testMedia) {
        // Setup mocks for minimal dashboard data
        mockDb.page.aggregate.mockResolvedValue({ _count: { _all: 0 } });
        mockDb.post.aggregate.mockResolvedValue({ _count: { _all: 0 } });
        mockDb.media.aggregate.mockResolvedValue({ _count: { _all: 1 }, _sum: { size: 1024 } });
        mockDb.analytics.aggregate.mockResolvedValue({ 
          _sum: { pageViews: 0, uniqueVisitors: 0, sessions: 0 }, 
          _avg: { bounceRate: 0, avgDuration: 0 } 
        });
        mockDb.analytics.findMany.mockResolvedValue([]);
        mockDb.page.findMany.mockResolvedValue([]);
        mockDb.post.findMany.mockResolvedValue([]);
        mockDb.media.findMany.mockResolvedValue([{
          id: '1',
          filename: 'test.file',
          originalName: 'test.file',
          mimeType,
          size: 1024,
          url: '/test.file',
          thumbnailUrl: null,
          createdAt: new Date(),
        }]);
        mockDb.page.count.mockResolvedValue(0);
        mockDb.post.count.mockResolvedValue(0);
        mockDb.media.count.mockResolvedValue(0);
        mockDb.analytics.groupBy.mockResolvedValue([]);

        const result = await dashboardService.getDashboardData(mockQuery);
        
        expect(result.recentActivity.media[0].type).toBe(expectedType);
      }
    });
  });

  describe('Date Period Calculations', () => {
    it('should calculate correct date ranges for different periods', () => {
      const now = new Date('2024-01-15T12:00:00Z');
      vi.setSystemTime(now);

      const testCases = [
        { period: '7d', expectedDaysAgo: 7 },
        { period: '30d', expectedDaysAgo: 30 },
        { period: '90d', expectedDaysAgo: 90 },
        { period: '1y', expectedDaysAgo: 365 },
      ];

      testCases.forEach(({ period, expectedDaysAgo }) => {
        const service = new (dashboardService.constructor as any)();
        const startDate = service.getDateFromPeriod(period);
        const expectedDate = new Date(now.getTime() - expectedDaysAgo * 24 * 60 * 60 * 1000);
        
        expect(startDate.getTime()).toBe(expectedDate.getTime());
      });

      vi.useRealTimers();
    });
  });
});