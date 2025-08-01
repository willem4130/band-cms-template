import { ThemeSelector } from '@/components/ui/theme-selector';
import { GSAPHero } from '@/components/animations/gsap-hero';
import { GSAPFeaturesSection, GSAPTextSection, GSAPMusicCard, GSAPPerformanceMonitor } from '@/components/animations/gsap-section';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Music, Palette, Zap, Users, Star, ArrowRight } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      {/* GSAP Performance Monitor (Development Only) */}
      <GSAPPerformanceMonitor />

      {/* Header with Theme Selector */}
      <header className="absolute top-0 left-0 right-0 z-50 border-b border-white/10 bg-black/20 backdrop-blur supports-[backdrop-filter]:bg-black/10">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <Music className="h-6 w-6 text-white" />
            <span className="font-heading text-xl font-bold text-white">MusicTemplate</span>
          </div>
          <ThemeSelector compact />
        </div>
      </header>

      {/* GSAP-Powered Hero Section */}
      <GSAPHero
        title="Professional Music Website Template"
        subtitle="Built for the Music Industry"
        description="Create stunning, customizable websites for musicians, bands, DJs, and music industry professionals. Built with Next.js 15, GSAP animations, and optimized for performance."
        showPlayButton={false}
        overlayOpacity={0.6}
        minHeight="100vh"
        enableParallax={true}
        animationIntensity="medium"
      />

      {/* GSAP-Animated Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container">
          <GSAPTextSection>
            <div className="mx-auto max-w-2xl text-center space-y-4 mb-16">
              <h2 className="text-3xl font-heading font-bold tracking-tighter sm:text-4xl">
                Built for the Music Industry
              </h2>
              <p className="text-lg text-muted-foreground">
                Everything you need to create a professional online presence for your music career.
              </p>
            </div>
          </GSAPTextSection>

          <GSAPFeaturesSection className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            <GSAPMusicCard>
              <Card className="h-full hover:shadow-lg transition-shadow duration-300">
                <CardHeader>
                  <Palette className="h-8 w-8 text-primary mb-2" />
                  <CardTitle>Genre-Specific Themes</CardTitle>
                  <CardDescription>
                    5 professionally designed themes tailored for different music genres: Rock, Electronic, Jazz, Classical, and Pop.
                  </CardDescription>
                </CardHeader>
              </Card>
            </GSAPMusicCard>

            <GSAPMusicCard>
              <Card className="h-full hover:shadow-lg transition-shadow duration-300">
                <CardHeader>
                  <Zap className="h-8 w-8 text-primary mb-2" />
                  <CardTitle>GSAP Animations</CardTitle>
                  <CardDescription>
                    Professional-grade animations with GSAP. Smooth parallax, scroll-triggered effects, and genre-specific motion design.
                  </CardDescription>
                </CardHeader>
              </Card>
            </GSAPMusicCard>

            <GSAPMusicCard>
              <Card className="h-full hover:shadow-lg transition-shadow duration-300">
                <CardHeader>
                  <Users className="h-8 w-8 text-primary mb-2" />
                  <CardTitle>30-Minute Setup</CardTitle>
                  <CardDescription>
                    Customize everything for your clients in under 30 minutes. Perfect for agencies and freelancers.
                  </CardDescription>
                </CardHeader>
              </Card>
            </GSAPMusicCard>

            <GSAPMusicCard>
              <Card className="h-full hover:shadow-lg transition-shadow duration-300">
                <CardHeader>
                  <Star className="h-8 w-8 text-primary mb-2" />
                  <CardTitle>Professional Design</CardTitle>
                  <CardDescription>
                    Carefully crafted components with attention to typography, spacing, and visual hierarchy.
                  </CardDescription>
                </CardHeader>
              </Card>
            </GSAPMusicCard>

            <GSAPMusicCard>
              <Card className="h-full hover:shadow-lg transition-shadow duration-300">
                <CardHeader>
                  <Music className="h-8 w-8 text-primary mb-2" />
                  <CardTitle>Music-Focused Features</CardTitle>
                  <CardDescription>
                    Audio players, waveform visualizers, event calendars, and booking forms built specifically for musicians.
                  </CardDescription>
                </CardHeader>
              </Card>
            </GSAPMusicCard>

            <GSAPMusicCard>
              <Card className="h-full hover:shadow-lg transition-shadow duration-300">
                <CardHeader>
                  <Zap className="h-8 w-8 text-primary mb-2" />
                  <CardTitle>Modern Tech Stack</CardTitle>
                  <CardDescription>
                    Next.js 15, TypeScript, Tailwind CSS, shadcn/ui, GSAP animations, and more cutting-edge technologies.
                  </CardDescription>
                </CardHeader>
              </Card>
            </GSAPMusicCard>
          </GSAPFeaturesSection>
        </div>
      </section>

      {/* GSAP-Animated Theme Customization Section */}
      <section className="py-20">
        <div className="container">
          <div className="mx-auto max-w-4xl">
            <GSAPTextSection>
              <div className="text-center space-y-4 mb-12">
                <h2 className="text-3xl font-heading font-bold tracking-tighter sm:text-4xl">
                  Customize Your Style
                </h2>
                <p className="text-lg text-muted-foreground">
                  Try different music genre themes and see how they transform the entire experience with smooth GSAP animations.
                </p>
              </div>
            </GSAPTextSection>
            
            <GSAPTextSection delay={0.3}>
              <ThemeSelector className="mx-auto max-w-2xl" />
            </GSAPTextSection>
          </div>
        </div>
      </section>

      {/* GSAP-Animated Footer */}
      <footer className="border-t border-border/40 py-12">
        <div className="container">
          <GSAPTextSection>
            <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
              <div className="flex items-center gap-2">
                <Music className="h-5 w-5 text-primary" />
                <span className="font-heading font-semibold">MusicTemplate</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Built with Next.js 15, TypeScript, Tailwind CSS, and GSAP. Perfect for music professionals.
              </p>
            </div>
          </GSAPTextSection>
        </div>
      </footer>
    </div>
  );
}