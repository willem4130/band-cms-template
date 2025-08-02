/**
 * Client-Safe Environment Configuration
 * Only exposes necessary values for client-side components without server validation
 */

'use client';

// Client-safe environment values (no server-side validation)
const getClientEnv = () => {
  // Only access environment values that are safe for client-side
  // Most values should be hardcoded or derived from NEXT_PUBLIC_ variables
  
  const isDevelopment = process.env.NODE_ENV === 'development';
  const isProduction = process.env.NODE_ENV === 'production';
  const isTest = process.env.NODE_ENV === 'test';

  return {
    env: {
      isDevelopment,
      isProduction,
      isTest,
    },
    
    // Features - safe defaults for client
    features: {
      analytics: false, // Default to false for client safety
      mediaOptimization: false,
      cdn: false,
      cache: false,
    },
    
    // CMS config - safe defaults
    cms: {
      siteName: 'Band CMS', // Safe default
      siteUrl: typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000',
    },
    
    // Database - don't expose sensitive info to client
    database: {
      url: 'client-side-hidden', // Never expose database URL to client
    },
    
    // Logging
    logging: {
      level: isDevelopment ? 'debug' : 'info',
      debug: isDevelopment,
    },
  };
};

// Export client-safe config
export const clientConfig = getClientEnv();

// Helper functions
export const isClientDevelopment = clientConfig.env.isDevelopment;
export const isClientProduction = clientConfig.env.isProduction;

export default clientConfig;