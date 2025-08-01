# Music Industry Typography System

A comprehensive, performance-optimized typography system designed specifically for music industry websites, supporting multiple genres with Next.js 15, Tailwind CSS, and full accessibility compliance.

## 🎯 Overview

This typography system enables rapid customization for different music industry clients while maintaining excellent performance and accessibility standards. It supports five distinct music genres with optimized font pairings and responsive design patterns.

## 🚀 Key Features

### Performance Optimized
- **Next.js 15 Font Optimization**: Automatic font loading with zero layout shift
- **Font Display Strategy**: Uses `font-display: swap` for optimal loading
- **Selective Preloading**: Critical fonts preloaded based on genre selection
- **Efficient Caching**: Leverages Next.js built-in font caching

### Accessibility First
- **WCAG 2.1 AA Compliant**: Meets contrast ratio requirements (4.5:1 normal, 3:1 large text)
- **Screen Reader Optimized**: Proper semantic markup and ARIA attributes
- **Keyboard Navigation**: Full keyboard accessibility support
- **Reduced Motion Support**: Respects user motion preferences

### Genre-Specific Design
- **Rock/Metal**: Bold, industrial aesthetic with Oswald + Righteous
- **Electronic/DJ**: Futuristic, clean design with Orbitron
- **Jazz**: Sophisticated, warm typography with Playfair Display + Dancing Script
- **Classical**: Elegant, refined style with traditional serif combinations
- **Pop**: Modern, versatile design with Montserrat

### Responsive & Fluid
- **Mobile-First Approach**: Optimized for all device sizes
- **Fluid Typography**: CSS clamp() for smooth scaling across viewports
- **Tailwind Integration**: Full compatibility with utility-first CSS

## 📁 File Structure

```
src/
├── lib/
│   ├── fonts.ts              # Font definitions and configurations
│   └── typography.ts         # Utility functions and types
├── components/
│   └── ui/
│       └── typography.tsx    # React typography components
├── app/
│   ├── layout.tsx           # Root layout with font integration
│   ├── globals.css          # Typography CSS variables and themes
│   └── typography-demo/     # Live demo page
└── tailwind.config.js       # Extended Tailwind configuration
```

## 🎨 Genre Typography Pairings

### Rock/Metal Theme
```typescript
Display: Oswald (300-700) - Bold, condensed, industrial
Body: Inter (300-700) - Clean, readable
Accent: Righteous (400) - Bold display accent
Mono: JetBrains Mono (300-700) - Technical content
```

### Electronic/DJ Theme
```typescript
Display: Orbitron (400-900) - Futuristic, geometric
Body: Inter (300-700) - Clean, readable
Accent: Orbitron (same as display) - Consistent tech aesthetic
Mono: JetBrains Mono (300-700) - Technical content
```

### Jazz Theme
```typescript
Display: Playfair Display (400-900, normal/italic) - Elegant serif
Body: Source Sans 3 (300-700) - Warm, humanist
Accent: Dancing Script (400-700) - Handwritten, flowing
Mono: JetBrains Mono (300-700) - Technical content
```

### Classical Theme
```typescript
Display: Playfair Display (400-900, normal/italic) - Traditional serif
Body: Source Sans 3 (300-700) - Sophisticated sans-serif
Accent: Playfair Display italic - Elegant emphasis
Mono: JetBrains Mono (300-700) - Technical content
```

### Pop Theme
```typescript
Display: Montserrat (300-900) - Modern, versatile
Body: Inter (300-700) - Clean, contemporary
Accent: Montserrat (different weights) - Consistent branding
Mono: JetBrains Mono (300-700) - Technical content
```

## 🛠 Implementation Guide

### 1. Basic Setup

The system is automatically configured when you use the provided layout:

```tsx
// app/layout.tsx
import { allFontVariables } from "@/lib/fonts"

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${allFontVariables} antialiased`}>
        {children}
      </body>
    </html>
  )
}
```

### 2. Using Typography Components

```tsx
import { 
  ArtistName, 
  AlbumTitle, 
  SongTitle, 
  Body, 
  GenreTypography 
} from "@/components/ui/typography"

export default function ArtistPage() {
  return (
    <GenreTypography genre="rock">
      <ArtistName>Metallica</ArtistName>
      <AlbumTitle>Master of Puppets</AlbumTitle>
      <SongTitle>Enter Sandman</SongTitle>
      <Body>
        Metallica is an American heavy metal band formed in 1981...
      </Body>
    </GenreTypography>
  )
}
```

### 3. Using Utility Functions

```tsx
import { typography, presets } from "@/lib/typography"

// Custom typography classes
const heroClasses = typography({
  variant: 'hero',
  genre: 'electronic',
  weight: 'bold',
  fluid: true
})

// Predefined presets
const artistNameClasses = presets.artistName('jazz')
```

### 4. Theme Switching

```tsx
"use client"
import { useState } from 'react'
import { GenreTypography } from "@/components/ui/typography"

export default function ThemedContent() {
  const [genre, setGenre] = useState<MusicGenre>('pop')
  
  return (
    <GenreTypography genre={genre}>
      {/* All typography components will use the selected genre */}
    </GenreTypography>
  )
}
```

## 📐 Typography Scale

### Heading Hierarchy
```css
Hero:     clamp(2.5rem, 2rem + 2.5vw, 4rem)     /* 40-64px */
H1:       clamp(3rem, 2.5rem + 2.5vw, 5rem)     /* 48-80px */
H2:       clamp(1.875rem, 1.5rem + 1.875vw, 2.5rem) /* 30-40px */
H3:       clamp(1.5rem, 1.3rem + 1vw, 2rem)     /* 24-32px */
H4:       clamp(1.25rem, 1.15rem + 0.5vw, 1.5rem) /* 20-24px */
H5:       clamp(1.125rem, 1.1rem + 0.125vw, 1.25rem) /* 18-20px */
H6:       clamp(1rem, 0.95rem + 0.25vw, 1.125rem) /* 16-18px */
```

### Body Text Scale
```css
Body Large: clamp(1.125rem, 1.1rem + 0.125vw, 1.25rem) /* 18-20px */
Body:       clamp(1rem, 0.95rem + 0.25vw, 1.125rem)    /* 16-18px */
Small:      0.875rem (14px)
Caption:    0.75rem (12px)
```

## 🎛 CSS Custom Properties

The system uses CSS custom properties for seamless theming:

```css
:root {
  /* Typography System */
  --font-sans: var(--font-body-primary);
  --font-heading: var(--font-pop-display);
  --font-display: var(--font-pop-display);
  --font-accent: var(--font-pop-display);
  --font-mono: var(--font-mono);
}

/* Rock Theme */
.theme-rock {
  --font-display: var(--font-rock-display);
  --font-heading: var(--font-rock-display);
  --font-accent: var(--font-rock-accent);
}
```

## 🏃‍♂️ Performance Optimization

### Font Loading Strategy
```typescript
// Critical fonts preloaded
export const rockDisplay = Oswald({
  subsets: ['latin'],
  variable: '--font-rock-display',
  display: 'swap',     // Prevents invisible text
  preload: true,       // Loads immediately
  fallback: ['Arial Black', 'sans-serif'], // System fallbacks
})
```

### Bundle Size Optimization
- Only loads fonts for active genres
- Subset optimization (Latin characters only)
- Efficient weight selection per genre needs

### Core Web Vitals Impact
- **LCP**: Faster text rendering with font-display: swap
- **CLS**: Zero layout shift with Next.js font optimization  
- **FID**: No blocking font requests

## ♿ Accessibility Features

### WCAG 2.1 AA Compliance
- **Normal Text**: 4.5:1 contrast ratio minimum
- **Large Text**: 3:1 contrast ratio minimum (18pt+ or 14pt+ bold)
- **UI Components**: 3:1 contrast ratio for interactive elements

### Semantic Markup
```tsx
// Proper heading hierarchy
<H1 id="main-title">Artist Name</H1>
<H2>Album Collection</H2>
<H3>Featured Songs</H3>

// Screen reader support
<ScreenReaderOnly>Additional context</ScreenReaderOnly>
<SkipLink href="#main-content">Skip to main content</SkipLink>
```

### Reduced Motion Support
```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

## 📱 Responsive Behavior

### Breakpoint Strategy
```typescript
xs: '475px'   // Small phones
sm: '640px'   // Large phones
md: '768px'   // Tablets
lg: '1024px'  // Small desktops
xl: '1280px'  // Large desktops
2xl: '1536px' // Extra large screens
```

### Fluid Typography Examples
```tsx
// Automatically scales between breakpoints
<Hero fluid responsive genre="rock">
  Artist Name
</Hero>

// Manual breakpoint control
<H1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl">
  Custom Scaling
</H1>
```

## 🧪 Testing & Quality Assurance

### Accessibility Testing
```bash
# Install accessibility testing tools
npm install --save-dev @axe-core/react axe-playwright

# Run accessibility tests
npm run test:a11y
```

### Performance Testing
```bash
# Lighthouse CI integration
npm install --save-dev @lhci/cli

# Run performance tests
npm run test:performance
```

### Visual Regression Testing
```bash
# Playwright for visual testing
npm install --save-dev @playwright/test

# Run visual tests across genres
npm run test:visual
```

## 🔧 Customization Guide

### Adding New Genres
1. **Define fonts** in `src/lib/fonts.ts`
2. **Add theme CSS** in `src/app/globals.css`
3. **Update types** in `src/lib/typography.ts`
4. **Test accessibility** and performance

### Custom Font Integration
```typescript
// Add custom font
import localFont from 'next/font/local'

const customFont = localFont({
  src: './custom-font.woff2',
  variable: '--font-custom',
  display: 'swap',
})

// Register in typography system
export const customGenreFonts = {
  display: customFont,
  body: bodyPrimary,
  // ...
}
```

### Performance Monitoring
```typescript
// Monitor font loading performance
export function generateFontPreloads(genres: MusicGenre[]): string[] {
  // Returns optimized preload links for selected genres
}
```

## 📊 Browser Support

### Modern Browsers
- **Chrome**: 88+ (full support)
- **Firefox**: 85+ (full support)  
- **Safari**: 14+ (full support)
- **Edge**: 88+ (full support)

### Fallback Strategy
- System font fallbacks for all custom fonts
- Graceful degradation for CSS clamp() (IE/older browsers)
- Progressive enhancement approach

## 🚀 Getting Started

1. **Install dependencies** (already included in template)
2. **Choose your genre** theme
3. **Import typography components**
4. **Apply genre wrapper** to content areas
5. **Test accessibility** and performance

### Quick Start Example
```tsx
import { GenreTypography, ArtistName, Body } from "@/components/ui/typography"

export default function MyBandPage() {
  return (
    <GenreTypography genre="rock">
      <ArtistName>My Rock Band</ArtistName>
      <Body>
        We're a rock band that creates powerful music...
      </Body>
    </GenreTypography>
  )
}
```

## 📚 Additional Resources

- [Next.js Font Optimization](https://nextjs.org/docs/app/building-your-application/optimizing/fonts)
- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [Tailwind CSS Typography](https://tailwindcss.com/docs/font-family)
- [CSS Clamp() Guide](https://developer.mozilla.org/en-US/docs/Web/CSS/clamp)

## 🤝 Contributing

When contributing to the typography system:

1. **Test all genres** for consistency
2. **Verify accessibility** compliance
3. **Check performance** impact
4. **Update documentation** accordingly
5. **Add visual regression** tests

---

**Built with ❤️ for the music industry** • Next.js 15 • Tailwind CSS • TypeScript