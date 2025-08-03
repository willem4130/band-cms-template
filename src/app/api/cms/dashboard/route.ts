/**
 * CMS Dashboard API
 * Production-ready dashboard data aggregation using service layer
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { dashboardService, dashboardQuerySchema } from '@/lib/services/dashboard-service';
import { convertBigInts } from '@/lib/utils/json';

// GET /api/cms/dashboard - Get dashboard overview
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = dashboardQuerySchema.parse(Object.fromEntries(searchParams));

    // Use the dashboard service to get all data
    const dashboardData = await dashboardService.getDashboardData(query);

    // Convert BigInt values to strings to prevent serialization errors
    const serializedData = convertBigInts(dashboardData);

    return NextResponse.json({
      success: true,
      data: serializedData,
    });
  } catch (error) {
    console.error('Dashboard GET error:', error);
    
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