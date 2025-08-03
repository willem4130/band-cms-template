/**
 * Health Check API Endpoint
 * Production-ready health monitoring endpoint with comprehensive checks
 */

import { NextRequest, NextResponse } from 'next/server';
import { getHealthMonitor } from '@/lib/monitoring/health-monitor';
import { config } from '@/lib/config/environment';

// Health check response cache
let healthCache: {
  data: any;
  timestamp: number;
} | null = null;

const CACHE_TTL = 10000; // 10 seconds

/**
 * GET /api/health
 * Returns system health status
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const searchParams = request.nextUrl.searchParams;
    const detailed = searchParams.get('detailed') === 'true';
    const service = searchParams.get('service');
    const skipCache = searchParams.get('skipCache') === 'true';
    
    // Return cached result if available and fresh
    if (!skipCache && healthCache && (Date.now() - healthCache.timestamp) < CACHE_TTL) {
      return NextResponse.json(
        detailed ? healthCache.data : { status: healthCache.data.overall },
        { 
          status: healthCache.data.overall === 'healthy' ? 200 : 503,
          headers: {
            'Cache-Control': 'public, max-age=10, stale-while-revalidate=30',
            'X-Health-Cache': 'hit'
          }
        }
      );
    }

    const monitor = getHealthMonitor();
    
    // Get health status
    const health = await monitor.checkHealth();
    
    // Store health metrics in database (async, don't wait)
    monitor.storeHealthMetrics(health).catch(error => {
      console.error('Failed to store health metrics:', error);
    });
    
    // Update cache
    healthCache = {
      data: health,
      timestamp: Date.now()
    };

    // Filter by service if requested
    if (service && detailed) {
      const serviceHealth = health.services.find(s => s.service === service);
      if (!serviceHealth) {
        return NextResponse.json(
          { error: `Service '${service}' not found` },
          { status: 404 }
        );
      }
      
      return NextResponse.json(serviceHealth, {
        status: serviceHealth.status === 'healthy' ? 200 : 503,
        headers: {
          'Cache-Control': 'public, max-age=10',
          'X-Health-Cache': 'miss'
        }
      });
    }
    
    // Return appropriate response based on detail level
    const responseData = detailed ? health : {
      status: health.overall,
      timestamp: health.timestamp,
      uptime: health.uptime,
      version: config.app.version
    };
    
    const httpStatus = health.overall === 'healthy' ? 200 : 503;
    
    return NextResponse.json(responseData, {
      status: httpStatus,
      headers: {
        'Cache-Control': 'public, max-age=10, stale-while-revalidate=30',
        'X-Health-Cache': 'miss',
        'X-Health-Status': health.overall,
        'X-Service-Count': health.services.length.toString(),
        'X-Uptime': Math.floor(health.uptime / 1000).toString()
      }
    });
    
  } catch (error) {
    console.error('Health check failed:', error);
    
    return NextResponse.json(
      {
        status: 'unhealthy',
        error: 'Health check system failure',
        timestamp: new Date().toISOString()
      },
      { 
        status: 503,
        headers: {
          'Cache-Control': 'no-cache',
          'X-Health-Status': 'unhealthy'
        }
      }
    );
  }
}

/**
 * POST /api/health
 * Trigger manual health check and cleanup
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json().catch(() => ({}));
    const { action, service } = body;
    
    const monitor = getHealthMonitor();
    
    switch (action) {
      case 'check':
        // Force fresh health check
        healthCache = null;
        const health = await monitor.checkHealth();
        await monitor.storeHealthMetrics(health);
        
        return NextResponse.json({
          message: 'Health check completed',
          status: health.overall,
          timestamp: health.timestamp
        });
        
      case 'cleanup':
        // Clean up old health records
        const retentionDays = body.retentionDays || 30;
        await monitor.cleanupHealthHistory(retentionDays);
        
        return NextResponse.json({
          message: `Health history cleaned up (${retentionDays} days retention)`
        });
        
      case 'history':
        // Get health history
        const hours = body.hours || 24;
        const history = await monitor.getHealthHistory(service, hours);
        
        return NextResponse.json({
          service: service || 'all',
          hours,
          records: history.length,
          data: history
        });
        
      default:
        return NextResponse.json(
          { error: 'Invalid action. Use: check, cleanup, or history' },
          { status: 400 }
        );
    }
    
  } catch (error) {
    console.error('Health check POST failed:', error);
    
    return NextResponse.json(
      {
        error: 'Health check operation failed',
        message: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}

/**
 * HEAD /api/health
 * Quick health check (no body)
 */
export async function HEAD(): Promise<NextResponse> {
  try {
    // Use cached result if available
    if (healthCache && (Date.now() - healthCache.timestamp) < CACHE_TTL) {
      return new NextResponse(null, { 
        status: healthCache.data.overall === 'healthy' ? 200 : 503,
        headers: {
          'Cache-Control': 'public, max-age=10',
          'X-Health-Cache': 'hit'
        }
      });
    }

    const monitor = getHealthMonitor();
    const health = await monitor.checkHealth();
    
    return new NextResponse(null, { 
      status: health.overall === 'healthy' ? 200 : 503,
      headers: {
        'Cache-Control': 'public, max-age=10',
        'X-Health-Status': health.overall
      }
    });
  } catch {
    return new NextResponse(null, { 
      status: 503,
      headers: {
        'Cache-Control': 'no-cache',
        'X-Health-Status': 'unhealthy'
      }
    });
  }
}

/**
 * OPTIONS /api/health
 * CORS preflight support
 */
export async function OPTIONS(): Promise<NextResponse> {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, HEAD, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Max-Age': '86400'
    }
  });
}