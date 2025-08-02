/**
 * Band Data API Route
 * Fetches comprehensive band data from Supabase by tenant slug
 * Provides caching, error handling, and performance optimizations
 */

import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/client'
import { bandQueries } from '@/lib/supabase/queries'

// Types for the API response
interface BandApiResponse {
  success: boolean
  data?: any
  error?: string
  cached?: boolean
  timestamp?: string
}

// Cache implementation for server-side caching
const cache = new Map<string, { data: any; timestamp: number; ttl: number }>()
const CACHE_TTL = 5 * 60 * 1000 // 5 minutes

function getCachedData(key: string) {
  const cached = cache.get(key)
  if (!cached) return null
  
  if (Date.now() - cached.timestamp > cached.ttl) {
    cache.delete(key)
    return null
  }
  
  return cached.data
}

function setCachedData(key: string, data: any, ttl: number = CACHE_TTL) {
  cache.set(key, {
    data,
    timestamp: Date.now(),
    ttl
  })
}

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  const startTime = Date.now()
  const { slug } = params

  try {
    // Validate slug parameter
    if (!slug || typeof slug !== 'string') {
      return NextResponse.json({
        success: false,
        error: 'Invalid or missing slug parameter'
      }, { status: 400 })
    }

    // Check cache first
    const cacheKey = `band-${slug}`
    const cachedData = getCachedData(cacheKey)
    
    if (cachedData) {
      return NextResponse.json({
        success: true,
        data: cachedData,
        cached: true,
        timestamp: new Date().toISOString()
      }, {
        headers: {
          'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600',
          'X-Cache': 'HIT',
          'X-Response-Time': `${Date.now() - startTime}ms`
        }
      })
    }

    // Fetch from Supabase
    console.log(`🔍 Fetching band data for slug: ${slug}`)
    const result = await bandQueries.getBySlug(slug)

    if (result.error) {
      console.error('❌ Supabase error:', result.error)
      return NextResponse.json({
        success: false,
        error: result.error.message || 'Database error occurred'
      }, { status: 500 })
    }

    if (!result.data) {
      return NextResponse.json({
        success: false,
        error: `Band with slug "${slug}" not found`
      }, { status: 404 })
    }

    // Transform data to match frontend expectations
    const transformedData = {
      bandInfo: {
        id: result.data.id,
        name: result.data.name,
        tagline: result.data.tagline,
        genre: result.data.genre,
        formed: result.data.formed_year,
        location: result.data.location,
        description: result.data.description,
        website: result.data.website,
        email: result.data.management_email,
        booking: result.data.booking_email,
        logo_url: result.data.logo_url,
        banner_image_url: result.data.banner_image_url,
        background_video_url: result.data.background_video_url,
        theme_config: result.data.theme_config,
        seo_metadata: result.data.seo_metadata
      },
      bandMembers: result.data.band_members || [],
      discography: result.data.albums || [],
      tourDates: result.data.tour_dates || [],
      socialMedia: result.data.social_media || [],
      mediaGallery: result.data.media_gallery || [],
      newsPosts: result.data.news_posts || []
    }

    // Cache the result
    setCachedData(cacheKey, transformedData)

    const responseTime = Date.now() - startTime
    console.log(`✅ Band data fetched successfully in ${responseTime}ms`)

    return NextResponse.json({
      success: true,
      data: transformedData,
      cached: false,
      timestamp: new Date().toISOString()
    }, {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600',
        'X-Cache': 'MISS',
        'X-Response-Time': `${responseTime}ms`
      }
    })

  } catch (error) {
    console.error('💥 Unexpected error in band API:', error)
    
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 })
  }
}

// Handle OPTIONS request for CORS
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
}