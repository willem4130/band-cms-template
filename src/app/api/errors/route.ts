/**
 * Error Reporting API
 * Production-ready error tracking and reporting system
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { config } from '@/lib/config/env';

// Validation schema for error reports
const errorReportSchema = z.object({
  message: z.string().min(1, 'Error message is required'),
  stack: z.string().optional(),
  componentStack: z.string().optional(),
  errorId: z.string().min(1, 'Error ID is required'),
  timestamp: z.string().datetime(),
  url: z.string().url().optional(),
  userAgent: z.string().optional(),
  level: z.enum(['component', 'page', 'critical']).default('component'),
  userId: z.string().optional(),
  sessionId: z.string().optional(),
  additionalData: z.record(z.string(), z.any()).optional(),
});

// In-memory error storage (in production, use a proper database or service)
const errorStore = new Map<string, any>();

// Error severity levels
const severityLevels = {
  component: 1,
  page: 2,
  critical: 3,
};

// Rate limiting for error reports
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

function checkErrorRateLimit(identifier: string): boolean {
  const now = Date.now();
  const limit = 10; // 10 errors per minute
  const window = 60 * 1000; // 1 minute

  const record = rateLimitMap.get(identifier);
  
  if (!record) {
    rateLimitMap.set(identifier, { count: 1, resetTime: now + window });
    return true;
  }

  if (now > record.resetTime) {
    rateLimitMap.set(identifier, { count: 1, resetTime: now + window });
    return true;
  }

  if (record.count >= limit) {
    return false;
  }

  record.count++;
  return true;
}

// POST /api/errors - Report an error
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const errorData = errorReportSchema.parse(body);

    // Rate limiting based on IP or session
    const identifier = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || errorData.sessionId || 'anonymous';
    if (!checkErrorRateLimit(identifier)) {
      return NextResponse.json(
        { success: false, error: 'Too many error reports' },
        { status: 429 }
      );
    }

    // Enrich error data with request information
    const enrichedError = {
      ...errorData,
      ip: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown',
      headers: {
        'user-agent': request.headers.get('user-agent'),
        'referer': request.headers.get('referer'),
        'accept-language': request.headers.get('accept-language'),
      },
      reportedAt: new Date().toISOString(),
      severity: severityLevels[errorData.level],
    };

    // Store error (in production, send to error tracking service)
    errorStore.set(errorData.errorId, enrichedError);

    // Log error based on environment
    if (config.env.isDevelopment) {
      console.error('Error Report:', JSON.stringify(enrichedError, null, 2));
    } else {
      // In production, you might want to:
      // 1. Send to error tracking service (Sentry, Bugsnag, etc.)
      // 2. Log to structured logging service
      // 3. Send alerts for critical errors
      console.error('Production Error:', {
        errorId: errorData.errorId,
        message: errorData.message,
        level: errorData.level,
        url: errorData.url,
        timestamp: errorData.timestamp,
      });

      // Send critical errors to monitoring service
      if (errorData.level === 'critical') {
        await sendCriticalErrorAlert(enrichedError);
      }
    }

    // Return success response
    return NextResponse.json({
      success: true,
      errorId: errorData.errorId,
      message: 'Error reported successfully',
    });
  } catch (error) {
    console.error('Error reporting failed:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid error report data', details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Failed to process error report' },
      { status: 500 }
    );
  }
}

// GET /api/errors - Get error reports (admin only)
export async function GET(request: NextRequest) {
  try {
    // In production, add proper authentication here
    if (config.env.isProduction) {
      const authHeader = request.headers.get('authorization');
      if (!authHeader || !isValidAdminToken(authHeader)) {
        return NextResponse.json(
          { success: false, error: 'Unauthorized' },
          { status: 401 }
        );
      }
    }

    const { searchParams } = new URL(request.url);
    const level = searchParams.get('level');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    // Get errors from store (in production, from database)
    let errors = Array.from(errorStore.values());

    // Filter by level if specified
    if (level && ['component', 'page', 'critical'].includes(level)) {
      errors = errors.filter(error => error.level === level);
    }

    // Sort by timestamp (newest first)
    errors.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    // Apply pagination
    const paginatedErrors = errors.slice(offset, offset + limit);

    return NextResponse.json({
      success: true,
      data: {
        errors: paginatedErrors,
        total: errors.length,
        offset,
        limit,
      },
    });
  } catch (error) {
    console.error('Error retrieval failed:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve errors' },
      { status: 500 }
    );
  }
}

// Helper function to validate admin token (implement your own logic)
function isValidAdminToken(authHeader: string): boolean {
  // In production, implement proper JWT validation or API key checking
  const token = authHeader.replace('Bearer ', '');
  return config.env.isDevelopment || token === process.env.ADMIN_API_KEY;
}

// Helper function to send critical error alerts
async function sendCriticalErrorAlert(errorData: any): Promise<void> {
  try {
    // In production, implement your alerting mechanism:
    // 1. Send email to development team
    // 2. Send Slack/Discord notification
    // 3. Create incident in PagerDuty/Opsgenie
    // 4. Log to external monitoring service

    if (config.email.enabled) {
      // Example: Send email alert
      console.log('CRITICAL ERROR ALERT:', {
        subject: `Critical Error: ${errorData.message}`,
        body: `
          Error ID: ${errorData.errorId}
          Message: ${errorData.message}
          URL: ${errorData.url}
          User Agent: ${errorData.userAgent}
          Stack: ${errorData.stack}
          Time: ${errorData.timestamp}
        `,
      });
    }

    // Example: Send to external service
    if (process.env.WEBHOOK_URL) {
      await fetch(process.env.WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: `🚨 Critical Error Detected: ${errorData.message}`,
          attachments: [{
            color: 'danger',
            fields: [
              { title: 'Error ID', value: errorData.errorId, short: true },
              { title: 'Level', value: errorData.level, short: true },
              { title: 'URL', value: errorData.url, short: false },
              { title: 'Time', value: errorData.timestamp, short: true },
            ],
          }],
        }),
      });
    }
  } catch (alertError) {
    console.error('Failed to send critical error alert:', alertError);
  }
}

// DELETE /api/errors - Clear error reports (admin only)
export async function DELETE(request: NextRequest) {
  try {
    // Authentication check
    if (config.env.isProduction) {
      const authHeader = request.headers.get('authorization');
      if (!authHeader || !isValidAdminToken(authHeader)) {
        return NextResponse.json(
          { success: false, error: 'Unauthorized' },
          { status: 401 }
        );
      }
    }

    const { searchParams } = new URL(request.url);
    const errorId = searchParams.get('errorId');

    if (errorId) {
      // Delete specific error
      const deleted = errorStore.delete(errorId);
      if (!deleted) {
        return NextResponse.json(
          { success: false, error: 'Error not found' },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        message: 'Error deleted successfully',
      });
    } else {
      // Clear all errors
      const count = errorStore.size;
      errorStore.clear();

      return NextResponse.json({
        success: true,
        message: `Cleared ${count} error reports`,
      });
    }
  } catch (error) {
    console.error('Error deletion failed:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete errors' },
      { status: 500 }
    );
  }
}