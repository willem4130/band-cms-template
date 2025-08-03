/**
 * Configuration Initialization API
 * Converts static band data to database records for dynamic configuration
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@/generated/prisma';
import { bandInfo, bandMembers, discography, tourDates, socialMedia, merchandise, news } from '@/data/neon-voltage-data';
import { NEON_VOLTAGE_COLORS, NEON_VOLTAGE_DEFAULTS } from '@/types/effects';
import { musicGenreThemes } from '@/lib/themes/theme-config';

const prisma = new PrismaClient();

interface InitializeRequest {
  tenantSlug: string;
  userId?: string;
  forceOverwrite?: boolean;
}

export async function POST(request: NextRequest) {
  try {
    const body: InitializeRequest = await request.json();
    const { tenantSlug, userId, forceOverwrite = false } = body;

    if (!tenantSlug) {
      return NextResponse.json(
        { error: 'Tenant slug is required' },
        { status: 400 }
      );
    }

    // Check if tenant already exists
    const existingTenant = await prisma.tenant.findUnique({
      where: { slug: tenantSlug },
      include: { band: true }
    });

    if (existingTenant && existingTenant.band && !forceOverwrite) {
      return NextResponse.json(
        { error: 'Tenant already has band data. Use forceOverwrite: true to replace.' },
        { status: 409 }
      );
    }

    // Start transaction
    const result = await prisma.$transaction(async (tx: any) => {
      // Create or get tenant
      let tenant = existingTenant;
      if (!tenant) {
        tenant = await tx.tenant.create({
          data: {
            name: bandInfo.name,
            slug: tenantSlug,
            status: 'ACTIVE',
            subscription: 'BASIC'
          }
        });
      }

      // Delete existing band data if overwriting
      if (existingTenant?.band && forceOverwrite) {
        await tx.band.delete({
          where: { tenantId: tenant!.id }
        });
      }

      // Create band record
      const band = await tx.band.create({
        data: {
          tenantId: tenant!.id,
          name: bandInfo.name,
          slug: tenantSlug + '-band',
          genre: [bandInfo.genre],
          location: bandInfo.location,
          description: bandInfo.description,
          bio: bandInfo.description,
          email: bandInfo.email,
          website: bandInfo.website,
          isActive: true
        }
      });

      // Create band members
      const memberPromises = bandMembers.map((member, index) => 
        tx.bandMember.create({
          data: {
            bandId: band.id,
            name: member.name,
            stageName: member.stageName,
            role: member.role,
            bio: `${member.background}. ${member.signature}. ${member.style}`,
            photoUrl: member.image,
            sortOrder: index,
            isActive: true
          }
        })
      );
      const createdMembers = await Promise.all(memberPromises);

      // Create albums
      const albumPromises = discography.map((album, index) =>
        tx.album.create({
          data: {
            bandId: band.id,
            title: album.title,
            slug: album.id,
            description: album.description,
            releaseDate: new Date(album.year, 0, 1),
            genre: [bandInfo.genre],
            coverUrl: album.albumArt,
            spotifyUrl: album.streamingLinks.spotify,
            appleUrl: album.streamingLinks.appleMusic,
            youtubeUrl: album.streamingLinks.youtubeMusic,
            isPublished: true,
            sortOrder: index
          }
        })
      );
      const createdAlbums = await Promise.all(albumPromises);

      // Create tours and shows
      const toursByPhase = tourDates.reduce((acc, show) => {
        if (!acc[show.phase]) {
          acc[show.phase] = [];
        }
        acc[show.phase].push(show);
        return acc;
      }, {} as Record<string, typeof tourDates>);

      const tourPromises = Object.entries(toursByPhase).map(async ([phase, shows], tourIndex) => {
        const tour = await tx.tour.create({
          data: {
            bandId: band.id,
            name: `${phase} Tour 2024-2025`,
            description: `${bandInfo.name} ${phase} tour dates`,
            startDate: new Date(shows[0].date),
            endDate: new Date(shows[shows.length - 1].date),
            isActive: true
          }
        });

        const showPromises = shows.map(show =>
          tx.show.create({
            data: {
              tourId: tour.id,
              venue: show.venue,
              city: show.city,
              country: show.country,
              date: new Date(show.date),
              ticketUrl: show.ticketUrl,
              ticketStatus: show.soldOut ? 'SOLD_OUT' : 'AVAILABLE',
              isCancelled: false
            }
          })
        );

        await Promise.all(showPromises);
        return tour;
      });
      const createdTours = await Promise.all(tourPromises);

      // Create social media records
      const socialPromises = socialMedia.map(social =>
        tx.socialMedia.create({
          data: {
            bandId: band.id,
            platform: social.platform.toUpperCase() as any,
            handle: social.handle,
            url: social.url,
            followers: parseInt(social.followers.replace(/[^0-9]/g, '')) || null,
            isActive: true
          }
        })
      );
      await Promise.all(socialPromises);

      // Create theme configuration
      const themeConfig = await tx.themeConfig.create({
        data: {
          tenantId: tenant!.id,
          name: 'Neon Voltage Theme',
          description: 'Custom electronic/synthwave theme for Neon Voltage',
          colors: {
            primary: NEON_VOLTAGE_COLORS.primary,
            accent: NEON_VOLTAGE_COLORS.accent,
            neutral: NEON_VOLTAGE_COLORS.neutral
          },
          typography: musicGenreThemes.electronic.fonts,
          spacing: null,
          borders: null,
          shadows: null,
          logo: null,
          favicon: null,
          customCss: null,
          version: 1,
          isActive: true,
          isDefault: true
        }
      });

      // Create animation configuration
      const animationConfig = await tx.animationConfig.create({
        data: {
          tenantId: tenant!.id,
          name: 'Default Neon Voltage Animations',
          component: 'global',
          variant: 'default',
          config: NEON_VOLTAGE_DEFAULTS,
          version: 1,
          isActive: true
        }
      });

      // Create component configurations for different sections
      const componentConfigs = [
        {
          component: 'hero',
          variant: 'aurora',
          section: 'header',
          config: {
            type: 'aurora-hero',
            title: bandInfo.name,
            subtitle: bandInfo.tagline,
            backgroundVideo: null,
            enableEffects: true
          }
        },
        {
          component: 'about',
          variant: 'default',
          section: 'main',
          config: {
            title: 'About ' + bandInfo.name,
            content: bandInfo.description,
            image: null,
            layout: 'standard'
          }
        },
        {
          component: 'music',
          variant: 'grid',
          section: 'main',
          config: {
            title: 'Music',
            displayType: 'albums',
            gridColumns: 3,
            showStreamingLinks: true
          }
        },
        {
          component: 'tour',
          variant: 'list',
          section: 'main',
          config: {
            title: 'Tour Dates',
            displayLimit: 10,
            showSoldOut: true,
            groupByPhase: true
          }
        }
      ];

      const componentPromises = componentConfigs.map(comp =>
        tx.componentConfig.create({
          data: {
            tenantId: tenant!.id,
            component: comp.component,
            variant: comp.variant,
            section: comp.section,
            config: comp.config,
            styles: null,
            responsive: null,
            version: 1,
            isActive: true
          }
        })
      );
      await Promise.all(componentPromises);

      return {
        tenant,
        band,
        membersCount: createdMembers.length,
        albumsCount: createdAlbums.length,
        toursCount: createdTours.length,
        configurations: {
          theme: themeConfig.id,
          animation: animationConfig.id,
          components: componentConfigs.length
        }
      };
    });

    return NextResponse.json({
      success: true,
      message: 'Band data successfully initialized in database',
      data: result
    });

  } catch (error) {
    console.error('Initialization error:', error);
    return NextResponse.json(
      { error: 'Failed to initialize band data', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantSlug = searchParams.get('tenantSlug');

    if (!tenantSlug) {
      return NextResponse.json(
        { error: 'tenantSlug query parameter is required' },
        { status: 400 }
      );
    }

    const tenant = await prisma.tenant.findUnique({
      where: { slug: tenantSlug },
      include: {
        band: {
          include: {
            members: true,
            albums: {
              include: {
                tracks: true
              }
            },
            tours: {
              include: {
                shows: true
              }
            },
            socialMedia: true
          }
        },
        themes: true,
        animations: true,
        components: true
      }
    });

    if (!tenant) {
      return NextResponse.json(
        { error: 'Tenant not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: tenant
    });

  } catch (error) {
    console.error('Get tenant error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tenant data', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}