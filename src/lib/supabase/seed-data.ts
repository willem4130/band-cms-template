/**
 * Supabase Data Seeding Script
 * Migrates existing mock data to Supabase database
 * Includes Future Nostalgia band data with new artwork assets
 */

import { createAdminClient } from './client'
import type {
  BandInsert,
  BandMemberInsert,
  AlbumInsert,
  TrackInsert,
  TourDateInsert,
  SocialMediaInsert,
  MediaGalleryInsert
} from './database.types'

// Future Nostalgia band data with new assets
const futureNostalgiaBandData: BandInsert = {
  tenant_slug: 'future-nostalgia',
  name: 'Future Nostalgia',
  tagline: 'A tribute to the golden age of electronic music',
  description: 'Future Nostalgia brings the iconic sounds of 80s and 90s electronic music to modern audiences with spectacular live performances featuring state-of-the-art visuals and authentic analog synthesizers.',
  genre: 'Electronic',
  formed_year: 2020,
  location: 'Los Angeles, CA',
  website: 'https://futurenostalgia.band',
  booking_email: 'booking@futurenostalgia.band',
  management_email: 'management@futurenostalgia.band',
  logo_url: '/assets/images/future-nostalgia/logo-1.png',
  banner_image_url: '/assets/images/future-nostalgia/neon-letters.png',
  background_video_url: '/assets/videos/future-nostalgia/logo-animation-1.mp4',
  is_active: true,
  theme_config: {
    primaryColor: '#00ffff',
    secondaryColor: '#ff00ff',
    accentColor: '#ffff00',
    theme: 'neon',
    animations: {
      heroVideo: '/assets/videos/future-nostalgia/neon-letters.mp4',
      logoAnimations: [
        '/assets/videos/future-nostalgia/logo-animation-1.mp4',
        '/assets/videos/future-nostalgia/logo-animation-2.mp4'
      ]
    }
  },
  seo_metadata: {
    title: 'Future Nostalgia - Electronic Music Tribute Band',
    description: 'Experience the golden age of electronic music with Future Nostalgia. Spectacular live performances featuring 80s and 90s electronic classics.',
    keywords: ['electronic music', 'tribute band', '80s music', '90s music', 'synthesizer', 'live performance'],
    og_image: '/assets/images/future-nostalgia/logo-2.png'
  }
}

const futureNostalgiaBandMembers: Omit<BandMemberInsert, 'band_id'>[] = [
  {
    name: 'Alex Chen',
    stage_name: 'Neon Alex',
    role: 'Lead Synthesizer & Vocals',
    style: 'Master of analog synthesizers with a passion for authentic 80s sounds',
    biography: 'Alex has been crafting electronic soundscapes for over 15 years, specializing in vintage Moog and Roland synthesizers.',
    image_url: '/assets/images/members/alex-chen.jpg',
    instruments: ['Moog Synthesizer', 'Roland Jupiter-8', 'Vocals'],
    join_date: '2020-01-15',
    is_current_member: true,
    display_order: 1,
    social_links: {
      instagram: '@neon_alex_synth',
      soundcloud: 'neonalexofficial'
    }
  },
  {
    name: 'Maria Rodriguez',
    stage_name: 'Cyber Maria',
    role: 'Drum Machine & Percussion',
    style: 'Electronic percussion specialist with a flair for dramatic rhythms',
    biography: 'Maria brings the thunderous beats of classic drum machines to life with modern precision and vintage soul.',
    image_url: '/assets/images/members/maria-rodriguez.jpg',
    instruments: ['Roland TR-808', 'TR-909', 'Electronic Percussion'],
    join_date: '2020-02-01',
    is_current_member: true,
    display_order: 2,
    social_links: {
      instagram: '@cyber_maria_beats',
      youtube: 'CyberMariaOfficial'
    }
  },
  {
    name: 'David Kim',
    stage_name: 'Retro Dave',
    role: 'Basslines & Sound Design',
    style: 'Deep bass specialist creating the foundation of electronic grooves',
    biography: 'David\'s bass work defines the Future Nostalgia sound, combining classic analog warmth with modern production techniques.',
    image_url: '/assets/images/members/david-kim.jpg',
    instruments: ['Moog Bass', 'Sequential Circuits', 'Bass Synthesizer'],
    join_date: '2020-03-10',
    is_current_member: true,
    display_order: 3,
    social_links: {
      instagram: '@retro_dave_bass',
      spotify: 'RetroDaveOfficial'
    }
  },
  {
    name: 'Sophie Turner',
    stage_name: 'Laser Sophie',
    role: 'Visual Effects & Live Visuals',
    style: 'Creating immersive visual experiences that transport audiences to the neon-soaked 80s',
    biography: 'Sophie designs and operates all live visual effects, from laser shows to LED installations, making each performance a multi-sensory journey.',
    image_url: '/assets/images/members/sophie-turner.jpg',
    instruments: ['Laser Systems', 'LED Controllers', 'Visual Mixing'],
    join_date: '2020-04-20',
    is_current_member: true,
    display_order: 4,
    social_links: {
      instagram: '@laser_sophie_vfx',
      vimeo: 'LaserSophieVisuals'
    }
  }
]

const futureNostalgiaAlbums: Omit<AlbumInsert, 'band_id'>[] = [
  {
    title: 'Neon Dreams',
    description: 'Our debut album capturing the essence of 80s electronic music with modern production values.',
    release_date: '2021-06-15',
    album_type: 'album',
    genre: 'Electronic',
    record_label: 'Synthwave Records',
    producer: 'Future Nostalgia & Mark Stevens',
    track_count: 10,
    duration_minutes: 48,
    album_art_url: '/assets/images/albums/neon-dreams-cover.jpg',
    high_res_art_url: '/assets/images/albums/neon-dreams-cover-hd.jpg',
    streaming_links: {
      spotify: 'https://open.spotify.com/album/neon-dreams',
      apple_music: 'https://music.apple.com/album/neon-dreams',
      youtube_music: 'https://music.youtube.com/playlist?list=neon-dreams',
      bandcamp: 'https://futurenostalgia.bandcamp.com/album/neon-dreams'
    },
    purchase_links: {
      bandcamp: 'https://futurenostalgia.bandcamp.com/album/neon-dreams',
      vinyl: 'https://shop.futurenostalgia.band/vinyl/neon-dreams'
    },
    is_featured: true,
    display_order: 1
  },
  {
    title: 'Cyber Nights',
    description: 'An EP exploring darker, more atmospheric electronic territories.',
    release_date: '2022-03-22',
    album_type: 'ep',
    genre: 'Dark Electronic',
    record_label: 'Synthwave Records',
    producer: 'Future Nostalgia',
    track_count: 6,
    duration_minutes: 28,
    album_art_url: '/assets/images/albums/cyber-nights-cover.jpg',
    streaming_links: {
      spotify: 'https://open.spotify.com/album/cyber-nights',
      apple_music: 'https://music.apple.com/album/cyber-nights'
    },
    is_featured: false,
    display_order: 2
  },
  {
    title: 'Electric Paradise',
    description: 'Our latest masterpiece, blending classic synthwave with contemporary electronic elements.',
    release_date: '2023-09-08',
    album_type: 'album',
    genre: 'Synthwave',
    record_label: 'Synthwave Records',
    producer: 'Future Nostalgia & Sarah Mitchell',
    track_count: 12,
    duration_minutes: 54,
    album_art_url: '/assets/images/albums/electric-paradise-cover.jpg',
    high_res_art_url: '/assets/images/albums/electric-paradise-cover-hd.jpg',
    streaming_links: {
      spotify: 'https://open.spotify.com/album/electric-paradise',
      apple_music: 'https://music.apple.com/album/electric-paradise',
      youtube_music: 'https://music.youtube.com/playlist?list=electric-paradise'
    },
    is_featured: true,
    display_order: 3
  }
]

const futureNostalgiaTourDates: Omit<TourDateInsert, 'band_id'>[] = [
  {
    title: 'Electric Paradise Tour - LA',
    venue: 'The Greek Theatre',
    city: 'Los Angeles',
    country: 'USA',
    state_province: 'California',
    date: '2024-03-15',
    doors_open: '19:00',
    show_start: '20:30',
    ticket_price_min: 45.00,
    ticket_price_max: 120.00,
    ticket_url: 'https://tickets.futurenostalgia.band/la-greek',
    venue_website: 'https://greektheatrela.com',
    venue_capacity: 5870,
    event_type: 'concert',
    status: 'scheduled',
    special_guests: ['Neon Pulse', 'Retro Wave Collective'],
    age_restriction: '18+',
    description: 'Join us for an unforgettable night of electronic music under the stars at the iconic Greek Theatre.',
    is_featured: true
  },
  {
    title: 'Electric Paradise Tour - SF',
    venue: 'The Fillmore',
    city: 'San Francisco',
    country: 'USA',
    state_province: 'California',
    date: '2024-03-18',
    doors_open: '19:30',
    show_start: '21:00',
    ticket_price_min: 55.00,
    ticket_price_max: 95.00,
    ticket_url: 'https://tickets.futurenostalgia.band/sf-fillmore',
    venue_website: 'https://thefillmore.com',
    venue_capacity: 1315,
    event_type: 'concert',
    status: 'sold_out',
    special_guests: ['Digital Dreams'],
    age_restriction: 'All Ages',
    description: 'Sold out show at the legendary Fillmore - experience Future Nostalgia in an intimate setting.',
    is_featured: false
  },
  {
    title: 'Synthwave Festival 2024',
    venue: 'Coachella Valley Music and Arts Festival',
    city: 'Indio',
    country: 'USA',
    state_province: 'California',
    date: '2024-04-12',
    doors_open: '14:00',
    show_start: '18:45',
    ticket_price_min: 429.00,
    ticket_price_max: 1119.00,
    ticket_url: 'https://coachella.com',
    venue_website: 'https://coachella.com',
    venue_capacity: 125000,
    event_type: 'festival',
    status: 'scheduled',
    age_restriction: 'All Ages',
    description: 'Future Nostalgia takes the main stage at Coachella for our biggest performance yet.',
    is_featured: true
  }
]

const futureNostalgiaSocialMedia: Omit<SocialMediaInsert, 'band_id'>[] = [
  {
    platform: 'Instagram',
    username: '@futurenostalgiaband',
    profile_url: 'https://instagram.com/futurenostalgiaband',
    follower_count: 45200,
    is_verified: true,
    is_primary: true,
    display_order: 1
  },
  {
    platform: 'YouTube',
    username: 'FutureNostalgiaOfficial',
    profile_url: 'https://youtube.com/@futurenostalgiaofficial',
    follower_count: 28500,
    is_verified: true,
    is_primary: true,
    display_order: 2
  },
  {
    platform: 'TikTok',
    username: '@futurenostalgia_band',
    profile_url: 'https://tiktok.com/@futurenostalgia_band',
    follower_count: 67800,
    is_verified: false,
    is_primary: true,
    display_order: 3
  },
  {
    platform: 'Spotify',
    username: 'Future Nostalgia',
    profile_url: 'https://open.spotify.com/artist/futurenostalgia',
    follower_count: 125400,
    is_verified: true,
    is_primary: true,
    display_order: 4
  }
]

const futureNostalgiaMediaGallery: Omit<MediaGalleryInsert, 'band_id'>[] = [
  {
    title: 'Future Nostalgia Logo Animation',
    description: 'Main logo animation featuring neon effects and retro styling',
    media_type: 'video',
    file_url: '/assets/videos/future-nostalgia/logo-animation-1.mp4',
    thumbnail_url: '/assets/images/future-nostalgia/logo-1.png',
    category: 'branding',
    tags: ['logo', 'animation', 'neon', 'branding'],
    is_featured: true,
    display_order: 1
  },
  {
    title: 'Neon Letters Display',
    description: 'Large neon letters spelling out FUTURE NOSTALGIA with vibrant colors',
    media_type: 'video',
    file_url: '/assets/videos/future-nostalgia/neon-letters.mp4',
    thumbnail_url: '/assets/images/future-nostalgia/neon-letters.png',
    category: 'branding',
    tags: ['neon', 'letters', 'display', 'vibrant'],
    is_featured: true,
    display_order: 2
  },
  {
    title: 'Logo Design Variant 1',
    description: 'Primary logo design for Future Nostalgia tribute band',
    media_type: 'image',
    file_url: '/assets/images/future-nostalgia/logo-1.png',
    category: 'branding',
    tags: ['logo', 'design', 'branding', 'identity'],
    alt_text: 'Future Nostalgia band logo with retro electronic styling',
    is_featured: true,
    display_order: 3
  },
  {
    title: 'Logo Design Variant 2',
    description: 'Alternative logo design with different styling approach',
    media_type: 'image',
    file_url: '/assets/images/future-nostalgia/logo-2.png',
    category: 'branding',
    tags: ['logo', 'design', 'alternative', 'branding'],
    alt_text: 'Future Nostalgia alternative logo design',
    is_featured: false,
    display_order: 4
  }
]

/**
 * Seed the database with Future Nostalgia band data
 */
export async function seedFutureNostalgiaData() {
  try {
    console.log('🌱 Starting database seeding for Future Nostalgia...')
    
    const supabase = createAdminClient()

    // 1. Insert band
    console.log('📝 Inserting band data...')
    const { data: band, error: bandError } = await supabase
      .from('bands')
      .insert(futureNostalgiaBandData)
      .select()
      .single()

    if (bandError) {
      console.error('❌ Error inserting band:', bandError)
      console.error('Band error details:', JSON.stringify(bandError, null, 2))
      return { success: false, error: `Band insertion failed: ${bandError.message || JSON.stringify(bandError)}` }
    }

    console.log('✅ Band inserted successfully:', band.name)
    const bandId = band.id

    // 2. Insert band members
    console.log('👥 Inserting band members...')
    const membersWithBandId = futureNostalgiaBandMembers.map(member => ({
      ...member,
      band_id: bandId
    }))

    const { data: members, error: membersError } = await supabase
      .from('band_members')
      .insert(membersWithBandId)
      .select()

    if (membersError) {
      console.error('❌ Error inserting band members:', membersError)
      console.error('Members error details:', JSON.stringify(membersError, null, 2))
      return { success: false, error: `Band members insertion failed: ${membersError.message || JSON.stringify(membersError)}` }
    }

    console.log('✅ Band members inserted:', members?.length)

    // 3. Insert albums
    console.log('💿 Inserting albums...')
    const albumsWithBandId = futureNostalgiaAlbums.map(album => ({
      ...album,
      band_id: bandId
    }))

    const { data: albums, error: albumsError } = await supabase
      .from('albums')
      .insert(albumsWithBandId)
      .select()

    if (albumsError) {
      console.error('❌ Error inserting albums:', albumsError)
      console.error('Albums error details:', JSON.stringify(albumsError, null, 2))
      return { success: false, error: `Albums insertion failed: ${albumsError.message || JSON.stringify(albumsError)}` }
    }

    console.log('✅ Albums inserted:', albums?.length)

    // 4. Insert tour dates
    console.log('🎫 Inserting tour dates...')
    const tourDatesWithBandId = futureNostalgiaTourDates.map(tourDate => ({
      ...tourDate,
      band_id: bandId
    }))

    const { data: tourDates, error: tourDatesError } = await supabase
      .from('tour_dates')
      .insert(tourDatesWithBandId)
      .select()

    if (tourDatesError) {
      console.error('❌ Error inserting tour dates:', tourDatesError)
      console.error('Tour dates error details:', JSON.stringify(tourDatesError, null, 2))
      return { success: false, error: `Tour dates insertion failed: ${tourDatesError.message || JSON.stringify(tourDatesError)}` }
    }

    console.log('✅ Tour dates inserted:', tourDates?.length)

    // 5. Insert social media
    console.log('📱 Inserting social media links...')
    const socialMediaWithBandId = futureNostalgiaSocialMedia.map(social => ({
      ...social,
      band_id: bandId
    }))

    const { data: socialMedia, error: socialMediaError } = await supabase
      .from('social_media')
      .insert(socialMediaWithBandId)
      .select()

    if (socialMediaError) {
      console.error('❌ Error inserting social media:', socialMediaError)
      console.error('Social media error details:', JSON.stringify(socialMediaError, null, 2))
      return { success: false, error: `Social media insertion failed: ${socialMediaError.message || JSON.stringify(socialMediaError)}` }
    }

    console.log('✅ Social media links inserted:', socialMedia?.length)

    // 6. Insert media gallery
    console.log('🖼️ Inserting media gallery...')
    const mediaGalleryWithBandId = futureNostalgiaMediaGallery.map(media => ({
      ...media,
      band_id: bandId
    }))

    const { data: mediaGallery, error: mediaGalleryError } = await supabase
      .from('media_gallery')
      .insert(mediaGalleryWithBandId)
      .select()

    if (mediaGalleryError) {
      console.error('❌ Error inserting media gallery:', mediaGalleryError)
      console.error('Media gallery error details:', JSON.stringify(mediaGalleryError, null, 2))
      return { success: false, error: `Media gallery insertion failed: ${mediaGalleryError.message || JSON.stringify(mediaGalleryError)}` }
    }

    console.log('✅ Media gallery inserted:', mediaGallery?.length)

    console.log('🎉 Database seeding completed successfully!')
    return { 
      success: true, 
      data: {
        band,
        members,
        albums,
        tourDates,
        socialMedia,
        mediaGallery
      }
    }

  } catch (error) {
    console.error('💥 Unexpected error during seeding:', error)
    
    // Detailed error logging
    if (error instanceof Error) {
      console.error('Error name:', error.name)
      console.error('Error message:', error.message)
      console.error('Error stack:', error.stack)
      return { success: false, error: error.message }
    }
    
    // Handle non-Error objects
    console.error('Non-Error object thrown:', JSON.stringify(error, null, 2))
    return { success: false, error: `Unexpected error: ${JSON.stringify(error)}` }
  }
}

/**
 * Clear all data for a specific tenant (useful for development)
 */
export async function clearTenantData(tenantSlug: string) {
  try {
    console.log(`🧹 Clearing data for tenant: ${tenantSlug}`)
    
    const supabase = createAdminClient()

    // Get band ID first
    const { data: band } = await supabase
      .from('bands')
      .select('id')
      .eq('tenant_slug', tenantSlug)
      .single()

    if (!band) {
      console.log('ℹ️ No band found with that tenant slug')
      return { success: true }
    }

    // Delete in reverse order due to foreign key constraints
    // Note: tracks are related to albums, not directly to bands
    
    // First, delete tracks (related through albums)
    const { data: albums } = await supabase
      .from('albums')
      .select('id')
      .eq('band_id', band.id)
    
    if (albums && albums.length > 0) {
      for (const album of albums) {
        const { error: tracksError } = await supabase
          .from('tracks')
          .delete()
          .eq('album_id', album.id)
        
        if (tracksError && tracksError.code !== 'PGRST116') {
          console.error('❌ Error clearing tracks:', tracksError)
          return { success: false, error: `Failed to clear tracks: ${tracksError.message || JSON.stringify(tracksError)}` }
        }
      }
    }

    // Then delete other tables in reverse order
    const tables = [
      'email_subscribers',
      'news_posts', 
      'media_gallery',
      'social_media',
      'tour_dates',
      'albums',
      'band_members',
      'bands'
    ]

    for (const table of tables) {
      const { error } = await supabase
        .from(table as any)
        .delete()
        .eq(table === 'bands' ? 'tenant_slug' : 'band_id', table === 'bands' ? tenantSlug : band.id)

      if (error && error.code !== 'PGRST116') { // Ignore "no rows deleted" error
        console.error(`❌ Error clearing ${table}:`, error)
        console.error(`Clear error details for ${table}:`, JSON.stringify(error, null, 2))
        return { success: false, error: `Failed to clear ${table}: ${error.message || JSON.stringify(error)}` }
      }
    }

    console.log('✅ Tenant data cleared successfully')
    return { success: true }

  } catch (error) {
    console.error('💥 Error clearing tenant data:', error)
    
    // Detailed error logging
    if (error instanceof Error) {
      console.error('Clear error name:', error.name)
      console.error('Clear error message:', error.message)
      console.error('Clear error stack:', error.stack)
      return { success: false, error: error.message }
    }
    
    // Handle non-Error objects
    console.error('Non-Error object thrown during clear:', JSON.stringify(error, null, 2))
    return { success: false, error: `Unexpected error during clear: ${JSON.stringify(error)}` }
  }
}