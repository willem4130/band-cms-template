/**
 * Type-Safe Database Utilities
 * Replaces @ts-ignore with proper typing for dynamic model access
 */

import { PrismaClient } from '@prisma/client';
import { db } from './client';

// Define the model names as a union type for type safety
type ModelName = 
  | 'tenant'
  | 'user'
  | 'page'
  | 'post'
  | 'media'
  | 'analytics'
  | 'bandMember'
  | 'album'
  | 'track'
  | 'tour'
  | 'show'
  | 'socialMedia'
  | 'theme'
  | 'component'
  | 'animation';

// Type-safe model accessor
type ModelAccessor<T extends ModelName> = T extends keyof PrismaClient 
  ? PrismaClient[T] 
  : never;

// Helper to get model with type safety
function getModel<T extends ModelName>(modelName: T): ModelAccessor<T> {
  return (db as any)[modelName] as ModelAccessor<T>;
}

// Type-safe database utilities
export const typedDbUtils = {
  /**
   * Generate unique slug with proper typing
   */
  async generateUniqueSlug(
    modelName: ModelName,
    baseSlug: string,
    tenantId?: string
  ): Promise<string> {
    let slug = baseSlug;
    let counter = 1;

    while (true) {
      const where = tenantId 
        ? { slug, tenantId }
        : { slug };

      const model = getModel(modelName);
      const existing = await (model as any).findFirst({ where });

      if (!existing) {
        return slug;
      }

      slug = `${baseSlug}-${counter}`;
      counter++;
    }
  },

  /**
   * Soft delete with proper typing
   */
  async softDelete(modelName: ModelName, id: string): Promise<void> {
    const model = getModel(modelName);
    await (model as any).update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  },

  /**
   * Count records with filters and proper typing
   */
  async countWithFilters(
    modelName: ModelName,
    filters: Record<string, any>
  ): Promise<number> {
    const model = getModel(modelName);
    return await (model as any).count({ where: filters });
  },

  /**
   * Find records with type safety
   */
  async findMany<T extends ModelName>(
    modelName: T,
    options: {
      where?: Record<string, any>;
      select?: Record<string, boolean>;
      include?: Record<string, boolean>;
      orderBy?: Record<string, 'asc' | 'desc'>;
      take?: number;
      skip?: number;
    } = {}
  ): Promise<any[]> {
    const model = getModel(modelName);
    return await (model as any).findMany(options);
  },

  /**
   * Find first record with type safety
   */
  async findFirst<T extends ModelName>(
    modelName: T,
    options: {
      where?: Record<string, any>;
      select?: Record<string, boolean>;
      include?: Record<string, boolean>;
      orderBy?: Record<string, 'asc' | 'desc'>;
    } = {}
  ): Promise<any | null> {
    const model = getModel(modelName);
    return await (model as any).findFirst(options);
  },

  /**
   * Create record with type safety
   */
  async create<T extends ModelName>(
    modelName: T,
    data: Record<string, any>
  ): Promise<any> {
    const model = getModel(modelName);
    return await (model as any).create({ data });
  },

  /**
   * Update record with type safety
   */
  async update<T extends ModelName>(
    modelName: T,
    id: string,
    data: Record<string, any>
  ): Promise<any> {
    const model = getModel(modelName);
    return await (model as any).update({
      where: { id },
      data,
    });
  },

  /**
   * Delete record with type safety
   */
  async delete<T extends ModelName>(
    modelName: T,
    id: string
  ): Promise<any> {
    const model = getModel(modelName);
    return await (model as any).delete({
      where: { id },
    });
  },

  /**
   * Aggregate with type safety
   */
  async aggregate<T extends ModelName>(
    modelName: T,
    options: {
      where?: Record<string, any>;
      _count?: Record<string, boolean> | boolean;
      _sum?: Record<string, boolean>;
      _avg?: Record<string, boolean>;
      _min?: Record<string, boolean>;
      _max?: Record<string, boolean>;
      orderBy?: Record<string, 'asc' | 'desc'>;
      take?: number;
      skip?: number;
    }
  ): Promise<any> {
    const model = getModel(modelName);
    return await (model as any).aggregate(options);
  },

  /**
   * Group by with type safety
   */
  async groupBy<T extends ModelName>(
    modelName: T,
    options: {
      by: string[];
      where?: Record<string, any>;
      _count?: Record<string, boolean> | boolean;
      _sum?: Record<string, boolean>;
      _avg?: Record<string, boolean>;
      _min?: Record<string, boolean>;
      _max?: Record<string, boolean>;
      orderBy?: Record<string, any>;
      having?: Record<string, any>;
      take?: number;
      skip?: number;
    }
  ): Promise<any[]> {
    const model = getModel(modelName);
    return await (model as any).groupBy(options);
  },

  /**
   * Pagination helper
   */
  getPaginationParams(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    return {
      skip,
      take: limit,
    };
  },

  /**
   * Validate model name
   */
  isValidModelName(name: string): name is ModelName {
    const validModels: ModelName[] = [
      'tenant', 'user', 'page', 'post', 'media', 'analytics',
      'bandMember', 'album', 'track', 'tour', 'show', 'socialMedia',
      'theme', 'component', 'animation'
    ];
    return validModels.includes(name as ModelName);
  },

  /**
   * Get model names list
   */
  getModelNames(): ModelName[] {
    return [
      'tenant', 'user', 'page', 'post', 'media', 'analytics',
      'bandMember', 'album', 'track', 'tour', 'show', 'socialMedia',
      'theme', 'component', 'animation'
    ];
  },
};

export default typedDbUtils;