'use client';

import React, { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { HeroImage } from '@/components/media/optimized-image';
import { useTheme } from '@/components/layout/theme-provider';
import { ArrowRight, Play, Volume2, Zap, Music } from 'lucide-react';
import { cn } from '@/lib/utils';
import neonVoltageData from '@/data/neon-voltage-data';
import { heroVariants } from '@/lib/variants/hero-variants';
import { useConfigurableGSAP } from '@/hooks/gsap/use-configurable-gsap';
import { useResponsiveAnimation } from '@/hooks/gsap/use-responsive-animation';
import { getPresetById, presetToConfig } from '@/lib/gsap/presets';
import type { GSAPConfig } from '@/types/animation';
// import { useCustomizationStore } from '@/lib/store/customization-store';

interface NeonVoltageHeroProps {
  className?: string;
  backgroundVideo?: string;
  showPlayButton?: boolean;
  showVolumeControl?: boolean;
  onCtaClick?: () => void;
  onSecondaryCtaClick?: () => void;
  // Animation configuration props
  animationEnabled?: boolean;
  customAnimations?: GSAPConfig[];
  usePresetAnimations?: boolean;
}

export function NeonVoltageHero({
  className,
  backgroundVideo = "/videos/hero/hero-video-1.mp4",
  showPlayButton = true,
  showVolumeControl = true,
  onCtaClick,
  onSecondaryCtaClick,
  animationEnabled = true,
  customAnimations,
  usePresetAnimations = true,
}: NeonVoltageHeroProps) {
  const { themeConfig } = useTheme();
  // const { heroCustomization, colorCustomization, activeGenre } = useCustomizationStore();
  
  // Default values for standalone version
  const heroCustomization = {
    layout: 'center' as const,
    intensity: 'high' as const,
    colorVariation: 'primary' as const,
    backgroundType: 'video' as const,
    contentDensity: 'rich' as const
  };
  const activeGenre = 'electronic' as const;
  
  const heroRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const descriptionRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const backgroundRef = useRef<HTMLDivElement>(null);

  // Create animation configurations
  const createAnimationConfigs = (): GSAPConfig[] => {
    if (customAnimations) return customAnimations;
    if (!usePresetAnimations) return [];

    const configs: GSAPConfig[] = [];

    // Hero title entrance animation based on genre
    const titlePreset = getPresetById(`${activeGenre}-hero-entrance`) || getPresetById('hero-title-entrance');
    if (titlePreset) {
      configs.push(presetToConfig(titlePreset, '[data-hero-title]', {
        id: 'hero-title-animation',
        name: 'Hero Title Animation',
      }));
    }

    // Subtitle animation
    configs.push({
      id: 'hero-subtitle-animation',
      name: 'Hero Subtitle Animation',
      selector: '[data-hero-subtitle]',
      trigger: { type: 'load', delay: 0.3 },
      from: { opacity: 0, y: 20, skewY: 2 },
      to: { opacity: 1, y: 0, skewY: 0 },
      timeline: {
        duration: 0.8,
        ease: 'power2.out'
      }
    });

    // Description animation
    configs.push({
      id: 'hero-description-animation',
      name: 'Hero Description Animation',
      selector: '[data-hero-description]',
      trigger: { type: 'load', delay: 0.6 },
      from: { opacity: 0, y: 15 },
      to: { opacity: 1, y: 0 },
      timeline: {
        duration: 0.8,
        ease: 'power2.out'
      }
    });

    // CTA buttons animation
    const ctaPreset = getPresetById('hero-cta-sequence');
    if (ctaPreset) {
      configs.push(presetToConfig(ctaPreset, '[data-hero-cta]', {
        id: 'hero-cta-animation',
        name: 'Hero CTA Animation',
        trigger: { type: 'load', delay: 0.9 },
      }));
    }

    // Background parallax if video
    if (heroCustomization.backgroundType === 'video') {
      configs.push({
        id: 'hero-background-parallax',
        name: 'Hero Background Parallax',
        selector: '[data-hero-background]',
        trigger: { type: 'scroll' },
        to: { yPercent: -25 },
        scrollTrigger: {
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1,
        },
      });
    }

    return configs;
  };

  // Setup responsive animation configurations
  const responsiveAnimation = useResponsiveAnimation({
    baseConfig: createAnimationConfigs()[0] || {
      id: 'hero-fallback',
      name: 'Hero Fallback',
      selector: '[data-hero-title]',
      trigger: { type: 'load' },
      to: { opacity: 1 },
    },
    configs: {
      mobile: {
        timeline: { duration: 0.6, stagger: { each: 0.08 } },
        to: { y: 0, scale: 1 },
        from: { y: 20, scale: 0.95 },
      },
      tablet: {
        timeline: { duration: 0.8, stagger: { each: 0.1 } },
        to: { y: 0, scale: 1 },
        from: { y: 30, scale: 0.9 },
      },
      desktop: {
        timeline: { duration: 1.0, stagger: { each: 0.12 } },
        to: { y: 0, scale: 1 },
        from: { y: 40, scale: 0.85 },
      },
    },
  });

  // Main animation hook for all hero animations
  const heroAnimation = useConfigurableGSAP({
    config: createAnimationConfigs(),
    enabled: animationEnabled,
    autoPlay: true,
    debug: process.env.NODE_ENV === 'development',
  });

  // Performance optimization effect
  useEffect(() => {
    if (heroRef.current && animationEnabled) {
      // Optimize for GSAP animations
      heroRef.current.style.willChange = 'transform';
      heroRef.current.style.backfaceVisibility = 'hidden';
      
      // Force GPU acceleration for child elements
      const animatedElements = [titleRef.current, subtitleRef.current, descriptionRef.current, ctaRef.current];
      animatedElements.forEach(el => {
        if (el) {
          el.style.willChange = 'transform, opacity';
          el.style.backfaceVisibility = 'hidden';
        }
      });
    }

    return () => {
      // Cleanup will-change to save GPU memory
      if (heroRef.current) {
        heroRef.current.style.willChange = 'auto';
        const animatedElements = [titleRef.current, subtitleRef.current, descriptionRef.current, ctaRef.current];
        animatedElements.forEach(el => {
          if (el) el.style.willChange = 'auto';
        });
      }
    };
  }, [animationEnabled]);

  // Generate hero variant classes
  const heroClasses = heroVariants({
    genre: activeGenre || 'electronic',
    layout: heroCustomization.layout || 'center',
    intensity: heroCustomization.intensity || 'high',
    colorVariation: heroCustomization.colorVariation || 'primary',
    backgroundType: heroCustomization.backgroundType || 'video',
    contentDensity: heroCustomization.contentDensity || 'rich'
  });

  return (
    <section
      ref={heroRef}
      className={cn(
        heroClasses,
        'min-h-screen relative overflow-hidden',
        className
      )}
      style={{
        '--neon-pink': neonVoltageData.brandColors.primary.neonPink,
        '--electric-cyan': neonVoltageData.brandColors.primary.electricCyan,
        '--volt-purple': neonVoltageData.brandColors.primary.voltPurple,
        '--neon-green': neonVoltageData.brandColors.primary.neonGreen,
      } as React.CSSProperties}
    >
      {/* Background Media */}
      <div
        ref={backgroundRef}
        className="absolute inset-0 z-0"
        data-hero-background
      >
        {heroCustomization.backgroundType === 'video' && backgroundVideo ? (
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
            src="/images/hero/neon-voltage-live.png"
            alt="Neon Voltage live performance"
            width={1920}
            height={1080}
            className="w-full h-full"
            overlay={true}
            overlayOpacity={0.7}
            priority
          />
        )}
        
        {/* Neon Grid Overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,0,128,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,255,0.1)_1px,transparent_1px)] bg-[size:50px_50px] opacity-30" />
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
      </div>

      {/* Content */}
      <div className="relative z-10 container px-4 py-20 lg:py-32">
        <div className="mx-auto max-w-4xl text-center space-y-8">
          {/* Band Genre Tag */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-pink-500/20 to-cyan-500/20 border border-pink-500/30 backdrop-blur-sm">
            <Zap className="h-4 w-4 text-pink-400" />
            <span className="text-sm font-medium uppercase tracking-wider text-cyan-300">
              {neonVoltageData.bandInfo.genre}
            </span>
          </div>

          {/* Main Title */}
          <h1
            ref={titleRef}
            data-hero-title
            className={cn(
              'text-4xl font-heading font-bold tracking-tighter',
              'sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl',
              'bg-gradient-to-r from-pink-400 via-cyan-300 to-purple-400 bg-clip-text text-transparent',
              'drop-shadow-2xl animate-pulse'
            )}
            style={{
              fontFamily: 'Orbitron, system-ui, sans-serif',
              textShadow: `
                0 0 20px ${neonVoltageData.brandColors.primary.neonPink}40,
                0 0 40px ${neonVoltageData.brandColors.primary.electricCyan}20,
                0 0 60px ${neonVoltageData.brandColors.primary.voltPurple}10
              `
            }}
          >
            {neonVoltageData.bandInfo.name.split(' ').map((word, index) => (
              <span
                key={index}
                className={cn(
                  index === 0 ? 'text-pink-400' : 'text-cyan-300',
                  'inline-block'
                )}
              >
                {word}{index === 0 ? ' ' : ''}
              </span>
            ))}
          </h1>

          {/* Tagline */}
          <p
            ref={subtitleRef}
            data-hero-subtitle
            className="text-xl sm:text-2xl text-white/90 font-medium tracking-wide"
            style={{
              fontFamily: 'Rajdhani, system-ui, sans-serif',
              textShadow: '0 2px 4px rgba(0,0,0,0.8)'
            }}
          >
            {neonVoltageData.bandInfo.tagline}
          </p>

          {/* Description */}
          <p
            ref={descriptionRef}
            data-hero-description
            className="mx-auto max-w-2xl text-lg text-white/80 leading-relaxed"
            style={{
              fontFamily: 'Rajdhani, system-ui, sans-serif',
            }}
          >
            Experience the electrifying fusion of vintage synthesizers and cutting-edge production. 
            Join the digital revolution that&apos;s redefining electronic music.
          </p>

          {/* Current Album/Tour Info */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 text-sm">
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-black/40 border border-pink-500/30">
              <Music className="h-4 w-4 text-pink-400" />
              <span className="text-white">
                Latest: <span className="text-cyan-300 font-semibold">{neonVoltageData.discography[2].title}</span>
              </span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-black/40 border border-cyan-500/30">
              <Zap className="h-4 w-4 text-cyan-400" />
              <span className="text-white">
                Tour: <span className="text-pink-300 font-semibold">World Tour 2024-25</span>
              </span>
            </div>
          </div>

          {/* Media Controls */}
          {(showPlayButton || showVolumeControl) && (
            <div className="flex items-center justify-center gap-4">
              {showPlayButton && (
                <Button
                  variant="secondary"
                  size="lg"
                  className="rounded-full w-16 h-16 p-0 bg-gradient-to-r from-pink-500 to-cyan-500 hover:from-pink-600 hover:to-cyan-600 border-2 border-white/20 shadow-[0_0_20px_rgba(255,0,128,0.5)]"
                >
                  <Play className="h-6 w-6 ml-1 text-white" />
                  <span className="sr-only">Play latest track</span>
                </Button>
              )}
              {showVolumeControl && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-white hover:text-cyan-300 hover:bg-white/10"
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
            data-hero-cta
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Button
              size="lg"
              className={cn(
                "text-lg px-8 py-4 font-semibold tracking-wide",
                "bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700",
                "border border-pink-400/50 shadow-[0_0_20px_rgba(255,0,128,0.3)]",
                "hover:shadow-[0_0_30px_rgba(255,0,128,0.5)] transition-all duration-300",
                "hover:scale-105"
              )}
              onClick={onCtaClick}
            >
              Listen Now
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              className={cn(
                "text-lg px-8 py-4 font-semibold tracking-wide",
                "border-2 border-cyan-400 text-cyan-300 hover:bg-cyan-400/10",
                "hover:text-cyan-200 hover:border-cyan-300",
                "shadow-[0_0_15px_rgba(0,255,255,0.2)]",
                "hover:shadow-[0_0_25px_rgba(0,255,255,0.4)] transition-all duration-300"
              )}
              onClick={onSecondaryCtaClick}
            >
              Tour Dates
            </Button>
          </div>

          {/* Social Stats */}
          <div className="flex items-center justify-center gap-8 text-xs text-white/60">
            {neonVoltageData.socialMedia.slice(0, 3).map((social, index) => (
              <div key={index} className="text-center">
                <div className="font-semibold text-white/80">{social.followers}</div>
                <div>{social.platform}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Animated Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-10">
        <div className="flex flex-col items-center gap-2">
          <div className="text-xs text-white/60 uppercase tracking-wider">Scroll</div>
          <div className="w-px h-16 bg-gradient-to-b from-cyan-400/60 to-transparent relative">
            <div className="absolute top-0 w-px h-4 bg-cyan-400 animate-pulse" />
          </div>
        </div>
      </div>

      {/* Floating Particles Effect (CSS-only) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-cyan-400/30 rounded-full animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${2 + Math.random() * 3}s`
            }}
          />
        ))}
      </div>
    </section>
  );
}

// Export as default for easy import
export default NeonVoltageHero;