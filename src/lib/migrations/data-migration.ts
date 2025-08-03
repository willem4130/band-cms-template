/**
 * Data Migration Utilities
 * Converts static TypeScript data to database records
 */

import { PrismaClient } from '@prisma/client';
import { bandInfo, bandMembers, discography, tourDates, socialMedia, merchandise, news } from '@/data/neon-voltage-data';
import { NEON_VOLTAGE_COLORS, NEON_VOLTAGE_DEFAULTS } from '@/types/effects';
import { musicGenreThemes } from '@/lib/themes/theme-config';

export interface MigrationOptions {
  tenantSlug: string;
  tenantName?: string;
  userId?: string;
  forceOverwrite?: boolean;
  includeTestData?: boolean;
  customizations?: {
    colors?: typeof NEON_VOLTAGE_COLORS;
    theme?: keyof typeof musicGenreThemes;
    effects?: Partial<typeof NEON_VOLTAGE_DEFAULTS>;
  };
}

export interface MigrationResult {
  success: boolean;
  tenantId: string;
  bandId: string;
  summary: {
    membersCreated: number;
    albumsCreated: number;
    tracksCreated: number;
    toursCreated: number;
    showsCreated: number;
    socialMediaCreated: number;
    configurationsCreated: number;
  };
  errors?: string[];
}

export class DataMigrationService {
  private prisma: PrismaClient;

  constructor(prisma?: PrismaClient) {
    this.prisma = prisma || new PrismaClient();
  }

  /**
   * Migrate static band data to database
   */
  async migrateBandData(options: MigrationOptions): Promise<MigrationResult> {
    const errors: string[] = [];
    const { tenantSlug, tenantName, forceOverwrite = false, customizations = {} } = options;

    try {
      // Check if tenant already exists
      const existingTenant = await this.prisma.tenant.findUnique({
        where: { slug: tenantSlug },
        include: { band: true }
      });

      if (existingTenant && existingTenant.band && !forceOverwrite) {
        throw new Error('Tenant already has band data. Use forceOverwrite: true to replace.');
      }

      // Start transaction
      const result = await this.prisma.$transaction(async (tx: PrismaClient) => {
        // Create or get tenant
        let tenant = existingTenant;
        if (!tenant) {
          tenant = await tx.tenant.create({
            data: {
              name: tenantName || bandInfo.name,
              slug: tenantSlug,
              status: 'ACTIVE',
              subscription: 'BASIC'
            }
          });
        }

        // Delete existing band data if overwriting
        if (existingTenant?.band && forceOverwrite) {
          await tx.band.delete({
            where: { tenantId: tenant.id }
          });
        }

        // Create band
        const band = await this.createBandRecord(tx, tenant.id, tenantSlug);
        
        // Create band members
        const members = await this.createBandMembers(tx, band.id);
        
        // Create albums and tracks
        const { albums, tracksCount } = await this.createAlbumsAndTracks(tx, band.id);
        
        // Create tours and shows
        const { tours, showsCount } = await this.createToursAndShows(tx, band.id);
        
        // Create social media
        const socialMediaCount = await this.createSocialMedia(tx, band.id);
        
        // Create configurations
        const configurationsCount = await this.createConfigurations(tx, tenant.id, customizations);

        return {
          tenantId: tenant.id,
          bandId: band.id,
          summary: {
            membersCreated: members.length,
            albumsCreated: albums.length,
            tracksCreated: tracksCount,
            toursCreated: tours.length,
            showsCreated: showsCount,
            socialMediaCreated: socialMediaCount,
            configurationsCreated: configurationsCount
          }
        };
      });

      return {
        success: true,
        ...result,
        errors: errors.length > 0 ? errors : undefined
      };

    } catch (error) {
      console.error('Migration error:', error);
      return {
        success: false,
        tenantId: '',
        bandId: '',
        summary: {
          membersCreated: 0,
          albumsCreated: 0,
          tracksCreated: 0,
          toursCreated: 0,
          showsCreated: 0,
          socialMediaCreated: 0,
          configurationsCreated: 0
        },
        errors: [error instanceof Error ? error.message : 'Unknown migration error']
      };
    }
  }

  /**
   * Create band record
   */
  private async createBandRecord(tx: any, tenantId: string, tenantSlug: string) {
    return await tx.band.create({
      data: {
        tenantId,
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
  }

  /**
   * Create band members
   */
  private async createBandMembers(tx: any, bandId: string) {
    const memberPromises = bandMembers.map((member, index) => 
      tx.bandMember.create({
        data: {
          bandId,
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

    return await Promise.all(memberPromises);
  }

  /**
   * Create albums and tracks
   */
  private async createAlbumsAndTracks(tx: any, bandId: string) {
    const albums = [];
    let totalTracksCount = 0;

    for (let index = 0; index < discography.length; index++) {
      const album = discography[index];
      
      const createdAlbum = await tx.album.create({
        data: {
          bandId,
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
      });

      albums.push(createdAlbum);

      // Create tracks for this album
      const trackPromises = album.hitSingles.map((trackTitle, trackIndex) =>
        tx.track.create({
          data: {
            albumId: createdAlbum.id,
            title: trackTitle,
            trackNumber: trackIndex + 1,
            duration: Math.floor(Math.random() * 180) + 120 // Random duration 2-5 minutes
          }
        })
      );

      await Promise.all(trackPromises);
      totalTracksCount += album.hitSingles.length;
    }

    return { albums, tracksCount: totalTracksCount };
  }

  /**
   * Create tours and shows
   */
  private async createToursAndShows(tx: any, bandId: string) {
    const toursByPhase = tourDates.reduce((acc, show) => {
      if (!acc[show.phase]) {
        acc[show.phase] = [];
      }
      acc[show.phase].push(show);
      return acc;
    }, {} as Record<string, typeof tourDates>);

    const tours = [];
    let totalShowsCount = 0;

    for (const [phase, shows] of Object.entries(toursByPhase)) {
      const tour = await tx.tour.create({
        data: {
          bandId,
          name: `${phase} Tour 2024-2025`,
          description: `${bandInfo.name} ${phase} tour dates`,
          startDate: new Date(shows[0].date),
          endDate: new Date(shows[shows.length - 1].date),
          isActive: true
        }
      });

      tours.push(tour);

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
      totalShowsCount += shows.length;
    }

    return { tours, showsCount: totalShowsCount };
  }

  /**
   * Create social media records
   */
  private async createSocialMedia(tx: any, bandId: string) {
    const socialPromises = socialMedia.map(social =>
      tx.socialMedia.create({
        data: {
          bandId,
          platform: this.mapSocialPlatform(social.platform),
          handle: social.handle,
          url: social.url,
          followers: this.parseFollowerCount(social.followers),
          isActive: true
        }
      })
    );

    await Promise.all(socialPromises);
    return socialMedia.length;
  }

  /**
   * Create theme and animation configurations
   */
  private async createConfigurations(tx: any, tenantId: string, customizations: MigrationOptions['customizations'] = {}) {
    let configCount = 0;

    // Create theme configuration
    const selectedTheme = customizations.theme || 'electronic';
    const themeData = musicGenreThemes[selectedTheme];
    const colors = customizations.colors || NEON_VOLTAGE_COLORS;

    await tx.themeConfig.create({
      data: {
        tenantId,
        name: `${themeData.name} Theme`,
        description: themeData.description,
        colors: {
          primary: colors.primary,
          accent: colors.accent,
          neutral: colors.neutral
        },
        typography: themeData.fonts,
        version: 1,
        isActive: true,
        isDefault: true
      }
    });
    configCount++;

    // Create animation configuration
    const effectsConfig = { ...NEON_VOLTAGE_DEFAULTS, ...customizations.effects };
    
    await tx.animationConfig.create({
      data: {
        tenantId,
        name: 'Default Effects Configuration',
        component: 'global',
        variant: 'default',
        config: effectsConfig,
        version: 1,
        isActive: true
      }
    });
    configCount++;

    // Create component configurations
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
      }
    ];

    for (const comp of componentConfigs) {
      await tx.componentConfig.create({
        data: {
          tenantId,
          component: comp.component,
          variant: comp.variant,
          section: comp.section,
          config: comp.config,
          version: 1,
          isActive: true
        }
      });
      configCount++;
    }

    return configCount;
  }

  /**
   * Map social media platform names to enum values
   */
  private mapSocialPlatform(platform: string): string {
    const platformMap: Record<string, string> = {
      'TikTok': 'TIKTOK',
      'Instagram': 'INSTAGRAM',
      'YouTube': 'YOUTUBE',
      'Twitter/X': 'TWITTER',
      'Spotify': 'SPOTIFY',
      'Discord': 'WEBSITE' // Discord not in enum, map to WEBSITE
    };

    return platformMap[platform] || 'WEBSITE';
  }

  /**
   * Parse follower count string to number
   */
  private parseFollowerCount(followers: string): number | null {
    const cleanFollowers = followers.replace(/[^0-9.]/g, '');
    const number = parseFloat(cleanFollowers);
    
    if (isNaN(number)) return null;
    
    if (followers.includes('K')) return Math.floor(number * 1000);
    if (followers.includes('M')) return Math.floor(number * 1000000);
    
    return Math.floor(number);
  }

  /**
   * Validate migration data integrity
   */
  async validateMigration(tenantSlug: string): Promise<{ isValid: boolean; issues: string[] }> {
    const issues: string[] = [];

    try {
      const tenant = await this.prisma.tenant.findUnique({
        where: { slug: tenantSlug },
        include: {
          band: {
            include: {
              members: true,
              albums: { include: { tracks: true } },
              tours: { include: { shows: true } },
              socialMedia: true
            }
          },
          themes: true,
          animations: true,
          components: true
        }
      });

      if (!tenant) {
        issues.push('Tenant not found');
        return { isValid: false, issues };
      }

      if (!tenant.band) {
        issues.push('Band record not found');
      } else {
        // Validate band data
        if (tenant.band.members.length === 0) issues.push('No band members found');
        if (tenant.band.albums.length === 0) issues.push('No albums found');
        if (tenant.band.tours.length === 0) issues.push('No tours found');
        if (tenant.band.socialMedia.length === 0) issues.push('No social media records found');
      }

      // Validate configurations
      if (tenant.themes.length === 0) issues.push('No theme configurations found');
      if (tenant.animations.length === 0) issues.push('No animation configurations found');

      return { isValid: issues.length === 0, issues };

    } catch (error) {
      return { 
        isValid: false, 
        issues: [`Validation error: ${error instanceof Error ? error.message : 'Unknown error'}`] 
      };
    }
  }

  /**
   * Clean up migration data (for testing)
   */
  async cleanupMigration(tenantSlug: string): Promise<void> {
    await this.prisma.tenant.deleteMany({
      where: { slug: tenantSlug }
    });
  }

  /**
   * Close database connection
   */
  async disconnect(): Promise<void> {
    await this.prisma.$disconnect();
  }
}

export default DataMigrationService;