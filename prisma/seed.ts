/**
 * Database Seed Script
 * Populates database with Neon Voltage demo data for CMS functionality
 */

import { PrismaClient } from '../src/generated/prisma';
import neonVoltageData from '../src/data/neon-voltage-data';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting database seed...');

  try {
    // Create default tenant
    const tenant = await prisma.tenant.upsert({
      where: { slug: 'neon-voltage' },
      update: {},
      create: {
        name: 'Neon Voltage',
        slug: 'neon-voltage',
        status: 'ACTIVE',
        subscription: 'PRO'
      }
    });

    console.log('✅ Tenant created:', tenant.slug);

    // Create band
    const band = await prisma.band.upsert({
      where: { tenantId: tenant.id },
      update: {},
      create: {
        tenantId: tenant.id,
        name: neonVoltageData.bandInfo.name,
        slug: 'neon-voltage',
        genre: JSON.stringify([neonVoltageData.bandInfo.genre.split('/')[0], neonVoltageData.bandInfo.genre.split('/')[1] || 'Electronic'].filter(Boolean)),
        location: neonVoltageData.bandInfo.location,
        description: neonVoltageData.bandInfo.tagline,
        bio: neonVoltageData.bandInfo.description,
        email: neonVoltageData.bandInfo.email,
        website: neonVoltageData.bandInfo.website,
        isActive: true
      }
    });

    console.log('✅ Band created:', band.name);

    // Create band members
    for (let i = 0; i < neonVoltageData.bandMembers.length; i++) {
      const memberData = neonVoltageData.bandMembers[i];
      
      const member = await prisma.bandMember.upsert({
        where: { id: memberData.id },
        update: {},
        create: {
          id: memberData.id,
          bandId: band.id,
          name: memberData.name,
          stageName: memberData.stageName,
          role: memberData.role,
          bio: `${memberData.background}. ${memberData.style}`,
          photoUrl: memberData.image,
          isActive: true,
          sortOrder: i,
          joinedAt: new Date(2019, 0, 1) // Band formed in 2019
        }
      });

      // Create social media for member
      let memberPlatformEnum = memberData.social.platform.toUpperCase();
      if (memberPlatformEnum === 'TWITTER/X') memberPlatformEnum = 'TWITTER';
      if (memberPlatformEnum === 'APPLE MUSIC') memberPlatformEnum = 'APPLE_MUSIC';
      
      await prisma.socialMedia.upsert({
        where: { id: `${memberData.id}-social` },
        update: {},
        create: {
          id: `${memberData.id}-social`,
          memberId: member.id,
          platform: memberPlatformEnum as any,
          handle: memberData.social.handle,
          url: `https://${memberData.social.platform.toLowerCase()}.com/${memberData.social.handle}`,
          followers: parseInt(memberData.social.followers.replace('K', '000')),
          isActive: true
        }
      });

      console.log('✅ Band member created:', member.name);
    }

    // Create albums
    for (let i = 0; i < neonVoltageData.discography.length; i++) {
      const albumData = neonVoltageData.discography[i];
      
      const album = await prisma.album.upsert({
        where: { id: albumData.id },
        update: {},
        create: {
          id: albumData.id,
          bandId: band.id,
          title: albumData.title,
          slug: albumData.id,
          description: albumData.description,
          releaseDate: new Date(albumData.year, 0, 1),
          genre: JSON.stringify([neonVoltageData.bandInfo.genre.split('/')[0] || 'Electronic']),
          coverUrl: albumData.albumArt,
          spotifyUrl: albumData.streamingLinks.spotify,
          appleUrl: albumData.streamingLinks.appleMusic,
          youtubeUrl: albumData.streamingLinks.youtubeMusic,
          isPublished: true,
          sortOrder: i
        }
      });

      // Create tracks for album
      for (let j = 0; j < albumData.hitSingles.length; j++) {
        const trackTitle = albumData.hitSingles[j];
        
        await prisma.track.upsert({
          where: { id: `${albumData.id}-track-${j + 1}` },
          update: {},
          create: {
            id: `${albumData.id}-track-${j + 1}`,
            albumId: album.id,
            title: trackTitle,
            trackNumber: j + 1,
            duration: 180 + (j * 30), // Estimated durations
            spotifyUrl: `${albumData.streamingLinks.spotify}/track/${j + 1}`,
            youtubeUrl: `${albumData.streamingLinks.youtubeMusic}/track/${j + 1}`
          }
        });
      }

      // Add remaining tracks to reach trackCount
      for (let j = albumData.hitSingles.length; j < albumData.trackCount; j++) {
        await prisma.track.upsert({
          where: { id: `${albumData.id}-track-${j + 1}` },
          update: {},
          create: {
            id: `${albumData.id}-track-${j + 1}`,
            albumId: album.id,
            title: `Track ${j + 1}`,
            trackNumber: j + 1,
            duration: 180 + (j * 20)
          }
        });
      }

      console.log('✅ Album created:', album.title, `with ${albumData.trackCount} tracks`);
    }

    // Create tour
    const tour = await prisma.tour.upsert({
      where: { id: 'voltage-rising-world-tour' },
      update: {},
      create: {
        id: 'voltage-rising-world-tour',
        bandId: band.id,
        name: 'Voltage Rising World Tour',
        description: 'Experience our most ambitious live show yet across three continents with cutting-edge visuals and immersive audio.',
        startDate: new Date('2024-10-15'),
        endDate: new Date('2025-06-07'),
        isActive: true
      }
    });

    // Create shows
    for (const tourDate of neonVoltageData.tourDates) {
      await prisma.show.upsert({
        where: { id: tourDate.id },
        update: {},
        create: {
          id: tourDate.id,
          tourId: tour.id,
          venue: tourDate.venue,
          city: tourDate.city,
          country: tourDate.country,
          date: new Date(tourDate.date),
          doors: '7:00 PM',
          showTime: '8:00 PM',
          ticketUrl: tourDate.ticketUrl,
          ticketPrice: '$45-75',
          ticketStatus: tourDate.soldOut ? 'SOLD_OUT' : 'AVAILABLE',
          isCancelled: false
        }
      });
    }

    console.log('✅ Tour created with', neonVoltageData.tourDates.length, 'shows');

    // Create band social media
    for (const socialData of neonVoltageData.socialMedia) {
      // Map platform names to enum values
      let platformEnum = socialData.platform.toUpperCase();
      if (platformEnum === 'TWITTER/X') platformEnum = 'TWITTER';
      if (platformEnum === 'APPLE MUSIC') platformEnum = 'APPLE_MUSIC';
      
      // Skip platforms not in enum (Discord, etc.)
      const validPlatforms = ['FACEBOOK', 'INSTAGRAM', 'TWITTER', 'YOUTUBE', 'SPOTIFY', 'APPLE_MUSIC', 'SOUNDCLOUD', 'BANDCAMP', 'TIKTOK', 'LINKEDIN', 'WEBSITE'];
      if (!validPlatforms.includes(platformEnum)) {
        console.log(`⚠️  Skipping unsupported platform: ${socialData.platform}`);
        continue;
      }
      
      await prisma.socialMedia.upsert({
        where: { id: `band-${socialData.platform.toLowerCase().replace('/', '-')}` },
        update: {},
        create: {
          id: `band-${socialData.platform.toLowerCase().replace('/', '-')}`,
          bandId: band.id,
          platform: platformEnum as any,
          handle: socialData.handle,
          url: socialData.url,
          followers: parseInt(socialData.followers.replace('K', '000')),
          isActive: true
        }
      });
    }

    console.log('✅ Band social media created');

    // Create default theme config
    await prisma.themeConfig.upsert({
      where: { id: 'neon-voltage-default-theme' },
      update: {},
      create: {
        id: 'neon-voltage-default-theme',
        tenantId: tenant.id,
        name: 'Neon Voltage Theme',
        description: 'Official Neon Voltage cyberpunk theme',
        colors: neonVoltageData.brandColors,
        typography: {
          heading: { fontFamily: 'Orbitron', fontSize: '2rem', fontWeight: 'bold' },
          body: { fontFamily: 'Rajdhani', fontSize: '1rem', fontWeight: 'normal' }
        },
        isActive: true,
        isDefault: true,
        version: 1
      }
    });

    console.log('✅ Default theme created');

    // Create demo user for CMS access
    const bcrypt = await import('bcrypt');
    const hashedPassword = await bcrypt.hash('demo123', 12);

    const user = await prisma.user.upsert({
      where: { email: 'demo@neonvoltage.com' },
      update: {},
      create: {
        email: 'demo@neonvoltage.com',
        hashedPassword,
        name: 'Demo User',
        emailVerified: new Date(),
        isActive: true
      }
    });

    // Give user admin access to tenant
    await prisma.tenantUser.upsert({
      where: { tenantId_userId: { tenantId: tenant.id, userId: user.id } },
      update: {},
      create: {
        tenantId: tenant.id,
        userId: user.id,
        role: 'ADMIN',
        isActive: true
      }
    });

    console.log('✅ Demo user created: demo@neonvoltage.com / demo123');

    console.log('\n🎉 Database seeded successfully!');
    console.log('👤 Demo login: demo@neonvoltage.com / demo123');
    console.log('🔗 Band slug: neon-voltage');
    console.log('📊 Data populated:', {
      bandMembers: neonVoltageData.bandMembers.length,
      albums: neonVoltageData.discography.length,
      shows: neonVoltageData.tourDates.length,
      socialMedia: neonVoltageData.socialMedia.length
    });

  } catch (error) {
    console.error('❌ Seeding failed:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });