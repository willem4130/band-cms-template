// Media Configuration and Optimization Settings
// Optimized for performance across all devices and GSAP animations

export interface MediaSpecs {
  width: number;
  height: number;
  aspectRatio: string;
  quality: number;
  format: string[];
  maxFileSize: string;
  description: string;
  gsapOptimized: boolean;
}

export const MEDIA_SPECIFICATIONS = {
  // Hero Section Media
  hero: {
    background: {
      desktop: {
        width: 1920,
        height: 1080,
        aspectRatio: '16:9',
        quality: 85,
        format: ['webp', 'jpg', 'png'],
        maxFileSize: '500KB',
        description: 'Full-screen hero background for desktop',
        gsapOptimized: true,
      },
      tablet: {
        width: 1024,
        height: 768,
        aspectRatio: '4:3',
        quality: 80,
        format: ['webp', 'jpg'],
        maxFileSize: '300KB',
        description: 'Tablet hero background',
        gsapOptimized: true,
      },
      mobile: {
        width: 750,
        height: 1334,
        aspectRatio: '9:16',
        quality: 75,
        format: ['webp', 'jpg'],
        maxFileSize: '200KB',
        description: 'Mobile hero background (portrait)',
        gsapOptimized: true,
      },
    },
    video: {
      desktop: {
        width: 1920,
        height: 1080,
        aspectRatio: '16:9',
        quality: 80,
        format: ['mp4', 'webm'],
        maxFileSize: '2MB',
        description: 'Hero video background for desktop',
        gsapOptimized: true,
      },
      mobile: {
        width: 750,
        height: 1334,
        aspectRatio: '9:16',
        quality: 70,
        format: ['mp4'],
        maxFileSize: '1MB',
        description: 'Hero video background for mobile',
        gsapOptimized: true,
      },
    },
  },

  // Artist/Band Photos
  artist: {
    profile: {
      large: {
        width: 800,
        height: 800,
        aspectRatio: '1:1',
        quality: 90,
        format: ['webp', 'jpg'],
        maxFileSize: '200KB',
        description: 'Main artist profile photo',
        gsapOptimized: true,
      },
      medium: {
        width: 400,
        height: 400,
        aspectRatio: '1:1',
        quality: 85,
        format: ['webp', 'jpg'],
        maxFileSize: '100KB',
        description: 'Artist profile thumbnail',
        gsapOptimized: true,
      },
      small: {
        width: 150,
        height: 150,
        aspectRatio: '1:1',
        quality: 80,
        format: ['webp', 'jpg'],
        maxFileSize: '30KB',
        description: 'Small artist avatar',
        gsapOptimized: false,
      },
    },
    banner: {
      width: 1200,
      height: 400,
      aspectRatio: '3:1',
      quality: 85,
      format: ['webp', 'jpg'],
      maxFileSize: '300KB',
      description: 'Artist banner/header image',
      gsapOptimized: true,
    },
  },

  // Gallery Images
  gallery: {
    performance: {
      width: 1200,
      height: 800,
      aspectRatio: '3:2',
      quality: 85,
      format: ['webp', 'jpg'],
      maxFileSize: '400KB',
      description: 'Performance/concert photos',
      gsapOptimized: true,
    },
    studio: {
      width: 1000,
      height: 667,
      aspectRatio: '3:2',
      quality: 88,
      format: ['webp', 'jpg'],
      maxFileSize: '350KB',
      description: 'Studio session photos',
      gsapOptimized: true,
    },
    thumbnail: {
      width: 300,
      height: 200,
      aspectRatio: '3:2',
      quality: 75,
      format: ['webp', 'jpg'],
      maxFileSize: '50KB',
      description: 'Gallery thumbnails',
      gsapOptimized: false,
    },
  },

  // Album/Single Artwork
  album: {
    cover: {
      width: 1000,
      height: 1000,
      aspectRatio: '1:1',
      quality: 95,
      format: ['webp', 'jpg', 'png'],
      maxFileSize: '500KB',
      description: 'Album cover artwork',
      gsapOptimized: true,
    },
    thumbnail: {
      width: 300,
      height: 300,
      aspectRatio: '1:1',
      quality: 80,
      format: ['webp', 'jpg'],
      maxFileSize: '80KB',
      description: 'Album thumbnail',
      gsapOptimized: false,
    },
  },

  // Video Content
  video: {
    musicVideo: {
      width: 1920,
      height: 1080,
      aspectRatio: '16:9',
      quality: 85,
      format: ['mp4', 'webm'],
      maxFileSize: '10MB',
      description: 'Music videos',
      gsapOptimized: false,
    },
    performance: {
      width: 1280,
      height: 720,
      aspectRatio: '16:9',
      quality: 80,
      format: ['mp4', 'webm'],
      maxFileSize: '5MB',
      description: 'Live performance videos',
      gsapOptimized: false,
    },
    backstage: {
      width: 1000,
      height: 563,
      aspectRatio: '16:9',
      quality: 75,
      format: ['mp4'],
      maxFileSize: '3MB',
      description: 'Behind-the-scenes content',
      gsapOptimized: false,
    },
  },

  // Audio Content
  audio: {
    demo: {
      quality: 320, // kbps
      format: ['mp3', 'aac'],
      maxFileSize: '8MB',
      description: '30-60 second audio previews',
      gsapOptimized: false,
    },
    sample: {
      quality: 128, // kbps
      format: ['mp3'],
      maxFileSize: '2MB',
      description: 'Short audio samples',
      gsapOptimized: false,
    },
  },
} as const;

// Directory structure for organized media management
export const MEDIA_DIRECTORIES = {
  images: {
    hero: '/images/hero/',
    artists: '/images/artists/',
    gallery: '/images/gallery/',
    albums: '/images/albums/',
    backgrounds: '/images/backgrounds/',
    thumbnails: '/images/thumbnails/',
  },
  videos: {
    hero: '/videos/hero/',
    gallery: '/videos/gallery/',
    performances: '/videos/performances/',
  },
  audio: {
    samples: '/audio/samples/',
    demos: '/audio/demos/',
  },
} as const;

// GSAP Animation Optimized Settings
export const GSAP_MEDIA_SETTINGS = {
  // Images that will be animated should use these settings
  animatedImages: {
    formats: ['webp', 'jpg'], // Avoid PNG for animations (larger file size)
    quality: 85, // Good balance of quality vs performance
    preload: true, // Preload animated images
    lazy: false, // Don't lazy load animated images
    priority: true, // High priority loading
  },
  
  // Static images can use more aggressive optimization
  staticImages: {
    formats: ['webp', 'jpg', 'avif'],
    quality: 75,
    preload: false,
    lazy: true,
    priority: false,
  },
  
  // Video settings for GSAP
  animatedVideos: {
    autoplay: true,
    muted: true,
    loop: true,
    playsinline: true,
    preload: 'metadata',
  },
};

// Performance optimization settings
export const PERFORMANCE_SETTINGS = {
  // Critical images (above the fold)
  critical: {
    preload: true,
    fetchPriority: 'high' as const,
    loading: 'eager' as const,
  },
  
  // Non-critical images
  nonCritical: {
    preload: false,
    fetchPriority: 'low' as const,
    loading: 'lazy' as const,
  },
  
  // Responsive breakpoints for different image sizes
  breakpoints: {
    mobile: 640,
    tablet: 1024,
    desktop: 1280,
    largeDesktop: 1920,
  },
};

// Helper functions
export function getMediaPath(category: keyof typeof MEDIA_DIRECTORIES, subcategory: string, filename: string): string {
  const basePath = MEDIA_DIRECTORIES[category as 'images' | 'videos' | 'audio'];
  if (typeof basePath === 'object' && subcategory in basePath) {
    return `${basePath[subcategory as keyof typeof basePath]}${filename}`;
  }
  return `/${category}/${filename}`;
}

export function getResponsiveImageSizes(type: 'hero' | 'gallery' | 'profile' | 'banner'): string {
  switch (type) {
    case 'hero':
      return '(max-width: 640px) 100vw, (max-width: 1024px) 100vw, 100vw';
    case 'gallery':
      return '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw';
    case 'profile':
      return '(max-width: 640px) 150px, (max-width: 1024px) 200px, 300px';
    case 'banner':
      return '(max-width: 640px) 100vw, (max-width: 1024px) 100vw, 1200px';
    default:
      return '100vw';
  }
}

export type MediaCategory = keyof typeof MEDIA_SPECIFICATIONS;
export type MediaType = string;
export type MediaSize = string;