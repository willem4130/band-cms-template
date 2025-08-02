/**
 * Supabase Band Data Hook
 * Custom hook for fetching band data directly from Supabase
 * Provides real-time updates, caching, and error handling
 */

'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '@/lib/supabase/client';
import { bandQueries } from '@/lib/supabase/queries';
import type { BandComplete } from '@/lib/supabase/database.types';

// Enhanced interface that matches our existing BandData structure but with Supabase data
export interface SupabaseBandData {
  // Core band information
  bandInfo: {
    id: string;
    name: string;
    tagline: string | null;
    genre: string | null;
    formed: number | null;
    location: string | null;
    description: string | null;
    website: string | null;
    email: string | null;
    booking: string | null;
    logo_url: string | null;
    banner_image_url: string | null;
    background_video_url: string | null;
    theme_config: any;
    seo_metadata: any;
  };
  
  // Band members with enhanced data
  bandMembers: Array<{
    id: string;
    name: string;
    stage_name: string | null;
    role: string;
    style: string | null;
    biography: string | null;
    image_url: string | null;
    instruments: string[] | null;
    social_links: any;
    join_date: string | null;
    is_current_member: boolean;
    display_order: number | null;
  }>;
  
  // Albums with tracks
  discography: Array<{
    id: string;
    title: string;
    description: string | null;
    release_date: string;
    album_type: string;
    genre: string | null;
    track_count: number | null;
    duration_minutes: number | null;
    album_art_url: string | null;
    high_res_art_url: string | null;
    streaming_links: any;
    purchase_links: any;
    is_featured: boolean;
    tracks: Array<{
      id: string;
      title: string;
      track_number: number;
      duration_seconds: number | null;
      lyrics: string | null;
      audio_preview_url: string | null;
      spotify_track_id: string | null;
      is_single: boolean;
    }>;
  }>;
  
  // Tour dates
  tourDates: Array<{
    id: string;
    title: string;
    venue: string;
    city: string;
    country: string;
    state_province: string | null;
    date: string;
    doors_open: string | null;
    show_start: string | null;
    ticket_price_min: number | null;
    ticket_price_max: number | null;
    ticket_url: string | null;
    venue_website: string | null;
    event_type: string;
    status: string;
    special_guests: string[] | null;
    age_restriction: string | null;
    description: string | null;
    is_featured: boolean;
  }>;
  
  // Social media platforms
  socialMedia: Array<{
    id: string;
    platform: string;
    username: string | null;
    profile_url: string;
    follower_count: number | null;
    is_verified: boolean;
    is_primary: boolean;
    display_order: number | null;
  }>;
  
  // Media gallery
  mediaGallery: Array<{
    id: string;
    title: string;
    description: string | null;
    media_type: string;
    file_url: string;
    thumbnail_url: string | null;
    category: string | null;
    tags: string[] | null;
    is_featured: boolean;
    display_order: number | null;
  }>;
  
  // News posts
  newsPosts: Array<{
    id: string;
    title: string;
    slug: string;
    excerpt: string | null;
    content: string;
    featured_image_url: string | null;
    author: string | null;
    published_at: string | null;
    status: string;
    tags: string[] | null;
    is_featured: boolean;
  }>;
}

interface UseSupabaseBandDataOptions {
  tenantSlug: string;
  enableRealtime?: boolean;
  cacheTime?: number; // Cache time in milliseconds
  staleTime?: number; // Stale time in milliseconds
}

interface UseSupabaseBandDataResult {
  data: SupabaseBandData | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  isStale: boolean;
  lastFetched: Date | null;
}

// Cache implementation
class BandDataCache {
  private cache = new Map<string, {
    data: SupabaseBandData;
    timestamp: number;
    staleTime: number;
  }>();

  set(key: string, data: SupabaseBandData, staleTime: number = 5 * 60 * 1000) {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      staleTime
    });
  }

  get(key: string): { data: SupabaseBandData; isStale: boolean } | null {
    const cached = this.cache.get(key);
    if (!cached) return null;

    const isStale = Date.now() - cached.timestamp > cached.staleTime;
    return { data: cached.data, isStale };
  }

  clear(key?: string) {
    if (key) {
      this.cache.delete(key);
    } else {
      this.cache.clear();
    }
  }
}

const bandDataCache = new BandDataCache();

/**
 * Transform Supabase BandComplete data to our SupabaseBandData format
 */
function transformBandData(supabaseData: BandComplete): SupabaseBandData {
  return {
    bandInfo: {
      id: supabaseData.id,
      name: supabaseData.name,
      tagline: supabaseData.tagline,
      genre: supabaseData.genre,
      formed: supabaseData.formed_year,
      location: supabaseData.location,
      description: supabaseData.description,
      website: supabaseData.website,
      email: supabaseData.management_email,
      booking: supabaseData.booking_email,
      logo_url: supabaseData.logo_url,
      banner_image_url: supabaseData.banner_image_url,
      background_video_url: supabaseData.background_video_url,
      theme_config: supabaseData.theme_config,
      seo_metadata: supabaseData.seo_metadata
    },
    bandMembers: supabaseData.band_members || [],
    discography: supabaseData.albums || [],
    tourDates: supabaseData.tour_dates || [],
    socialMedia: supabaseData.social_media || [],
    mediaGallery: supabaseData.media_gallery || [],
    newsPosts: supabaseData.news_posts || []
  };
}

/**
 * Main hook for fetching band data from Supabase
 */
export function useSupabaseBandData({
  tenantSlug,
  enableRealtime = false,
  cacheTime = 10 * 60 * 1000, // 10 minutes default cache
  staleTime = 5 * 60 * 1000    // 5 minutes default stale time
}: UseSupabaseBandDataOptions): UseSupabaseBandDataResult {
  const [data, setData] = useState<SupabaseBandData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastFetched, setLastFetched] = useState<Date | null>(null);
  const [isStale, setIsStale] = useState(false);

  // Create cache key
  const cacheKey = `band-${tenantSlug}`;

  const fetchBandData = useCallback(async (useCache: boolean = true) => {
    try {
      setLoading(true);
      setError(null);

      // Check cache first
      if (useCache) {
        const cached = bandDataCache.get(cacheKey);
        if (cached) {
          setData(cached.data);
          setIsStale(cached.isStale);
          setLastFetched(new Date());
          
          // If cache is fresh, return early
          if (!cached.isStale) {
            setLoading(false);
            return;
          }
        }
      }

      // Fetch from Supabase
      const result = await bandQueries.getBySlug(tenantSlug);

      if (result.error) {
        throw new Error(result.error.message);
      }

      if (!result.data) {
        throw new Error(`Band with slug "${tenantSlug}" not found`);
      }

      // Transform and set data
      const transformedData = transformBandData(result.data);
      setData(transformedData);
      setIsStale(false);
      setLastFetched(new Date());

      // Cache the data
      bandDataCache.set(cacheKey, transformedData, staleTime);

    } catch (err) {
      console.error('Failed to fetch band data from Supabase:', err);
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
      
      // Try to use stale cache data as fallback
      const cached = bandDataCache.get(cacheKey);
      if (cached) {
        setData(cached.data);
        setIsStale(true);
        console.warn('Using stale cached data due to fetch error');
      }
    } finally {
      setLoading(false);
    }
  }, [tenantSlug, cacheKey, staleTime]);

  // Set up real-time subscription if enabled
  useEffect(() => {
    if (!enableRealtime || !data) return;

    const subscription = supabase
      .channel(`band-${tenantSlug}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bands',
          filter: `tenant_slug=eq.${tenantSlug}`
        },
        (payload) => {
          console.log('Real-time update received:', payload);
          // Clear cache and refetch
          bandDataCache.clear(cacheKey);
          fetchBandData(false);
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [enableRealtime, tenantSlug, data, cacheKey, fetchBandData]);

  // Initial fetch
  useEffect(() => {
    fetchBandData();
  }, [fetchBandData]);

  // Stale data checker
  useEffect(() => {
    if (!data || !lastFetched) return;

    const interval = setInterval(() => {
      const age = Date.now() - lastFetched.getTime();
      setIsStale(age > staleTime);
    }, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  }, [data, lastFetched, staleTime]);

  const refetch = useCallback(() => {
    bandDataCache.clear(cacheKey);
    return fetchBandData(false);
  }, [cacheKey, fetchBandData]);

  return {
    data,
    loading,
    error,
    refetch,
    isStale,
    lastFetched
  };
}

/**
 * Hook specifically for Future Nostalgia band data
 */
export function useFutureNostalgiaData() {
  return useSupabaseBandData({
    tenantSlug: 'future-nostalgia',
    enableRealtime: true,
    cacheTime: 15 * 60 * 1000, // 15 minutes cache
    staleTime: 5 * 60 * 1000    // 5 minutes stale time
  });
}

/**
 * Lightweight hook for just band info (no related data)
 */
export function useBandInfo(tenantSlug: string) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function fetchBandInfo() {
      try {
        const result = await bandQueries.getBasicBySlug(tenantSlug);
        
        if (!mounted) return;

        if (result.error) {
          throw new Error(result.error.message);
        }

        setData(result.data);
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : 'Unknown error');
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    fetchBandInfo();

    return () => {
      mounted = false;
    };
  }, [tenantSlug]);

  return { data, loading, error };
}

/**
 * Clear all cached band data (useful for logout or tenant switching)
 */
export function clearBandDataCache(tenantSlug?: string) {
  if (tenantSlug) {
    bandDataCache.clear(`band-${tenantSlug}`);
  } else {
    bandDataCache.clear();
  }
}