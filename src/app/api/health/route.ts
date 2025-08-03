/**
 * Health Check API
 * Production-ready health monitoring endpoint
 */

import { NextRequest, NextResponse } from 'next/server';
import { checkDatabaseHealth } from '@/lib/db/client';
import { config } from '@/lib/config/env';

interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  uptime: number;
  version: string;
  environment: string;
  checks: {
    database: {
      status: 'up' | 'down';
      responseTime?: number;
      error?: string;
    };
    filesystem: {
      status: 'up' | 'down';
      error?: string;
    };
    environment: {
      status: 'up' | 'down';
      missing?: string[];
    };
    memory: {
      status: 'up' | 'down';
      usage: {
        rss: number;
        heapTotal: number;
        heapUsed: number;
        external: number;
      };
    };
  };
}

// GET /api/health - System health check
export async function GET(request: NextRequest): Promise<NextResponse> {
  const startTime = Date.now();
  
  try {
    // Initialize health status
    const health: HealthStatus = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: process.env.npm_package_version || '1.0.0',
      environment: config.env.isDevelopment ? 'development' : 'production',
      checks: {
        database: { status: 'up' },
        filesystem: { status: 'up' },
        environment: { status: 'up' },
        memory: { 
          status: 'up',
          usage: {
            rss: 0,
            heapTotal: 0,
            heapUsed: 0,
            external: 0,
          }
        },
      },
    };

    // Check database connectivity
    try {
      const dbStart = Date.now();
      const isDbHealthy = await checkDatabaseHealth();
      const dbResponseTime = Date.now() - dbStart;
      
      if (isDbHealthy) {
        health.checks.database = {
          status: 'up',
          responseTime: dbResponseTime,
        };
      } else {
        health.checks.database = {
          status: 'down',
          error: 'Database connection failed',
        };
        health.status = 'degraded';
      }
    } catch (error) {
      health.checks.database = {
        status: 'down',
        error: error instanceof Error ? error.message : 'Unknown database error',
      };
      health.status = 'unhealthy';
    }

    // Check filesystem access
    try {
      const fs = await import('fs');
      const tempFile = '/tmp/health-check-' + Date.now();
      fs.writeFileSync(tempFile, 'health check');
      fs.unlinkSync(tempFile);
      health.checks.filesystem.status = 'up';
    } catch (error) {
      health.checks.filesystem = {
        status: 'down',
        error: error instanceof Error ? error.message : 'Filesystem error',
      };
      health.status = 'degraded';
    }

    // Check environment variables
    try {
      const requiredEnvVars = [
        'DATABASE_URL',
        'NEXTAUTH_URL',
        'NEXTAUTH_SECRET',
      ];
      
      const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);
      
      if (missingVars.length === 0) {
        health.checks.environment.status = 'up';
      } else {
        health.checks.environment = {
          status: 'down',
          missing: missingVars,
        };
        health.status = 'degraded';
      }
    } catch (error) {
      health.checks.environment = {
        status: 'down',
        missing: ['Environment check failed'],
      };
      health.status = 'degraded';
    }

    // Check memory usage
    try {
      const memUsage = process.memoryUsage();
      const memoryLimitMB = 512; // 512MB limit
      const heapUsedMB = memUsage.heapUsed / 1024 / 1024;
      
      health.checks.memory = {
        status: heapUsedMB < memoryLimitMB ? 'up' : 'down',
        usage: {
          rss: Math.round(memUsage.rss / 1024 / 1024),
          heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024),
          heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024),
          external: Math.round(memUsage.external / 1024 / 1024),
        },
      };

      if (heapUsedMB >= memoryLimitMB) {
        health.status = 'degraded';
      }
    } catch (error) {
      health.checks.memory = {
        status: 'down',
        usage: { rss: 0, heapTotal: 0, heapUsed: 0, external: 0 },
      };
      health.status = 'degraded';
    }

    // Determine overall status
    const failedChecks = Object.values(health.checks).filter(check => check.status === 'down');
    if (failedChecks.length > 0) {
      health.status = failedChecks.length >= 2 ? 'unhealthy' : 'degraded';
    }

    // Return appropriate HTTP status code
    let httpStatus = 200;
    if (health.status === 'degraded') httpStatus = 207; // Multi-Status
    if (health.status === 'unhealthy') httpStatus = 503; // Service Unavailable

    // Add response time
    const responseTime = Date.now() - startTime;

    return NextResponse.json({
      ...health,
      responseTime,
    }, { 
      status: httpStatus,
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
      },
    });

  } catch (error) {
    console.error('Health check error:', error);
    
    return NextResponse.json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : 'Unknown error',
      responseTime: Date.now() - startTime,
    }, { 
      status: 503,
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
      },
    });
  }
}

// HEAD /api/health - Quick health check (no body)
export async function HEAD(request: NextRequest): Promise<NextResponse> {
  try {
    const isHealthy = await checkDatabaseHealth();
    return new NextResponse(null, { 
      status: isHealthy ? 200 : 503,
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    });
  } catch {
    return new NextResponse(null, { 
      status: 503,
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    });
  }
}