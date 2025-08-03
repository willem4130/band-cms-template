'use client'

import { useRef, useEffect } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import SplitType from 'split-type'
import { splitTextAnimations, researchEasings, researchTimings } from '@/lib/animations/gsap-config'

gsap.registerPlugin(ScrollTrigger)

interface SplitTextRevealProps {
  children: React.ReactNode
  /** Animation type: chars animates each character, words animates each word */
  variant?: 'chars' | 'words' | 'lines'
  /** Animation style for electronic music theme */
  style?: 'neon-glow' | 'electric-surge' | 'digital-flicker' | 'retro-wave'
  /** Trigger point for animation */
  triggerPoint?: string
  /** Stagger delay between elements */
  stagger?: number
  /** Custom delay before animation starts */
  delay?: number
  /** CSS classes for styling */
  className?: string
}

export function SplitTextReveal({
  children,
  variant = 'chars',
  style = 'neon-glow',
  triggerPoint = 'top 80%',
  stagger,
  delay = 0,
  className = ''
}: SplitTextRevealProps) {
  const textRef = useRef<HTMLDivElement>(null)
  const splitInstanceRef = useRef<SplitType | null>(null)

  useGSAP(() => {
    const element = textRef.current
    if (!element) return

    // Create split text instance
    const splitText = new SplitType(element, {
      types: variant === 'lines' ? 'lines' : variant === 'words' ? 'words' : 'chars',
      tagName: 'span'
    })
    splitInstanceRef.current = splitText

    // Get the split elements
    const splitElements = splitText[variant === 'lines' ? 'lines' : variant === 'words' ? 'words' : 'chars'] || []

    if (splitElements.length === 0) return

    // Add style-specific classes to elements
    splitElements.forEach((el: Element) => {
      el.classList.add('split-element')
      if (style === 'neon-glow') {
        el.classList.add('neon-glow-element')
      }
    })

    // Create animation timeline based on style
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: element,
        start: triggerPoint,
        toggleActions: 'play none none reverse'
      },
      delay
    })

    // Apply style-specific animations
    switch (style) {
      case 'neon-glow':
        tl.fromTo(splitElements, 
          { 
            opacity: 0, 
            y: 30, 
            rotationX: -45,
            textShadow: '0 0 0px #00ffff'
          },
          { 
            opacity: 1, 
            y: 0, 
            rotationX: 0,
            textShadow: '0 0 20px #00ffff, 0 0 40px #ff00ff',
            duration: researchTimings.medium,
            ease: researchEasings.bounce,
            stagger: stagger || 0.02
          }
        )
        break

      case 'electric-surge':
        tl.fromTo(splitElements,
          { 
            opacity: 0, 
            x: -20, 
            skewX: -15,
            filter: 'brightness(0.5)'
          },
          { 
            opacity: 1, 
            x: 0, 
            skewX: 0,
            filter: 'brightness(1.5)',
            duration: researchTimings.short,
            ease: 'power2.out',
            stagger: stagger || 0.03
          }
        )
        .to(splitElements,
          {
            filter: 'brightness(1)',
            duration: researchTimings.medium,
            ease: 'power1.inOut',
            stagger: stagger || 0.01
          },
          '-=0.5'
        )
        break

      case 'digital-flicker':
        // Initial flicker effect
        tl.fromTo(splitElements,
          { 
            opacity: 0,
            scaleY: 0.1,
            transformOrigin: 'bottom'
          },
          { 
            opacity: 1,
            scaleY: 1,
            duration: researchTimings.micro,
            ease: 'power2.out',
            stagger: stagger || 0.015
          }
        )
        // Add flicker effect
        .to(splitElements,
          {
            opacity: 0.8,
            duration: 0.05,
            repeat: 3,
            yoyo: true,
            ease: 'none',
            stagger: stagger || 0.005
          },
          '-=0.3'
        )
        .to(splitElements,
          {
            opacity: 1,
            duration: researchTimings.micro,
            ease: 'none'
          }
        )
        break

      case 'retro-wave':
        tl.fromTo(splitElements,
          { 
            opacity: 0, 
            y: 50, 
            rotationZ: -10,
            filter: 'hue-rotate(180deg)'
          },
          { 
            opacity: 1, 
            y: 0, 
            rotationZ: 0,
            filter: 'hue-rotate(0deg)',
            duration: researchTimings.medium,
            ease: researchEasings.natural,
            stagger: stagger || 0.025
          }
        )
        break

      default:
        // Fallback to basic animation
        tl.fromTo(splitElements,
          splitTextAnimations[variant]?.from || { opacity: 0, y: 20 },
          splitTextAnimations[variant]?.to || { opacity: 1, y: 0, duration: 0.6, stagger: 0.02 }
        )
    }

    // Cleanup function
    return () => {
      splitInstanceRef.current?.revert()
    }
  }, { scope: textRef, dependencies: [variant, style, triggerPoint, stagger, delay] })

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      splitInstanceRef.current?.revert()
    }
  }, [])

  return (
    <div ref={textRef} className={`split-text-container ${className}`}>
      {children}
      
      {/* Style-specific CSS */}
      <style jsx>{`
        .split-text-container .split-element {
          display: inline-block;
          will-change: transform, opacity, filter;
        }
        
        .split-text-container .neon-glow-element {
          text-shadow: 0 0 10px currentColor;
          transition: text-shadow 0.3s ease;
        }
        
        .split-text-container .neon-glow-element:hover {
          text-shadow: 0 0 20px #00ffff, 0 0 40px #ff00ff, 0 0 60px #ffff00;
        }
        
        .split-text-container {
          perspective: 1000px;
        }
      `}</style>
    </div>
  )
}

// Predefined components for common use cases
export function NeonGlowTitle({ children, className = '', style }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <div style={style}>
      <SplitTextReveal 
        variant="chars" 
        style="neon-glow" 
        stagger={0.02} 
        className={className}
      >
        {children}
      </SplitTextReveal>
    </div>
  )
}

export function ElectricSurgeTitle({ children, className = '', style }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <div style={style}>
      <SplitTextReveal 
        variant="words" 
        style="electric-surge" 
        stagger={0.1} 
        className={className}
      >
        {children}
      </SplitTextReveal>
    </div>
  )
}

export function DigitalFlickerTitle({ children, className = '', style }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <div style={style}>
      <SplitTextReveal 
        variant="chars" 
        style="digital-flicker" 
        stagger={0.015} 
        className={className}
      >
        {children}
      </SplitTextReveal>
    </div>
  )
}

export function RetroWaveTitle({ children, className = '', style }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <div style={style}>
      <SplitTextReveal 
        variant="words" 
        style="retro-wave" 
        stagger={0.08} 
        className={className}
      >
        {children}
      </SplitTextReveal>
    </div>
  )
}