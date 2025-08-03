/**
 * Supabase Database Queries
 * Centralized query functions for all database operations
 * Includes caching, error handling, and type safety
 */

import { supabase, executeQuery, supabaseMetrics } from './client'
import type {
  Database,
  Band,
  BandMember,
  Album,
  Track,
  TourDate,
  SocialMedia,
  MediaGallery,
  NewsPost,
  BandComplete,
  AlbumWithTracks
} from './database.types'

// =============================================================================
// BAND QUERIES
// =============================================================================

export const bandQueries = {
  /**
   * Get band by tenant slug with all related data
   */
  getBySlug: async (tenantSlug: string) => {
    supabaseMetrics.startQuery(`band.getBySlug(${tenantSlug})`)
    
    const result = await executeQuery(async () => {
      const { data, error } = await supabase
        .from('bands')
        .select(`
          *,
          band_members(*),
          albums(
            *,
            tracks(*)
          ),
          tour_dates(*),
          social_media(*),
          media_gallery(*),
          news_posts(*)
        `)
        .eq('tenant_slug', tenantSlug)
        .eq('is_active', true)
        .single()
      
      return { data: data as BandComplete | null, error }
    })
    
    supabaseMetrics.endQuery(`band.getBySlug(${tenantSlug})`)
    return result
  },

  /**
   * Get basic band info by slug (lightweight)
   */
  getBasicBySlug: async (tenantSlug: string) => {
    supabaseMetrics.startQuery(`band.getBasicBySlug(${tenantSlug})`)
    
    const result = await executeQuery(async () => {
      return await supabase
        .from('bands')
        .select('*')
        .eq('tenant_slug', tenantSlug)
        .eq('is_active', true)
        .single()
    })
    
    supabaseMetrics.endQuery(`band.getBasicBySlug(${tenantSlug})`)
    return result
  },

  /**
   * Update band information
   */
  update: async (id: string, updates: Partial<Band>) => {
    supabaseMetrics.startQuery(`band.update(${id})`)
    
    const result = await executeQuery(async () => {
      return await supabase
        .from('bands')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single()
    })
    
    supabaseMetrics.endQuery(`band.update(${id})`)
    return result
  }
}

// =============================================================================
// BAND MEMBER QUERIES
// =============================================================================

export const bandMemberQueries = {
  /**
   * Get all current members for a band
   */
  getByBandId: async (bandId: string) => {
    supabaseMetrics.startQuery(`bandMembers.getByBandId(${bandId})`)
    
    const result = await executeQuery(async () => {
      return await supabase
        .from('band_members')
        .select('*')
        .eq('band_id', bandId)
        .eq('is_current_member', true)
        .order('display_order', { ascending: true })
    })
    
    supabaseMetrics.endQuery(`bandMembers.getByBandId(${bandId})`, result.data?.length)
    return result
  },

  /**
   * Add new band member
   */
  create: async (member: Omit<BandMember, 'id' | 'created_at' | 'updated_at'>) => {
    supabaseMetrics.startQuery('bandMembers.create')
    
    const result = await executeQuery(async () => {
      return await supabase
        .from('band_members')
        .insert(member)
        .select()
        .single()
    })
    
    supabaseMetrics.endQuery('bandMembers.create')
    return result
  }
}

// =============================================================================
// ALBUM QUERIES
// =============================================================================

export const albumQueries = {
  /**
   * Get all albums for a band with tracks
   */
  getByBandId: async (bandId: string) => {
    supabaseMetrics.startQuery(`albums.getByBandId(${bandId})`)
    
    const result = await executeQuery(async () => {
      const { data, error } = await supabase
        .from('albums')
        .select(`
          *,
          tracks(*)
        `)
        .eq('band_id', bandId)
        .order('release_date', { ascending: false })
      
      return { data: data as AlbumWithTracks[] | null, error }
    })
    
    supabaseMetrics.endQuery(`albums.getByBandId(${bandId})`, result.data?.length)
    return result
  },

  /**
   * Get featured albums
   */
  getFeatured: async (bandId: string, limit: number = 3) => {
    supabaseMetrics.startQuery(`albums.getFeatured(${bandId})`)
    
    const result = await executeQuery(async () => {
      return await supabase
        .from('albums')
        .select('*')
        .eq('band_id', bandId)
        .eq('is_featured', true)
        .order('release_date', { ascending: false })
        .limit(limit)
    })
    
    supabaseMetrics.endQuery(`albums.getFeatured(${bandId})`, result.data?.length)
    return result
  },

  /**
   * Get latest album with tracks
   */
  getLatest: async (bandId: string) => {
    supabaseMetrics.startQuery(`albums.getLatest(${bandId})`)
    
    const result = await executeQuery(async () => {
      const { data, error } = await supabase
        .from('albums')
        .select(`
          *,
          tracks(*)
        `)
        .eq('band_id', bandId)
        .order('release_date', { ascending: false })
        .limit(1)
        .single()
      
      return { data: data as AlbumWithTracks | null, error }
    })
    
    supabaseMetrics.endQuery(`albums.getLatest(${bandId})`)
    return result
  }
}

// =============================================================================
// TOUR DATE QUERIES
// =============================================================================

export const tourDateQueries = {
  /**
   * Get upcoming tour dates
   */
  getUpcoming: async (bandId: string, limit: number = 10) => {
    supabaseMetrics.startQuery(`tourDates.getUpcoming(${bandId})`)
    
    const result = await executeQuery(async () => {
      return await supabase
        .from('tour_dates')
        .select('*')
        .eq('band_id', bandId)
        .gte('date', new Date().toISOString().split('T')[0])
        .in('status', ['scheduled', 'sold_out'])
        .order('date', { ascending: true })
        .limit(limit)
    })
    
    supabaseMetrics.endQuery(`tourDates.getUpcoming(${bandId})`, result.data?.length)
    return result
  },

  /**
   * Get all tour dates for a band
   */
  getByBandId: async (bandId: string) => {
    supabaseMetrics.startQuery(`tourDates.getByBandId(${bandId})`)
    
    const result = await executeQuery(async () => {
      return await supabase
        .from('tour_dates')
        .select('*')
        .eq('band_id', bandId)
        .order('date', { ascending: true })
    })
    
    supabaseMetrics.endQuery(`tourDates.getByBandId(${bandId})`, result.data?.length)
    return result
  }
}

// =============================================================================
// SOCIAL MEDIA QUERIES
// =============================================================================

export const socialMediaQueries = {
  /**
   * Get all social media links for a band
   */
  getByBandId: async (bandId: string) => {
    supabaseMetrics.startQuery(`socialMedia.getByBandId(${bandId})`)
    
    const result = await executeQuery(async () => {
      return await supabase
        .from('social_media')
        .select('*')
        .eq('band_id', bandId)
        .order('display_order', { ascending: true })
    })
    
    supabaseMetrics.endQuery(`socialMedia.getByBandId(${bandId})`, result.data?.length)
    return result
  },

  /**
   * Get primary social media accounts
   */
  getPrimary: async (bandId: string) => {
    supabaseMetrics.startQuery(`socialMedia.getPrimary(${bandId})`)
    
    const result = await executeQuery(async () => {
      return await supabase
        .from('social_media')
        .select('*')
        .eq('band_id', bandId)
        .eq('is_primary', true)
        .order('display_order', { ascending: true })
    })
    
    supabaseMetrics.endQuery(`socialMedia.getPrimary(${bandId})`, result.data?.length)
    return result
  }
}

// =============================================================================
// MEDIA GALLERY QUERIES
// =============================================================================

export const mediaGalleryQueries = {
  /**
   * Get media gallery items by type
   */
  getByType: async (bandId: string, mediaType: 'image' | 'video' | 'audio', limit?: number) => {
    supabaseMetrics.startQuery(`mediaGallery.getByType(${bandId}, ${mediaType})`)
    
    let query = supabase
      .from('media_gallery')
      .select('*')
      .eq('band_id', bandId)
      .eq('media_type', mediaType)
      .order('display_order', { ascending: true })
    
    if (limit) {
      query = query.limit(limit)
    }
    
    const result = await executeQuery(async () => {
      return await query
    })
    
    supabaseMetrics.endQuery(`mediaGallery.getByType(${bandId}, ${mediaType})`, result.data?.length)
    return result
  },

  /**
   * Get featured media items
   */
  getFeatured: async (bandId: string, limit: number = 6) => {
    supabaseMetrics.startQuery(`mediaGallery.getFeatured(${bandId})`)
    
    const result = await executeQuery(async () => {
      return await supabase
        .from('media_gallery')
        .select('*')
        .eq('band_id', bandId)
        .eq('is_featured', true)
        .order('display_order', { ascending: true })
        .limit(limit)
    })
    
    supabaseMetrics.endQuery(`mediaGallery.getFeatured(${bandId})`, result.data?.length)
    return result
  }
}

// =============================================================================
// NEWS/BLOG QUERIES
// =============================================================================

export const newsQueries = {
  /**
   * Get published news posts
   */
  getPublished: async (bandId: string, limit: number = 5) => {
    supabaseMetrics.startQuery(`news.getPublished(${bandId})`)
    
    const result = await executeQuery(async () => {
      return await supabase
        .from('news_posts')
        .select('*')
        .eq('band_id', bandId)
        .eq('status', 'published')
        .not('published_at', 'is', null)
        .order('published_at', { ascending: false })
        .limit(limit)
    })
    
    supabaseMetrics.endQuery(`news.getPublished(${bandId})`, result.data?.length)
    return result
  },

  /**
   * Get news post by slug
   */
  getBySlug: async (bandId: string, slug: string) => {
    supabaseMetrics.startQuery(`news.getBySlug(${bandId}, ${slug})`)
    
    const result = await executeQuery(async () => {
      return await supabase
        .from('news_posts')
        .select('*')
        .eq('band_id', bandId)
        .eq('slug', slug)
        .eq('status', 'published')
        .single()
    })
    
    supabaseMetrics.endQuery(`news.getBySlug(${bandId}, ${slug})`)
    return result
  }
}

// =============================================================================
// UTILITIES
// =============================================================================

/**
 * Health check query to test database connection
 */
export const healthCheck = async () => {
  supabaseMetrics.startQuery('healthCheck')
  
  const result = await executeQuery(async () => {
    return await supabase
      .from('bands')
      .select('count')
      .limit(1)
  })
  
  supabaseMetrics.endQuery('healthCheck')
  return result
}

/**
 * Get database statistics
 */
export const getStats = async (bandId: string) => {
  supabaseMetrics.startQuery(`stats.get(${bandId})`)
  
  const [
    albumsResult,
    membersResult,
    tourDatesResult,
    mediaResult
  ] = await Promise.all([
    executeQuery(async () => supabase.from('albums').select('count').eq('band_id', bandId)),
    executeQuery(async () => supabase.from('band_members').select('count').eq('band_id', bandId).eq('is_current_member', true)),
    executeQuery(async () => supabase.from('tour_dates').select('count').eq('band_id', bandId)),
    executeQuery(async () => supabase.from('media_gallery').select('count').eq('band_id', bandId))
  ])
  
  supabaseMetrics.endQuery(`stats.get(${bandId})`)
  
  return {
    albums: albumsResult.data?.[0]?.count || 0,
    members: membersResult.data?.[0]?.count || 0,
    tourDates: tourDatesResult.data?.[0]?.count || 0,
    mediaItems: mediaResult.data?.[0]?.count || 0
  }
}