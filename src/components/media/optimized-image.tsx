'use client';

import Image from 'next/image';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { getMediaPath, getResponsiveImageSizes, PERFORMANCE_SETTINGS } from '@/lib/media/media-config';

interface OptimizedImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
  type?: 'hero' | 'gallery' | 'profile' | 'banner';
  gsapOptimized?: boolean;
  overlay?: boolean;
  overlayOpacity?: number;
  onLoad?: () => void;
  onError?: () => void;
  placeholder?: 'blur' | 'empty';
  blurDataURL?: string;
}

export function OptimizedImage({
  src,
  alt,
  width,
  height,
  className,
  priority = false,
  type = 'gallery',
  gsapOptimized = false,
  overlay = false,
  overlayOpacity = 0.3,
  onLoad,
  onError,
  placeholder = 'empty',
  blurDataURL,
  ...props
}: OptimizedImageProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const handleLoad = () => {
    setIsLoading(false);
    onLoad?.();
  };

  const handleError = () => {
    setIsLoading(false);
    setHasError(true);
    onError?.();
  };

  // Use performance settings based on priority and GSAP optimization
  const performanceSettings = priority || gsapOptimized 
    ? PERFORMANCE_SETTINGS.critical 
    : PERFORMANCE_SETTINGS.nonCritical;

  const imageClasses = cn(
    'transition-opacity duration-500',
    {
      'opacity-0': isLoading,
      'opacity-100': !isLoading,
      // GSAP optimization classes
      'will-change-transform': gsapOptimized,
      'backface-visibility-hidden': gsapOptimized,
      'transform-gpu': gsapOptimized,
    },
    className
  );

  if (hasError) {
    return (
      <div 
        className={cn(
          'flex items-center justify-center bg-muted text-muted-foreground',
          className
        )}
        style={{ width, height }}
      >
        <div className="text-center">
          <div className="text-sm font-medium">Image failed to load</div>
          <div className="text-xs opacity-70">{alt}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden">
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        className={imageClasses}
        priority={priority}
        loading={performanceSettings.loading}
        sizes={getResponsiveImageSizes(type)}
        placeholder={placeholder}
        blurDataURL={blurDataURL}
        onLoad={handleLoad}
        onError={handleError}
        quality={gsapOptimized ? 85 : 75}
        {...props}
      />
      
      {/* Loading placeholder */}
      {isLoading && (
        <div 
          className="absolute inset-0 bg-muted animate-pulse"
          style={{ width, height }}
        />
      )}
      
      {/* Optional overlay for text readability */}
      {overlay && !isLoading && (
        <div 
          className="absolute inset-0 bg-black transition-opacity duration-500"
          style={{ opacity: overlayOpacity }}
        />
      )}
    </div>
  );
}

// Hero-specific image component with optimized settings
export function HeroImage({
  src,
  alt,
  className,
  overlay = true,
  overlayOpacity = 0.4,
  ...props
}: Omit<OptimizedImageProps, 'type' | 'gsapOptimized'>) {
  return (
    <OptimizedImage
      src={src}
      alt={alt}
      className={cn('object-cover w-full h-full', className)}
      type="hero"
      gsapOptimized={true}
      priority={true}
      overlay={overlay}
      overlayOpacity={overlayOpacity}
      placeholder="blur"
      blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAIAAoDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R//2Q=="
      {...props}
    />
  );
}