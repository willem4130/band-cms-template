'use client';

import React, { useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useTheme } from '@/components/layout/theme-provider';
import { genreAnimations, a11yUtils, GSAP_CONFIG } from '@/lib/animations/gsap-config';
import { HeroImage } from '@/components/media/optimized-image';
import { Button } from '@/components/ui/button';
import { Play, ArrowRight, Volume2 } from 'lucide-react';
import { cn } from '@/lib/utils';

// Register GSAP plugins
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

interface GSAPHeroProps {
  title?: string;
  subtitle?: string;
  description?: string;
  backgroundImages?: {
    main: string;
    live: string;
    live2: string;
  };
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
  enableParallax?: boolean;
  animationIntensity?: 'low' | 'medium' | 'high';
}

export function GSAPHero({
  title = "Professional Music Website Template",
  subtitle = "Built for the Music Industry",
  description = "Create stunning, customizable websites for musicians, bands, DJs, and music industry professionals. Built with Next.js 15, optimized for performance and designed for rapid customization.",
  backgroundImages = {
    main: "/images/hero/hero-background-placeholder.png",
    live: "/images/hero/hero-live-placeholder.png",
    live2: "/images/hero/hero-live2-placeholder.png",
  },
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
  enableParallax = true,
  animationIntensity = 'medium',
}: GSAPHeroProps) {
  const { genre, themeConfig } = useTheme();
  
  // Refs for GSAP animations
  const heroRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const descriptionRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const backgroundRef = useRef<HTMLDivElement>(null);
  const scrollIndicatorRef = useRef<HTMLDivElement>(null);
  
  // Animation timeline
  const timelineRef = useRef<gsap.core.Timeline>();

  // Select background image based on genre
  const getBackgroundImage = () => {
    switch (genre) {
      case 'rock':
      case 'electronic':
        return backgroundImages.live2;
      case 'pop':
        return backgroundImages.live;
      default:
        return backgroundImages.main;
    }
  };

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Clear any existing timeline
      if (timelineRef.current) {
        timelineRef.current.kill();
      }

      // Create new timeline
      const tl = gsap.timeline({
        paused: true,
        defaults: {
          ease: GSAP_CONFIG.defaults.ease,
        },
      });

      // Get genre-specific animation settings
      const genreConfig = GSAP_CONFIG.genres[genre] || GSAP_CONFIG.genres.neutral;
      const intensity = animationIntensity;

      // Elements for animation
      const elements = {
        title: titleRef.current!,
        subtitle: subtitleRef.current!,
        cta: ctaRef.current!,
      };

      // Apply genre-specific animations if available
      if (genreAnimations[genre as keyof typeof genreAnimations]) {
        const genreAnimation = genreAnimations[genre as keyof typeof genreAnimations];
        if (genreAnimation.heroEntrance) {
          genreAnimation.heroEntrance(elements);
        }
      } else {
        // Fallback to default animations
        tl.fromTo(elements.subtitle,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: genreConfig.duration * 0.6 }
        )
        .fromTo(elements.title,
          { opacity: 0, y: 30, scale: 0.95 },
          { opacity: 1, y: 0, scale: 1, duration: genreConfig.duration },
          '-=0.3'
        )
        .fromTo(elements.cta,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: genreConfig.duration * 0.8 },
          '-=0.2'
        );
      }

      // Description animation
      if (descriptionRef.current) {
        tl.fromTo(descriptionRef.current,
          { opacity: 0, y: 15 },
          { opacity: 1, y: 0, duration: genreConfig.duration * 0.7 },
          '-=0.4'
        );
      }

      // Scroll indicator animation
      if (scrollIndicatorRef.current) {
        gsap.to(scrollIndicatorRef.current.querySelector('.scroll-line'), {
          scaleY: 0.5,
          duration: 1.5,
          ease: 'power2.inOut',
          yoyo: true,
          repeat: -1,
        });
      }

      // Parallax effect for background
      if (enableParallax && backgroundRef.current) {
        gsap.to(backgroundRef.current, {
          yPercent: -20,
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 1,
            markers: false,
          },
        });
      }

      // Fade out hero content on scroll
      gsap.to([titleRef.current, subtitleRef.current, descriptionRef.current, ctaRef.current], {
        opacity: 0.3,
        y: -50,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 1,
        },
      });

      // Store timeline reference
      timelineRef.current = tl;

      // Respect reduced motion preferences
      if (a11yUtils.prefersReducedMotion()) {
        tl.duration(0.1);
      }

      // Play animation
      tl.play();

    }, heroRef);

    // Cleanup
    return () => {
      ctx.revert();
      if (timelineRef.current) {
        timelineRef.current.kill();
      }
    };
  }, [genre, animationIntensity, enableParallax]);

  // Handle scroll to next section
  const handleScrollDown = () => {
    const nextSection = document.querySelector('section:nth-of-type(2)');
    if (nextSection) {
      nextSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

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
            src={getBackgroundImage()}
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
              style={{ opacity: 0 }} // Initial state for GSAP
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
              'drop-shadow-lg',
              // Genre-specific styling
              genre === 'rock' && 'text-shadow-lg font-black',
              genre === 'electronic' && 'bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent',
              genre === 'jazz' && 'font-serif italic',
              genre === 'classical' && 'font-serif tracking-wide',
              genre === 'pop' && 'font-bold bg-gradient-to-r from-pink-400 to-yellow-400 bg-clip-text text-transparent'
            )}
            style={{
              fontFamily: themeConfig.fonts.heading,
              opacity: 0, // Initial state for GSAP
            }}
          >
            {title.split(' ').map((word, index) => (
              <span
                key={index}
                className={cn(
                  index === title.split(' ').length - 1 && genre === 'neutral' ? 'text-primary' : '',
                  // Genre-specific word highlighting
                  index === title.split(' ').length - 1 && genre === 'rock' ? 'text-red-500' : '',
                  index === title.split(' ').length - 1 && genre === 'electronic' ? 'text-cyan-400' : '',
                  index === title.split(' ').length - 1 && genre === 'jazz' ? 'text-amber-400' : '',
                  index === title.split(' ').length - 1 && genre === 'classical' ? 'text-purple-300' : '',
                  index === title.split(' ').length - 1 && genre === 'pop' ? 'text-pink-400' : ''
                )}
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
                fontFamily: themeConfig.fonts.body,
                opacity: 0, // Initial state for GSAP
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
                  className="rounded-full w-16 h-16 p-0 hover:scale-110 transition-transform duration-300"
                >
                  <Play className="h-6 w-6 ml-1" />
                  <span className="sr-only">Play music</span>
                </Button>
              )}
              {showVolumeControl && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-white hover:text-primary transition-colors duration-300"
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
            style={{ opacity: 0 }} // Initial state for GSAP
          >
            <Button
              size="lg"
              className={cn(
                "text-lg px-8 transition-all duration-300 hover:scale-105",
                "bg-primary hover:bg-primary/90",
                // Genre-specific CTA styling
                genre === 'rock' && 'bg-red-600 hover:bg-red-700 shadow-lg shadow-red-900/50',
                genre === 'electronic' && 'bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600',
                genre === 'jazz' && 'bg-amber-600 hover:bg-amber-700',
                genre === 'classical' && 'bg-purple-600 hover:bg-purple-700',
                genre === 'pop' && 'bg-gradient-to-r from-pink-500 to-yellow-500 hover:from-pink-600 hover:to-yellow-600'
              )}
              onClick={onCtaClick}
            >
              {ctaText}
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            {ctaSecondaryText && (
              <Button
                variant="outline"
                size="lg"
                className="text-lg px-8 border-white text-white hover:bg-white hover:text-background transition-all duration-300 hover:scale-105"
                onClick={onSecondaryCtaClick}
              >
                {ctaSecondaryText}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div 
        ref={scrollIndicatorRef}
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-10 cursor-pointer"
        onClick={handleScrollDown}
      >
        <div className="w-px h-16 bg-white/30 relative">
          <div className="scroll-line absolute top-0 w-px h-4 bg-white origin-top" />
        </div>
        <p className="text-white/70 text-xs mt-2 text-center">Scroll</p>
      </div>
    </section>
  );
}

// Export genre-specific variants
export function GSAPRockHero(props: Partial<GSAPHeroProps>) {
  return (
    <GSAPHero
      title="Rock Your World"
      subtitle="Unleash the Power"
      overlayOpacity={0.7}
      showPlayButton={true}
      animationIntensity="high"
      {...props}
    />
  );
}

export function GSAPElectronicHero(props: Partial<GSAPHeroProps>) {
  return (
    <GSAPHero
      title="Electronic Beats"
      subtitle="Feel the Future"
      overlayOpacity={0.5}
      showPlayButton={true}
      showVolumeControl={true}
      animationIntensity="high"
      enableParallax={true}
      {...props}
    />
  );
}

export function GSAPJazzHero(props: Partial<GSAPHeroProps>) {
  return (
    <GSAPHero
      title="Smooth Jazz Experience"
      subtitle="Timeless Elegance"
      overlayOpacity={0.4}
      animationIntensity="medium"
      {...props}
    />
  );
}

export function GSAPClassicalHero(props: Partial<GSAPHeroProps>) {
  return (
    <GSAPHero
      title="Classical Excellence"
      subtitle="Refined Artistry"
      overlayOpacity={0.3}
      animationIntensity="low"
      {...props}
    />
  );
}

export function GSAPPopHero(props: Partial<GSAPHeroProps>) {
  return (
    <GSAPHero
      title="Pop Sensation"
      subtitle="Chart-Topping Hits"
      overlayOpacity={0.6}
      showPlayButton={true}
      animationIntensity="high"
      {...props}
    />
  );
}