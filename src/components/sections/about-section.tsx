'use client';

import React from 'react';
import { GSAPTextSection, GSAPMusicCard } from '@/components/animations/gsap-section';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { OptimizedImage } from '@/components/media/optimized-image';
import { useTheme } from '@/components/layout/theme-provider';
import { Music, Award, Users, Calendar, MapPin, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AboutSectionProps {
  artistName?: string;
  bio?: string;
  achievements?: string[];
  stats?: {
    albumsReleased?: number;
    concertsByPerformance?: number;
    monthlyListeners?: number;
    yearsActive?: number;
  };
  profileImage?: string;
  socialLinks?: {
    spotify?: string;
    apple?: string;
    youtube?: string;
    instagram?: string;
  };
  location?: string;
  establishedYear?: number;
  genres?: string[];
  className?: string;
}

const defaultStats = {
  albumsReleased: 12,
  concertsByPerformance: 150,
  monthlyListeners: 2500000,
  yearsActive: 8,
};

const defaultAchievements = [
  "Billboard Top 100 Artist",
  "Grammy Nominee 2023",
  "Multi-Platinum Certified",
  "World Tour 2024",
];

export function AboutSection({
  artistName = "Featured Artist",
  bio = "An innovative artist pushing the boundaries of modern music. With a unique sound that blends traditional techniques with cutting-edge production, they have captivated audiences worldwide and established themselves as a leading voice in contemporary music.",
  achievements = defaultAchievements,
  stats = defaultStats,
  profileImage = "/images/artists/profiles/artist-placeholder.jpg",
  socialLinks,
  location = "Los Angeles, CA",
  establishedYear = 2016,
  genres = ["Pop", "Electronic", "Indie"],
  className,
}: AboutSectionProps) {
  const { genre, themeConfig } = useTheme();

  const formatNumber = (num: number): string => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(0)}K`;
    }
    return num.toString();
  };

  return (
    <section className={cn('py-20 bg-background', className)}>
      <div className="container">
        {/* Section Header */}
        <GSAPTextSection>
          <div className="text-center mb-16">
            <h2 className="text-3xl font-heading font-bold tracking-tighter sm:text-4xl mb-4">
              About {artistName}
            </h2>
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span>{location}</span>
              <span>•</span>
              <Calendar className="h-4 w-4" />
              <span>Est. {establishedYear}</span>
            </div>
          </div>
        </GSAPTextSection>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Artist Profile */}
          <GSAPMusicCard>
            <div className="relative">
              <OptimizedImage
                src={profileImage}
                alt={`${artistName} profile`}
                width={600}
                height={600}
                className="rounded-2xl shadow-2xl"
                type="profile"
                priority
              />
              
              {/* Genre Tags Overlay */}
              <div className="absolute bottom-4 left-4 flex flex-wrap gap-2">
                {genres.map((genreTag, index) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className={cn(
                      'bg-black/70 text-white backdrop-blur-sm',
                      genre === 'rock' && 'bg-red-900/70',
                      genre === 'electronic' && 'bg-cyan-900/70',
                      genre === 'jazz' && 'bg-amber-900/70',
                      genre === 'classical' && 'bg-purple-900/70',
                      genre === 'pop' && 'bg-pink-900/70'
                    )}
                  >
                    {genreTag}
                  </Badge>
                ))}
              </div>
            </div>
          </GSAPMusicCard>

          {/* Artist Info */}
          <div className="space-y-8">
            <GSAPTextSection>
              <div>
                <h3 className="text-2xl font-heading font-bold mb-4">Biography</h3>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  {bio}
                </p>
              </div>
            </GSAPTextSection>

            {/* Stats Grid */}
            <GSAPTextSection delay={0.2}>
              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-primary">
                      {stats.albumsReleased}
                    </div>
                    <div className="text-sm text-muted-foreground">Albums Released</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-primary">
                      {stats.concertsByPerformance}+
                    </div>
                    <div className="text-sm text-muted-foreground">Live Shows</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-primary">
                      {formatNumber(stats.monthlyListeners || 0)}
                    </div>
                    <div className="text-sm text-muted-foreground">Monthly Listeners</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4 text-center">
                    <div className="text-2xl font-bold text-primary">
                      {stats.yearsActive}
                    </div>
                    <div className="text-sm text-muted-foreground">Years Active</div>
                  </CardContent>
                </Card>
              </div>
            </GSAPTextSection>

            {/* Achievements */}
            <GSAPTextSection delay={0.4}>
              <div>
                <h3 className="text-xl font-heading font-bold mb-4 flex items-center gap-2">
                  <Award className="h-5 w-5 text-primary" />
                  Major Achievements
                </h3>
                <div className="space-y-2">
                  {achievements.map((achievement, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 p-3 rounded-lg bg-muted/30"
                    >
                      <div className="w-2 h-2 rounded-full bg-primary" />
                      <span className="text-sm">{achievement}</span>
                    </div>
                  ))}
                </div>
              </div>
            </GSAPTextSection>

            {/* Social Links */}
            {socialLinks && (
              <GSAPTextSection delay={0.6}>
                <div>
                  <h3 className="text-xl font-heading font-bold mb-4">Listen Now</h3>
                  <div className="flex flex-wrap gap-3">
                    {socialLinks.spotify && (
                      <a
                        href={socialLinks.spotify}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2 bg-[#1DB954] text-white rounded-full hover:bg-[#1ed760] transition-colors"
                      >
                        <Music className="h-4 w-4" />
                        Spotify
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    {socialLinks.apple && (
                      <a
                        href={socialLinks.apple}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2 bg-black text-white rounded-full hover:bg-gray-800 transition-colors"
                      >
                        <Music className="h-4 w-4" />
                        Apple Music
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    {socialLinks.youtube && (
                      <a
                        href={socialLinks.youtube}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2 bg-[#FF0000] text-white rounded-full hover:bg-[#cc0000] transition-colors"
                      >
                        <Music className="h-4 w-4" />
                        YouTube
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              </GSAPTextSection>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// Genre-specific variants
export function RockAboutSection(props: Partial<AboutSectionProps>) {
  return (
    <AboutSection
      artistName="Rock Legend"
      bio="A powerhouse performer who has been shaking stages and breaking barriers for over a decade. Known for electrifying performances and chart-topping hits that define modern rock music."
      genres={["Rock", "Hard Rock", "Alternative"]}
      achievements={[
        "Rock Album of the Year 2023",
        "Headlined Major Music Festivals",
        "Multi-Platinum Rock Albums",
        "Guitar Hero Award Winner",
      ]}
      {...props}
    />
  );
}

export function ElectronicAboutSection(props: Partial<AboutSectionProps>) {
  return (
    <AboutSection
      artistName="Electronic Pioneer"
      bio="A visionary producer and DJ who crafts immersive electronic soundscapes. Blending cutting-edge technology with artistic expression to create unforgettable dance experiences."
      genres={["Electronic", "House", "Techno"]}
      achievements={[
        "Top DJ Rankings 2024",
        "Electronic Music Awards Winner",
        "Festival Circuit Headliner",
        "Streaming Milestone Achiever",
      ]}
      {...props}
    />
  );
}

export function JazzAboutSection(props: Partial<AboutSectionProps>) {
  return (
    <AboutSection
      artistName="Jazz Virtuoso"
      bio="A masterful musician carrying forward the rich tradition of jazz while bringing fresh perspectives to this timeless genre. Known for sophisticated compositions and soulful improvisations."
      genres={["Jazz", "Smooth Jazz", "Contemporary"]}
      achievements={[
        "Jazz Critics Choice Award",
        "Carnegie Hall Performer",
        "Jazz Hall of Fame Inductee",
        "Grammy Jazz Category Winner",
      ]}
      {...props}
    />
  );
}

export function ClassicalAboutSection(props: Partial<AboutSectionProps>) {
  return (
    <AboutSection
      artistName="Classical Maestro"
      bio="A distinguished performer and composer dedicated to the preservation and evolution of classical music. Bringing centuries-old compositions to life with modern sensibility and technical excellence."
      genres={["Classical", "Contemporary Classical", "Chamber Music"]}
      achievements={[
        "Symphony Orchestra Principal",
        "Classical Composition Prize",
        "International Competition Winner",
        "Cultural Ambassador Award",
      ]}
      {...props}
    />
  );
}

export function PopAboutSection(props: Partial<AboutSectionProps>) {
  return (
    <AboutSection
      artistName="Pop Sensation"
      bio="A dynamic artist creating infectious pop anthems that resonate with audiences worldwide. Known for catchy melodies, powerful vocals, and performances that light up any stage."
      genres={["Pop", "Dance Pop", "Contemporary"]}
      achievements={[
        "Chart-Topping Singles",
        "Pop Artist of the Year",
        "Viral Music Video Success",
        "International Tour Success",
      ]}
      {...props}
    />
  );
}