'use client'

import { useState, useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Music, Menu, X, Volume2, Calendar, Users, Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'

gsap.registerPlugin(ScrollTrigger)

interface BoldNavigationProps {
  brandName: string
  onItemClick?: (item: string) => void
}

const navItems = [
  { id: 'music', label: 'MUSIC', icon: Volume2 },
  { id: 'tour', label: 'TOUR', icon: Calendar },
  { id: 'about', label: 'BAND', icon: Users },
  { id: 'contact', label: 'CONTACT', icon: Mail }
]

export function BoldNavigation({ brandName, onItemClick }: BoldNavigationProps) {
  const [isOpen, setIsOpen] = useState(false)
  const navRef = useRef<HTMLDivElement>(null)
  const logoRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  // GSAP animations for navigation
  useGSAP(() => {
    const nav = navRef.current
    const logo = logoRef.current
    const menu = menuRef.current

    if (!nav) return

    // Logo pulse animation
    if (logo) {
      gsap.to(logo, {
        scale: 1.05,
        duration: 2,
        repeat: -1,
        yoyo: true,
        ease: 'power2.inOut'
      })
    }

    // Navigation scroll behavior
    ScrollTrigger.create({
      start: 'top -100',
      end: 99999,
      toggleClass: { className: 'nav-scrolled', targets: nav }
    })

    // Menu items hover animations
    if (menu) {
      const menuItems = menu.querySelectorAll('.nav-item')
      menuItems.forEach((item) => {
        const tl = gsap.timeline({ paused: true })
        tl.to(item, {
          scale: 1.1,
          color: '#00ffff',
          textShadow: '0 0 20px #00ffff',
          duration: 0.3,
          ease: 'power2.out'
        })

        item.addEventListener('mouseenter', () => tl.play())
        item.addEventListener('mouseleave', () => tl.reverse())
      })
    }
  }, { scope: navRef })

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId)
    if (element) {
      gsap.to(window, {
        duration: 1.5,
        scrollTo: { y: element, offsetY: 100 },
        ease: 'power2.inOut'
      })
    }
    onItemClick?.(sectionId)
    setIsOpen(false)
  }

  return (
    <>
      <nav 
        ref={navRef}
        className="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
        style={{
          background: 'linear-gradient(135deg, rgba(0,0,0,0.9) 0%, rgba(20,20,20,0.8) 100%)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(255,255,255,0.1)'
        }}
      >
        <div className="container mx-auto px-6 py-2">
          <div className="flex items-center justify-between">
            {/* Bold Logo */}
            <div 
              ref={logoRef}
              className="flex items-center gap-4 cursor-pointer"
              onClick={() => scrollToSection('hero')}
            >
              <div className="relative">
                <div className="w-10 h-10 bg-gradient-to-br from-pink-500 via-purple-600 to-cyan-500 rounded-lg flex items-center justify-center shadow-lg">
                  <Music className="h-5 w-5 text-white" />
                </div>
                <div className="absolute -inset-1 bg-gradient-to-br from-pink-500 via-purple-600 to-cyan-500 rounded-lg blur opacity-30 group-hover:opacity-50 transition-opacity"></div>
              </div>
              <div className="hidden md:block">
                <h1 className="text-xl font-bold text-white tracking-wider" style={{ fontFamily: 'Orbitron, system-ui, sans-serif' }}>
                  {brandName.toUpperCase()}
                </h1>
                <p className="text-xs text-cyan-300 tracking-widest">ELECTRONIC TRIBUTE</p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <div 
              ref={menuRef}
              className="hidden md:flex items-center gap-8"
            >
              {navItems.map((item) => {
                const IconComponent = item.icon
                return (
                  <button
                    key={item.id}
                    onClick={() => scrollToSection(item.id)}
                    className="nav-item group flex items-center gap-2 px-4 py-2 text-lg font-bold text-white/90 hover:text-cyan-300 transition-all duration-300 tracking-wider"
                    style={{ fontFamily: 'Orbitron, system-ui, sans-serif' }}
                  >
                    <IconComponent className="h-4 w-4" />
                    {item.label}
                    <div className="absolute bottom-0 left-0 w-0 h-1 bg-gradient-to-r from-pink-500 to-cyan-500 group-hover:w-full transition-all duration-500"></div>
                  </button>
                )
              })}
            </div>

            {/* CTA Button */}
            <div className="hidden md:block">
              <Button 
                size="lg"
                className="text-xl font-bold px-8 py-4 bg-gradient-to-r from-pink-500 via-purple-600 to-cyan-500 hover:from-pink-600 hover:via-purple-700 hover:to-cyan-600 text-white shadow-2xl hover:shadow-cyan-500/25 transition-all duration-300"
                style={{ fontFamily: 'Orbitron, system-ui, sans-serif' }}
                onClick={() => scrollToSection('music')}
              >
                LISTEN NOW
              </Button>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden w-12 h-12 flex items-center justify-center text-white hover:text-cyan-300 transition-colors"
            >
              {isOpen ? <X className="h-8 w-8" /> : <Menu className="h-8 w-8" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu - Ultra Compact */}
        <div 
          className={`md:hidden transition-all duration-300 overflow-hidden ${
            isOpen ? 'max-h-16 opacity-100' : 'max-h-0 opacity-0'
          }`}
          style={{
            background: 'linear-gradient(135deg, rgba(0,0,0,0.95) 0%, rgba(20,20,20,0.9) 100%)',
            backdropFilter: 'blur(20px)'
          }}
        >
          <div className="container mx-auto px-2 py-1">
            {/* Horizontal layout for ultra compact design */}
            <div className="flex items-center justify-between gap-1">
              {navItems.map((item) => {
                const IconComponent = item.icon
                return (
                  <button
                    key={item.id}
                    onClick={() => scrollToSection(item.id)}
                    className="flex flex-col items-center gap-0.5 px-2 py-1.5 text-xs font-bold text-white/90 hover:text-cyan-300 rounded transition-all duration-300 min-w-0 group"
                    style={{ fontFamily: 'Orbitron, system-ui, sans-serif' }}
                  >
                    <IconComponent className="h-3 w-3 flex-shrink-0 transition-all duration-300 group-hover:scale-110 group-hover:text-cyan-400" />
                    <span className="text-[10px] leading-none truncate">{item.label}</span>
                  </button>
                )
              })}
              <button
                onClick={() => scrollToSection('music')}
                className="flex flex-col items-center gap-0.5 px-2 py-1.5 text-xs font-bold bg-gradient-to-r from-pink-500 to-cyan-500 text-white rounded transition-all duration-300 min-w-0"
                style={{ fontFamily: 'Orbitron, system-ui, sans-serif' }}
              >
                <div className="h-3 w-3 bg-white/20 rounded-full flex items-center justify-center">
                  <div className="h-1.5 w-1.5 bg-white rounded-full"></div>
                </div>
                <span className="text-[10px] leading-none">PLAY</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Navigation Background Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <style jsx>{`
        .nav-scrolled {
          background: linear-gradient(135deg, rgba(0,0,0,0.95) 0%, rgba(10,10,10,0.9) 100%) !important;
          border-bottom: 1px solid rgba(0,255,255,0.3) !important;
          box-shadow: 0 10px 30px rgba(0,255,255,0.1) !important;
        }
        
        .nav-item {
          position: relative;
        }
      `}</style>
    </>
  )
}