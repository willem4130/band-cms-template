-- ============================================================================
-- Music Industry Database Schema for Supabase
-- Initial migration: Creates all tables, indexes, and Row Level Security (RLS)
-- ============================================================================

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ============================================================================
-- BANDS TABLE (Main entity)
-- ============================================================================

CREATE TABLE bands (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Core band information
    tenant_slug VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(200) NOT NULL,
    tagline TEXT,
    description TEXT,
    genre VARCHAR(100),
    formed_year INTEGER,
    location VARCHAR(200),
    
    -- Contact information
    website VARCHAR(500),
    booking_email VARCHAR(255),
    management_email VARCHAR(255),
    press_kit_url VARCHAR(500),
    
    -- Media assets
    logo_url VARCHAR(500),
    banner_image_url VARCHAR(500),
    background_video_url VARCHAR(500),
    
    -- Streaming platform IDs
    spotify_artist_id VARCHAR(100),
    apple_music_artist_id VARCHAR(100),
    
    -- Status and configuration
    is_active BOOLEAN DEFAULT true,
    theme_config JSONB,
    seo_metadata JSONB,
    
    -- Constraints
    CONSTRAINT bands_tenant_slug_check CHECK (tenant_slug ~ '^[a-z0-9\-]+$'),
    CONSTRAINT bands_formed_year_check CHECK (formed_year >= 1900 AND formed_year <= EXTRACT(YEAR FROM NOW()) + 1)
);

-- ============================================================================
-- BAND MEMBERS TABLE
-- ============================================================================

CREATE TABLE band_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    band_id UUID NOT NULL REFERENCES bands(id) ON DELETE CASCADE,
    
    -- Member information
    name VARCHAR(200) NOT NULL,
    stage_name VARCHAR(200),
    role VARCHAR(100) NOT NULL,
    style TEXT,
    biography TEXT,
    image_url VARCHAR(500),
    social_links JSONB,
    instruments TEXT[],
    
    -- Membership details
    join_date DATE,
    is_current_member BOOLEAN DEFAULT true,
    display_order INTEGER,
    
    -- Indexes will be created below
    UNIQUE(band_id, display_order)
);

-- ============================================================================
-- ALBUMS TABLE
-- ============================================================================

CREATE TYPE album_type AS ENUM ('album', 'ep', 'single', 'compilation', 'live');

CREATE TABLE albums (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    band_id UUID NOT NULL REFERENCES bands(id) ON DELETE CASCADE,
    
    -- Album information
    title VARCHAR(300) NOT NULL,
    description TEXT,
    release_date DATE NOT NULL,
    album_type album_type DEFAULT 'album',
    genre VARCHAR(100),
    record_label VARCHAR(200),
    producer VARCHAR(200),
    
    -- Technical details
    track_count INTEGER,
    duration_minutes INTEGER,
    
    -- Media assets
    album_art_url VARCHAR(500),
    high_res_art_url VARCHAR(500),
    
    -- Distribution links
    streaming_links JSONB,
    purchase_links JSONB,
    credits JSONB,
    
    -- Display options
    is_featured BOOLEAN DEFAULT false,
    display_order INTEGER,
    
    -- Constraints
    CONSTRAINT albums_track_count_check CHECK (track_count >= 1),
    CONSTRAINT albums_duration_check CHECK (duration_minutes >= 1)
);

-- ============================================================================
-- TRACKS TABLE
-- ============================================================================

CREATE TABLE tracks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    album_id UUID NOT NULL REFERENCES albums(id) ON DELETE CASCADE,
    
    -- Track information
    title VARCHAR(300) NOT NULL,
    track_number INTEGER NOT NULL,
    duration_seconds INTEGER,
    lyrics TEXT,
    
    -- Media links
    audio_preview_url VARCHAR(500),
    spotify_track_id VARCHAR(100),
    apple_music_track_id VARCHAR(100),
    youtube_video_id VARCHAR(100),
    
    -- Metadata
    is_single BOOLEAN DEFAULT false,
    explicit_content BOOLEAN DEFAULT false,
    credits JSONB,
    
    -- Constraints
    UNIQUE(album_id, track_number),
    CONSTRAINT tracks_track_number_check CHECK (track_number >= 1),
    CONSTRAINT tracks_duration_check CHECK (duration_seconds >= 1)
);

-- ============================================================================
-- TOUR DATES TABLE
-- ============================================================================

CREATE TYPE event_type AS ENUM ('concert', 'festival', 'private', 'virtual');
CREATE TYPE event_status AS ENUM ('scheduled', 'sold_out', 'cancelled', 'postponed', 'completed');

CREATE TABLE tour_dates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    band_id UUID NOT NULL REFERENCES bands(id) ON DELETE CASCADE,
    
    -- Event information
    title VARCHAR(300) NOT NULL,
    venue VARCHAR(300) NOT NULL,
    city VARCHAR(100) NOT NULL,
    country VARCHAR(100) NOT NULL,
    state_province VARCHAR(100),
    
    -- Date and time
    date DATE NOT NULL,
    doors_open TIME,
    show_start TIME,
    
    -- Ticketing
    ticket_price_min DECIMAL(10,2),
    ticket_price_max DECIMAL(10,2),
    ticket_url VARCHAR(500),
    
    -- Venue details
    venue_website VARCHAR(500),
    venue_capacity INTEGER,
    
    -- Event details
    event_type event_type DEFAULT 'concert',
    status event_status DEFAULT 'scheduled',
    special_guests TEXT[],
    age_restriction VARCHAR(50),
    description TEXT,
    image_url VARCHAR(500),
    setlist JSONB,
    
    -- Display options
    is_featured BOOLEAN DEFAULT false,
    
    -- Constraints
    CONSTRAINT tour_dates_price_check CHECK (ticket_price_min >= 0 AND ticket_price_max >= ticket_price_min),
    CONSTRAINT tour_dates_capacity_check CHECK (venue_capacity >= 1)
);

-- ============================================================================
-- SOCIAL MEDIA TABLE
-- ============================================================================

CREATE TABLE social_media (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    band_id UUID NOT NULL REFERENCES bands(id) ON DELETE CASCADE,
    
    -- Platform information
    platform VARCHAR(50) NOT NULL,
    username VARCHAR(100),
    profile_url VARCHAR(500) NOT NULL,
    follower_count INTEGER,
    
    -- Status
    is_verified BOOLEAN DEFAULT false,
    is_primary BOOLEAN DEFAULT false,
    display_order INTEGER,
    
    -- Constraints
    UNIQUE(band_id, platform),
    CONSTRAINT social_media_follower_count_check CHECK (follower_count >= 0)
);

-- ============================================================================
-- MEDIA GALLERY TABLE
-- ============================================================================

CREATE TYPE media_type AS ENUM ('image', 'video', 'audio');

CREATE TABLE media_gallery (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    band_id UUID NOT NULL REFERENCES bands(id) ON DELETE CASCADE,
    
    -- Media information
    title VARCHAR(300) NOT NULL,
    description TEXT,
    media_type media_type NOT NULL,
    file_url VARCHAR(500) NOT NULL,
    thumbnail_url VARCHAR(500),
    
    -- Technical metadata
    file_size BIGINT,
    dimensions JSONB, -- {width: 1920, height: 1080}
    duration_seconds INTEGER,
    alt_text TEXT,
    
    -- Organization
    category VARCHAR(100),
    tags TEXT[],
    
    -- Credits and metadata
    photographer_credit VARCHAR(200),
    taken_date DATE,
    location VARCHAR(200),
    
    -- Display options
    is_featured BOOLEAN DEFAULT false,
    display_order INTEGER,
    
    -- Constraints
    CONSTRAINT media_gallery_file_size_check CHECK (file_size >= 0),
    CONSTRAINT media_gallery_duration_check CHECK (duration_seconds >= 0)
);

-- ============================================================================
-- NEWS POSTS TABLE
-- ============================================================================

CREATE TYPE post_status AS ENUM ('draft', 'published', 'archived');

CREATE TABLE news_posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    band_id UUID NOT NULL REFERENCES bands(id) ON DELETE CASCADE,
    
    -- Post content
    title VARCHAR(300) NOT NULL,
    slug VARCHAR(200) NOT NULL,
    excerpt TEXT,
    content TEXT NOT NULL,
    featured_image_url VARCHAR(500),
    
    -- Publishing
    author VARCHAR(200),
    published_at TIMESTAMPTZ,
    status post_status DEFAULT 'draft',
    
    -- Organization
    tags TEXT[],
    
    -- SEO
    seo_title VARCHAR(200),
    seo_description TEXT,
    
    -- Display options
    is_featured BOOLEAN DEFAULT false,
    
    -- Constraints
    UNIQUE(band_id, slug),
    CONSTRAINT news_posts_slug_check CHECK (slug ~ '^[a-z0-9\-]+$')
);

-- ============================================================================
-- EMAIL SUBSCRIBERS TABLE
-- ============================================================================

CREATE TYPE subscription_status AS ENUM ('active', 'unsubscribed', 'bounced');

CREATE TABLE email_subscribers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    band_id UUID NOT NULL REFERENCES bands(id) ON DELETE CASCADE,
    
    -- Subscriber information
    email VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    
    -- Subscription details
    status subscription_status DEFAULT 'active',
    subscription_source VARCHAR(100),
    interests TEXT[],
    location VARCHAR(200),
    
    -- Timestamps
    subscribed_at TIMESTAMPTZ DEFAULT NOW(),
    unsubscribed_at TIMESTAMPTZ,
    
    -- Constraints
    UNIQUE(band_id, email),
    CONSTRAINT email_subscribers_email_check CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

-- ============================================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================================

-- Bands indexes
CREATE INDEX idx_bands_tenant_slug ON bands(tenant_slug);
CREATE INDEX idx_bands_genre ON bands(genre);
CREATE INDEX idx_bands_is_active ON bands(is_active);

-- Band members indexes
CREATE INDEX idx_band_members_band_id ON band_members(band_id);
CREATE INDEX idx_band_members_display_order ON band_members(band_id, display_order);
CREATE INDEX idx_band_members_current ON band_members(band_id, is_current_member);

-- Albums indexes
CREATE INDEX idx_albums_band_id ON albums(band_id);
CREATE INDEX idx_albums_release_date ON albums(band_id, release_date DESC);
CREATE INDEX idx_albums_featured ON albums(band_id, is_featured);
CREATE INDEX idx_albums_type ON albums(band_id, album_type);

-- Tracks indexes
CREATE INDEX idx_tracks_album_id ON tracks(album_id);
CREATE INDEX idx_tracks_track_number ON tracks(album_id, track_number);
CREATE INDEX idx_tracks_singles ON tracks(album_id, is_single);

-- Tour dates indexes
CREATE INDEX idx_tour_dates_band_id ON tour_dates(band_id);
CREATE INDEX idx_tour_dates_date ON tour_dates(band_id, date);
CREATE INDEX idx_tour_dates_upcoming ON tour_dates(band_id, date) WHERE status IN ('scheduled', 'sold_out');
CREATE INDEX idx_tour_dates_status ON tour_dates(band_id, status);

-- Social media indexes
CREATE INDEX idx_social_media_band_id ON social_media(band_id);
CREATE INDEX idx_social_media_platform ON social_media(band_id, platform);
CREATE INDEX idx_social_media_primary ON social_media(band_id, is_primary);

-- Media gallery indexes
CREATE INDEX idx_media_gallery_band_id ON media_gallery(band_id);
CREATE INDEX idx_media_gallery_type ON media_gallery(band_id, media_type);
CREATE INDEX idx_media_gallery_featured ON media_gallery(band_id, is_featured);
CREATE INDEX idx_media_gallery_category ON media_gallery(band_id, category);

-- News posts indexes
CREATE INDEX idx_news_posts_band_id ON news_posts(band_id);
CREATE INDEX idx_news_posts_slug ON news_posts(band_id, slug);
CREATE INDEX idx_news_posts_published ON news_posts(band_id, status, published_at DESC);
CREATE INDEX idx_news_posts_featured ON news_posts(band_id, is_featured);

-- Email subscribers indexes
CREATE INDEX idx_email_subscribers_band_id ON email_subscribers(band_id);
CREATE INDEX idx_email_subscribers_email ON email_subscribers(band_id, email);
CREATE INDEX idx_email_subscribers_status ON email_subscribers(band_id, status);

-- Full-text search indexes
CREATE INDEX idx_bands_search ON bands USING gin(to_tsvector('english', name || ' ' || COALESCE(description, '')));
CREATE INDEX idx_albums_search ON albums USING gin(to_tsvector('english', title || ' ' || COALESCE(description, '')));
CREATE INDEX idx_news_posts_search ON news_posts USING gin(to_tsvector('english', title || ' ' || content));

-- ============================================================================
-- TRIGGERS FOR UPDATED_AT
-- ============================================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers to all tables
CREATE TRIGGER update_bands_updated_at BEFORE UPDATE ON bands FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_band_members_updated_at BEFORE UPDATE ON band_members FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_albums_updated_at BEFORE UPDATE ON albums FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_tracks_updated_at BEFORE UPDATE ON tracks FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_tour_dates_updated_at BEFORE UPDATE ON tour_dates FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_social_media_updated_at BEFORE UPDATE ON social_media FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_media_gallery_updated_at BEFORE UPDATE ON media_gallery FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_news_posts_updated_at BEFORE UPDATE ON news_posts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_email_subscribers_updated_at BEFORE UPDATE ON email_subscribers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE bands ENABLE ROW LEVEL SECURITY;
ALTER TABLE band_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE albums ENABLE ROW LEVEL SECURITY;
ALTER TABLE tracks ENABLE ROW LEVEL SECURITY;
ALTER TABLE tour_dates ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE news_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_subscribers ENABLE ROW LEVEL SECURITY;

-- Public read access for active bands and related data
CREATE POLICY "Public read access for active bands" ON bands FOR SELECT USING (is_active = true);
CREATE POLICY "Public read access for band members" ON band_members FOR SELECT USING (
    EXISTS (SELECT 1 FROM bands WHERE bands.id = band_members.band_id AND bands.is_active = true)
);
CREATE POLICY "Public read access for albums" ON albums FOR SELECT USING (
    EXISTS (SELECT 1 FROM bands WHERE bands.id = albums.band_id AND bands.is_active = true)
);
CREATE POLICY "Public read access for tracks" ON tracks FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM albums 
        JOIN bands ON bands.id = albums.band_id 
        WHERE albums.id = tracks.album_id AND bands.is_active = true
    )
);
CREATE POLICY "Public read access for tour dates" ON tour_dates FOR SELECT USING (
    EXISTS (SELECT 1 FROM bands WHERE bands.id = tour_dates.band_id AND bands.is_active = true)
);
CREATE POLICY "Public read access for social media" ON social_media FOR SELECT USING (
    EXISTS (SELECT 1 FROM bands WHERE bands.id = social_media.band_id AND bands.is_active = true)
);
CREATE POLICY "Public read access for media gallery" ON media_gallery FOR SELECT USING (
    EXISTS (SELECT 1 FROM bands WHERE bands.id = media_gallery.band_id AND bands.is_active = true)
);
CREATE POLICY "Public read access for published news" ON news_posts FOR SELECT USING (
    status = 'published' AND 
    EXISTS (SELECT 1 FROM bands WHERE bands.id = news_posts.band_id AND bands.is_active = true)
);

-- Restrict email subscribers to authenticated users only
CREATE POLICY "Authenticated read access for email subscribers" ON email_subscribers FOR SELECT USING (auth.role() = 'authenticated');

-- ============================================================================
-- VIEWS FOR COMMON QUERIES
-- ============================================================================

-- Complete band information view
CREATE VIEW bands_complete AS
SELECT 
    b.*,
    (
        SELECT json_agg(bm.* ORDER BY bm.display_order)
        FROM band_members bm 
        WHERE bm.band_id = b.id AND bm.is_current_member = true
    ) as current_members,
    (
        SELECT json_agg(a.* ORDER BY a.release_date DESC)
        FROM albums a 
        WHERE a.band_id = b.id
    ) as albums,
    (
        SELECT json_agg(td.* ORDER BY td.date ASC)
        FROM tour_dates td 
        WHERE td.band_id = b.id AND td.date >= CURRENT_DATE
    ) as upcoming_tour_dates,
    (
        SELECT json_agg(sm.* ORDER BY sm.display_order)
        FROM social_media sm 
        WHERE sm.band_id = b.id
    ) as social_media_links
FROM bands b
WHERE b.is_active = true;

-- ============================================================================
-- SAMPLE DATA INSERT (Optional - for development)
-- ============================================================================

-- Insert sample band data
INSERT INTO bands (
    tenant_slug, name, tagline, description, genre, formed_year, location,
    website, booking_email, logo_url, theme_config
) VALUES (
    'future-nostalgia',
    'Future Nostalgia',
    'A tribute to the golden age of electronic music',
    'Future Nostalgia brings the iconic sounds of 80s and 90s electronic music to modern audiences with spectacular live performances featuring state-of-the-art visuals and authentic analog synthesizers.',
    'Electronic',
    2020,
    'Los Angeles, CA',
    'https://futurenostalgia.band',
    'booking@futurenostalgia.band',
    '/assets/images/future-nostalgia/logo-1.png',
    '{"primaryColor": "#00ffff", "secondaryColor": "#ff00ff", "theme": "neon"}'
);

-- Note: Additional sample data can be added here for development purposes