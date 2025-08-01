# Band Website Template - Setup Guide

This template provides a complete band website solution with backend configuration, theme switching, and multi-tenant support. Built with Next.js 15, React 19, GSAP animations, and Prisma database integration.

## 🚀 Features

- **Backend-Driven Content Management**: All content configurable via admin panel
- **Multi-Tenant Architecture**: Support multiple band websites from single codebase  
- **Real-Time Theme Switching**: 6 music genre themes with live preview
- **Advanced Animations**: GSAP + ReactBits effects system with performance optimization
- **Component Variants**: Swappable layouts for hero, gallery, music sections
- **Database Integration**: PostgreSQL with Prisma ORM
- **SSR/Hydration Safe**: Fully compatible with Next.js 15 and React 19

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn
- PostgreSQL database
- Git

## 🔧 Installation

### 1. Clone and Setup

```bash
git clone <repository-url> my-band-website
cd my-band-website
npm install
```

### 2. Environment Configuration

Create `.env.local`:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/band_website"

# Next.js
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"

# Optional: External Services
CLOUDINARY_URL="cloudinary://key:secret@cloud"
SENDGRID_API_KEY="your-sendgrid-key"
```

### 3. Database Setup

```bash
# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma db push

# Optional: Seed with sample data
npx prisma db seed
```

### 4. Initialize Your Band Data

```bash
# Start development server
npm run dev

# Navigate to http://localhost:3000/admin
# Click "Initialize Band Data" to populate from static data
```

## 🎨 Customization

### Quick Start: Replace Band Data

1. **Update Static Data** (for initial setup):
   ```typescript
   // src/data/your-band-data.ts
   export const bandInfo = {
     name: "Your Band Name",
     tagline: "Your unique tagline",
     genre: "Your Genre",
     // ... rest of your data
   };
   ```

2. **Initialize Database**:
   ```bash
   curl -X POST http://localhost:3000/api/config/initialize \
   -H "Content-Type: application/json" \
   -d '{"tenantSlug": "your-band-slug", "forceOverwrite": true}'
   ```

### Theme Selection

Choose from 6 pre-built themes:
- **Electronic/Synthwave**: Neon colors, futuristic fonts
- **Rock/Metal**: Bold reds, industrial design  
- **Pop**: Vibrant pinks and blues, playful typography
- **Jazz**: Warm golds, elegant serif fonts
- **Classical**: Royal purples, traditional styling
- **Neutral**: Clean, professional design

Apply via admin panel or API:
```javascript
const configManager = useConfigManager('your-tenant-slug');
await configManager.applyPresetTheme('electronic');
```

### Component Variants

Switch between different layouts:

```javascript
// Apply different hero variants
await configManager.applyComponentVariant('hero', 'aurora'); // Animated background
await configManager.applyComponentVariant('hero', 'video');  // Video background  
await configManager.applyComponentVariant('hero', 'minimal'); // Clean design

// Apply different gallery layouts
await configManager.applyComponentVariant('gallery', 'grid');     // Standard grid
await configManager.applyComponentVariant('gallery', 'masonry');  // Pinterest style
await configManager.applyComponentVariant('gallery', 'carousel'); // Horizontal scroll
```

## 🔗 Multi-Tenant Deployment

### Single Codebase, Multiple Bands

1. **Create New Tenant**:
   ```sql
   INSERT INTO tenants (name, slug, status) 
   VALUES ('Second Band', 'second-band', 'ACTIVE');
   ```

2. **Initialize Band Data**:
   ```bash
   curl -X POST http://localhost:3000/api/config/initialize \
   -H "Content-Type: application/json" \
   -d '{"tenantSlug": "second-band"}'
   ```

3. **Access via Subdomain/Path**:
   - `second-band.yourdomain.com`
   - `yourdomain.com/second-band`

### Domain Routing Setup

Configure in your deployment platform:

```javascript
// next.config.js
module.exports = {
  async rewrites() {
    return [
      {
        source: '/:slug((?!api|_next|admin).+)',
        destination: '/?tenant=:slug',
      },
    ];
  },
};
```

## 🚦 Development Workflow

### Local Development

```bash
# Start development server with Turbopack
npm run dev

# Access different areas:
# http://localhost:3000 - Main website
# http://localhost:3000/admin - Admin panel  
# http://localhost:3000/effects-demo - Effects showcase
```

### Admin Panel Features

- **Band Management**: Update info, members, albums, tours
- **Theme Switching**: Live preview with instant switching
- **Component Configuration**: Change layouts and variants
- **Effects Control**: Adjust animations and performance
- **Media Upload**: Images, videos, and assets
- **Real-Time Preview**: See changes instantly

### API Endpoints

Core configuration endpoints:
```
POST /api/config/initialize     # Initialize tenant data
GET  /api/band                  # Get band information  
PUT  /api/band                  # Update band information
GET  /api/themes                # Get theme configurations
PUT  /api/themes                # Apply/update themes
GET  /api/effects               # Get effects configurations  
PUT  /api/effects               # Update effects
GET  /api/components            # Get component configurations
PUT  /api/components            # Update components
```

## 📱 Production Deployment

### Build and Deploy

```bash
# Build for production
npm run build

# Start production server
npm start
```

### Environment Variables

Production `.env`:
```env
DATABASE_URL="postgresql://prod-connection-string"
NEXTAUTH_SECRET="secure-production-secret"
NEXTAUTH_URL="https://yourdomain.com"
```

### Database Migration

```bash
# Run migrations in production
npx prisma migrate deploy
```

## 🎭 Performance Optimization

### Built-in Optimizations

- **Automatic Performance Mode**: Adjusts effects based on device capabilities
- **SSR Safe**: All components handle server-side rendering
- **Code Splitting**: Lazy loading for admin components
- **Image Optimization**: Next.js automatic image optimization
- **Font Optimization**: Preloaded web fonts with fallbacks

### Custom Performance Tuning

```javascript
// Adjust effects for low-end devices
const effectsConfig = {
  globalSettings: {
    performanceMode: 'low', // 'auto', 'high', 'medium', 'low'
    reduceMotion: false,
    preferredFrameRate: 30
  }
};
```

## 🛠️ Troubleshooting

### Common Issues

1. **Database Connection**:
   ```bash
   # Test connection
   npx prisma db push --preview-feature
   ```

2. **Hydration Mismatches**:
   - All animations use seeded random for consistency
   - Effects are client-only rendered

3. **Missing Dependencies**:
   ```bash
   # Reinstall dependencies
   rm -rf node_modules package-lock.json
   npm install
   ```

### Debug Mode

Enable detailed logging:
```env
DEBUG=true
NEXT_TELEMETRY_DISABLED=1
```

## 📚 Next Steps

1. **Customize Your Content**: Update band information in admin panel
2. **Choose Your Theme**: Select or customize a theme that matches your style
3. **Configure Components**: Set up your preferred layouts
4. **Add Your Media**: Upload photos, videos, and music
5. **Test Performance**: Verify animations work on target devices
6. **Deploy**: Launch your band website

For advanced customization, see [CUSTOMIZATION_GUIDE.md](./CUSTOMIZATION_GUIDE.md).
For API documentation, see [CONFIGURATION_API.md](./CONFIGURATION_API.md).
For deployment options, see [DEPLOYMENT.md](./DEPLOYMENT.md).