'use client';

import React, { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { HeroImage } from '@/components/media/optimized-image';
import { useTheme } from '@/components/layout/theme-provider';
import { ArrowRight, Play, Volume2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface HeroSectionProps {
  title?: string;
  subtitle?: string;
  description?: string;
  backgroundImage?: string;
  backgroundVideo?: string;
  showPlayButton?: boolean;
  showVolumeControl?: boolean;
  ctaText?: string;
  ctaSecondaryText?: string;
  onCtaClick?: () => void;
  onSecondaryCtaClick?: () => void;
  className?: string;
  overlay?: boolean;
  overlayOpacity?: number;
  minHeight?: string;
}

export function HeroSection({
  title = "Professional Music Website Template",
  subtitle = "Built for the Music Industry",
  description = "Create stunning, customizable websites for musicians, bands, DJs, and music industry professionals. Built with Next.js 15, optimized for performance and designed for rapid customization.",
  backgroundImage = "/images/hero/hero-background-placeholder.png",
  backgroundVideo,
  showPlayButton = false,
  showVolumeControl = false,
  ctaText = "Get Started",
  ctaSecondaryText = "View Demo",
  onCtaClick,
  onSecondaryCtaClick,
  className,
  overlay = true,
  overlayOpacity = 0.6,
  minHeight = "100vh",
}: HeroSectionProps) {
  const { themeConfig } = useTheme();
  const heroRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const descriptionRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const backgroundRef = useRef<HTMLDivElement>(null);

  // GSAP animation setup (placeholder for future implementation)
  useEffect(() => {
    // This will be implemented when we add GSAP
    // For now, we're setting up the refs and structure for optimal GSAP performance
    
    if (heroRef.current) {
      // Optimize for GSAP animations
      heroRef.current.style.willChange = 'transform';
      heroRef.current.style.backfaceVisibility = 'hidden';
    }
  }, []);

  return (
    <section
      ref={heroRef}
      className={cn(
        'relative flex items-center justify-center overflow-hidden',
        'bg-background text-foreground',
        className
      )}
      style={{ minHeight }}
    >
      {/* Background Media */}
      <div
        ref={backgroundRef}
        className="absolute inset-0 z-0"
      >
        {backgroundVideo ? (
          <video
            className="w-full h-full object-cover"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
          >
            <source src={backgroundVideo} type="video/mp4" />
          </video>
        ) : (
          <HeroImage
            src={backgroundImage}
            alt="Hero background"
            width={1920}
            height={1080}
            className="w-full h-full"
            overlay={overlay}
            overlayOpacity={overlayOpacity}
            priority
          />
        )}
      </div>

      {/* Content */}
      <div className="relative z-10 container px-4 py-20 lg:py-32">
        <div className="mx-auto max-w-4xl text-center space-y-8">
          {/* Subtitle */}
          {subtitle && (
            <p
              ref={subtitleRef}
              className="text-sm font-medium uppercase tracking-wider text-primary opacity-90"
            >
              {subtitle}
            </p>
          )}

          {/* Main Title */}
          <h1
            ref={titleRef}
            className={cn(
              'text-4xl font-heading font-bold tracking-tighter text-white',
              'sm:text-5xl md:text-6xl lg:text-7xl',
              'drop-shadow-lg'
            )}
            style={{
              fontFamily: themeConfig.typography.display.family,
            }}
          >
            {title.split(' ').map((word, index) => (
              <span
                key={index}
                className={index === title.split(' ').length - 1 ? 'text-primary' : ''}
              >
                {word}{' '}
              </span>
            ))}
          </h1>

          {/* Description */}
          {description && (
            <p
              ref={descriptionRef}
              className="mx-auto max-w-2xl text-lg text-white/90 sm:text-xl drop-shadow-md"
              style={{
                fontFamily: themeConfig.typography.primary.family,
              }}
            >
              {description}
            </p>
          )}

          {/* Media Controls */}
          {(showPlayButton || showVolumeControl) && (
            <div className="flex items-center justify-center gap-4">
              {showPlayButton && (
                <Button
                  variant="secondary"
                  size="lg"
                  className="rounded-full w-16 h-16 p-0"
                >
                  <Play className="h-6 w-6 ml-1" />
                  <span className="sr-only">Play music</span>
                </Button>
              )}
              {showVolumeControl && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-white hover:text-primary"
                >
                  <Volume2 className="h-5 w-5" />
                  <span className="sr-only">Volume control</span>
                </Button>
              )}
            </div>
          )}

          {/* Call to Action Buttons */}
          <div
            ref={ctaRef}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Button
              size="lg"
              className="text-lg px-8 bg-primary hover:bg-primary/90"
              onClick={onCtaClick}
            >
              {ctaText}
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            {ctaSecondaryText && (
              <Button
                variant="outline"
                size="lg"
                className="text-lg px-8 border-white text-white hover:bg-white hover:text-background"
                onClick={onSecondaryCtaClick}
              >
                {ctaSecondaryText}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-10">
        <div className="w-px h-16 bg-white/30 relative">
          <div className="absolute top-0 w-px h-4 bg-white animate-pulse" />
        </div>
      </div>
    </section>
  );
}

// Pre-configured hero variants for different music genres
export function RockHeroSection(props: Partial<HeroSectionProps>) {
  return (
    <HeroSection
      title="Rock Your World"
      subtitle="Unleash the Power"
      overlayOpacity={0.7}
      showPlayButton={true}
      {...props}
    />
  );
}

export function ElectronicHeroSection(props: Partial<HeroSectionProps>) {
  return (
    <HeroSection
      title="Electronic Beats"
      subtitle="Feel the Future"
      overlayOpacity={0.5}
      showPlayButton={true}
      showVolumeControl={true}
      {...props}
    />
  );
}

export function JazzHeroSection(props: Partial<HeroSectionProps>) {
  return (
    <HeroSection
      title="Smooth Jazz Experience"
      subtitle="Timeless Elegance"
      overlayOpacity={0.4}
      {...props}
    />
  );
}

export function ClassicalHeroSection(props: Partial<HeroSectionProps>) {
  return (
    <HeroSection
      title="Classical Excellence"
      subtitle="Refined Artistry"
      overlayOpacity={0.3}
      {...props}
    />
  );
}

export function PopHeroSection(props: Partial<HeroSectionProps>) {
  return (
    <HeroSection
      title="Pop Sensation"
      subtitle="Chart-Topping Hits"
      overlayOpacity={0.6}
      showPlayButton={true}
      {...props}
    />
  );
}