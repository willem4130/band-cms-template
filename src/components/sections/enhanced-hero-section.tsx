'use client';

import React, { useEffect, useRef } from 'react';
import { ArrowRight, Play, Volume2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTheme } from '@/components/layout/theme-provider';
import { 
  NeonVoltageAurora, 
  BandNameWavyText, 
  NeonMagneticButton, 
  NeonParticles,
  NeonGlowCursor
} from '@/components/effects';
import { useEffectsConfig } from '@/lib/effects/effects-config';

interface EnhancedHeroSectionProps {
  title?: string;
  subtitle?: string;
  description?: string;
  showPlayButton?: boolean;
  showVolumeControl?: boolean;
  ctaText?: string;
  ctaSecondaryText?: string;
  onCtaClick?: () => void;
  onSecondaryCtaClick?: () => void;
  className?: string;
  minHeight?: string;
  enableEffects?: boolean;
}

/**
 * Enhanced Hero Section with ReactBits-inspired Effects
 * 
 * Integrates Aurora Background, Wavy Text, Magnetic Buttons,
 * Floating Particles, and Glow Cursor for premium visual experience
 */
export function EnhancedHeroSection({
  title = "Neon Voltage",
  subtitle = "Electrifying the Future",
  description = "Experience the synthesis of vintage synthesizer sounds and cutting-edge production techniques. Born from the digital underground, we create sonic experiences that bridge decades and define tomorrow.",
  showPlayButton = true,
  showVolumeControl = true,
  ctaText = "Listen Now",
  ctaSecondaryText = "View Tour Dates",
  onCtaClick,
  onSecondaryCtaClick,
  className,
  minHeight = "100vh",
  enableEffects = true,
}: EnhancedHeroSectionProps) {
  const { themeConfig } = useTheme();
  const { applyGenreConfig } = useEffectsConfig();
  const heroRef = useRef<HTMLElement>(null);

  // Apply electronic genre effects configuration
  useEffect(() => {
    if (enableEffects) {
      applyGenreConfig('electronic');
    }
  }, [applyGenreConfig, enableEffects]);

  return (
    <>
      {/* Global Glow Cursor */}
      {enableEffects && <NeonGlowCursor />}
      
      {/* Global Floating Particles */}
      {enableEffects && <NeonParticles />}

      <section
        ref={heroRef}
        className={cn(
          'relative flex items-center justify-center overflow-hidden',
          'bg-gradient-to-br from-gray-900 via-black to-gray-900',
          className
        )}
        style={{ minHeight }}
      >
        {/* Aurora Background Effect */}
        {enableEffects ? (
          <NeonVoltageAurora className="absolute inset-0">
            <div className="absolute inset-0 bg-black/20" />
          </NeonVoltageAurora>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-pink-900/20 via-cyan-900/20 to-purple-900/20" />
        )}

        {/* Content */}
        <div className="relative z-10 container px-4 py-20 lg:py-32">
          <div className="mx-auto max-w-5xl text-center space-y-12">
            
            {/* Subtitle */}
            {subtitle && (
              <div className="space-y-4">
                <p className="text-sm font-medium uppercase tracking-[0.2em] text-cyan-400 opacity-90 animate-fade-in">
                  {subtitle}
                </p>
                
                {/* Decorative line */}
                <div className="mx-auto w-24 h-px bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-60" />
              </div>
            )}

            {/* Main Title with Wavy Text Effect */}
            <div className="space-y-8">
              {enableEffects ? (
                <BandNameWavyText
                  text={title}
                  className={cn(
                    'text-6xl md:text-8xl lg:text-9xl',
                    'font-black tracking-tight',
                    'drop-shadow-2xl'
                  )}
                  style={{
                    fontFamily: themeConfig.fonts.heading,
                  }}
                />
              ) : (
                <h1
                  className={cn(
                    'text-6xl md:text-8xl lg:text-9xl',
                    'font-black tracking-tight',
                    'text-transparent bg-clip-text',
                    'bg-gradient-to-r from-pink-500 via-cyan-400 to-purple-500',
                    'drop-shadow-2xl animate-fade-in-up'
                  )}
                  style={{
                    fontFamily: themeConfig.fonts.heading,
                  }}
                >
                  {title}
                </h1>
              )}
              
              {/* Subtitle accent */}
              <div className="text-xl md:text-2xl font-light text-cyan-300/80 animate-fade-in-up animation-delay-300">
                <span className="relative">
                  Electronic • Synthwave • Future
                  <div className="absolute -bottom-1 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />
                </span>
              </div>
            </div>

            {/* Description */}
            {description && (
              <p
                className="mx-auto max-w-3xl text-lg md:text-xl text-white/80 leading-relaxed animate-fade-in-up animation-delay-500"
                style={{
                  fontFamily: themeConfig.fonts.body,
                }}
              >
                {description}
              </p>
            )}

            {/* Media Controls */}
            {(showPlayButton || showVolumeControl) && (
              <div className="flex items-center justify-center gap-6 animate-fade-in-up animation-delay-700">
                {showPlayButton && (
                  enableEffects ? (
                    <NeonMagneticButton
                      className="rounded-full w-20 h-20 p-0 bg-gradient-to-r from-pink-500 to-cyan-500 hover:from-pink-400 hover:to-cyan-400 shadow-2xl shadow-pink-500/25 border border-pink-400/30"
                      onClick={() => console.log('Play clicked')}
                    >
                      <Play className="h-8 w-8 ml-1 text-white drop-shadow-lg" />
                      <span className="sr-only">Play music</span>
                    </NeonMagneticButton>
                  ) : (
                    <button className="rounded-full w-20 h-20 p-0 bg-gradient-to-r from-pink-500 to-cyan-500 hover:from-pink-400 hover:to-cyan-400 shadow-2xl shadow-pink-500/25 border border-pink-400/30 transition-all duration-300 hover:scale-110">
                      <Play className="h-8 w-8 ml-1 text-white drop-shadow-lg mx-auto" />
                      <span className="sr-only">Play music</span>
                    </button>
                  )
                )}
                
                {showVolumeControl && (
                  <button className="p-3 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white hover:text-cyan-400 hover:bg-white/20 transition-all duration-300">
                    <Volume2 className="h-6 w-6" />
                    <span className="sr-only">Volume control</span>
                  </button>
                )}
              </div>
            )}

            {/* Call to Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-6 justify-center animate-fade-in-up animation-delay-900">
              {enableEffects ? (
                <NeonMagneticButton
                  className="text-lg px-10 py-4 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-bold shadow-2xl shadow-pink-600/30 border border-pink-400/30"
                  onClick={onCtaClick}
                >
                  {ctaText}
                  <ArrowRight className="ml-3 h-5 w-5" />
                </NeonMagneticButton>
              ) : (
                <button 
                  className="text-lg px-10 py-4 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-bold shadow-2xl shadow-pink-600/30 border border-pink-400/30 rounded-md transition-all duration-300 hover:scale-105"
                  onClick={onCtaClick}
                >
                  {ctaText}
                  <ArrowRight className="ml-3 h-5 w-5 inline" />
                </button>
              )}
              
              {ctaSecondaryText && (
                enableEffects ? (
                  <NeonMagneticButton
                    config={{
                      magneticStrength: 0.2,
                      scaleFactor: 1.05,
                      intensity: 'medium'
                    }}
                    className="text-lg px-10 py-4 bg-transparent border-2 border-cyan-400/50 text-cyan-400 hover:bg-cyan-400/10 hover:border-cyan-400 backdrop-blur-sm font-semibold"
                    onClick={onSecondaryCtaClick}
                  >
                    {ctaSecondaryText}
                  </NeonMagneticButton>
                ) : (
                  <button
                    className="text-lg px-10 py-4 bg-transparent border-2 border-cyan-400/50 text-cyan-400 hover:bg-cyan-400/10 hover:border-cyan-400 backdrop-blur-sm font-semibold rounded-md transition-all duration-300"
                    onClick={onSecondaryCtaClick}
                  >
                    {ctaSecondaryText}
                  </button>
                )
              )}
            </div>

            {/* Social Proof / Stats */}
            <div className="pt-8 animate-fade-in-up animation-delay-1100">
              <div className="flex flex-col sm:flex-row items-center justify-center gap-8 text-sm text-white/60">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  <span>890K TikTok Followers</span>
                </div>
                <div className="hidden sm:block w-px h-4 bg-white/20" />
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-pink-400 rounded-full animate-pulse animation-delay-300" />
                  <span>520K Monthly Listeners</span>
                </div>
                <div className="hidden sm:block w-px h-4 bg-white/20" />
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse animation-delay-600" />
                  <span>World Tour 2024-2025</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-10 animate-bounce">
          <div className="w-px h-16 bg-gradient-to-b from-white/40 to-transparent relative">
            <div className="absolute top-0 w-px h-6 bg-gradient-to-b from-cyan-400 to-transparent animate-pulse" />
          </div>
        </div>

        {/* Additional Visual Elements */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Corner accent gradients */}
          <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-radial from-pink-500/10 to-transparent opacity-50" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-radial from-cyan-500/10 to-transparent opacity-50" />
          
          {/* Grid overlay */}
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJyZ2JhKDI1NSwgMjU1LCAyNTUsIDAuMDUpIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-20" />
        </div>
      </section>

      {/* Enhanced CSS animations */}
      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in {
          animation: fade-in 0.8s ease-out forwards;
        }

        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out forwards;
        }

        .animation-delay-300 {
          animation-delay: 0.3s;
        }

        .animation-delay-500 {
          animation-delay: 0.5s;
        }

        .animation-delay-700 {
          animation-delay: 0.7s;
        }

        .animation-delay-900 {
          animation-delay: 0.9s;
        }

        .animation-delay-1100 {
          animation-delay: 1.1s;
        }

        .bg-gradient-radial {
          background: radial-gradient(circle, var(--tw-gradient-stops));
        }

        /* Responsive optimizations */
        @media (max-width: 768px) {
          .animate-fade-in-up {
            animation-duration: 0.6s;
          }
        }

        /* High contrast mode */
        @media (prefers-contrast: high) {
          .bg-gradient-radial {
            display: none;
          }
        }

        /* Reduced motion support */
        @media (prefers-reduced-motion: reduce) {
          .animate-fade-in,
          .animate-fade-in-up,
          .animate-bounce,
          .animate-pulse {
            animation: none !important;
          }
        }
      `}</style>
    </>
  );
}

// Export enhanced variant specifically for Neon Voltage
export function NeonVoltageHeroSection(props: Partial<EnhancedHeroSectionProps>) {
  return (
    <EnhancedHeroSection
      title="Neon Voltage"
      subtitle="Electrifying the Future"
      description="Experience the synthesis of vintage synthesizer sounds and cutting-edge production techniques. Born from the digital underground, we create sonic experiences that bridge decades and define tomorrow."
      showPlayButton={true}
      showVolumeControl={true}
      ctaText="Listen Now"
      ctaSecondaryText="View Tour Dates"
      enableEffects={true}
      {...props}
    />
  );
}