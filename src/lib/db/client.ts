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

// Utility functions for common operations
export const dbUtils = {
  // Generate unique slug
  async generateUniqueSlug(
    model: string,
    baseSlug: string,
    tenantId?: string
  ): Promise<string> {
    let slug = baseSlug;
    let counter = 1;

    while (true) {
      const where = tenantId 
        ? { slug, tenantId }
        : { slug };

      // @ts-ignore - Dynamic model access
      const existing = await db[model].findFirst({ where });

      if (!existing) {
        return slug;
      }

      slug = `${baseSlug}-${counter}`;
      counter++;
    }
  },

  // Soft delete (if needed)
  async softDelete(model: string, id: string): Promise<void> {
    // @ts-ignore - Dynamic model access
    await db[model].update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  },

  // Count records with filters
  async countWithFilters(
    model: string,
    filters: Record<string, any>
  ): Promise<number> {
    // @ts-ignore - Dynamic model access
    return await db[model].count({ where: filters });
  },

  // Pagination helper
  getPaginationParams(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    return {
      skip,
      take: limit,
    };
  },
};

// Export types for use in other files
export type DatabaseClient = typeof db;
export type DatabaseTransaction = Parameters<typeof db.$transaction>[0];

export default db;