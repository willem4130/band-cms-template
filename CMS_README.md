# WordPress-Style CMS Admin Panel

A comprehensive content management system for band websites, built with Next.js 15, React 19, and TypeScript. This CMS provides an intuitive WordPress-like experience for managing band content without technical knowledge.

## 🚀 Features

### ✨ **Visual Content Editor**
- WYSIWYG editor for all text content
- Rich text formatting with markdown support
- Image and media embedding
- Live preview while editing

### 📸 **Media Management**
- Drag & drop file uploads
- Support for images, videos, and audio files
- Media library with search and filtering
- Image optimization and resizing
- Alt text and caption management

### 🎨 **Page Builder**
- Drag & drop section management
- Pre-built section templates (Hero, About, Gallery, Music, Tours, Contact)
- Visual section reordering
- Section visibility controls
- Custom section creation

### 👀 **Live Preview**
- Real-time preview of changes
- Mobile and desktop preview modes
- Side-by-side editing and preview
- Device-specific responsive testing

### 🎨 **Theme Customizer**
- Visual color picker with preset palettes
- Google Fonts integration
- Spacing and layout controls
- Live theme preview
- Custom CSS support

### 📊 **Analytics Dashboard**
- Website traffic analytics
- Popular pages tracking
- Device and location statistics
- Real-time visitor monitoring
- Export functionality

### ⚙️ **Comprehensive Settings**
- SEO configuration
- Security settings
- Performance optimization
- Email configuration
- Social media integration
- Third-party integrations

## 🛠️ Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn
- PostgreSQL database (for production use)

### Setup

1. **Install Dependencies**
```bash
npm install
# or
yarn install
```

2. **Environment Configuration**
Create a `.env.local` file:
```env
DATABASE_URL="your_database_url"
NEXTAUTH_SECRET="your_secret_key"
NEXTAUTH_URL="http://localhost:3000"
```

3. **Database Setup**
```bash
npx prisma generate
npx prisma db push
```

4. **Start Development Server**
```bash
npm run dev
# or
yarn dev
```

5. **Access the CMS**
Navigate to `http://localhost:3000/cms` to access the admin panel.

## 📁 Project Structure

```
src/
├── app/cms/                 # CMS admin route
├── components/cms/          # CMS components
│   ├── cms-layout.tsx      # Main CMS layout
│   ├── cms-header.tsx      # Header with controls
│   ├── cms-sidebar.tsx     # Navigation sidebar
│   ├── cms-content.tsx     # Dashboard content
│   ├── cms-preview.tsx     # Live preview
│   ├── page-builder/       # Page builder components
│   ├── media/              # Media management
│   ├── theme/              # Theme customization
│   ├── analytics/          # Analytics dashboard
│   └── settings/           # Settings panels
├── contexts/cms-context.tsx # CMS state management
└── hooks/                  # Custom hooks
```

## 🎯 Usage Guide

### Getting Started

1. **Access the CMS**: Visit `/cms` in your browser
2. **Dashboard Overview**: View website statistics and quick actions
3. **Create Content**: Use the page builder to add sections
4. **Customize Theme**: Adjust colors, fonts, and layout
5. **Manage Media**: Upload and organize your media files
6. **Configure Settings**: Set up SEO, security, and integrations

### Creating Pages

1. Navigate to **Pages** → **Add New**
2. Choose from pre-built templates or start blank
3. Add sections using the **Page Builder**
4. Customize content for each section
5. Preview changes in real-time
6. Publish when ready

### Content Management

#### Adding Sections
- **Hero Section**: Large banner with call-to-action
- **About Section**: Band information with image
- **Gallery**: Photo and video galleries
- **Music Section**: Albums and music players
- **Tour Dates**: Upcoming shows and events
- **Contact Form**: Contact information and form

#### Media Management
- Upload files via drag & drop
- Organize with tags and folders
- Optimize images automatically
- Add alt text for accessibility
- Embed in content easily

### Theme Customization

#### Color Schemes
- Choose from preset color palettes
- Create custom color combinations
- Apply brand colors consistently
- Preview changes instantly

#### Typography
- Select from Google Fonts library
- Configure heading and body fonts
- Adjust sizing and spacing
- Maintain readability across devices

#### Layout Controls
- Section spacing adjustments
- Element padding configuration
- Responsive breakpoint management
- Animation and effect settings

## 🔧 Technical Details

### Technology Stack
- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS, Shadcn/ui components
- **State Management**: Context API with custom hooks
- **Database**: Prisma ORM with PostgreSQL
- **Media Handling**: React Dropzone
- **Drag & Drop**: @hello-pangea/dnd
- **Icons**: Lucide React

### API Integration
The CMS integrates with existing API endpoints:
- `/api/band` - Band information management
- `/api/themes` - Theme configuration
- `/api/components` - Component settings
- `/api/effects` - Animation effects

### Security Features
- Session-based authentication
- CSRF protection
- Input validation with Zod
- Sanitized content storage
- Role-based access control

### Performance Optimizations
- Server-side rendering
- Image optimization
- Lazy loading
- Code splitting
- Caching strategies

## 🚀 Deployment

### Production Build
```bash
npm run build
npm start
```

### Environment Variables
```env
DATABASE_URL="postgresql://..."
NEXTAUTH_SECRET="production_secret"
NEXTAUTH_URL="https://yourdomain.com"
SMTP_HOST="your_smtp_host"
SMTP_USER="your_smtp_user"  
SMTP_PASS="your_smtp_password"
```

### Database Migration
```bash
npx prisma migrate deploy
```

## 🔌 Extending the CMS

### Adding Custom Sections
1. Create section component in `components/cms/page-builder/sections/`
2. Add section type to `CMSSection` interface
3. Update section templates array
4. Implement content editor
5. Add preview renderer

### Custom Integrations
1. Add integration toggle in settings
2. Create API endpoint for configuration
3. Implement frontend integration
4. Add documentation

### Theme Extensions
1. Extend `CMSTheme` interface
2. Add customization controls
3. Update theme renderer
4. Test responsive behavior

## 📚 Best Practices

### Content Management
- Use descriptive section titles
- Optimize images before upload
- Write meaningful alt text
- Test on multiple devices
- Keep content structure clean

### Performance
- Compress media files
- Use appropriate image formats
- Enable caching settings
- Monitor loading times
- Optimize for mobile

### SEO
- Configure meta descriptions
- Use semantic HTML structure
- Add structured data
- Optimize page titles
- Monitor search performance

## 🐛 Troubleshooting

### Common Issues

**CMS won't load**
- Check database connection
- Verify environment variables
- Clear browser cache

**Media upload fails**  
- Check file size limits
- Verify file types allowed
- Check disk space

**Theme changes not applying**
- Clear application cache
- Check CSS compilation
- Verify theme configuration

**Performance issues**
- Enable caching
- Optimize images
- Check database queries
- Monitor server resources

## 🤝 Support

For technical support or feature requests:
1. Check the troubleshooting guide
2. Review the documentation
3. Submit an issue on GitHub
4. Contact the development team

## 📝 License

This CMS system is part of the band website template and follows the same licensing terms.

---

**Built with ❤️ for musicians and bands who want professional websites without the technical complexity.**