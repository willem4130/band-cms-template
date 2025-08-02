'use client'

import { useRef, useEffect, useCallback } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { VideoBackground } from '@/components/media/video-background'

gsap.registerPlugin(ScrollTrigger)

interface SectionTransitionProps {
  /** Video source for the transition */
  videoSrc: string
  /** Poster image for the video */
  poster?: string
  /** Height of the transition section */
  height?: string
  /** Overlay opacity (0-1) */
  overlayOpacity?: number
  /** Blend mode for overlay */
  blendMode?: 'multiply' | 'screen' | 'overlay' | 'soft-light' | 'hard-light'
  /** Animation variant */
  variant?: 'parallax' | 'zoom' | 'fade' | 'slide'
  /** Custom CSS classes */
  className?: string
  /** Children to overlay on video */
  children?: React.ReactNode
}

export function SectionTransition({
  videoSrc,
  poster,
  height = '50vh',
  overlayOpacity = 0.6,
  blendMode = 'multiply',
  variant = 'parallax',
  className = '',
  children
}: SectionTransitionProps) {
  const sectionRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)

  // Use GSAP's useGSAP hook for proper cleanup and performance
  useGSAP(() => {
    const section = sectionRef.current
    const video = videoRef.current
    const content = contentRef.current

    if (!section) return

    // Single ScrollTrigger configuration
    const config = {
      trigger: section,
      start: 'top bottom',
      end: 'bottom top',
      scrub: true,
      refreshPriority: -1 // Lower priority for better performance
    }

    // Create timeline with optimized settings
    const tl = gsap.timeline({
      scrollTrigger: config,
      defaults: { ease: 'none' }
    })

    // Apply animation based on variant
    if (video) {
      switch (variant) {
        case 'parallax':
          tl.to(video, { yPercent: -30 })
          break
        case 'zoom':
          tl.fromTo(video, { scale: 1.1 }, { scale: 1 })
          break
        case 'fade':
          tl.fromTo(video, { opacity: 0.5 }, { opacity: 1 })
          break
        case 'slide':
          tl.fromTo(video, { xPercent: -10 }, { xPercent: 0 })
          break
      }
    }

    // Content animation with reduced motion for performance
    if (content) {
      gsap.fromTo(content,
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: content,
            start: 'top 80%',
            toggleActions: 'play none none reverse'
          }
        }
      )
    }
  }, { scope: sectionRef, dependencies: [variant] })

  return (
    <div 
      ref={sectionRef}
      className={`relative overflow-hidden ${className}`}
      style={{ height }}
    >
      {/* Video Background */}
      <div 
        ref={videoRef}
        className="absolute inset-0 w-full h-full"
        style={{ height: '120%', top: '-10%' }}
      >
        <VideoBackground
          sources={[{ src: videoSrc, type: 'video/mp4' }]}
          poster={poster}
          autoPlay
          muted
          loop
          className="w-full h-full object-cover"
          fallbackImage={poster}
        />
      </div>

      {/* Overlay */}
      <div 
        className="absolute inset-0 bg-black"
        style={{ 
          opacity: overlayOpacity,
          mixBlendMode: blendMode
        }}
      />

      {/* Gradient Overlay for Better Text Readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/60" />

      {/* Content */}
      {children && (
        <div 
          ref={contentRef}
          className="relative z-10 h-full flex items-center justify-center text-center px-4"
        >
          {children}
        </div>
      )}
    </div>
  )
}

// Predefined transition components for common use cases
export function LogoTransition({ className }: { className?: string }) {
  return (
    <SectionTransition
      videoSrc="/assets/videos/future-nostalgia/logo-animation-1.mp4"
      poster="/assets/images/future-nostalgia/logo-1.png"
      height="30vh"
      variant="zoom"
      overlayOpacity={0.4}
      className={className}
    />
  )
}

export function NeonLettersTransition({ className }: { className?: string }) {
  return (
    <SectionTransition
      videoSrc="/assets/videos/future-nostalgia/neon-letters.mp4"
      poster="/assets/images/future-nostalgia/neon-letters.png"
      height="40vh"
      variant="parallax"
      overlayOpacity={0.5}
      className={className}
    >
      <div className="space-y-4">
        <h2 className="text-4xl md:text-6xl font-bold text-white/90 tracking-wider">
          FUTURE NOSTALGIA
        </h2>
        <p className="text-xl md:text-2xl text-cyan-300/80">
          Where the Past Meets Tomorrow
        </p>
      </div>
    </SectionTransition>
  )
}

export function SecondLogoTransition({ className }: { className?: string }) {
  return (
    <SectionTransition
      videoSrc="/assets/videos/future-nostalgia/logo-animation-2.mp4"
      poster="/assets/images/future-nostalgia/logo-2.png"
      height="50vh"
      variant="fade"
      overlayOpacity={0.6}
      blendMode="overlay"
      className={className}
    />
  )
}