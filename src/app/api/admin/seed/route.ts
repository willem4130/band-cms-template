/**
 * Database Seeding API Route
 * Seeds Supabase database with Future Nostalgia band data
 * Development and demo purposes only
 */

import { NextRequest, NextResponse } from 'next/server'
import { seedFutureNostalgiaData, clearTenantData } from '@/lib/supabase/seed-data'

interface SeedResponse {
  success: boolean
  message: string
  data?: Record<string, unknown>
  error?: string
  timestamp: string
}

export async function POST(request: NextRequest) {
  // Only allow seeding in development or with specific authorization
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({
      success: false,
      message: 'Database seeding is not allowed in production',
      timestamp: new Date().toISOString()
    }, { status: 403 })
  }

  try {
    const body = await request.json()
    const { action, tenantSlug } = body

    console.log(`🌱 Database seeding request - Action: ${action}`)

    switch (action) {
      case 'seed-future-nostalgia': {
        // Seed new data (will skip clearing for first run)
        console.log('🌱 Seeding Future Nostalgia data...')
        const seedResult = await seedFutureNostalgiaData()
        
        if (!seedResult.success) {
          throw new Error(`Failed to seed data: ${seedResult.error}`)
        }

        return NextResponse.json({
          success: true,
          message: 'Future Nostalgia data seeded successfully',
          data: seedResult.data,
          timestamp: new Date().toISOString()
        })
      }

      case 'clear-tenant': {
        if (!tenantSlug) {
          return NextResponse.json({
            success: false,
            message: 'tenantSlug is required for clear-tenant action',
            timestamp: new Date().toISOString()
          }, { status: 400 })
        }

        console.log(`🧹 Clearing data for tenant: ${tenantSlug}`)
        const clearResult = await clearTenantData(tenantSlug)
        
        if (!clearResult.success && clearResult.error) {
          throw new Error(`Failed to clear tenant data: ${clearResult.error}`)
        }

        return NextResponse.json({
          success: true,
          message: `Data cleared for tenant: ${tenantSlug}`,
          timestamp: new Date().toISOString()
        })
      }

      default:
        return NextResponse.json({
          success: false,
          message: `Unknown action: ${action}. Available actions: seed-future-nostalgia, clear-tenant`,
          timestamp: new Date().toISOString()
        }, { status: 400 })
    }

  } catch (error) {
    console.error('💥 Database seeding error:', error)
    
    return NextResponse.json({
      success: false,
      message: 'Database seeding failed',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    }, { status: 500 })
  }
}

// GET endpoint for seeding status and instructions
export async function GET() {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({
      success: false,
      message: 'Database seeding is not available in production',
      timestamp: new Date().toISOString()
    }, { status: 403 })
  }

  return NextResponse.json({
    success: true,
    message: 'Database seeding API is available',
    instructions: {
      'POST /api/admin/seed': 'Seed database with sample data',
      actions: {
        'seed-future-nostalgia': 'Seeds Future Nostalgia band data (clears existing data first)',
        'clear-tenant': 'Clears all data for specified tenant (requires tenantSlug parameter)'
      },
      examples: {
        'Seed Future Nostalgia': {
          method: 'POST',
          body: { action: 'seed-future-nostalgia' }
        },
        'Clear tenant data': {
          method: 'POST', 
          body: { action: 'clear-tenant', tenantSlug: 'future-nostalgia' }
        }
      }
    },
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString()
  })
}