/**
 * Environment Configuration
 * Production-ready environment validation and configuration management
 */

import { z } from 'zod';

// Environment schema validation
const envSchema = z.object({
  // Database
  DATABASE_URL: z.string().url().min(1, 'Database URL is required'),
  DIRECT_URL: z.string().url().optional(),

  // Authentication
  NEXTAUTH_URL: z.string().url().min(1, 'NextAuth URL is required'),
  NEXTAUTH_SECRET: z.string().min(32, 'NextAuth secret must be at least 32 characters'),

  // File Upload
  UPLOADTHING_SECRET: z.string().min(1, 'UploadThing secret is required'),
  UPLOADTHING_APP_ID: z.string().min(1, 'UploadThing app ID is required'),

  // CMS Configuration
  CMS_ADMIN_EMAIL: z.string().email('Valid admin email is required'),
  CMS_SITE_NAME: z.string().min(1, 'Site name is required'),
  CMS_SITE_URL: z.string().url('Valid site URL is required'),

  // Email Configuration
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.string().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),

  // Analytics
  GOOGLE_ANALYTICS_ID: z.string().optional(),
  FACEBOOK_PIXEL_ID: z.string().optional(),

  // Security
  ENCRYPTION_KEY: z.string().min(32, 'Encryption key must be at least 32 characters'),
  JWT_SECRET: z.string().min(32, 'JWT secret must be at least 32 characters'),

  // Rate Limiting
  RATE_LIMIT_MAX: z.string().regex(/^\d+$/, 'Rate limit max must be a number').optional(),
  RATE_LIMIT_WINDOW: z.string().regex(/^\d+$/, 'Rate limit window must be a number').optional(),

  // Feature Flags
  ENABLE_ANALYTICS: z.string().optional(),
  ENABLE_MEDIA_OPTIMIZATION: z.string().optional(),
  ENABLE_CDN: z.string().optional(),
  ENABLE_CACHE: z.string().optional(),

  // Environment
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  DEBUG_MODE: z.string().optional(),
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).optional(),

  // Vercel
  VERCEL_ENV: z.string().optional(),
  VERCEL_URL: z.string().optional(),
  VERCEL_GIT_COMMIT_SHA: z.string().optional(),
});

// Parse and validate environment variables
function validateEnv() {
  try {
    return envSchema.parse(process.env);
  } catch (error) {
    if (error instanceof z.ZodError) {
      // Defensive error handling - check if errors array exists
      const missingVars = error.errors?.map(err => `${err.path.join('.')}: ${err.message}`) || ['Unknown validation error'];
      throw new Error(
        `Environment validation failed:\n${missingVars.join('\n')}\n\nPlease check your .env.local file.`
      );
    }
    throw error;
  }
}

// Export validated environment variables
export const env = validateEnv();

// Helper functions for feature flags
export const isFeatureEnabled = (feature: string): boolean => {
  const value = process.env[`ENABLE_${feature.toUpperCase()}`];
  return value === 'true' || value === '1';
};

export const isDevelopment = env.NODE_ENV === 'development';
export const isProduction = env.NODE_ENV === 'production';
export const isTest = env.NODE_ENV === 'test';

// Database configuration
export const databaseConfig = {
  url: env.DATABASE_URL,
  directUrl: env.DIRECT_URL || env.DATABASE_URL,
};

// Authentication configuration
export const authConfig = {
  url: env.NEXTAUTH_URL,
  secret: env.NEXTAUTH_SECRET,
};

// Upload configuration
export const uploadConfig = {
  secret: env.UPLOADTHING_SECRET,
  appId: env.UPLOADTHING_APP_ID,
};

// CMS configuration
export const cmsConfig = {
  adminEmail: env.CMS_ADMIN_EMAIL,
  siteName: env.CMS_SITE_NAME,
  siteUrl: env.CMS_SITE_URL,
};

// Email configuration
export const emailConfig = {
  host: env.SMTP_HOST,
  port: env.SMTP_PORT ? parseInt(env.SMTP_PORT) : 587,
  user: env.SMTP_USER,
  pass: env.SMTP_PASS,
  enabled: !!(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS),
};

// Analytics configuration
export const analyticsConfig = {
  googleAnalyticsId: env.GOOGLE_ANALYTICS_ID,
  facebookPixelId: env.FACEBOOK_PIXEL_ID,
  enabled: isFeatureEnabled('analytics'),
};

// Security configuration
export const securityConfig = {
  encryptionKey: env.ENCRYPTION_KEY,
  jwtSecret: env.JWT_SECRET,
  rateLimitMax: env.RATE_LIMIT_MAX ? parseInt(env.RATE_LIMIT_MAX) : 100,
  rateLimitWindow: env.RATE_LIMIT_WINDOW ? parseInt(env.RATE_LIMIT_WINDOW) : 900000, // 15 minutes
};

// Feature flags
export const features = {
  analytics: isFeatureEnabled('analytics'),
  mediaOptimization: isFeatureEnabled('media_optimization'),
  cdn: isFeatureEnabled('cdn'),
  cache: isFeatureEnabled('cache'),
};

// Logging configuration
export const loggingConfig = {
  level: env.LOG_LEVEL || 'info',
  debug: env.DEBUG_MODE === 'true',
};

// Vercel configuration
export const vercelConfig = {
  env: env.VERCEL_ENV,
  url: env.VERCEL_URL,
  commitSha: env.VERCEL_GIT_COMMIT_SHA,
  isVercel: !!env.VERCEL_ENV,
};

// Export all configurations
export const config = {
  database: databaseConfig,
  auth: authConfig,
  upload: uploadConfig,
  cms: cmsConfig,
  email: emailConfig,
  analytics: analyticsConfig,
  security: securityConfig,
  features,
  logging: loggingConfig,
  vercel: vercelConfig,
  env: {
    isDevelopment,
    isProduction,
    isTest,
  },
};

export default config;