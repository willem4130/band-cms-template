/**
 * Enhanced Navigation Component
 * Spectacular animations and micro-interactions based on 2025 research findings
 * Features: GSAP animations, split text effects, responsive design, accessibility
 */

'use client';

import React, { useRef, useEffect, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { 
  scrollAnimations, 
  researchEasings, 
  researchTimings,
  musicIndustryAnimations,
  enhancedA11yUtils
} from '@/lib/animations/gsap-config';
import { 
  researchTypographyUtils,
  researchAccessibility 
} from '@/lib/typography';
import { Music, Menu, X, Volume2, Calendar, Users, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

// Navigation item interface
interface NavItem {
  id: string;
  label: string;
  href: string;
  icon?: React.ReactNode;
  description?: string;
}

// Component props
interface EnhancedNavigationProps {
  brandName: string;
  items?: NavItem[];
  variant?: 'floating' | 'sticky' | 'fixed';
  theme?: 'dark' | 'light' | 'transparent';
  showSocials?: boolean;
  className?: string;
  onItemClick?: (item: NavItem) => void;
}

// Default navigation items
const defaultNavItems: NavItem[] = [
  { 
    id: 'music', 
    label: 'Music', 
    href: '#music', 
    icon: <Volume2 className="h-4 w-4" />,
    description: 'Latest releases and discography'
  },
  { 
    id: 'tour', 
    label: 'Tour', 
    href: '#tour', 
    icon: <Calendar className="h-4 w-4" />,
    description: 'Live shows and tour dates'
  },
  { 
    id: 'about', 
    label: 'About', 
    href: '#about', 
    icon: <Users className="h-4 w-4" />,
    description: 'Band members and story'
  },
  { 
    id: 'contact', 
    label: 'Contact', 
    href: '#contact', 
    icon: <Mail className="h-4 w-4" />,
    description: 'Get in touch with us'
  }
];

export function EnhancedNavigation({
  brandName,
  items = defaultNavItems,
  variant = 'sticky',
  theme = 'dark',
  showSocials = false,
  className,
  onItemClick
}: EnhancedNavigationProps) {
  const containerRef = useRef<HTMLElement>(null);
  const brandRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeItem, setActiveItem] = useState<string>('');
  const [isScrolled, setIsScrolled] = useState(false);

  // Research-backed theme configurations
  const themeConfig = {
    dark: {
      bg: 'bg-black/90 backdrop-blur-md border-white/10',
      text: 'text-white',
      textSecondary: 'text-white/80',
      accent: 'text-cyan-300',
      hover: 'hover:text-cyan-300',
      border: 'border-white/10'
    },
    light: {
      bg: 'bg-white/90 backdrop-blur-md border-gray-200/50',
      text: 'text-gray-900',
      textSecondary: 'text-gray-600',
      accent: 'text-blue-600',
      hover: 'hover:text-blue-600',
      border: 'border-gray-200/50'
    },
    transparent: {
      bg: 'bg-transparent backdrop-blur-sm border-white/5',
      text: 'text-white',
      textSecondary: 'text-white/70',
      accent: 'text-cyan-300',
      hover: 'hover:text-cyan-300',
      border: 'border-white/5'
    }
  };

  const currentTheme = themeConfig[theme];

  // Scroll detection for dynamic styling
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setIsScrolled(scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Active section detection based on scroll position
  useEffect(() => {
    const handleScroll = () => {
      const sections = items.map(item => ({
        id: item.id,
        element: document.querySelector(item.href)
      })).filter(section => section.element);

      let currentSection = '';
      
      for (const section of sections) {
        const rect = section.element!.getBoundingClientRect();
        if (rect.top <= 100 && rect.bottom >= 100) {
          currentSection = section.id;
          break;
        }
      }

      setActiveItem(currentSection);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Initial check
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, [items]);

  // Enhanced GSAP animations with research-backed timing
  useGSAP(() => {
    if (!containerRef.current) return;

    // Initial navigation reveal animation
    const navRevealTl = gsap.timeline({ paused: true });
    
    // Brand animation with split text effect
    navRevealTl.fromTo(brandRef.current,
      { opacity: 0, x: -30, scale: 0.9 },
      { 
        opacity: 1, 
        x: 0, 
        scale: 1,
        duration: researchTimings.medium,
        ease: researchEasings.bounce
      }
    );

    // Menu items staggered animation
    navRevealTl.fromTo('.nav-item',
      { opacity: 0, y: -20, rotationX: -90 },
      {
        opacity: 1,
        y: 0,
        rotationX: 0,
        duration: researchTimings.short,
        ease: researchEasings.smooth,
        stagger: 0.1
      },
      '-=0.4'
    );

    // Play the reveal animation
    navRevealTl.play();

    // Hover animations for navigation items
    const navItems = gsap.utils.toArray('.nav-item');
    navItems.forEach((item: any) => {
      const hoverTl = gsap.timeline({ paused: true });
      const icon = item.querySelector('.nav-icon');
      const underline = item.querySelector('.nav-underline');

      hoverTl.to(icon, {
        scale: 1.2,
        rotation: 5,
        duration: researchTimings.micro,
        ease: researchEasings.bounce
      })
      .to(underline, {
        scaleX: 1,
        duration: researchTimings.short,
        ease: researchEasings.smooth
      }, 0);

      item.addEventListener('mouseenter', () => hoverTl.play());
      item.addEventListener('mouseleave', () => hoverTl.reverse());
    });

    // Scroll-based navigation animations
    if (variant === 'sticky' || variant === 'fixed') {
      gsap.to(containerRef.current, {
        backgroundColor: isScrolled ? 'rgba(0, 0, 0, 0.95)' : 'rgba(0, 0, 0, 0.2)',
        backdropFilter: isScrolled ? 'blur(20px)' : 'blur(10px)',
        borderBottomWidth: isScrolled ? '1px' : '0px',
        duration: researchTimings.short,
        ease: researchEasings.natural,
        overwrite: true
      });
    }

  }, { scope: containerRef, dependencies: [isScrolled, theme] });

  // Mobile menu animations
  useGSAP(() => {
    if (!mobileMenuRef.current) return;

    if (isMobileMenuOpen) {
      // Mobile menu entrance
      const mobileMenuTl = gsap.timeline();
      
      mobileMenuTl.fromTo(mobileMenuRef.current,
        { opacity: 0, y: -20, scale: 0.95 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: researchTimings.short,
          ease: researchEasings.bounce
        }
      );

      mobileMenuTl.fromTo('.mobile-nav-item',
        { opacity: 0, x: -30, rotationY: -90 },
        {
          opacity: 1,
          x: 0,
          rotationY: 0,
          duration: researchTimings.micro,
          ease: researchEasings.smooth,
          stagger: 0.05
        },
        '-=0.2'
      );
    }

  }, { scope: mobileMenuRef, dependencies: [isMobileMenuOpen] });

  // Handle navigation item clicks with smooth scrolling
  const handleItemClick = (item: NavItem) => {
    const element = document.querySelector(item.href);
    if (element) {
      element.scrollIntoView({ 
        behavior: 'smooth',
        block: 'start'
      });
    }
    
    setIsMobileMenuOpen(false);
    onItemClick?.(item);
  };

  // Toggle mobile menu with animation
  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <nav
      ref={containerRef}
      className={cn(
        'transition-all duration-300 z-50',
        variant === 'fixed' && 'fixed top-0 left-0 right-0',
        variant === 'sticky' && 'sticky top-0',
        variant === 'floating' && 'relative',
        currentTheme.bg,
        'border-b',
        currentTheme.border,
        className
      )}
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="container mx-auto px-4">
        <div className="flex h-16 lg:h-20 items-center justify-between">
          
          {/* Brand/Logo */}
          <div 
            ref={brandRef}
            className="flex items-center gap-3 group cursor-pointer"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <div className="relative">
              <div className="w-8 h-8 lg:w-10 lg:h-10 bg-gradient-to-br from-pink-500 to-cyan-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                <Music className="h-4 w-4 lg:h-5 lg:w-5 text-white" />
              </div>
              {/* Animated glow effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-pink-500 to-cyan-500 rounded-full opacity-0 group-hover:opacity-20 blur-xl transition-opacity duration-300" />
            </div>
            <span 
              className={cn(
                "font-heading text-xl lg:text-2xl font-bold tracking-wider transition-colors duration-200",
                currentTheme.text,
                "group-hover:bg-gradient-to-r group-hover:from-pink-400 group-hover:to-cyan-400 group-hover:bg-clip-text group-hover:text-transparent"
              )}
              style={{ fontFamily: 'Orbitron, system-ui, sans-serif' }}
            >
              {brandName}
            </span>
          </div>

          {/* Desktop Navigation */}
          <div ref={menuRef} className="hidden md:flex items-center gap-1 lg:gap-2">
            {items.map((item) => (
              <button
                key={item.id}
                onClick={() => handleItemClick(item)}
                className={cn(
                  "nav-item relative px-4 py-2 rounded-lg transition-all duration-200 group",
                  "focus-visible:outline-2 focus-visible:outline-offset-2",
                  currentTheme.textSecondary,
                  currentTheme.hover,
                  activeItem === item.id ? currentTheme.accent : ''
                )}
                aria-label={item.description}
              >
                <div className="flex items-center gap-2">
                  <span className="nav-icon">
                    {item.icon}
                  </span>
                  <span className="font-medium">
                    {item.label}
                  </span>
                </div>
                
                {/* Animated underline */}
                <div 
                  className={cn(
                    "nav-underline absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-pink-500 to-cyan-500 scale-x-0 origin-left transition-transform duration-200",
                    activeItem === item.id ? 'scale-x-100' : ''
                  )}
                />
                
                {/* Hover background */}
                <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 rounded-lg transition-opacity duration-200" />
              </button>
            ))}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={toggleMobileMenu}
            className={cn(
              "md:hidden p-2 rounded-lg transition-all duration-200",
              currentTheme.text,
              "hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2"
            )}
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>

        {/* Mobile Navigation Menu */}
        {isMobileMenuOpen && (
          <div
            ref={mobileMenuRef}
            className={cn(
              "md:hidden absolute top-full left-0 right-0 mt-1 mx-4 rounded-xl shadow-2xl border",
              currentTheme.bg,
              currentTheme.border,
              "overflow-hidden"
            )}
          >
            <div className="py-4 space-y-1">
              {items.map((item, index) => (
                <button
                  key={item.id}
                  onClick={() => handleItemClick(item)}
                  className={cn(
                    "mobile-nav-item w-full text-left px-6 py-3 transition-all duration-200 group",
                    currentTheme.textSecondary,
                    currentTheme.hover,
                    "hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2",
                    activeItem === item.id ? currentTheme.accent + ' bg-white/5' : ''
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span className={cn(
                      "transition-transform duration-200 group-hover:scale-110",
                      activeItem === item.id ? 'text-cyan-400' : ''
                    )}>
                      {item.icon}
                    </span>
                    <div>
                      <div className="font-medium">{item.label}</div>
                      {item.description && (
                        <div className="text-xs opacity-70 mt-0.5">
                          {item.description}
                        </div>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

export default EnhancedNavigation;