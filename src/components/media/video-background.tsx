/**
 * Video Background Component
 * High-performance video backgrounds with GSAP animations and accessibility support
 * Features: Auto-play, muted, loop, fallback images, performance optimizations
 */

'use client';

import React, { useRef, useState, useEffect } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { 
  researchEasings, 
  researchTimings,
  enhancedA11yUtils
} from '@/lib/animations/gsap-config';
import { cn } from '@/lib/utils';
import { Play, Pause, Volume2, VolumeX } from 'lucide-react';

// Video source interface
interface VideoSource {
  src: string;
  type: string;
  quality?: '720p' | '1080p' | '4k';
}

// Component props
interface VideoBackgroundProps {
  sources: VideoSource[];
  poster?: string;
  fallbackImage?: string;
  className?: string;
  
  // Video properties
  autoPlay?: boolean;
  muted?: boolean;
  loop?: boolean;
  preload?: 'none' | 'metadata' | 'auto';
  
  // Layout options
  objectFit?: 'cover' | 'contain' | 'fill' | 'scale-down';
  overlay?: boolean;
  overlayOpacity?: number;
  overlayColor?: string;
  
  // Animation options
  animateOnLoad?: boolean;
  scrollAnimation?: boolean;
  parallax?: boolean;
  parallaxSpeed?: number;
  
  // Performance options
  lazyLoad?: boolean;
  pauseOnInvisible?: boolean;
  reduceMotionFallback?: string;
  
  // Controls
  showControls?: boolean;
  allowFullscreen?: boolean;
  
  // Callbacks
  onLoadStart?: () => void;
  onLoaded?: () => void;
  onError?: (error: string) => void;
  onPlay?: () => void;
  onPause?: () => void;
}

// Default props
const defaultProps: Partial<VideoBackgroundProps> = {
  autoPlay: true,
  muted: true,
  loop: true,
  preload: 'metadata',
  objectFit: 'cover',
  overlay: false,
  overlayOpacity: 0.3,
  overlayColor: 'black',
  animateOnLoad: true,
  scrollAnimation: false,
  parallax: false,
  parallaxSpeed: 0.5,
  lazyLoad: true,
  pauseOnInvisible: true,
  showControls: false,
  allowFullscreen: false
};

export function VideoBackground(props: VideoBackgroundProps) {
  const finalProps = { ...defaultProps, ...props };
  const {
    sources,
    poster,
    fallbackImage,
    className,
    autoPlay,
    muted,
    loop,
    preload,
    objectFit,
    overlay,
    overlayOpacity,
    overlayColor,
    animateOnLoad,
    scrollAnimation,
    parallax,
    parallaxSpeed,
    lazyLoad,
    pauseOnInvisible,
    reduceMotionFallback,
    showControls,
    allowFullscreen,
    onLoadStart,
    onLoaded,
    onError,
    onPlay,
    onPause
  } = finalProps;

  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  
  const [isLoaded, setIsLoaded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(muted ?? true);
  const [hasError, setHasError] = useState(false);
  const [isInView, setIsInView] = useState(false);

  // Check for reduced motion preference
  const prefersReducedMotion = enhancedA11yUtils.prefersReducedMotion?.() || false;

  // Intersection Observer for performance optimization
  useEffect(() => {
    if (!containerRef.current || !pauseOnInvisible) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
        
        if (videoRef.current) {
          if (entry.isIntersecting) {
            if (autoPlay && !prefersReducedMotion) {
              videoRef.current.play().catch(console.warn);
            }
          } else {
            videoRef.current.pause();
          }
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [autoPlay, pauseOnInvisible, prefersReducedMotion]);

  // Video event handlers
  const handleLoadStart = () => {
    onLoadStart?.();
  };

  const handleLoaded = () => {
    setIsLoaded(true);
    setHasError(false);
    onLoaded?.();
  };

  const handleError = (e: React.SyntheticEvent<HTMLVideoElement, Event>) => {
    const error = 'Video failed to load';
    setHasError(true);
    setIsLoaded(false);
    onError?.(error);
    console.warn('Video background error:', error);
  };

  const handlePlay = () => {
    setIsPlaying(true);
    onPlay?.();
  };

  const handlePause = () => {
    setIsPlaying(false);
    onPause?.();
  };

  // Control handlers
  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch(console.warn);
      }
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  // GSAP animations
  useGSAP(() => {
    if (!containerRef.current || prefersReducedMotion) return;

    const container = containerRef.current;
    const video = videoRef.current;
    const overlay = overlayRef.current;

    // Initial load animation
    if (animateOnLoad && isLoaded) {
      const loadTl = gsap.timeline();
      
      loadTl.fromTo(video,
        { opacity: 0, scale: 1.1 },
        {
          opacity: 1,
          scale: 1,
          duration: researchTimings.extended,
          ease: researchEasings.smooth
        }
      );

      if (overlay) {
        loadTl.fromTo(overlay,
          { opacity: 0 },
          {
            opacity: overlayOpacity,
            duration: researchTimings.medium,
            ease: researchEasings.natural
          },
          '-=0.5'
        );
      }
    }

    // Scroll-based animations
    if (scrollAnimation && video) {
      gsap.to(video, {
        yPercent: parallax ? -50 * (parallaxSpeed || 0.5) : 0,
        ease: 'none',
        scrollTrigger: {
          trigger: container,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
          invalidateOnRefresh: true
        }
      });
    }

    // Parallax effect
    if (parallax && video) {
      gsap.to(video, {
        yPercent: -20,
        ease: 'none',
        scrollTrigger: {
          trigger: container,
          start: 'top bottom',
          end: 'bottom top',
          scrub: parallaxSpeed,
          invalidateOnRefresh: true
        }
      });
    }

  }, { scope: containerRef, dependencies: [isLoaded, animateOnLoad, scrollAnimation, parallax] });

  // Handle reduced motion fallback
  if (prefersReducedMotion && reduceMotionFallback) {
    return (
      <div
        ref={containerRef}
        className={cn(
          'relative w-full h-full overflow-hidden',
          className
        )}
      >
        <img
          src={reduceMotionFallback}
          alt="Video background fallback"
          className={cn(
            'w-full h-full',
            `object-${objectFit}`
          )}
        />
        {overlay && (
          <div
            className="absolute inset-0"
            style={{
              backgroundColor: overlayColor,
              opacity: overlayOpacity
            }}
          />
        )}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative w-full h-full overflow-hidden',
        className
      )}
    >
      {/* Video Element */}
      <video
        ref={videoRef}
        className={cn(
          'w-full h-full',
          `object-${objectFit}`,
          hasError ? 'hidden' : 'block'
        )}
        autoPlay={autoPlay && !prefersReducedMotion}
        muted={muted}
        loop={loop}
        playsInline
        preload={preload}
        poster={poster}
        onLoadStart={handleLoadStart}
        onLoadedData={handleLoaded}
        onError={handleError}
        onPlay={handlePlay}
        onPause={handlePause}
        style={{
          opacity: isLoaded ? 1 : 0,
          transition: 'opacity 0.3s ease'
        }}
      >
        {sources.map((source, index) => (
          <source
            key={index}
            src={source.src}
            type={source.type}
          />
        ))}
        
        {/* Fallback content */}
        Your browser does not support the video tag.
      </video>

      {/* Fallback Image */}
      {(hasError || !isLoaded) && fallbackImage && (
        <img
          src={fallbackImage}
          alt="Video background fallback"
          className={cn(
            'absolute inset-0 w-full h-full',
            `object-${objectFit}`
          )}
        />
      )}

      {/* Overlay */}
      {overlay && (
        <div
          ref={overlayRef}
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundColor: overlayColor,
            opacity: overlayOpacity
          }}
        />
      )}

      {/* Controls */}
      {showControls && isLoaded && !hasError && (
        <div className="absolute bottom-4 right-4 flex gap-2">
          <button
            onClick={togglePlay}
            className="p-2 bg-black/50 hover:bg-black/70 rounded-full text-white transition-colors"
            aria-label={isPlaying ? 'Pause video' : 'Play video'}
          >
            {isPlaying ? (
              <Pause className="h-4 w-4" />
            ) : (
              <Play className="h-4 w-4" />
            )}
          </button>
          
          <button
            onClick={toggleMute}
            className="p-2 bg-black/50 hover:bg-black/70 rounded-full text-white transition-colors"
            aria-label={isMuted ? 'Unmute video' : 'Mute video'}
          >
            {isMuted ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </button>
        </div>
      )}

      {/* Loading indicator */}
      {!isLoaded && !hasError && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
          <div className="flex items-center gap-3 text-white">
            <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            <span className="text-sm">Loading video...</span>
          </div>
        </div>
      )}

      {/* Error state */}
      {hasError && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900 text-white">
          <div className="text-center">
            <p className="text-sm opacity-80">Video unavailable</p>
            {fallbackImage && (
              <p className="text-xs opacity-60 mt-1">Showing fallback image</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// Preset configurations for common use cases
export const videoBackgroundPresets = {
  hero: {
    autoPlay: true,
    muted: true,
    loop: true,
    overlay: true,
    overlayOpacity: 0.4,
    overlayColor: 'black',
    animateOnLoad: true,
    objectFit: 'cover' as const,
    pauseOnInvisible: false
  },
  
  section: {
    autoPlay: true,
    muted: true,
    loop: true,
    overlay: true,
    overlayOpacity: 0.6,
    overlayColor: 'black',
    scrollAnimation: true,
    parallax: true,
    parallaxSpeed: 0.3,
    pauseOnInvisible: true
  },
  
  ambient: {
    autoPlay: true,
    muted: true,
    loop: true,
    overlay: true,
    overlayOpacity: 0.8,
    overlayColor: 'black',
    animateOnLoad: false,
    pauseOnInvisible: true,
    objectFit: 'cover' as const
  }
} as const;

export default VideoBackground;