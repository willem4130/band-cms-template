# 🎵 Music Industry Website Template - Media Management Guide

## 📁 Directory Structure

```
public/
├── images/
│   ├── hero/                    # Hero section backgrounds
│   │   ├── hero-background-placeholder.png  ✅ CURRENT
│   │   ├── hero-rock.jpg        # Rock genre hero
│   │   ├── hero-electronic.jpg  # Electronic genre hero
│   │   ├── hero-jazz.jpg        # Jazz genre hero
│   │   ├── hero-classical.jpg   # Classical genre hero
│   │   └── hero-pop.jpg         # Pop genre hero
│   ├── artists/                 # Artist/band photos
│   │   ├── profiles/            # Profile photos
│   │   ├── banners/             # Artist banner images
│   │   └── action-shots/        # Performance photos
│   ├── gallery/                 # Gallery images
│   │   ├── concerts/            # Concert/performance photos
│   │   ├── studio/              # Studio session photos
│   │   └── backstage/           # Behind-the-scenes photos
│   ├── albums/                  # Album artwork
│   │   ├── covers/              # Full album covers
│   │   └── thumbnails/          # Album thumbnails
│   ├── backgrounds/             # General background images
│   └── thumbnails/              # Various thumbnail images
├── videos/
│   ├── hero/                    # Hero section videos
│   ├── gallery/                 # Gallery videos
│   └── performances/            # Performance videos
└── audio/
    ├── samples/                 # Audio samples/previews
    └── demos/                   # Demo tracks
```

## 🎯 Optimized Specifications for Maximum Performance

### Hero Section Images
**Critical for first impression and GSAP animations**

| Device Type | Dimensions | Aspect Ratio | Quality | Max Size | Format Priority |
|-------------|------------|--------------|---------|----------|----------------|
| Desktop     | 1920×1080  | 16:9        | 85%     | 500KB    | WebP, JPG      |
| Tablet      | 1024×768   | 4:3         | 80%     | 300KB    | WebP, JPG      |
| Mobile      | 750×1334   | 9:16        | 75%     | 200KB    | WebP, JPG      |

**GSAP Optimization Notes:**
- Use JPG/WebP (avoid PNG for animations due to file size)
- Quality 85% for smooth animations
- Preload enabled for hero images
- `will-change: transform` applied automatically

### Artist Profile Images
**For artist pages and band member photos**

| Usage Type | Dimensions | Aspect Ratio | Quality | Max Size | Description |
|------------|------------|--------------|---------|----------|-------------|
| Large Profile | 800×800 | 1:1 | 90% | 200KB | Main artist photo |
| Medium Profile | 400×400 | 1:1 | 85% | 100KB | Profile thumbnails |
| Small Avatar | 150×150 | 1:1 | 80% | 30KB | Small avatars |
| Banner | 1200×400 | 3:1 | 85% | 300KB | Artist page headers |

### Gallery Images
**For photo galleries and portfolio sections**

| Image Type | Dimensions | Aspect Ratio | Quality | Max Size | Usage |
|------------|------------|--------------|---------|----------|-------|
| Performance | 1200×800 | 3:2 | 85% | 400KB | Concert photos |
| Studio | 1000×667 | 3:2 | 88% | 350KB | Studio sessions |
| Thumbnail | 300×200 | 3:2 | 75% | 50KB | Gallery previews |

### Album Artwork
**For music releases and discography**

| Type | Dimensions | Aspect Ratio | Quality | Max Size | Format |
|------|------------|--------------|---------|----------|--------|
| Cover | 1000×1000 | 1:1 | 95% | 500KB | WebP, JPG, PNG |
| Thumbnail | 300×300 | 1:1 | 80% | 80KB | WebP, JPG |

## 🎬 Video Specifications

### Hero Background Videos
**For dynamic hero sections**

| Device | Dimensions | Quality | Max Size | Format | Settings |
|--------|------------|---------|----------|--------|----------|
| Desktop | 1920×1080 | 80% | 2MB | MP4, WebM | Autoplay, muted, loop |
| Mobile | 750×1334 | 70% | 1MB | MP4 | Autoplay, muted, loop |

**GSAP Video Notes:**
- Use `playsinline` attribute for mobile
- Preload only metadata to save bandwidth
- Consider using poster image for immediate display

### Performance Videos
**For gallery and promotional content**

| Type | Dimensions | Quality | Max Size | Formats |
|------|------------|---------|----------|---------|
| Music Video | 1920×1080 | 85% | 10MB | MP4, WebM |
| Live Performance | 1280×720 | 80% | 5MB | MP4, WebM |
| Behind-the-Scenes | 1000×563 | 75% | 3MB | MP4 |

## 🎵 Audio Specifications

### Audio Previews
**For music samples and demos**

| Type | Quality | Max Size | Format | Duration |
|------|---------|----------|--------|----------|
| Demo Track | 320kbps | 8MB | MP3, AAC | 30-60 seconds |
| Sample | 128kbps | 2MB | MP3 | 15-30 seconds |

## 🚀 Performance Optimization Guidelines

### Critical Images (Above the Fold)
- **Hero backgrounds**: Preload enabled, high priority
- **Artist profile**: First 3 images preloaded
- **Navigation logos**: Inline SVG or preloaded

### Non-Critical Images (Below the Fold)
- **Gallery images**: Lazy loading enabled
- **Album thumbnails**: Lazy loading with intersection observer
- **Background decorations**: Lowest priority loading

### GSAP Animation Optimizations
```css
/* Applied automatically to GSAP-optimized images */
.gsap-optimized {
  will-change: transform;
  backface-visibility: hidden;
  transform: translateZ(0); /* Enable GPU acceleration */
}
```

## 📱 Responsive Image Strategy

### Automatic Responsive Sizing
The template automatically generates appropriate `sizes` attributes:

```html
<!-- Hero images -->
sizes="(max-width: 640px) 100vw, (max-width: 1024px) 100vw, 100vw"

<!-- Gallery images -->
sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"

<!-- Profile images -->
sizes="(max-width: 640px) 150px, (max-width: 1024px) 200px, 300px"
```

## 🎨 Genre-Specific Recommendations

### Rock/Metal
- **Colors**: High contrast, dark backgrounds
- **Images**: Dynamic concert photos, dramatic lighting
- **Videos**: High-energy performance footage

### Electronic/DJ
- **Colors**: Neon accents, cyberpunk aesthetic
- **Images**: Studio setups, light shows, futuristic elements
- **Videos**: Visualizer effects, club performances

### Jazz
- **Colors**: Warm tones, elegant lighting
- **Images**: Intimate venue shots, classic instruments
- **Videos**: Smooth camera movements, classy venues

### Classical
- **Colors**: Traditional, sophisticated palette
- **Images**: Concert halls, orchestral setups
- **Videos**: Professional recordings, formal performances

### Pop
- **Colors**: Bright, vibrant colors
- **Images**: Studio portraits, colorful backdrops
- **Videos**: Music videos, behind-the-scenes content

## 🛠️ How to Replace Media for New Projects

### Quick Setup (30-minute customization)
1. **Replace hero background**: Drop new image in `/public/images/hero/`
2. **Update artist photos**: Add to `/public/images/artists/profiles/`
3. **Add gallery content**: Upload to `/public/images/gallery/`
4. **Set album artwork**: Place in `/public/images/albums/covers/`

### Bulk Media Replacement
```bash
# Navigate to project directory
cd public/images/

# Replace hero backgrounds
cp /path/to/new/hero.jpg hero/hero-background-placeholder.png

# Replace artist photos
cp /path/to/artist/* artists/profiles/

# Update gallery
cp /path/to/gallery/* gallery/concerts/
```

## 📊 Performance Monitoring

### Target Metrics
- **Lighthouse Performance**: 95+
- **First Contentful Paint**: <1.5s
- **Largest Contentful Paint**: <2.5s
- **Cumulative Layout Shift**: <0.1

### Image Optimization Checklist
- [ ] All images under specified file sizes
- [ ] WebP format used where supported
- [ ] Appropriate aspect ratios maintained
- [ ] Alt text provided for accessibility
- [ ] Lazy loading enabled for below-fold content
- [ ] Critical images preloaded

## 🔧 Advanced GSAP Considerations

### Images That Will Be Animated
- Use JPG/WebP format (better compression)
- Quality: 85% (balance of quality vs file size)
- Avoid transparency unless absolutely necessary
- Consider using CSS masks instead of PNG transparency

### Video Backgrounds for Animations
- Keep under 2MB for smooth playback
- Use poster images for immediate display
- Implement play/pause controls for accessibility
- Consider reducing frame rate for smaller files

## 📝 Future Enhancement Requests

When requesting specific media content, please specify:

1. **Purpose**: Hero background, gallery image, artist photo, etc.
2. **Genre**: Rock, Electronic, Jazz, Classical, Pop
3. **Dimensions**: Preferred aspect ratio and size
4. **Style**: Mood, lighting, composition preferences
5. **Animation Intent**: Will this be animated with GSAP?

### Example Request Format
```
Media Type: Hero background video
Genre: Electronic/DJ
Dimensions: 1920×1080 (16:9)
Style: Neon lighting, club atmosphere, dynamic movement
Animation: Yes, will use GSAP for parallax scrolling
Max File Size: 2MB
```

This systematic approach ensures optimal performance across all devices while maintaining the professional quality expected in the music industry.