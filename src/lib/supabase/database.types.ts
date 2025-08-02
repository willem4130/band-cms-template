/**
 * Supabase Database Types
 * Auto-generated TypeScript types for database schema
 * Enhanced with music industry specific types and relationships
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

// Database schema interface
export interface Database {
  public: {
    Tables: {
      // Band/Artist information
      bands: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          tenant_slug: string
          name: string
          tagline: string | null
          description: string | null
          genre: string | null
          formed_year: number | null
          location: string | null
          website: string | null
          booking_email: string | null
          management_email: string | null
          press_kit_url: string | null
          logo_url: string | null
          banner_image_url: string | null
          background_video_url: string | null
          spotify_artist_id: string | null
          apple_music_artist_id: string | null
          is_active: boolean
          theme_config: Json | null
          seo_metadata: Json | null
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
          tenant_slug: string
          name: string
          tagline?: string | null
          description?: string | null
          genre?: string | null
          formed_year?: number | null
          location?: string | null
          website?: string | null
          booking_email?: string | null
          management_email?: string | null
          press_kit_url?: string | null
          logo_url?: string | null
          banner_image_url?: string | null
          background_video_url?: string | null
          spotify_artist_id?: string | null
          apple_music_artist_id?: string | null
          is_active?: boolean
          theme_config?: Json | null
          seo_metadata?: Json | null
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          tenant_slug?: string
          name?: string
          tagline?: string | null
          description?: string | null
          genre?: string | null
          formed_year?: number | null
          location?: string | null
          website?: string | null
          booking_email?: string | null
          management_email?: string | null
          press_kit_url?: string | null
          logo_url?: string | null
          banner_image_url?: string | null
          background_video_url?: string | null
          spotify_artist_id?: string | null
          apple_music_artist_id?: string | null
          is_active?: boolean
          theme_config?: Json | null
          seo_metadata?: Json | null
        }
        Relationships: []
      }

      // Band members
      band_members: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          band_id: string
          name: string
          stage_name: string | null
          role: string
          style: string | null
          biography: string | null
          image_url: string | null
          social_links: Json | null
          instruments: string[] | null
          join_date: string | null
          is_current_member: boolean
          display_order: number | null
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
          band_id: string
          name: string
          stage_name?: string | null
          role: string
          style?: string | null
          biography?: string | null
          image_url?: string | null
          social_links?: Json | null
          instruments?: string[] | null
          join_date?: string | null
          is_current_member?: boolean
          display_order?: number | null
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          band_id?: string
          name?: string
          stage_name?: string | null
          role?: string
          style?: string | null
          biography?: string | null
          image_url?: string | null
          social_links?: Json | null
          instruments?: string[] | null
          join_date?: string | null
          is_current_member?: boolean
          display_order?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "band_members_band_id_fkey"
            columns: ["band_id"]
            isOneToOne: false
            referencedRelation: "bands"
            referencedColumns: ["id"]
          }
        ]
      }

      // Albums/Discography
      albums: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          band_id: string
          title: string
          description: string | null
          release_date: string
          album_type: 'album' | 'ep' | 'single' | 'compilation' | 'live'
          genre: string | null
          record_label: string | null
          producer: string | null
          track_count: number | null
          duration_minutes: number | null
          album_art_url: string | null
          high_res_art_url: string | null
          streaming_links: Json | null
          purchase_links: Json | null
          credits: Json | null
          is_featured: boolean
          display_order: number | null
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
          band_id: string
          title: string
          description?: string | null
          release_date: string
          album_type?: 'album' | 'ep' | 'single' | 'compilation' | 'live'
          genre?: string | null
          record_label?: string | null
          producer?: string | null
          track_count?: number | null
          duration_minutes?: number | null
          album_art_url?: string | null
          high_res_art_url?: string | null
          streaming_links?: Json | null
          purchase_links?: Json | null
          credits?: Json | null
          is_featured?: boolean
          display_order?: number | null
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          band_id?: string
          title?: string
          description?: string | null
          release_date?: string
          album_type?: 'album' | 'ep' | 'single' | 'compilation' | 'live'
          genre?: string | null
          record_label?: string | null
          producer?: string | null
          track_count?: number | null
          duration_minutes?: number | null
          album_art_url?: string | null
          high_res_art_url?: string | null
          streaming_links?: Json | null
          purchase_links?: Json | null
          credits?: Json | null
          is_featured?: boolean
          display_order?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "albums_band_id_fkey"
            columns: ["band_id"]
            isOneToOne: false
            referencedRelation: "bands"
            referencedColumns: ["id"]
          }
        ]
      }

      // Individual tracks
      tracks: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          album_id: string
          title: string
          track_number: number
          duration_seconds: number | null
          lyrics: string | null
          audio_preview_url: string | null
          spotify_track_id: string | null
          apple_music_track_id: string | null
          youtube_video_id: string | null
          is_single: boolean
          explicit_content: boolean
          credits: Json | null
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
          album_id: string
          title: string
          track_number: number
          duration_seconds?: number | null
          lyrics?: string | null
          audio_preview_url?: string | null
          spotify_track_id?: string | null
          apple_music_track_id?: string | null
          youtube_video_id?: string | null
          is_single?: boolean
          explicit_content?: boolean
          credits?: Json | null
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          album_id?: string
          title?: string
          track_number?: number
          duration_seconds?: number | null
          lyrics?: string | null
          audio_preview_url?: string | null
          spotify_track_id?: string | null
          apple_music_track_id?: string | null
          youtube_video_id?: string | null
          is_single?: boolean
          explicit_content?: boolean
          credits?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "tracks_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: false
            referencedRelation: "albums"
            referencedColumns: ["id"]
          }
        ]
      }

      // Tour dates and events
      tour_dates: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          band_id: string
          title: string
          venue: string
          city: string
          country: string
          state_province: string | null
          date: string
          doors_open: string | null
          show_start: string | null
          ticket_price_min: number | null
          ticket_price_max: number | null
          ticket_url: string | null
          venue_website: string | null
          venue_capacity: number | null
          event_type: 'concert' | 'festival' | 'private' | 'virtual'
          status: 'scheduled' | 'sold_out' | 'cancelled' | 'postponed' | 'completed'
          special_guests: string[] | null
          age_restriction: string | null
          description: string | null
          image_url: string | null
          setlist: Json | null
          is_featured: boolean
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
          band_id: string
          title: string
          venue: string
          city: string
          country: string
          state_province?: string | null
          date: string
          doors_open?: string | null
          show_start?: string | null
          ticket_price_min?: number | null
          ticket_price_max?: number | null
          ticket_url?: string | null
          venue_website?: string | null
          venue_capacity?: number | null
          event_type?: 'concert' | 'festival' | 'private' | 'virtual'
          status?: 'scheduled' | 'sold_out' | 'cancelled' | 'postponed' | 'completed'
          special_guests?: string[] | null
          age_restriction?: string | null
          description?: string | null
          image_url?: string | null
          setlist?: Json | null
          is_featured?: boolean
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          band_id?: string
          title?: string
          venue?: string
          city?: string
          country?: string
          state_province?: string | null
          date?: string
          doors_open?: string | null
          show_start?: string | null
          ticket_price_min?: number | null
          ticket_price_max?: number | null
          ticket_url?: string | null
          venue_website?: string | null
          venue_capacity?: number | null
          event_type?: 'concert' | 'festival' | 'private' | 'virtual'
          status?: 'scheduled' | 'sold_out' | 'cancelled' | 'postponed' | 'completed'
          special_guests?: string[] | null
          age_restriction?: string | null
          description?: string | null
          image_url?: string | null
          setlist?: Json | null
          is_featured?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "tour_dates_band_id_fkey"
            columns: ["band_id"]
            isOneToOne: false
            referencedRelation: "bands"
            referencedColumns: ["id"]
          }
        ]
      }

      // Social media platforms
      social_media: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          band_id: string
          platform: string
          username: string | null
          profile_url: string
          follower_count: number | null
          is_verified: boolean
          is_primary: boolean
          display_order: number | null
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
          band_id: string
          platform: string
          username?: string | null
          profile_url: string
          follower_count?: number | null
          is_verified?: boolean
          is_primary?: boolean
          display_order?: number | null
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          band_id?: string
          platform?: string
          username?: string | null
          profile_url?: string
          follower_count?: number | null
          is_verified?: boolean
          is_primary?: boolean
          display_order?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "social_media_band_id_fkey"
            columns: ["band_id"]
            isOneToOne: false
            referencedRelation: "bands"
            referencedColumns: ["id"]
          }
        ]
      }

      // Media gallery (photos, videos, etc.)
      media_gallery: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          band_id: string
          title: string
          description: string | null
          media_type: 'image' | 'video' | 'audio'
          file_url: string
          thumbnail_url: string | null
          file_size: number | null
          dimensions: Json | null
          duration_seconds: number | null
          alt_text: string | null
          category: string | null
          tags: string[] | null
          photographer_credit: string | null
          taken_date: string | null
          location: string | null
          is_featured: boolean
          display_order: number | null
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
          band_id: string
          title: string
          description?: string | null
          media_type: 'image' | 'video' | 'audio'
          file_url: string
          thumbnail_url?: string | null
          file_size?: number | null
          dimensions?: Json | null
          duration_seconds?: number | null
          alt_text?: string | null
          category?: string | null
          tags?: string[] | null
          photographer_credit?: string | null
          taken_date?: string | null
          location?: string | null
          is_featured?: boolean
          display_order?: number | null
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          band_id?: string
          title?: string
          description?: string | null
          media_type?: 'image' | 'video' | 'audio'
          file_url?: string
          thumbnail_url?: string | null
          file_size?: number | null
          dimensions?: Json | null
          duration_seconds?: number | null
          alt_text?: string | null
          category?: string | null
          tags?: string[] | null
          photographer_credit?: string | null
          taken_date?: string | null
          location?: string | null
          is_featured?: boolean
          display_order?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "media_gallery_band_id_fkey"
            columns: ["band_id"]
            isOneToOne: false
            referencedRelation: "bands"
            referencedColumns: ["id"]
          }
        ]
      }

      // News and blog posts
      news_posts: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          band_id: string
          title: string
          slug: string
          excerpt: string | null
          content: string
          featured_image_url: string | null
          author: string | null
          published_at: string | null
          status: 'draft' | 'published' | 'archived'
          tags: string[] | null
          seo_title: string | null
          seo_description: string | null
          is_featured: boolean
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
          band_id: string
          title: string
          slug: string
          excerpt?: string | null
          content: string
          featured_image_url?: string | null
          author?: string | null
          published_at?: string | null
          status?: 'draft' | 'published' | 'archived'
          tags?: string[] | null
          seo_title?: string | null
          seo_description?: string | null
          is_featured?: boolean
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          band_id?: string
          title?: string
          slug?: string
          excerpt?: string | null
          content?: string
          featured_image_url?: string | null
          author?: string | null
          published_at?: string | null
          status?: 'draft' | 'published' | 'archived'
          tags?: string[] | null
          seo_title?: string | null
          seo_description?: string | null
          is_featured?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "news_posts_band_id_fkey"
            columns: ["band_id"]
            isOneToOne: false
            referencedRelation: "bands"
            referencedColumns: ["id"]
          }
        ]
      }

      // Email subscribers/mailing list
      email_subscribers: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          band_id: string
          email: string
          first_name: string | null
          last_name: string | null
          status: 'active' | 'unsubscribed' | 'bounced'
          subscription_source: string | null
          interests: string[] | null
          location: string | null
          subscribed_at: string
          unsubscribed_at: string | null
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
          band_id: string
          email: string
          first_name?: string | null
          last_name?: string | null
          status?: 'active' | 'unsubscribed' | 'bounced'
          subscription_source?: string | null
          interests?: string[] | null
          location?: string | null
          subscribed_at?: string
          unsubscribed_at?: string | null
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          band_id?: string
          email?: string
          first_name?: string | null
          last_name?: string | null
          status?: 'active' | 'unsubscribed' | 'bounced'
          subscription_source?: string | null
          interests?: string[] | null
          location?: string | null
          subscribed_at?: string
          unsubscribed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_subscribers_band_id_fkey"
            columns: ["band_id"]
            isOneToOne: false
            referencedRelation: "bands"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

// Convenience types for working with the data
export type Band = Database['public']['Tables']['bands']['Row']
export type BandInsert = Database['public']['Tables']['bands']['Insert']
export type BandUpdate = Database['public']['Tables']['bands']['Update']

export type BandMember = Database['public']['Tables']['band_members']['Row']
export type BandMemberInsert = Database['public']['Tables']['band_members']['Insert']
export type BandMemberUpdate = Database['public']['Tables']['band_members']['Update']

export type Album = Database['public']['Tables']['albums']['Row']
export type AlbumInsert = Database['public']['Tables']['albums']['Insert']
export type AlbumUpdate = Database['public']['Tables']['albums']['Update']

export type Track = Database['public']['Tables']['tracks']['Row']
export type TrackInsert = Database['public']['Tables']['tracks']['Insert']
export type TrackUpdate = Database['public']['Tables']['tracks']['Update']

export type TourDate = Database['public']['Tables']['tour_dates']['Row']
export type TourDateInsert = Database['public']['Tables']['tour_dates']['Insert']
export type TourDateUpdate = Database['public']['Tables']['tour_dates']['Update']

export type SocialMedia = Database['public']['Tables']['social_media']['Row']
export type SocialMediaInsert = Database['public']['Tables']['social_media']['Insert']
export type SocialMediaUpdate = Database['public']['Tables']['social_media']['Update']

export type MediaGallery = Database['public']['Tables']['media_gallery']['Row']
export type MediaGalleryInsert = Database['public']['Tables']['media_gallery']['Insert']
export type MediaGalleryUpdate = Database['public']['Tables']['media_gallery']['Update']

export type NewsPost = Database['public']['Tables']['news_posts']['Row']
export type NewsPostInsert = Database['public']['Tables']['news_posts']['Insert']
export type NewsPostUpdate = Database['public']['Tables']['news_posts']['Update']

export type EmailSubscriber = Database['public']['Tables']['email_subscribers']['Row']
export type EmailSubscriberInsert = Database['public']['Tables']['email_subscribers']['Insert']
export type EmailSubscriberUpdate = Database['public']['Tables']['email_subscribers']['Update']

// Complex relationship types
export type BandWithMembers = Band & {
  band_members: BandMember[]
}

export type BandWithAlbums = Band & {
  albums: Album[]
}

export type AlbumWithTracks = Album & {
  tracks: Track[]
}

export type BandComplete = Band & {
  band_members: BandMember[]
  albums: (Album & { tracks: Track[] })[]
  tour_dates: TourDate[]
  social_media: SocialMedia[]
  media_gallery: MediaGallery[]
  news_posts: NewsPost[]
}