'use client';

// Force dynamic rendering for this main page
export const dynamic = 'force-dynamic';

import { ThemeShowcase } from '@/components/demo/theme-showcase';
import { BoldNavigation } from '@/components/navigation/bold-navigation';
import { ScrollReveal, ScrollRevealBatch } from '@/components/animations/scroll-reveal';
import { NeonGlowTitle, ElectricSurgeTitle, DigitalFlickerTitle, RetroWaveTitle } from '@/components/animations/split-text-reveal';
import { SectionTransition, NeonLettersTransition, LogoTransition, SecondLogoTransition } from '@/components/animations/section-transition';
import { FutureNostalgiaHero } from '@/components/sections/future-nostalgia-hero';
import { ThemeSwitcher, ThemeSwitcherCompact } from '@/components/ui/theme-switcher';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Music, Calendar, Users, Play, Instagram, Youtube, Volume2, Palette } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useFutureNostalgiaData } from '@/hooks/use-supabase-band-data';

// Component that uses dynamic data
function BandHomePage() {
  const { data: bandData, loading, error } = useFutureNostalgiaData();

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin mx-auto"></div>
          <p className="text-white/80">Loading Future Nostalgia...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-red-400">Error loading band data: {error}</p>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </div>
    );
  }

  // Guard against null data
  if (!bandData) return null;

  const latestAlbum = bandData.discography[bandData.discography.length - 1] || bandData.discography[0];

  return (
    <div className="min-h-screen bg-background">
      {/* Customization Panel - Temporarily disabled for build */}
      {/* <CustomizationPanel /> */}

      {/* Bold Navigation with Large Fonts */}
      <BoldNavigation 
        brandName={bandData.bandInfo.name}
        onItemClick={(item) => console.log(`Navigating to ${item}`)}
      />

      {/* Theme Demonstration Banner */}
      <div className="fixed top-4 right-4 z-50">
        <div className="bg-background/95 backdrop-blur-sm border border-border rounded-lg p-3 shadow-xl">
          <div className="flex items-center gap-2 mb-2">
            <Palette className="h-4 w-4 text-accent" />
            <span className="text-sm font-semibold text-foreground">7-Theme System</span>
          </div>
          <ThemeSwitcherCompact />
        </div>
      </div>

      {/* Future Nostalgia Hero Section with Video Backgrounds */}
      <FutureNostalgiaHero 
        bandData={{
          name: bandData.bandInfo.name,
          tagline: bandData.bandInfo.tagline || undefined,
          description: bandData.bandInfo.description || undefined,
          theme_config: bandData.bandInfo.theme_config
        }}
        onCtaClick={() => console.log('Listen Now clicked')}
        onSecondaryCtaClick={() => console.log('Tour Dates clicked')}
      />

      {/* Video Transition to Music Section */}
      <LogoTransition />

      {/* Latest Album Section with Scroll Animations */}
      <section id="music" className="py-20 bg-gradient-to-b from-black via-gray-900 to-black">
        <div className="container">
          <div className="mx-auto max-w-4xl">
            <ScrollReveal config={{ variant: 'fadeIn', delay: 0.2 }}>
              <div className="text-center space-y-4 mb-16">
                <NeonGlowTitle className="text-5xl md:text-7xl font-heading font-bold tracking-tighter text-white" style={{ fontFamily: 'Orbitron, system-ui, sans-serif' }}>
                  LATEST RELEASE
                </NeonGlowTitle>
                <p className="text-lg text-white/80" style={{ fontFamily: 'Rajdhani, system-ui, sans-serif' }}>
                  {latestAlbum?.description || "Our latest musical creation"}
                </p>
              </div>
            </ScrollReveal>

{latestAlbum && (
              <div className="grid md:grid-cols-2 gap-12 items-center">
                <ScrollReveal config={{ variant: 'slideLeft', delay: 0.3 }}>
                  <div className="space-y-6">
                    <div className="aspect-square bg-gradient-to-br from-pink-500/20 to-cyan-500/20 rounded-lg border border-pink-500/30 flex items-center justify-center">
                      {latestAlbum.album_art_url ? (
                        <img 
                          src={latestAlbum.album_art_url} 
                          alt={latestAlbum.title}
                          className="w-full h-full object-cover rounded-lg"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            const nextElement = e.currentTarget.nextElementSibling as HTMLElement;
                            if (nextElement) nextElement.style.display = 'flex';
                          }}
                        />
                      ) : null}
                      <div className="text-6xl">🎵</div>
                    </div>
                  </div>
                </ScrollReveal>

                <ScrollReveal config={{ variant: 'slideRight', delay: 0.4 }}>
                  <div className="space-y-6">
                    <ScrollReveal config={{ variant: 'fadeIn', delay: 0.5 }}>
                      <div>
                        <h3 className="text-2xl font-bold text-white mb-2" style={{ fontFamily: 'Orbitron, system-ui, sans-serif' }}>
                          {latestAlbum.title}
                        </h3>
                        <p className="text-cyan-300 mb-4">
                          {new Date(latestAlbum.release_date).getFullYear()} • {latestAlbum.track_count || latestAlbum.tracks?.length || 0} tracks
                        </p>
                        <p className="text-white/80 mb-6" style={{ fontFamily: 'Rajdhani, system-ui, sans-serif' }}>
                          {latestAlbum.description}
                        </p>
                      </div>
                    </ScrollReveal>
                    
                    <ScrollReveal config={{ variant: 'staggerChildren', delay: 0.6, stagger: 0.1 }}>
                      <div className="space-y-3">
                        <h4 className="text-sm font-semibold text-white/90 uppercase tracking-wider">Top Tracks</h4>
                        {latestAlbum.tracks?.slice(0, 3).map((track) => (
                          <div key={track.id} className="flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/10">
                            <Play className="h-4 w-4 text-pink-400" />
                            <span className="text-white">{track.title}</span>
                            {track.duration_seconds && (
                              <span className="text-white/60 text-sm ml-auto">
                                {Math.floor(track.duration_seconds / 60)}:{(track.duration_seconds % 60).toString().padStart(2, '0')}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </ScrollReveal>

                    <ScrollReveal config={{ variant: 'bounceIn', delay: 0.8 }}>
                      <div className="flex gap-3">
                        <Button className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700">
                          <Play className="h-4 w-4 mr-2" />
                          Play Album
                        </Button>
                        <Button 
                          variant="outline" 
                          className="border-cyan-400 text-cyan-300 hover:bg-cyan-400/10"
                          onClick={() => latestAlbum.streaming_links?.spotify && window.open(latestAlbum.streaming_links.spotify, '_blank')}
                        >
                          <Volume2 className="h-4 w-4 mr-2" />
                          Listen on Spotify
                        </Button>
                      </div>
                    </ScrollReveal>
                  </div>
                </ScrollReveal>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Neon Letters Transition to Tour Section */}
      <NeonLettersTransition />

      {/* Upcoming Tour Dates with Spectacular Scroll Animations */}
      <section id="tour" className="py-20 bg-gradient-to-b from-black to-gray-900">
        <div className="container">
          <div className="mx-auto max-w-4xl">
            <ScrollReveal config={{ variant: 'slideUp', delay: 0.2 }}>
              <div className="text-center space-y-4 mb-16">
                <ElectricSurgeTitle className="text-5xl md:text-7xl font-heading font-bold tracking-tighter text-white" style={{ fontFamily: 'Orbitron, system-ui, sans-serif' }}>
                  WORLD TOUR
                </ElectricSurgeTitle>
                <p className="text-lg text-white/80" style={{ fontFamily: 'Rajdhani, system-ui, sans-serif' }}>
                  Experience our most ambitious live show yet with cutting-edge visuals and immersive audio
                </p>
              </div>
            </ScrollReveal>

            <ScrollRevealBatch config={{ variant: 'cardStack', stagger: 0.15, delay: 0.3 }} className="space-y-4">
              {bandData.tourDates.slice(0, 6).map((date) => (
                <Card key={date.id} className="batch-item bg-black/40 border-white/10 hover:border-pink-500/30 transition-colors">
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex flex-col md:flex-row md:items-center gap-4">
                        <div className="text-center md:text-left">
                          <div className="text-2xl font-bold text-cyan-300">
                            {new Date(date.date).getDate()}
                          </div>
                          <div className="text-sm text-white/60 uppercase">
                            {new Date(date.date).toLocaleDateString('en-US', { month: 'short' })}
                          </div>
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-white">{date.venue}</h3>
                          <p className="text-white/80">{date.city}, {date.country}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {date.status === 'sold_out' && (
                          <span className="px-3 py-1 text-xs font-semibold bg-red-500/20 text-red-300 rounded-full border border-red-500/30">
                            SOLD OUT
                          </span>
                        )}
                        <Button 
                          variant={date.status === 'sold_out' ? "ghost" : "default"}
                          disabled={date.status === 'sold_out'}
                          className={date.status === 'sold_out' ? "text-white/50" : "bg-gradient-to-r from-pink-500 to-cyan-500 hover:from-pink-600 hover:to-cyan-600"}
                          onClick={() => date.status !== 'sold_out' && date.ticket_url && window.open(date.ticket_url, '_blank')}
                        >
                          {date.status === 'sold_out' ? "Sold Out" : "Get Tickets"}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </ScrollRevealBatch>

            <ScrollReveal config={{ variant: 'bounceIn', delay: 0.8 }}>
              <div className="text-center mt-8">
                <Button variant="outline" className="border-cyan-400 text-cyan-300 hover:bg-cyan-400/10">
                  View All Tour Dates
                </Button>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Second Logo Transition to Band Section */}
      <SecondLogoTransition />

      {/* Band Members with Wave Animation */}
      <section id="about" className="py-20 bg-gradient-to-b from-gray-900 to-black">
        <div className="container">
          <div className="mx-auto max-w-6xl">
            <ScrollReveal config={{ variant: 'rotateIn', delay: 0.2 }}>
              <div className="text-center space-y-4 mb-16">
                <DigitalFlickerTitle className="text-5xl md:text-7xl font-heading font-bold tracking-tighter text-white" style={{ fontFamily: 'Orbitron, system-ui, sans-serif' }}>
                  THE BAND
                </DigitalFlickerTitle>
                <p className="text-lg text-white/80 max-w-2xl mx-auto" style={{ fontFamily: 'Rajdhani, system-ui, sans-serif' }}>
                  {bandData.bandInfo.description}
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal config={{ variant: 'wave', stagger: 0.2, delay: 0.4 }}>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                {bandData.bandMembers.map((member) => (
                  <Card key={member.id} className="bg-gradient-to-b from-black/60 to-gray-900/60 border-white/10 hover:border-pink-500/30 transition-colors group">
                    <CardContent className="p-6 text-center">
                      <div className="w-24 h-24 mx-auto mb-4 bg-gradient-to-br from-pink-500/20 to-cyan-500/20 rounded-full flex items-center justify-center border-2 border-pink-500/30 group-hover:border-cyan-500/50 transition-colors">
                        {member.image_url ? (
                          <img 
                            src={member.image_url} 
                            alt={member.name}
                            className="w-full h-full object-cover rounded-full"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                              const nextElement = e.currentTarget.nextElementSibling as HTMLElement;
                              if (nextElement) nextElement.style.display = 'flex';
                            }}
                          />
                        ) : null}
                        <Users className="h-8 w-8 text-cyan-400" />
                      </div>
                      <h3 className="text-lg font-semibold text-white mb-1" style={{ fontFamily: 'Orbitron, system-ui, sans-serif' }}>
                        {member.name}
                      </h3>
                      <p className="text-pink-300 text-sm font-medium mb-2">"{member.stage_name || member.name}"</p>
                      <p className="text-white/80 text-sm mb-3">{member.role}</p>
                      <p className="text-white/60 text-xs leading-relaxed">{member.style}</p>
                      {member.social_links && (
                        <div className="mt-4 text-xs text-cyan-300">
                          {Object.keys(member.social_links)[0]}: {String(Object.values(member.social_links)[0])}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Final Video Transition to Contact Section */}
      <SectionTransition
        videoSrc="/assets/videos/future-nostalgia/neon-letters.mp4"
        poster="/assets/images/future-nostalgia/neon-letters.png"
        height="25vh"
        variant="slide"
        overlayOpacity={0.7}
      />

      {/* Social Media & Contact with Elastic Animations */}
      <section id="contact" className="py-20 bg-black">
        <div className="container">
          <div className="mx-auto max-w-4xl text-center">
            <ScrollReveal config={{ variant: 'elasticIn', delay: 0.2 }}>
              <div className="space-y-4 mb-12">
                <RetroWaveTitle className="text-5xl md:text-7xl font-heading font-bold tracking-tighter text-white" style={{ fontFamily: 'Orbitron, system-ui, sans-serif' }}>
                  STAY CONNECTED
                </RetroWaveTitle>
                <p className="text-lg text-white/80" style={{ fontFamily: 'Rajdhani, system-ui, sans-serif' }}>
                  Follow us for the latest updates, behind-the-scenes content, and exclusive releases
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal config={{ variant: 'scaleIn', stagger: 0.1, delay: 0.4 }}>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
                {bandData.socialMedia.slice(0, 4).map((social) => (
                  <Card 
                    key={social.id} 
                    className="bg-gradient-to-b from-black/60 to-gray-900/60 border-white/10 hover:border-pink-500/30 transition-colors group cursor-pointer"
                    onClick={() => social.profile_url && window.open(social.profile_url, '_blank')}
                  >
                    <CardContent className="p-6 text-center">
                      <div className="w-12 h-12 mx-auto mb-3 bg-gradient-to-br from-pink-500/20 to-cyan-500/20 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                        {social.platform === 'instagram' && <Instagram className="h-6 w-6 text-pink-400" />}
                        {social.platform === 'youtube' && <Youtube className="h-6 w-6 text-red-400" />}
                        {social.platform === 'tiktok' && <Music className="h-6 w-6 text-cyan-400" />}
                        {social.platform === 'twitter' && <Users className="h-6 w-6 text-blue-400" />}
                        {!['instagram', 'youtube', 'tiktok', 'twitter'].includes(social.platform) && (
                          <Music className="h-6 w-6 text-cyan-400" />
                        )}
                      </div>
                      <h3 className="text-sm font-semibold text-white mb-1 capitalize">{social.platform}</h3>
                      <p className="text-cyan-300 text-lg font-bold">
                        {social.follower_count ? `${(social.follower_count / 1000).toFixed(1)}K` : '0'}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollReveal>

            <ScrollReveal config={{ variant: 'bounceIn', delay: 0.6 }}>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700">
                  <Music className="h-4 w-4 mr-2" />
                  Subscribe to Newsletter
                </Button>
                <Button 
                  variant="outline" 
                  className="border-cyan-400 text-cyan-300 hover:bg-cyan-400/10"
                  onClick={() => bandData.bandInfo.booking && window.open(`mailto:${bandData.bandInfo.booking}`, '_blank')}
                >
                  <Calendar className="h-4 w-4 mr-2" />
                  Book Us
                </Button>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Theme System Showcase */}
      <section className="py-20 bg-gradient-to-b from-black to-background border-t border-border">
        <div className="container">
          <div className="mx-auto max-w-6xl">
            <ScrollReveal config={{ variant: 'fadeIn', delay: 0.2 }}>
              <div className="text-center space-y-4 mb-16">
                <NeonGlowTitle className="text-4xl md:text-6xl font-heading font-bold tracking-tighter">
                  7-GENRE THEME SYSTEM
                </NeonGlowTitle>
                <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
                  Experience our revolutionary theme switching system. Each theme captures the unique essence of different music genres with specialized color palettes, typography, and animations.
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal config={{ variant: 'slideUp', delay: 0.4 }}>
              <div className="bg-card border border-border rounded-xl p-8 mb-12">
                <ThemeSwitcher showLabels={true} />
              </div>
            </ScrollReveal>

            <ScrollReveal config={{ variant: 'staggerChildren', stagger: 0.1, delay: 0.6 }}>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className="text-card-foreground">🎯 Target Market</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">Each theme targets specific music industry segments with authentic visual language and user experience patterns.</p>
                  </CardContent>
                </Card>

                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className="text-card-foreground">🎨 Dynamic Styling</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">CSS custom properties automatically update all components when themes switch, ensuring consistent branding throughout.</p>
                  </CardContent>
                </Card>

                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className="text-card-foreground">⚡ Performance</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">Optimized CSS injection and GSAP animation configurations provide smooth 60fps performance across all themes.</p>
                  </CardContent>
                </Card>

                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className="text-card-foreground">🎵 Genre-Specific</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">From cyberpunk electronic to warm acoustic folk, each theme authentically represents its musical genre.</p>
                  </CardContent>
                </Card>

                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className="text-card-foreground">💼 Commercial Ready</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">Built for client deployment with white-label customization and subscription tier management.</p>
                  </CardContent>
                </Card>

                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className="text-card-foreground">🔄 Live Switching</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">Instant theme changes with localStorage persistence and system dark mode detection.</p>
                  </CardContent>
                </Card>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-12 bg-black">
        <div className="container">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-pink-500 to-cyan-500 rounded-full flex items-center justify-center">
                <Music className="h-4 w-4 text-white" />
              </div>
              <span className="font-heading font-semibold text-white" style={{ fontFamily: 'Orbitron, system-ui, sans-serif' }}>
                {bandData.bandInfo.name}
              </span>
            </div>
            <p className="text-sm text-white/60">
              © 2024 {bandData.bandInfo.name}. {bandData.bandInfo.tagline}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function Home() {
  return <BandHomePage />;
}