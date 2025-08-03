/**
 * Advanced Caching System
 * Multi-layered caching with Redis, in-memory, and CDN integration
 */

import { z } from 'zod';
import { config } from '@/lib/config/environment';
import { logger } from '@/lib/monitoring/logger';
import { recordPerformanceMetric } from '@/lib/monitoring/performance-monitor';

// Cache configuration schema
export const CacheConfigSchema = z.object({
  defaultTTL: z.number().default(3600), // 1 hour in seconds
  maxMemorySize: z.number().default(100 * 1024 * 1024), // 100MB
  enableCompression: z.boolean().default(true),
  enableEncryption: z.boolean().default(false),
  encryptionKey: z.string().optional(),
  redis: z.object({
    enabled: z.boolean().default(false),
    host: z.string().default('localhost'),
    port: z.number().default(6379),
    password: z.string().optional(),
    database: z.number().default(0),
    keyPrefix: z.string().default('band-cms:'),
    cluster: z.boolean().default(false),
    clusterNodes: z.array(z.string()).default([])
  }).default({
    enabled: false,
    host: 'localhost',
    port: 6379,
    database: 0,
    keyPrefix: 'band-cms:',
    cluster: false,
    clusterNodes: []
  }),
  cdn: z.object({
    enabled: z.boolean().default(false),
    provider: z.enum(['cloudflare', 'aws', 'custom']).default('cloudflare'),
    endpoint: z.string().optional(),
    apiKey: z.string().optional(),
    purgeOnUpdate: z.boolean().default(true)
  }).default({
    enabled: false,
    provider: 'cloudflare',
    purgeOnUpdate: true
  })
});

export type CacheConfig = z.infer<typeof CacheConfigSchema>;

// Cache entry schema
export const CacheEntrySchema = z.object({
  key: z.string(),
  value: z.any(),
  ttl: z.number(),
  createdAt: z.date(),
  expiresAt: z.date(),
  accessCount: z.number().default(0),
  lastAccessed: z.date(),
  metadata: z.record(z.string(), z.unknown()).optional(),
  compressed: z.boolean().default(false),
  encrypted: z.boolean().default(false),
  tags: z.array(z.string()).default([])
});

export type CacheEntry = z.infer<typeof CacheEntrySchema>;

// Cache statistics
export interface CacheStats {
  totalKeys: number;
  memoryUsage: number;
  hitRate: number;
  missRate: number;
  totalHits: number;
  totalMisses: number;
  totalSets: number;
  totalDeletes: number;
  avgAccessTime: number;
  oldestEntry: Date | null;
  newestEntry: Date | null;
}

// Cache layer interface
export interface CacheLayer {
  name: string;
  priority: number;
  get(key: string): Promise<any>;
  set(key: string, value: any, ttl?: number): Promise<void>;
  delete(key: string): Promise<void>;
  clear(): Promise<void>;
  has(key: string): Promise<boolean>;
  getStats(): Promise<Partial<CacheStats>>;
}

/**
 * In-Memory Cache Layer
 */
export class MemoryCache implements CacheLayer {
  name = 'memory';
  priority = 1;
  
  private cache: Map<string, CacheEntry> = new Map();
  private stats = {
    hits: 0,
    misses: 0,
    sets: 0,
    deletes: 0,
    totalAccessTime: 0,
    accessCount: 0
  };
  private maxSize: number;
  private enableCompression: boolean;
  private enableEncryption: boolean;
  private encryptionKey?: string;
  private cleanupInterval: NodeJS.Timeout;

  constructor(config: Partial<CacheConfig> = {}) {
    const fullConfig = CacheConfigSchema.parse(config);
    this.maxSize = fullConfig.maxMemorySize;
    this.enableCompression = fullConfig.enableCompression;
    this.enableEncryption = fullConfig.enableEncryption;
    this.encryptionKey = fullConfig.encryptionKey;

    // Start cleanup interval
    this.cleanupInterval = setInterval(() => this.cleanup(), 60000); // Every minute
  }

  async get(key: string): Promise<any> {
    const startTime = Date.now();
    
    try {
      const entry = this.cache.get(key);
      
      if (!entry) {
        this.stats.misses++;
        return undefined;
      }

      // Check expiration
      if (entry.expiresAt < new Date()) {
        this.cache.delete(key);
        this.stats.misses++;
        return undefined;
      }

      // Update access stats
      entry.accessCount++;
      entry.lastAccessed = new Date();
      this.stats.hits++;

      let value = entry.value;

      // Decrypt if needed
      if (entry.encrypted && this.encryptionKey) {
        value = await this.decrypt(value);
      }

      // Decompress if needed
      if (entry.compressed) {
        value = await this.decompress(value);
      }

      return value;
    } finally {
      const duration = Date.now() - startTime;
      this.stats.totalAccessTime += duration;
      this.stats.accessCount++;
      
      // Record performance metric
      recordPerformanceMetric({
        metricType: 'cache_hit_rate',
        value: this.getHitRate(),
        unit: '%',
        metadata: { layer: 'memory' }
      });
    }
  }

  async set(key: string, value: any, ttl: number = 3600): Promise<void> {
    const startTime = Date.now();
    
    try {
      let processedValue = value;
      let compressed = false;
      let encrypted = false;

      // Compress if enabled and value is large
      if (this.enableCompression && this.shouldCompress(value)) {
        processedValue = await this.compress(processedValue);
        compressed = true;
      }

      // Encrypt if enabled
      if (this.enableEncryption && this.encryptionKey) {
        processedValue = await this.encrypt(processedValue);
        encrypted = true;
      }

      const now = new Date();
      const entry: CacheEntry = {
        key,
        value: processedValue,
        ttl,
        createdAt: now,
        expiresAt: new Date(now.getTime() + ttl * 1000),
        accessCount: 0,
        lastAccessed: now,
        compressed,
        encrypted,
        tags: []
      };

      this.cache.set(key, entry);
      this.stats.sets++;

      // Check memory usage and evict if necessary
      await this.evictIfNeeded();
    } finally {
      const duration = Date.now() - startTime;
      
      recordPerformanceMetric({
        metricType: 'api_response_time',
        value: duration,
        unit: 'ms',
        metadata: { operation: 'set', layer: 'memory' }
      });
    }
  }

  async delete(key: string): Promise<void> {
    this.cache.delete(key);
    this.stats.deletes++;
  }

  async clear(): Promise<void> {
    this.cache.clear();
  }

  async has(key: string): Promise<boolean> {
    const entry = this.cache.get(key);
    if (!entry) return false;
    
    // Check expiration
    if (entry.expiresAt < new Date()) {
      this.cache.delete(key);
      return false;
    }
    
    return true;
  }

  async getStats(): Promise<Partial<CacheStats>> {
    const entries = Array.from(this.cache.values());
    const memoryUsage = this.getMemoryUsage();
    
    return {
      totalKeys: this.cache.size,
      memoryUsage,
      hitRate: this.getHitRate(),
      missRate: this.getMissRate(),
      totalHits: this.stats.hits,
      totalMisses: this.stats.misses,
      totalSets: this.stats.sets,
      totalDeletes: this.stats.deletes,
      avgAccessTime: this.stats.accessCount > 0 ? this.stats.totalAccessTime / this.stats.accessCount : 0,
      oldestEntry: entries.length > 0 ? entries.reduce((oldest, entry) => 
        entry.createdAt < oldest.createdAt ? entry : oldest
      ).createdAt : null,
      newestEntry: entries.length > 0 ? entries.reduce((newest, entry) => 
        entry.createdAt > newest.createdAt ? entry : newest
      ).createdAt : null
    };
  }

  private getHitRate(): number {
    const total = this.stats.hits + this.stats.misses;
    return total > 0 ? (this.stats.hits / total) * 100 : 0;
  }

  private getMissRate(): number {
    const total = this.stats.hits + this.stats.misses;
    return total > 0 ? (this.stats.misses / total) * 100 : 0;
  }

  private getMemoryUsage(): number {
    // Estimate memory usage (simplified)
    let size = 0;
    for (const entry of this.cache.values()) {
      size += JSON.stringify(entry).length * 2; // Rough estimate
    }
    return size;
  }

  private async evictIfNeeded(): Promise<void> {
    const memoryUsage = this.getMemoryUsage();
    
    if (memoryUsage > this.maxSize) {
      // Evict least recently used entries
      const entries = Array.from(this.cache.entries())
        .sort(([, a], [, b]) => a.lastAccessed.getTime() - b.lastAccessed.getTime());
      
      const toEvict = Math.ceil(entries.length * 0.1); // Evict 10%
      
      for (let i = 0; i < toEvict && i < entries.length; i++) {
        this.cache.delete(entries[i][0]);
      }
      
      logger.info(`Memory cache evicted ${toEvict} entries`, {
        memoryUsage,
        maxSize: this.maxSize,
        remainingKeys: this.cache.size
      });
    }
  }

  private cleanup(): void {
    const now = new Date();
    let expiredCount = 0;
    
    for (const [key, entry] of this.cache.entries()) {
      if (entry.expiresAt < now) {
        this.cache.delete(key);
        expiredCount++;
      }
    }
    
    if (expiredCount > 0) {
      logger.debug(`Memory cache cleanup: removed ${expiredCount} expired entries`);
    }
  }

  private shouldCompress(value: any): boolean {
    const serialized = JSON.stringify(value);
    return serialized.length > 1024; // Compress if larger than 1KB
  }

  private async compress(value: any): Promise<string> {
    // In a real implementation, use zlib or similar
    return JSON.stringify(value);
  }

  private async decompress(value: string): Promise<any> {
    // In a real implementation, use zlib or similar
    return JSON.parse(value);
  }

  private async encrypt(value: any): Promise<string> {
    // In a real implementation, use crypto library
    return JSON.stringify(value);
  }

  private async decrypt(value: string): Promise<any> {
    // In a real implementation, use crypto library
    return JSON.parse(value);
  }

  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
    this.cache.clear();
  }
}

/**
 * Redis Cache Layer
 */
export class RedisCache implements CacheLayer {
  name = 'redis';
  priority = 2;
  
  private client: any; // Redis client would be imported
  private keyPrefix: string;
  private stats = {
    hits: 0,
    misses: 0,
    sets: 0,
    deletes: 0
  };

  constructor(config: CacheConfig['redis']) {
    this.keyPrefix = config.keyPrefix;
    // Initialize Redis client here
    // this.client = new Redis(config);
  }

  async get(key: string): Promise<any> {
    try {
      // const value = await this.client.get(this.keyPrefix + key);
      // For now, simulate Redis behavior
      const value = null;
      
      if (value === null) {
        this.stats.misses++;
        return undefined;
      }
      
      this.stats.hits++;
      return JSON.parse(value);
    } catch (error) {
      logger.error('Redis get error', error instanceof Error ? error : new Error(String(error)));
      this.stats.misses++;
      return undefined;
    }
  }

  async set(key: string, value: any, ttl: number = 3600): Promise<void> {
    try {
      const serialized = JSON.stringify(value);
      // await this.client.setex(this.keyPrefix + key, ttl, serialized);
      this.stats.sets++;
    } catch (error) {
      logger.error('Redis set error', error instanceof Error ? error : new Error(String(error)));
      throw error;
    }
  }

  async delete(key: string): Promise<void> {
    try {
      // await this.client.del(this.keyPrefix + key);
      this.stats.deletes++;
    } catch (error) {
      logger.error('Redis delete error', error instanceof Error ? error : new Error(String(error)));
      throw error;
    }
  }

  async clear(): Promise<void> {
    try {
      // const keys = await this.client.keys(this.keyPrefix + '*');
      // if (keys.length > 0) {
      //   await this.client.del(...keys);
      // }
    } catch (error) {
      logger.error('Redis clear error', error instanceof Error ? error : new Error(String(error)));
      throw error;
    }
  }

  async has(key: string): Promise<boolean> {
    try {
      // const exists = await this.client.exists(this.keyPrefix + key);
      // return exists === 1;
      return false;
    } catch (error) {
      logger.error('Redis has error', error instanceof Error ? error : new Error(String(error)));
      return false;
    }
  }

  async getStats(): Promise<Partial<CacheStats>> {
    return {
      totalHits: this.stats.hits,
      totalMisses: this.stats.misses,
      totalSets: this.stats.sets,
      totalDeletes: this.stats.deletes,
      hitRate: this.getHitRate(),
      missRate: this.getMissRate()
    };
  }

  private getHitRate(): number {
    const total = this.stats.hits + this.stats.misses;
    return total > 0 ? (this.stats.hits / total) * 100 : 0;
  }

  private getMissRate(): number {
    const total = this.stats.hits + this.stats.misses;
    return total > 0 ? (this.stats.misses / total) * 100 : 0;
  }
}

/**
 * Multi-Layer Cache Manager
 */
export class AdvancedCacheManager {
  private layers: CacheLayer[] = [];
  private config: CacheConfig;
  private globalStats = {
    requests: 0,
    hits: 0,
    misses: 0,
    sets: 0,
    deletes: 0
  };

  constructor(config: Partial<CacheConfig> = {}) {
    this.config = CacheConfigSchema.parse(config);
    this.initializeLayers();
  }

  private initializeLayers(): void {
    // Always add memory cache
    this.layers.push(new MemoryCache(this.config));

    // Add Redis if enabled
    if (this.config.redis.enabled) {
      this.layers.push(new RedisCache(this.config.redis));
    }

    // Sort by priority
    this.layers.sort((a, b) => a.priority - b.priority);

    logger.info('Cache layers initialized', {
      layers: this.layers.map(l => l.name),
      config: this.config
    });
  }

  /**
   * Get value from cache (tries all layers)
   */
  async get(key: string): Promise<any> {
    const startTime = Date.now();
    this.globalStats.requests++;

    try {
      for (const layer of this.layers) {
        try {
          const value = await layer.get(key);
          
          if (value !== undefined) {
            this.globalStats.hits++;
            
            // Backfill to higher priority layers
            await this.backfill(key, value, layer);
            
            logger.debug(`Cache hit on ${layer.name}`, { key });
            return value;
          }
        } catch (error) {
          logger.warn(`Cache layer ${layer.name} get failed`, { layer: layer.name, error: error instanceof Error ? error.message : String(error) });
          continue;
        }
      }

      this.globalStats.misses++;
      logger.debug('Cache miss', { key });
      return undefined;
    } finally {
      const duration = Date.now() - startTime;
      
      recordPerformanceMetric({
        metricType: 'api_response_time',
        value: duration,
        unit: 'ms',
        metadata: { operation: 'get', key }
      });
    }
  }

  /**
   * Set value in all cache layers
   */
  async set(key: string, value: any, ttl?: number): Promise<void> {
    const startTime = Date.now();
    this.globalStats.sets++;

    const actualTTL = ttl || this.config.defaultTTL;
    const promises: Promise<void>[] = [];

    for (const layer of this.layers) {
      promises.push(
        layer.set(key, value, actualTTL).catch(error => {
          logger.warn(`Cache layer ${layer.name} set failed`, { layer: layer.name, error: error instanceof Error ? error.message : String(error) });
        })
      );
    }

    await Promise.allSettled(promises);

    const duration = Date.now() - startTime;
    recordPerformanceMetric({
      metricType: 'api_response_time',
      value: duration,
      unit: 'ms',
      metadata: { operation: 'set', key }
    });

    logger.debug('Cache set', { key, ttl: actualTTL });
  }

  /**
   * Delete from all cache layers
   */
  async delete(key: string): Promise<void> {
    this.globalStats.deletes++;

    const promises: Promise<void>[] = [];

    for (const layer of this.layers) {
      promises.push(
        layer.delete(key).catch(error => {
          logger.warn(`Cache layer ${layer.name} delete failed`, { layer: layer.name, error: error instanceof Error ? error.message : String(error) });
        })
      );
    }

    await Promise.allSettled(promises);
    logger.debug('Cache delete', { key });
  }

  /**
   * Clear all cache layers
   */
  async clear(): Promise<void> {
    const promises: Promise<void>[] = [];

    for (const layer of this.layers) {
      promises.push(
        layer.clear().catch(error => {
          logger.warn(`Cache layer ${layer.name} clear failed`, { layer: layer.name, error: error instanceof Error ? error.message : String(error) });
        })
      );
    }

    await Promise.allSettled(promises);
    logger.info('Cache cleared');
  }

  /**
   * Check if key exists in any layer
   */
  async has(key: string): Promise<boolean> {
    for (const layer of this.layers) {
      try {
        if (await layer.has(key)) {
          return true;
        }
      } catch (error) {
        logger.warn(`Cache layer ${layer.name} has check failed`, { layer: layer.name, error: error instanceof Error ? error.message : String(error) });
        continue;
      }
    }
    return false;
  }

  /**
   * Get cache statistics
   */
  async getStats() {
    const layerStats = await Promise.all(
      this.layers.map(async layer => ({
        name: layer.name,
        stats: await layer.getStats().catch(() => ({}))
      }))
    );

    const hitRate = this.globalStats.requests > 0 
      ? (this.globalStats.hits / this.globalStats.requests) * 100 
      : 0;
    
    const missRate = this.globalStats.requests > 0 
      ? (this.globalStats.misses / this.globalStats.requests) * 100 
      : 0;

    return {
      global: {
        ...this.globalStats,
        hitRate,
        missRate
      },
      layers: layerStats
    };
  }

  /**
   * Cache-aside pattern wrapper
   */
  async wrap<T>(
    key: string,
    fetchFunction: () => Promise<T>,
    ttl?: number
  ): Promise<T> {
    // Try to get from cache first
    const cached = await this.get(key);
    if (cached !== undefined) {
      return cached;
    }

    // Fetch data
    const data = await fetchFunction();
    
    // Store in cache
    await this.set(key, data, ttl);
    
    return data;
  }

  /**
   * Bulk operations
   */
  async mget(keys: string[]): Promise<Array<{ key: string; value: any }>> {
    const promises = keys.map(async key => ({
      key,
      value: await this.get(key)
    }));

    return Promise.all(promises);
  }

  async mset(entries: Array<{ key: string; value: any; ttl?: number }>): Promise<void> {
    const promises = entries.map(entry => 
      this.set(entry.key, entry.value, entry.ttl)
    );

    await Promise.allSettled(promises);
  }

  /**
   * Backfill higher priority layers
   */
  private async backfill(key: string, value: any, sourceLayer: CacheLayer): Promise<void> {
    const backfillPromises: Promise<void>[] = [];

    for (const layer of this.layers) {
      if (layer.priority < sourceLayer.priority) {
        backfillPromises.push(
          layer.set(key, value, this.config.defaultTTL).catch(error => {
            logger.warn(`Cache backfill to ${layer.name} failed`, { layer: layer.name, error: error instanceof Error ? error.message : String(error) });
          })
        );
      }
    }

    await Promise.allSettled(backfillPromises);
  }

  /**
   * Cleanup and shutdown
   */
  async destroy(): Promise<void> {
    for (const layer of this.layers) {
      if ('destroy' in layer && typeof layer.destroy === 'function') {
        await layer.destroy();
      }
    }
    logger.info('Cache manager destroyed');
  }
}

// Export singleton instance
let cacheManager: AdvancedCacheManager | null = null;

export const getCacheManager = (): AdvancedCacheManager => {
  if (!cacheManager) {
    cacheManager = new AdvancedCacheManager({
      redis: {
        enabled: config.redis.enabled,
        host: 'localhost',
        port: 6379,
        password: config.redis.password,
        database: 0,
        keyPrefix: 'band-cms:',
        cluster: false,
        clusterNodes: []
      }
    });
  }
  return cacheManager;
};

// Utility functions
export const cache = {
  get: (key: string) => getCacheManager().get(key),
  set: (key: string, value: any, ttl?: number) => getCacheManager().set(key, value, ttl),
  delete: (key: string) => getCacheManager().delete(key),
  clear: () => getCacheManager().clear(),
  has: (key: string) => getCacheManager().has(key),
  wrap: <T>(key: string, fn: () => Promise<T>, ttl?: number) => getCacheManager().wrap(key, fn, ttl),
  getStats: () => getCacheManager().getStats()
};

// Cache middleware for API routes
export const withCache = <T extends any[], R>(
  fn: (...args: T) => Promise<R>,
  keyGenerator: (...args: T) => string,
  ttl?: number
) => {
  return async (...args: T): Promise<R> => {
    const key = keyGenerator(...args);
    return cache.wrap(key, () => fn(...args), ttl);
  };
};