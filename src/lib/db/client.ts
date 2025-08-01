/**
 * Database Client Configuration
 * Production-ready Prisma client with connection pooling and error handling
 */

import { PrismaClient } from '@prisma/client';
import { config } from '@/lib/config/env';

declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

// Database configuration options
const databaseConfig = {
  log: config.env.isDevelopment 
    ? ['query', 'error', 'warn'] as const
    : ['error'] as const,
  
  errorFormat: 'pretty' as const,
  
  datasources: {
    db: {
      url: config.database.url,
    },
  },
};

// Create Prisma client with proper configuration
function createPrismaClient(): PrismaClient {
  const client = new PrismaClient(databaseConfig);
  
  // Add middleware for logging and error handling
  client.$use(async (params, next) => {
    const before = Date.now();
    
    try {
      const result = await next(params);
      const after = Date.now();
      
      if (config.logging.debug) {
        console.log(`Query ${params.model}.${params.action} took ${after - before}ms`);
      }
      
      return result;
    } catch (error) {
      console.error('Database error:', error);
      throw error;
    }
  });

  return client;
}

// Singleton pattern for database client
export const db = globalThis.__prisma ?? createPrismaClient();

if (config.env.isDevelopment) {
  globalThis.__prisma = db;
}

// Connection management
export async function connectDatabase(): Promise<void> {
  try {
    await db.$connect();
    console.log('✅ Database connected successfully');
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    throw error;
  }
}

export async function disconnectDatabase(): Promise<void> {
  try {
    await db.$disconnect();
    console.log('✅ Database disconnected successfully');
  } catch (error) {
    console.error('❌ Database disconnection failed:', error);
    throw error;
  }
}

// Health check
export async function checkDatabaseHealth(): Promise<boolean> {
  try {
    await db.$queryRaw`SELECT 1`;
    return true;
  } catch (error) {
    console.error('Database health check failed:', error);
    return false;
  }
}

// Transaction wrapper
export async function withTransaction<T>(
  fn: (tx: PrismaClient) => Promise<T>
): Promise<T> {
  return await db.$transaction(fn, {
    maxWait: 5000, // 5 seconds
    timeout: 30000, // 30 seconds
  });
}

// Import typed utilities for type-safe dynamic model access
import { typedDbUtils } from './typed-utils';

// Re-export typed utilities as dbUtils for backward compatibility
export const dbUtils = typedDbUtils;

// Export types for use in other files
export type DatabaseClient = typeof db;
export type DatabaseTransaction = Parameters<typeof db.$transaction>[0];

export default db;