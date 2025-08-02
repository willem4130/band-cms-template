/**
 * Public Band Data API
 * Serves band data for frontend display without authentication
 * Returns data in format compatible with existing frontend components
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@/generated/prisma';

const prisma = new PrismaClient();

// GET - Fetch complete band data for frontend
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ tenantSlug: string }> }
) {
  try {
    const { tenantSlug } = await params;

    if (!tenantSlug) {
      return NextResponse.json(
        { error: 'Tenant slug is required' },
        { status: 400 }
      );
    }

    // Fetch tenant with complete band data
    const tenant = await prisma.tenant.findUnique({
      where: { slug: tenantSlug },
      include: {
        band: {
          include: {
            members: {
              where: { isActive: true },
              orderBy: { sortOrder: 'asc' },
              include: {
                socialMedia: { where: { isActive: true } }
              }
            },
            albums: {
              where: { isPublished: true },
              orderBy: { sortOrder: 'asc' },
              include: {
                tracks: { orderBy: { trackNumber: 'asc' } }
              }
            },
            tours: {
              where: { isActive: true },
              orderBy: { startDate: 'desc' },
              include: {
                shows: { 
                  orderBy: { date: 'asc' },
                  where: { isCancelled: false }
                }
              }
            },
            socialMedia: { where: { isActive: true } }
          }
        }
      }
    });

    if (!tenant?.band) {
      return NextResponse.json(
        { error: 'Band not found for this tenant' },
        { status: 404 }
      );
    }

    const band = tenant.band;

    // Transform data to match frontend format
    const bandGenres = typeof band.genre === 'string' ? JSON.parse(band.genre) : (Array.isArray(band.genre) ? band.genre : ['Electronic']);
    
    const transformedData = {
      bandInfo: {
        name: band.name,
        tagline: band.description || "Electrifying the future with the soul of the past",
        genre: bandGenres.join('/') || "Electronic/Synthwave",
        formed: new Date().getFullYear() - 5, // Default to 5 years ago if not specified
        location: band.location || "Unknown",
        description: band.bio || band.description || "",
        mission: "Creating sonic experiences that bridge decades and define tomorrow",
        website: band.website || "",
        email: band.email || "",
        booking: band.email || ""
      },

      bandMembers: band.members.map(member => ({
        id: member.id,
        name: member.name,
        stageName: member.stageName || member.name,
        role: member.role,
        age: 25, // Default age - could be calculated from birthdate if added to schema
        background: member.bio || "Passionate musician",
        signature: "Professional musician",
        style: member.bio || "Unique musical style",
        social: {
          platform: member.socialMedia[0]?.platform.toLowerCase() || "instagram",
          handle: member.socialMedia[0]?.handle || `@${member.stageName?.toLowerCase()}`,
          followers: member.socialMedia[0]?.followers?.toString() || "1K"
        },
        image: member.photoUrl || `/images/hero/hero-background-placeholder.png`
      })),

      discography: band.albums.map(album => {
        const albumGenres = typeof album.genre === 'string' ? JSON.parse(album.genre) : (Array.isArray(album.genre) ? album.genre : ['Electronic']);
        return {
          id: album.slug,
          title: album.title,
          year: album.releaseDate ? new Date(album.releaseDate).getFullYear() : new Date().getFullYear(),
          trackCount: album.tracks.length,
          duration: `${Math.max(30, album.tracks.length * 3)} minutes`, // Estimate based on track count
          description: album.description || "An incredible musical journey",
          hitSingles: album.tracks.slice(0, 3).map(track => track.title),
          albumArt: album.coverUrl || `/images/hero/hero-live-placeholder.png`,
          streamingLinks: {
            spotify: album.spotifyUrl || `https://open.spotify.com/album/${album.slug}`,
            appleMusic: album.appleUrl || `https://music.apple.com/album/${album.slug}`,
            youtubeMusic: album.youtubeUrl || `https://music.youtube.com/album/${album.slug}`,
            bandcamp: `https://${tenantSlug}.bandcamp.com/album/${album.slug}`
          }
        };
      }),

      tourDates: band.tours.flatMap(tour => 
        tour.shows.map(show => ({
          id: show.id,
          date: show.date.toISOString().split('T')[0],
          venue: show.venue,
          city: show.city,
          country: show.country,
          ticketUrl: show.ticketUrl || `https://tickets.com/${tenantSlug}-${show.city.toLowerCase()}`,
          soldOut: show.ticketStatus === 'SOLD_OUT',
          phase: tour.name || "World Tour"
        }))
      ),

      socialMedia: band.socialMedia.map(social => ({
        platform: social.platform.charAt(0).toUpperCase() + social.platform.slice(1).toLowerCase(),
        handle: social.handle,
        followers: social.followers ? `${Math.floor(social.followers / 1000)}K` : "1K",
        url: social.url,
        description: `Official ${social.platform.toLowerCase()} presence`
      })),

      // Default sections that might not be in database yet
      notableTracks: [
        {
          title: "Latest Hit",
          year: new Date().getFullYear(),
          featuring: null,
          description: "Our latest and greatest track"
        }
      ],

      brandColors: {
        primary: {
          neonPink: "#FF0080",
          electricCyan: "#00FFFF",
          voltPurple: "#8A2BE2",
          neonGreen: "#39FF14"
        },
        neutral: {
          midnightBlack: "#0A0A0A",
          carbonGray: "#1A1A1A",
          electricWhite: "#FFFFFF",
          ghostGray: "#B0B0B0"
        },
        accent: {
          synthBlue: "#0066FF",
          retroOrange: "#FF6600",
          techYellow: "#FFFF00",
          cyberRed: "#FF3300"
        }
      },

      merchandise: [], // Could be expanded later
      news: [] // Could be expanded later
    };

    return NextResponse.json({
      success: true,
      data: transformedData
    });

  } catch (error) {
    console.error('Public band data error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch band data', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}