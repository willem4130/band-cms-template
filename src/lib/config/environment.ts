/**
 * Environment Configuration Management
 * Centralized environment variable handling with validation and type safety
 */

import { z } from 'zod';

// Environment schema validation
export const EnvironmentSchema = z.object({
  // Application
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3000),
  HOSTNAME: z.string().default('localhost'),
  
  // Database
  DATABASE_URL: z.string().url(),
  DB_POOL_SIZE: z.coerce.number().default(10),
  DB_POOL_TIMEOUT: z.coerce.number().default(30000),
  
  // Authentication
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRATION: z.string().default('7d'),
  NEXTAUTH_SECRET: z.string().min(32),
  NEXTAUTH_URL: z.string().url(),
  SESSION_SECRET: z.string().min(32),
  
  // Redis
  REDIS_URL: z.string().url().optional(),
  REDIS_PASSWORD: z.string().optional(),
  
  // File Storage
  UPLOAD_DIR: z.string().default('./uploads'),
  MAX_FILE_SIZE: z.coerce.number().default(10485760), // 10MB
  ALLOWED_FILE_TYPES: z.string().default('image/jpeg,image/png,image/webp,image/gif,video/mp4,audio/mpeg'),
  
  // Storage Quotas
  BASIC_STORAGE_QUOTA: z.coerce.number().default(1073741824), // 1GB
  PRO_STORAGE_QUOTA: z.coerce.number().default(10737418240), // 10GB
  ENTERPRISE_STORAGE_QUOTA: z.coerce.number().default(107374182400), // 100GB
  
  // Email
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().default(587),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_FROM: z.string().email().optional(),
  
  // External Services
  S3_ENDPOINT: z.string().url().optional(),
  S3_BUCKET: z.string().optional(),
  S3_ACCESS_KEY: z.string().optional(),
  S3_SECRET_KEY: z.string().optional(),
  S3_REGION: z.string().default('us-east-1'),
  
  // Stripe
  STRIPE_PUBLIC_KEY: z.string().optional(),
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
  
  // Analytics
  GA_TRACKING_ID: z.string().optional(),
  GTM_ID: z.string().optional(),
  
  // Monitoring
  SENTRY_DSN: z.string().url().optional(),
  ENABLE_METRICS: z.coerce.boolean().default(true),
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  
  // Feature Flags
  ENABLE_ANALYTICS: z.coerce.boolean().default(true),
  ENABLE_NOTIFICATIONS: z.coerce.boolean().default(true),
  ENABLE_PAYMENTS: z.coerce.boolean().default(false),
  ENABLE_ADVANCED_THEMES: z.coerce.boolean().default(true),
  ENABLE_API_RATE_LIMITING: z.coerce.boolean().default(true),
  
  // Subscription Limits
  BASIC_SECTIONS_LIMIT: z.coerce.number().default(10),
  BASIC_PAGES_LIMIT: z.coerce.number().default(5),
  BASIC_MEDIA_LIMIT: z.coerce.number().default(100),
  BASIC_BANDWIDTH_LIMIT: z.coerce.number().default(1073741824),
  
  PRO_SECTIONS_LIMIT: z.coerce.number().default(50),
  PRO_PAGES_LIMIT: z.coerce.number().default(25),
  PRO_MEDIA_LIMIT: z.coerce.number().default(1000),
  PRO_BANDWIDTH_LIMIT: z.coerce.number().default(10737418240),
  
  ENTERPRISE_SECTIONS_LIMIT: z.coerce.number().default(200),
  ENTERPRISE_PAGES_LIMIT: z.coerce.number().default(100),
  ENTERPRISE_MEDIA_LIMIT: z.coerce.number().default(10000),
  ENTERPRISE_BANDWIDTH_LIMIT: z.coerce.number().default(107374182400),
  
  // Health Check
  CHECK_DATABASE: z.coerce.boolean().default(true),
  CHECK_MEMORY: z.coerce.boolean().default(true),
  CHECK_DISK: z.coerce.boolean().default(true),
  MEMORY_THRESHOLD: z.coerce.number().default(85),
  DISK_THRESHOLD: z.coerce.number().default(85),
  
  // Rate Limiting
  RATE_LIMIT_ENABLED: z.coerce.boolean().default(true),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(60000),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().default(100),
  AUTH_RATE_LIMIT: z.coerce.number().default(5),
  UPLOAD_RATE_LIMIT: z.coerce.number().default(10),
  CONTENT_RATE_LIMIT: z.coerce.number().default(30),
  
  // Security
  ALLOWED_ORIGINS: z.string().default('http://localhost:3000'),
  CORS_CREDENTIALS: z.coerce.boolean().default(true),
  ENABLE_SECURITY_HEADERS: z.coerce.boolean().default(true),
  ENABLE_CSP: z.coerce.boolean().default(true),
  ENABLE_HSTS: z.coerce.boolean().default(true),
  
  // Maintenance
  MAINTENANCE_MODE: z.coerce.boolean().default(false),
  MAINTENANCE_MESSAGE: z.string().default('We are currently performing scheduled maintenance.'),
  MAINTENANCE_ALLOWED_IPS: z.string().default('127.0.0.1,::1'),
  
  // Localization
  TZ: z.string().default('UTC'),
  DEFAULT_TIMEZONE: z.string().default('America/New_York'),
  DEFAULT_LANGUAGE: z.string().default('en'),
  SUPPORTED_LANGUAGES: z.string().default('en,es,fr,de')
});

export type Environment = z.infer<typeof EnvironmentSchema>;

// Environment validation and parsing
let env: Environment;

try {
  env = EnvironmentSchema.parse(process.env);
} catch (error) {
  if (error instanceof z.ZodError) {
    console.error('❌ Environment validation failed:');
    error.issues.forEach(issue => {
      console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
    });
    console.error('\n📝 Please check your environment variables and try again.\n');
  } else {
    console.error('❌ Failed to parse environment variables:', error);
  }
  process.exit(1);
}

// Export validated environment
export { env };

// Environment-specific configurations
export const config = {
  // Application
  app: {
    name: 'Band CMS Platform',
    version: process.env.VERSION || '1.0.0',
    env: env.NODE_ENV,
    port: env.PORT,
    hostname: env.HOSTNAME,
    isDevelopment: env.NODE_ENV === 'development',
    isProduction: env.NODE_ENV === 'production',
    isTest: env.NODE_ENV === 'test'
  },

  // Database
  database: {
    url: env.DATABASE_URL,
    poolSize: env.DB_POOL_SIZE,
    poolTimeout: env.DB_POOL_TIMEOUT,
    ssl: env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
  },

  // Authentication
  auth: {
    jwtSecret: env.JWT_SECRET,
    jwtExpiration: env.JWT_EXPIRATION,
    nextAuthSecret: env.NEXTAUTH_SECRET,
    nextAuthUrl: env.NEXTAUTH_URL,
    sessionSecret: env.SESSION_SECRET
  },

  // Redis
  redis: {
    url: env.REDIS_URL,
    password: env.REDIS_PASSWORD,
    enabled: !!env.REDIS_URL
  },

  // File Storage
  storage: {
    uploadDir: env.UPLOAD_DIR,
    maxFileSize: env.MAX_FILE_SIZE,
    allowedTypes: env.ALLOWED_FILE_TYPES.split(','),
    quotas: {
      BASIC: env.BASIC_STORAGE_QUOTA,
      PRO: env.PRO_STORAGE_QUOTA,
      ENTERPRISE: env.ENTERPRISE_STORAGE_QUOTA
    }
  },

  // Email
  email: {
    enabled: !!(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS),
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
    from: env.SMTP_FROM || 'noreply@bandcms.com'
  },

  // External Services
  services: {
    s3: {
      enabled: !!(env.S3_ENDPOINT && env.S3_BUCKET && env.S3_ACCESS_KEY && env.S3_SECRET_KEY),
      endpoint: env.S3_ENDPOINT,
      bucket: env.S3_BUCKET,
      accessKey: env.S3_ACCESS_KEY,
      secretKey: env.S3_SECRET_KEY,
      region: env.S3_REGION
    },
    stripe: {
      enabled: !!(env.STRIPE_PUBLIC_KEY && env.STRIPE_SECRET_KEY),
      publicKey: env.STRIPE_PUBLIC_KEY,
      secretKey: env.STRIPE_SECRET_KEY,
      webhookSecret: env.STRIPE_WEBHOOK_SECRET
    },
    analytics: {
      gaTrackingId: env.GA_TRACKING_ID,
      gtmId: env.GTM_ID
    },
    sentry: {
      enabled: !!env.SENTRY_DSN,
      dsn: env.SENTRY_DSN
    }
  },

  // Features
  features: {
    analytics: env.ENABLE_ANALYTICS,
    notifications: env.ENABLE_NOTIFICATIONS,
    payments: env.ENABLE_PAYMENTS,
    advancedThemes: env.ENABLE_ADVANCED_THEMES,
    rateLimiting: env.ENABLE_API_RATE_LIMITING
  },

  // Subscription Limits
  limits: {
    BASIC: {
      sections: env.BASIC_SECTIONS_LIMIT,
      pages: env.BASIC_PAGES_LIMIT,
      media: env.BASIC_MEDIA_LIMIT,
      bandwidth: env.BASIC_BANDWIDTH_LIMIT,
      storage: env.BASIC_STORAGE_QUOTA
    },
    PRO: {
      sections: env.PRO_SECTIONS_LIMIT,
      pages: env.PRO_PAGES_LIMIT,
      media: env.PRO_MEDIA_LIMIT,
      bandwidth: env.PRO_BANDWIDTH_LIMIT,
      storage: env.PRO_STORAGE_QUOTA
    },
    ENTERPRISE: {
      sections: env.ENTERPRISE_SECTIONS_LIMIT,
      pages: env.ENTERPRISE_PAGES_LIMIT,
      media: env.ENTERPRISE_MEDIA_LIMIT,
      bandwidth: env.ENTERPRISE_BANDWIDTH_LIMIT,
      storage: env.ENTERPRISE_STORAGE_QUOTA
    }
  },

  // Health Check
  health: {
    checkDatabase: env.CHECK_DATABASE,
    checkMemory: env.CHECK_MEMORY,
    checkDisk: env.CHECK_DISK,
    memoryThreshold: env.MEMORY_THRESHOLD,
    diskThreshold: env.DISK_THRESHOLD
  },

  // Rate Limiting
  rateLimit: {
    enabled: env.RATE_LIMIT_ENABLED,
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    maxRequests: env.RATE_LIMIT_MAX_REQUESTS,
    auth: env.AUTH_RATE_LIMIT,
    upload: env.UPLOAD_RATE_LIMIT,
    content: env.CONTENT_RATE_LIMIT
  },

  // Security
  security: {
    allowedOrigins: env.ALLOWED_ORIGINS.split(','),
    corsCredentials: env.CORS_CREDENTIALS,
    enableSecurityHeaders: env.ENABLE_SECURITY_HEADERS,
    enableCSP: env.ENABLE_CSP,
    enableHSTS: env.ENABLE_HSTS
  },

  // Monitoring
  monitoring: {
    enabled: env.ENABLE_METRICS,
    logLevel: env.LOG_LEVEL
  },

  // Maintenance
  maintenance: {
    enabled: env.MAINTENANCE_MODE,
    message: env.MAINTENANCE_MESSAGE,
    allowedIPs: env.MAINTENANCE_ALLOWED_IPS.split(',')
  },

  // Localization
  localization: {
    timezone: env.TZ,
    defaultTimezone: env.DEFAULT_TIMEZONE,
    defaultLanguage: env.DEFAULT_LANGUAGE,
    supportedLanguages: env.SUPPORTED_LANGUAGES.split(',')
  }
};

// Helper functions
export const getSubscriptionLimits = (tier: 'BASIC' | 'PRO' | 'ENTERPRISE') => {
  return config.limits[tier];
};

export const isFeatureEnabled = (feature: keyof typeof config.features) => {
  return config.features[feature];
};

export const getStorageQuota = (tier: 'BASIC' | 'PRO' | 'ENTERPRISE') => {
  return config.storage.quotas[tier];
};

export const getRateLimits = () => {
  return {
    enabled: config.rateLimit.enabled,
    auth: config.rateLimit.auth,
    upload: config.rateLimit.upload,
    content: config.rateLimit.content,
    general: config.rateLimit.maxRequests
  };
};

export const isMaintenanceMode = () => {
  return config.maintenance.enabled;
};

export const isAllowedIP = (ip: string) => {
  return config.maintenance.allowedIPs.includes(ip);
};

// Environment validation status
export const environmentStatus = {
  valid: true,
  config: {
    database: !!env.DATABASE_URL,
    auth: !!(env.JWT_SECRET && env.NEXTAUTH_SECRET),
    redis: !!env.REDIS_URL,
    email: config.email.enabled,
    s3: config.services.s3.enabled,
    stripe: config.services.stripe.enabled,
    sentry: config.services.sentry.enabled
  }
};

// Development helpers
if (config.app.isDevelopment) {
  console.log('🔧 Development Environment Loaded');
  console.log('📊 Feature Status:', {
    database: environmentStatus.config.database ? '✅' : '❌',
    auth: environmentStatus.config.auth ? '✅' : '❌',
    redis: environmentStatus.config.redis ? '✅' : '❌',
    email: environmentStatus.config.email ? '✅' : '❌',
    s3: environmentStatus.config.s3 ? '✅' : '❌',
    stripe: environmentStatus.config.stripe ? '✅' : '❌',
    sentry: environmentStatus.config.sentry ? '✅' : '❌'
  });
}

// Export default configuration
export default config;