/**
 * Future Nostalgia Hero Section
 * Enhanced hero section with video backgrounds, split text animations, and GSAP effects
 * Features the new Future Nostalgia artwork and branding
 */

'use client';

import React, { useRef, useEffect, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ArrowRight, Play, Volume2, Music } from 'lucide-react';
import { cn } from '@/lib/utils';
import { VideoBackground, videoBackgroundPresets } from '@/components/media/video-background';
import { SplitText, splitTextPresets } from '@/components/animations/split-text';
import { ScrollReveal } from '@/components/animations/scroll-reveal';
import { 
  researchEasings, 
  researchTimings,
  enhancedA11yUtils
} from '@/lib/animations/gsap-config';

interface FutureNostalgiaHeroProps {
  bandData?: {
    name: string;
    tagline?: string;
    description?: string;
    theme_config?: any;
  };
  onCtaClick?: () => void;
  onSecondaryCtaClick?: () => void;
  className?: string;
  minHeight?: string;
}

export function FutureNostalgiaHero({
  bandData = {
    name: 'Future Nostalgia',
    tagline: 'A tribute to the golden age of electronic music',
    description: 'Experience the iconic sounds of 80s and 90s electronic music with spectacular live performances featuring state-of-the-art visuals and authentic analog synthesizers.'
  },
  onCtaClick,
  onSecondaryCtaClick,
  className,
  minHeight = '100vh'
}: FutureNostalgiaHeroProps) {
  const containerRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);

  // Check for reduced motion preference
  const prefersReducedMotion = enhancedA11yUtils.prefersReducedMotion?.() || false;

  // Video sources for Future Nostalgia
  const videoSources = [
    {
      sources: [
        { src: '/assets/videos/future-nostalgia/neon-letters.mp4', type: 'video/mp4' }
      ],
      poster: '/assets/images/future-nostalgia/neon-letters.png',
      fallbackImage: '/assets/images/future-nostalgia/neon-letters.png'
    },
    {
      sources: [
        { src: '/assets/videos/future-nostalgia/logo-animation-1.mp4', type: 'video/mp4' }
      ],
      poster: '/assets/images/future-nostalgia/logo-1.png',
      fallbackImage: '/assets/images/future-nostalgia/logo-1.png'
    },
    {
      sources: [
        { src: '/assets/videos/future-nostalgia/logo-animation-2.mp4', type: 'video/mp4' }
      ],
      poster: '/assets/images/future-nostalgia/logo-2.png',
      fallbackImage: '/assets/images/future-nostalgia/logo-2.png'
    }
  ];

  // Cycle through videos
  useEffect(() => {
    if (prefersReducedMotion) return;

    const interval = setInterval(() => {
      setCurrentVideoIndex((prev) => (prev + 1) % videoSources.length);
    }, 15000); // Change video every 15 seconds

    return () => clearInterval(interval);
  }, [videoSources.length, prefersReducedMotion]);

  // Main GSAP animation timeline
  useGSAP(() => {
    if (!containerRef.current || !contentRef.current || prefersReducedMotion) return;

    const container = containerRef.current;
    const content = contentRef.current;

    // Set initial states
    gsap.set(content, { opacity: 0, y: 50 });

    // Main entrance animation
    const mainTl = gsap.timeline({ delay: 0.5 });

    mainTl
      .to(content, {
        opacity: 1,
        y: 0,
        duration: researchTimings.extended,
        ease: researchEasings.smooth
      })
      .from('.hero-subtitle', {
        opacity: 0,
        y: 20,
        duration: researchTimings.medium,
        ease: researchEasings.smooth
      }, '-=0.5')
      .from('.hero-description', {
        opacity: 0,
        y: 30,
        duration: researchTimings.medium,
        ease: researchEasings.smooth
      }, '-=0.3')
      .from('.hero-cta-buttons', {
        opacity: 0,
        y: 40,
        scale: 0.9,
        duration: researchTimings.medium,
        ease: researchEasings.bounce
      }, '-=0.2')
      .from('.hero-stats', {
        opacity: 0,
        y: 20,
        duration: researchTimings.short,
        ease: researchEasings.smooth
      }, '-=0.1');

    // Floating animation for content
    gsap.to(content, {
      y: -10,
      duration: 4,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1
    });

    // Parallax effect on scroll
    gsap.to(container, {
      yPercent: -20,
      ease: 'none',
      scrollTrigger: {
        trigger: container,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1
      }
    });

  }, { scope: containerRef });

  // Theme configuration from band data
  const themeConfig = bandData.theme_config || {
    primaryColor: '#00ffff',
    secondaryColor: '#ff00ff',
    accentColor: '#ffff00'
  };

  return (
    <section
      ref={containerRef}
      className={cn(
        'relative flex items-center justify-center overflow-hidden',
        className
      )}
      style={{ minHeight }}
    >
      {/* Video Background */}
      <div className="absolute inset-0">
        <VideoBackground
          {...videoBackgroundPresets.hero}
          sources={videoSources[currentVideoIndex].sources}
          poster={videoSources[currentVideoIndex].poster}
          fallbackImage={videoSources[currentVideoIndex].fallbackImage}
          overlay={true}
          overlayOpacity={0.5}
          overlayColor="black"
          animateOnLoad={true}
          reduceMotionFallback={videoSources[currentVideoIndex].fallbackImage}
          onLoaded={() => setIsVideoLoaded(true)}
        />
      </div>

      {/* Content */}
      <div ref={contentRef} className="relative z-10 container px-4 py-20 lg:py-32">
        <div className="mx-auto max-w-5xl text-center space-y-12">
          
          {/* Subtitle with Split Text Animation */}
          {bandData.tagline && (
            <div className="hero-subtitle space-y-4">
              <SplitText
                config={splitTextPresets.typewriterEffect}
                className="text-sm font-medium uppercase tracking-[0.2em] text-cyan-400 opacity-90"
                as="p"
              >
                {bandData.tagline}
              </SplitText>
              <div className="mx-auto w-24 h-px bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-60" />
            </div>
          )}

          {/* Main Title with Spectacular Split Text */}
          <div className="space-y-8">
            <SplitText
              config={{
                ...splitTextPresets.heroTitle,
                variant: 'chars-words',
                easing: 'elastic',
                stagger: 0.05,
                duration: researchTimings.extended
              }}
              className={cn(
                'text-6xl md:text-8xl lg:text-9xl',
                'font-black tracking-tight',
                'text-transparent bg-clip-text',
                'bg-gradient-to-r from-pink-500 via-cyan-400 to-purple-500',
                'drop-shadow-2xl'
              )}
              style={{ fontFamily: 'Orbitron, system-ui, sans-serif' }}
              as="h1"
            >
              {bandData.name}
            </SplitText>
            
            {/* Genre tags with wave animation */}
            <ScrollReveal config={{ variant: 'wave', delay: 1.5, stagger: 0.2 }}>
              <div className="text-xl md:text-2xl font-light text-cyan-300/80">
                <span className="relative inline-block mx-2">Electronic</span>
                <span className="text-pink-400">•</span>
                <span className="relative inline-block mx-2">Synthwave</span>
                <span className="text-cyan-400">•</span>
                <span className="relative inline-block mx-2">Tribute</span>
              </div>
            </ScrollReveal>
          </div>

          {/* Description with Typewriter Effect */}
          {bandData.description && (
            <div className="hero-description">
              <SplitText
                config={{
                  variant: 'typewriter',
                  stagger: 0.02,
                  duration: 0.05,
                  delay: 2
                }}
                className="mx-auto max-w-3xl text-lg md:text-xl text-white/80 leading-relaxed"
                style={{ fontFamily: 'Rajdhani, system-ui, sans-serif' }}
                as="p"
              >
                {bandData.description}
              </SplitText>
            </div>
          )}

          {/* Media Controls */}
          <ScrollReveal config={{ variant: 'scaleIn', delay: 3, stagger: 0.1 }}>
            <div className="flex items-center justify-center gap-6">
              <button className="rounded-full w-20 h-20 p-0 bg-gradient-to-r from-pink-500 to-cyan-500 hover:from-pink-400 hover:to-cyan-400 shadow-2xl shadow-pink-500/25 border border-pink-400/30 transition-all duration-300 hover:scale-110 group">
                <Play className="h-8 w-8 ml-1 text-white drop-shadow-lg mx-auto group-hover:scale-110 transition-transform" />
                <span className="sr-only">Play music</span>
              </button>
              
              <button className="p-4 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white hover:text-cyan-400 hover:bg-white/20 transition-all duration-300 hover:scale-110">
                <Volume2 className="h-6 w-6" />
                <span className="sr-only">Volume control</span>
              </button>

              <button className="p-4 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white hover:text-purple-400 hover:bg-white/20 transition-all duration-300 hover:scale-110">
                <Music className="h-6 w-6" />
                <span className="sr-only">Music library</span>
              </button>
            </div>
          </ScrollReveal>

          {/* Call to Action Buttons */}
          <ScrollReveal config={{ variant: 'elasticIn', delay: 3.5, stagger: 0.2 }}>
            <div className="hero-cta-buttons flex flex-col sm:flex-row gap-6 justify-center">
              <button 
                className="text-lg px-10 py-4 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-bold shadow-2xl shadow-pink-600/30 border border-pink-400/30 rounded-lg transition-all duration-300 hover:scale-105 hover:shadow-pink-500/50"
                onClick={onCtaClick}
              >
                Listen Now
                <ArrowRight className="ml-3 h-5 w-5 inline group-hover:translate-x-1 transition-transform" />
              </button>
              
              <button
                className="text-lg px-10 py-4 bg-transparent border-2 border-cyan-400/50 text-cyan-400 hover:bg-cyan-400/10 hover:border-cyan-400 backdrop-blur-sm font-semibold rounded-lg transition-all duration-300 hover:scale-105"
                onClick={onSecondaryCtaClick}
              >
                View Tour Dates
              </button>
            </div>
          </ScrollReveal>

          {/* Stats with Glitch Effect */}
          <ScrollReveal config={{ variant: 'glitch', delay: 4, stagger: 0.3 }}>
            <div className="hero-stats pt-8">
              <div className="flex flex-col sm:flex-row items-center justify-center gap-8 text-sm text-white/60">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  <span>67.8K TikTok Followers</span>
                </div>
                <div className="hidden sm:block w-px h-4 bg-white/20" />
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-pink-400 rounded-full animate-pulse" style={{ animationDelay: '0.3s' }} />
                  <span>125.4K Spotify Listeners</span>
                </div>
                <div className="hidden sm:block w-px h-4 bg-white/20" />
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse" style={{ animationDelay: '0.6s' }} />
                  <span>Electric Paradise Tour</span>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>

      {/* Video Indicator */}
      {!prefersReducedMotion && (
        <div className="absolute bottom-20 right-8 z-20">
          <div className="flex flex-col gap-2">
            {videoSources.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentVideoIndex(index)}
                className={cn(
                  'w-2 h-8 rounded-full transition-all duration-300',
                  currentVideoIndex === index
                    ? 'bg-cyan-400 shadow-lg shadow-cyan-400/50'
                    : 'bg-white/30 hover:bg-white/50'
                )}
                aria-label={`Switch to video ${index + 1}`}
              />
            ))}
          </div>
        </div>
      )}

      {/* Scroll Indicator */}
      <ScrollReveal config={{ variant: 'bounceIn', delay: 5 }}>
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-10">
          <div className="w-px h-16 bg-gradient-to-b from-white/40 to-transparent relative">
            <div className="absolute top-0 w-px h-6 bg-gradient-to-b from-cyan-400 to-transparent animate-pulse" />
          </div>
        </div>
      </ScrollReveal>

      {/* Additional Visual Effects */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Corner accent gradients */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-radial from-pink-500/10 to-transparent opacity-50" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-radial from-cyan-500/10 to-transparent opacity-50" />
        
        {/* Animated grid overlay */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJyZ2JhKDI1NSwgMjU1LCAyNTUsIDAuMDUpIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-20 animate-pulse" />
      </div>

      {/* CSS for additional effects */}
      <style jsx>{`
        .bg-gradient-radial {
          background: radial-gradient(circle, var(--tw-gradient-stops));
        }

        /* Reduced motion support */
        @media (prefers-reduced-motion: reduce) {
          .animate-pulse,
          .animate-bounce {
            animation: none !important;
          }
          
          /* Show static fallback */
          .absolute.inset-0.bg-[url] {
            opacity: 0.1 !important;
            animation: none !important;
          }
        }
      `}</style>
    </section>
  );
}

export default FutureNostalgiaHero;