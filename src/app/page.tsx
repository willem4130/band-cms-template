'use client';

import { ThemeSelector } from '@/components/ui/theme-selector';
import { NeonVoltageHeroSection } from '@/components/sections/enhanced-hero-section';
// import { CustomizationPanel } from '@/components/admin/customization-panel';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Music, Calendar, Users, Play, Instagram, Youtube, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import neonVoltageData from '@/data/neon-voltage-data';

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      {/* Customization Panel - Temporarily disabled for build */}
      {/* <CustomizationPanel /> */}

      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-40 border-b border-white/10 bg-black/20 backdrop-blur supports-[backdrop-filter]:bg-black/10">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-pink-500 to-cyan-500 rounded-full flex items-center justify-center">
              <Music className="h-4 w-4 text-white" />
            </div>
            <span className="font-heading text-xl font-bold text-white tracking-wider" style={{ fontFamily: 'Orbitron, system-ui, sans-serif' }}>
              {neonVoltageData.bandInfo.name}
            </span>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <a href="#music" className="text-white/80 hover:text-cyan-300 transition-colors">Music</a>
            <a href="#tour" className="text-white/80 hover:text-cyan-300 transition-colors">Tour</a>
            <a href="#about" className="text-white/80 hover:text-cyan-300 transition-colors">About</a>
            <a href="#contact" className="text-white/80 hover:text-cyan-300 transition-colors">Contact</a>
          </nav>
        </div>
      </header>

      {/* Enhanced Neon Voltage Hero Section with ReactBits Effects */}
      <NeonVoltageHeroSection 
        onCtaClick={() => console.log('Listen Now clicked')}
        onSecondaryCtaClick={() => console.log('Tour Dates clicked')}
      />

      {/* Latest Album Section */}
      <section id="music" className="py-20 bg-gradient-to-b from-black via-gray-900 to-black">
        <div className="container">
          <div className="mx-auto max-w-4xl">
            <div className="text-center space-y-4 mb-16">
              <h2 className="text-3xl font-heading font-bold tracking-tighter sm:text-4xl text-white" style={{ fontFamily: 'Orbitron, system-ui, sans-serif' }}>
                Latest Release
              </h2>
              <p className="text-lg text-white/80" style={{ fontFamily: 'Rajdhani, system-ui, sans-serif' }}>
                {neonVoltageData.discography[2].description}
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div className="space-y-6">
                <div className="aspect-square bg-gradient-to-br from-pink-500/20 to-cyan-500/20 rounded-lg border border-pink-500/30 flex items-center justify-center">
                  <div className="text-6xl">🎵</div>
                </div>
              </div>
              <div className="space-y-6">
                <div>
                  <h3 className="text-2xl font-bold text-white mb-2" style={{ fontFamily: 'Orbitron, system-ui, sans-serif' }}>
                    {neonVoltageData.discography[2].title}
                  </h3>
                  <p className="text-cyan-300 mb-4">{neonVoltageData.discography[2].year} • {neonVoltageData.discography[2].trackCount} tracks</p>
                  <p className="text-white/80 mb-6" style={{ fontFamily: 'Rajdhani, system-ui, sans-serif' }}>
                    {neonVoltageData.discography[2].description}
                  </p>
                </div>
                
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-white/90 uppercase tracking-wider">Hit Singles</h4>
                  {neonVoltageData.discography[2].hitSingles.map((single, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/10">
                      <Play className="h-4 w-4 text-pink-400" />
                      <span className="text-white">{single}</span>
                    </div>
                  ))}
                </div>

                <div className="flex gap-3">
                  <Button className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700">
                    <Play className="h-4 w-4 mr-2" />
                    Play Album
                  </Button>
                  <Button variant="outline" className="border-cyan-400 text-cyan-300 hover:bg-cyan-400/10">
                    <Volume2 className="h-4 w-4 mr-2" />
                    Listen on Spotify
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Upcoming Tour Dates */}
      <section id="tour" className="py-20 bg-gradient-to-b from-black to-gray-900">
        <div className="container">
          <div className="mx-auto max-w-4xl">
            <div className="text-center space-y-4 mb-16">
              <h2 className="text-3xl font-heading font-bold tracking-tighter sm:text-4xl text-white" style={{ fontFamily: 'Orbitron, system-ui, sans-serif' }}>
                Voltage Rising World Tour
              </h2>
              <p className="text-lg text-white/80" style={{ fontFamily: 'Rajdhani, system-ui, sans-serif' }}>
                Experience our most ambitious live show yet with cutting-edge visuals and immersive audio
              </p>
            </div>

            <div className="space-y-4">
              {neonVoltageData.tourDates.slice(0, 6).map((date) => (
                <Card key={date.id} className="bg-black/40 border-white/10 hover:border-pink-500/30 transition-colors">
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
                        {date.soldOut && (
                          <span className="px-3 py-1 text-xs font-semibold bg-red-500/20 text-red-300 rounded-full border border-red-500/30">
                            SOLD OUT
                          </span>
                        )}
                        <Button 
                          variant={date.soldOut ? "ghost" : "default"}
                          disabled={date.soldOut}
                          className={date.soldOut ? "text-white/50" : "bg-gradient-to-r from-pink-500 to-cyan-500 hover:from-pink-600 hover:to-cyan-600"}
                        >
                          {date.soldOut ? "Sold Out" : "Get Tickets"}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="text-center mt-8">
              <Button variant="outline" className="border-cyan-400 text-cyan-300 hover:bg-cyan-400/10">
                View All Tour Dates
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Band Members */}
      <section id="about" className="py-20 bg-gradient-to-b from-gray-900 to-black">
        <div className="container">
          <div className="mx-auto max-w-6xl">
            <div className="text-center space-y-4 mb-16">
              <h2 className="text-3xl font-heading font-bold tracking-tighter sm:text-4xl text-white" style={{ fontFamily: 'Orbitron, system-ui, sans-serif' }}>
                The Band
              </h2>
              <p className="text-lg text-white/80 max-w-2xl mx-auto" style={{ fontFamily: 'Rajdhani, system-ui, sans-serif' }}>
                {neonVoltageData.bandInfo.description}
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {neonVoltageData.bandMembers.map((member) => (
                <Card key={member.id} className="bg-gradient-to-b from-black/60 to-gray-900/60 border-white/10 hover:border-pink-500/30 transition-colors group">
                  <CardContent className="p-6 text-center">
                    <div className="w-24 h-24 mx-auto mb-4 bg-gradient-to-br from-pink-500/20 to-cyan-500/20 rounded-full flex items-center justify-center border-2 border-pink-500/30 group-hover:border-cyan-500/50 transition-colors">
                      <Users className="h-8 w-8 text-cyan-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-1" style={{ fontFamily: 'Orbitron, system-ui, sans-serif' }}>
                      {member.name}
                    </h3>
                    <p className="text-pink-300 text-sm font-medium mb-2">"{member.stageName}"</p>
                    <p className="text-white/80 text-sm mb-3">{member.role}</p>
                    <p className="text-white/60 text-xs leading-relaxed">{member.style}</p>
                    <div className="mt-4 text-xs text-cyan-300">
                      {member.social.platform}: {member.social.followers}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Social Media & Contact */}
      <section id="contact" className="py-20 bg-black">
        <div className="container">
          <div className="mx-auto max-w-4xl text-center">
            <div className="space-y-4 mb-12">
              <h2 className="text-3xl font-heading font-bold tracking-tighter sm:text-4xl text-white" style={{ fontFamily: 'Orbitron, system-ui, sans-serif' }}>
                Stay Connected
              </h2>
              <p className="text-lg text-white/80" style={{ fontFamily: 'Rajdhani, system-ui, sans-serif' }}>
                Follow us for the latest updates, behind-the-scenes content, and exclusive releases
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
              {neonVoltageData.socialMedia.slice(0, 4).map((social) => (
                <Card key={social.platform} className="bg-gradient-to-b from-black/60 to-gray-900/60 border-white/10 hover:border-pink-500/30 transition-colors group cursor-pointer">
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 mx-auto mb-3 bg-gradient-to-br from-pink-500/20 to-cyan-500/20 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                      {social.platform === 'Instagram' && <Instagram className="h-6 w-6 text-pink-400" />}
                      {social.platform === 'YouTube' && <Youtube className="h-6 w-6 text-red-400" />}
                      {social.platform === 'TikTok' && <Music className="h-6 w-6 text-cyan-400" />}
                      {social.platform === 'Twitter/X' && <Users className="h-6 w-6 text-blue-400" />}
                    </div>
                    <h3 className="text-sm font-semibold text-white mb-1">{social.platform}</h3>
                    <p className="text-cyan-300 text-lg font-bold">{social.followers}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700">
                <Music className="h-4 w-4 mr-2" />
                Subscribe to Newsletter
              </Button>
              <Button variant="outline" className="border-cyan-400 text-cyan-300 hover:bg-cyan-400/10">
                <Calendar className="h-4 w-4 mr-2" />
                Book Us
              </Button>
            </div>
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
                {neonVoltageData.bandInfo.name}
              </span>
            </div>
            <p className="text-sm text-white/60">
              © 2024 {neonVoltageData.bandInfo.name}. {neonVoltageData.bandInfo.tagline}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}