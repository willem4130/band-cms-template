/**
 * Custom hook for fetching dynamic band data from CMS
 * Replaces static imports with live database content
 */

'use client';

import { useState, useEffect } from 'react';

export interface BandData {
  bandInfo: {
    name: string;
    tagline: string;
    genre: string;
    formed: number;
    location: string;
    description: string;
    mission: string;
    website: string;
    email: string;
    booking: string;
  };
  bandMembers: Array<{
    id: string;
    name: string;
    stageName: string;
    role: string;
    age: number;
    background: string;
    signature: string;
    style: string;
    social: {
      platform: string;
      handle: string;
      followers: string;
    };
    image: string;
  }>;
  discography: Array<{
    id: string;
    title: string;
    year: number;
    trackCount: number;
    duration: string;
    description: string;
    hitSingles: string[];
    albumArt: string;
    streamingLinks: {
      spotify: string;
      appleMusic: string;
      youtubeMusic: string;
      bandcamp: string;
    };
  }>;
  tourDates: Array<{
    id: string;
    date: string;
    venue: string;
    city: string;
    country: string;
    ticketUrl: string;
    soldOut: boolean;
    phase: string;
  }>;
  socialMedia: Array<{
    platform: string;
    handle: string;
    followers: string;
    url: string;
    description: string;
  }>;
  notableTracks: Array<{
    title: string;
    year: number;
    featuring: string | null;
    description: string;
  }>;
  brandColors: {
    primary: Record<string, string>;
    neutral: Record<string, string>;
    accent: Record<string, string>;
  };
  merchandise: any[];
  news: any[];
}

interface UseBandDataResult {
  data: BandData | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

// Default tenant slug - can be made configurable
const DEFAULT_TENANT_SLUG = 'neon-voltage';

export function useBandData(tenantSlug: string = DEFAULT_TENANT_SLUG): UseBandDataResult {
  const [data, setData] = useState<BandData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBandData = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`/api/public/${tenantSlug}/band`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        // Add cache control for production performance
        cache: 'no-store', // For now, always fetch fresh data
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch band data');
      }

      setData(result.data);
    } catch (err) {
      console.error('Failed to fetch band data:', err);
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
      
      // Fallback to static data in case of API failure (graceful degradation)
      try {
        const staticData = await import('@/data/neon-voltage-data');
        console.warn('Falling back to static data due to API error');
        setData({
          bandInfo: staticData.bandInfo,
          bandMembers: staticData.bandMembers,
          discography: staticData.discography,
          tourDates: staticData.tourDates,
          socialMedia: staticData.socialMedia,
          notableTracks: staticData.notableTracks,
          brandColors: staticData.brandColors,
          merchandise: staticData.merchandise,
          news: staticData.news,
        });
        setError(null); // Clear error since we have fallback data
      } catch (fallbackError) {
        console.error('Failed to load fallback data:', fallbackError);
        setError('Failed to load band data and fallback failed');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBandData();
  }, [tenantSlug]);

  return {
    data,
    loading,
    error,
    refetch: fetchBandData,
  };
}

// Optional: Create a context provider for app-wide band data access
import React, { createContext, useContext, ReactNode } from 'react';

const BandDataContext = createContext<UseBandDataResult | undefined>(undefined);

export function BandDataProvider({ 
  children, 
  tenantSlug = DEFAULT_TENANT_SLUG 
}: { 
  children: ReactNode; 
  tenantSlug?: string; 
}) {
  const bandDataResult = useBandData(tenantSlug);

  return React.createElement(
    BandDataContext.Provider,
    { value: bandDataResult },
    children
  );
}

export function useBandDataContext(): UseBandDataResult {
  const context = useContext(BandDataContext);
  if (context === undefined) {
    throw new Error('useBandDataContext must be used within a BandDataProvider');
  }
  return context;
}

// Utility hook for loading states across components
export function useLoadingState() {
  const { loading, error } = useBandDataContext();
  
  const LoadingComponent = () => {
    if (loading) {
      return React.createElement('div', {
        className: "flex items-center justify-center min-h-screen bg-black"
      }, React.createElement('div', {
        className: "text-center space-y-4"
      }, [
        React.createElement('div', {
          key: 'spinner',
          className: "w-16 h-16 border-4 border-pink-500 border-t-transparent rounded-full animate-spin mx-auto"
        }),
        React.createElement('p', {
          key: 'text',
          className: "text-white/80 text-lg"
        }, "Loading band data...")
      ]));
    }

    if (error) {
      return React.createElement('div', {
        className: "flex items-center justify-center min-h-screen bg-black"
      }, React.createElement('div', {
        className: "text-center space-y-4 max-w-md"
      }, [
        React.createElement('div', {
          key: 'icon',
          className: "w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto"
        }, React.createElement('span', {
          className: "text-red-400 text-2xl"
        }, "⚠")),
        React.createElement('h2', {
          key: 'title',
          className: "text-white text-xl font-semibold"
        }, "Failed to Load"),
        React.createElement('p', {
          key: 'error',
          className: "text-white/70"
        }, error),
        React.createElement('button', {
          key: 'retry',
          onClick: () => window.location.reload(),
          className: "px-4 py-2 bg-pink-500 text-white rounded hover:bg-pink-600 transition-colors"
        }, "Retry")
      ]));
    }

    return null;
  };

  return { LoadingComponent, loading, error };
}