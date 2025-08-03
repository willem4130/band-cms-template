/**
 * Database Migration Runner
 * Production-ready migration system with rollback support
 */

import { PrismaClient } from "@prisma/client";
import { z } from "zod";
import fs from "fs/promises";
import path from "path";
import { config } from "@/lib/config/environment";

// Migration status schema
export const MigrationStatusSchema = z.object({
  id: z.string(),
  name: z.string(),
  version: z.string(),
  appliedAt: z.date(),
  checksum: z.string(),
  executionTime: z.number(),
  success: z.boolean(),
  errorMessage: z.string().optional(),
});

export type MigrationStatus = z.infer<typeof MigrationStatusSchema>;

// Migration definition schema
export const MigrationSchema = z.object({
  id: z.string(),
  name: z.string(),
  version: z.string(),
  description: z.string(),
  up: z.function(),
  down: z.function(),
  dependencies: z.array(z.string()).default([]),
  checksum: z.string().optional(),
});

export type Migration = z.infer<typeof MigrationSchema>;

// Migration runner configuration
export interface MigrationConfig {
  migrationsPath: string;
  tableName: string;
  schemaName?: string;
  timeout: number;
  batchSize: number;
  enableRollback: boolean;
  autoCreateTable: boolean;
  validateChecksums: boolean;
}

// Default configuration
export const DEFAULT_MIGRATION_CONFIG: MigrationConfig = {
  migrationsPath: "./migrations",
  tableName: "_migrations",
  timeout: 30000,
  batchSize: 10,
  enableRollback: true,
  autoCreateTable: true,
  validateChecksums: true,
};

/**
 * Database Migration Runner
 */
export class MigrationRunner {
  private readonly prisma: PrismaClient;
  private readonly config: MigrationConfig;
  private readonly migrations: Map<string, Migration> = new Map();

  constructor(prisma: PrismaClient, config: Partial<MigrationConfig> = {}) {
    this.prisma = prisma;
    this.config = { ...DEFAULT_MIGRATION_CONFIG, ...config };
  }

  /**
   * Initialize migration system
   */
  async initialize(): Promise<void> {
    console.log("🔧 Initializing migration system...");

    if (this.config.autoCreateTable) {
      await this.createMigrationTable();
    }

    await this.loadMigrations();
    console.log(`✅ Loaded ${this.migrations.size} migrations`);
  }

  /**
   * Create migration tracking table
   */
  private async createMigrationTable(): Promise<void> {
    const createTableSQL = `
      CREATE TABLE IF NOT EXISTS "${this.config.tableName}" (
        id VARCHAR(255) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        version VARCHAR(50) NOT NULL,
        applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        checksum VARCHAR(64) NOT NULL,
        execution_time INTEGER NOT NULL,
        success BOOLEAN NOT NULL DEFAULT TRUE,
        error_message TEXT
      )
    `;

    await this.prisma.$executeRawUnsafe(createTableSQL);
  }

  /**
   * Load migrations from file system
   */
  private async loadMigrations(): Promise<void> {
    try {
      const migrationsDir = path.resolve(this.config.migrationsPath);
      const files = await fs.readdir(migrationsDir);

      const migrationFiles = files
        .filter((file) => file.endsWith(".js") || file.endsWith(".ts"))
        .sort();

      for (const file of migrationFiles) {
        const filePath = path.join(migrationsDir, file);
        try {
          const migrationModule = await import(filePath);
          const migration = migrationModule.default || migrationModule;

          if (this.validateMigration(migration)) {
            this.migrations.set(migration.id, migration);
          }
        } catch {
          console.warn(`⚠️ Failed to load migration ${file}`);
        }
      }
    } catch {
      console.warn(
        `⚠️ Migrations directory not found: ${this.config.migrationsPath}`,
      );
    }
  }

  /**
   * Validate migration structure
   */
  private validateMigration(migration: unknown): boolean {
    try {
      MigrationSchema.parse(migration);
      return true;
    } catch (error) {
      console.error(`❌ Invalid migration structure:`, error);
      return false;
    }
  }

  /**
   * Get applied migrations from database
   */
  async getAppliedMigrations(): Promise<MigrationStatus[]> {
    const query = `
      SELECT 
        id,
        name,
        version,
        applied_at as "appliedAt",
        checksum,
        execution_time as "executionTime",
        success,
        error_message as "errorMessage"
      FROM "${this.config.tableName}"
      ORDER BY applied_at ASC
    `;

    const results = await this.prisma.$queryRawUnsafe(query);
    return (results as Record<string, unknown>[]).map((row) => ({
      id: row.id as string,
      name: row.name as string,
      version: row.version as string,
      appliedAt: new Date(row.appliedAt as string),
      checksum: row.checksum as string,
      executionTime: row.executionTime as number,
      success: row.success as boolean,
      errorMessage: row.errorMessage as string | undefined,
    }));
  }

  /**
   * Get pending migrations
   */
  async getPendingMigrations(): Promise<Migration[]> {
    const applied = await this.getAppliedMigrations();
    const appliedIds = new Set(applied.map((m) => m.id));

    return Array.from(this.migrations.values())
      .filter((migration) => !appliedIds.has(migration.id))
      .sort((a, b) => a.version.localeCompare(b.version));
  }

  /**
   * Run pending migrations
   */
  async migrate(): Promise<MigrationStatus[]> {
    console.log("🚀 Starting database migration...");

    const pending = await this.getPendingMigrations();

    if (pending.length === 0) {
      console.log("✅ Database is up to date");
      return [];
    }

    console.log(`📋 Found ${pending.length} pending migrations`);

    const results: MigrationStatus[] = [];

    // Process migrations in batches
    for (let i = 0; i < pending.length; i += this.config.batchSize) {
      const batch = pending.slice(i, i + this.config.batchSize);

      for (const migration of batch) {
        const result = await this.runMigration(migration);
        results.push(result);

        if (!result.success) {
          console.error(`❌ Migration ${migration.id} failed, stopping`);
          break;
        }
      }
    }

    const successful = results.filter((r) => r.success).length;
    console.log(`✅ Applied ${successful}/${pending.length} migrations`);

    return results;
  }

  /**
   * Run a single migration
   */
  private async runMigration(migration: Migration): Promise<MigrationStatus> {
    const startTime = Date.now();

    console.log(
      `⏳ Running migration: ${migration.name} (${migration.version})`,
    );

    try {
      // Check dependencies
      await this.checkDependencies(migration);

      // Calculate checksum
      const checksum = await this.calculateChecksum(migration);

      // Run migration in transaction
      await this.prisma.$transaction(
        async (tx: PrismaClient) => {
          // Execute migration
          await (migration.up as (tx: PrismaClient) => Promise<void>)(tx);

          // Record migration
          const executionTime = Date.now() - startTime;
          await this.recordMigration(
            tx,
            migration,
            checksum,
            executionTime,
            true,
          );
        },
        {
          timeout: this.config.timeout,
        },
      );

      const executionTime = Date.now() - startTime;

      console.log(
        `✅ Migration ${migration.name} completed in ${executionTime}ms`,
      );

      return {
        id: migration.id,
        name: migration.name,
        version: migration.version,
        appliedAt: new Date(),
        checksum: await this.calculateChecksum(migration),
        executionTime,
        success: true,
      };
    } catch (error) {
      const executionTime = Date.now() - startTime;
      const errorMessage =
        error instanceof Error ? error.message : String(error);

      console.error(`❌ Migration ${migration.name} failed:`, errorMessage);

      // Record failed migration
      try {
        await this.recordMigration(
          this.prisma,
          migration,
          await this.calculateChecksum(migration),
          executionTime,
          false,
          errorMessage,
        );
      } catch (recordError) {
        console.error("Failed to record migration failure:", recordError);
      }

      return {
        id: migration.id,
        name: migration.name,
        version: migration.version,
        appliedAt: new Date(),
        checksum: await this.calculateChecksum(migration),
        executionTime,
        success: false,
        errorMessage,
      };
    }
  }

  /**
   * Check migration dependencies
   */
  private async checkDependencies(migration: Migration): Promise<void> {
    if (migration.dependencies.length === 0) return;

    const applied = await this.getAppliedMigrations();
    const appliedIds = new Set(applied.map((m) => m.id));

    for (const dependencyId of migration.dependencies) {
      if (!appliedIds.has(dependencyId)) {
        throw new Error(`Missing dependency: ${dependencyId}`);
      }
    }
  }

  /**
   * Calculate migration checksum
   */
  private async calculateChecksum(migration: Migration): Promise<string> {
    const crypto = await import("crypto");
    const content = String(migration.up) + String(migration.down);
    return crypto.createHash("sha256").update(content).digest("hex");
  }

  /**
   * Record migration in database
   */
  private async recordMigration(
    client: PrismaClient,
    migration: Migration,
    checksum: string,
    executionTime: number,
    success: boolean,
    errorMessage?: string,
  ): Promise<void> {
    const query = `
      INSERT INTO "${this.config.tableName}" 
      (id, name, version, checksum, execution_time, success, error_message)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
    `;

    await client.$executeRawUnsafe(
      query,
      migration.id,
      migration.name,
      migration.version,
      checksum,
      executionTime,
      success,
      errorMessage || null,
    );
  }

  /**
   * Rollback migrations
   */
  async rollback(targetVersion?: string): Promise<MigrationStatus[]> {
    if (!this.config.enableRollback) {
      throw new Error("Rollback is disabled in configuration");
    }

    console.log("🔄 Starting migration rollback...");

    const applied = await this.getAppliedMigrations();
    const successful = applied.filter((m) => m.success);

    if (successful.length === 0) {
      console.log("ℹ️ No migrations to rollback");
      return [];
    }

    // Determine which migrations to rollback
    let toRollback: MigrationStatus[];

    if (targetVersion) {
      const targetIndex = successful.findIndex(
        (m) => m.version === targetVersion,
      );
      if (targetIndex === -1) {
        throw new Error(`Target version ${targetVersion} not found`);
      }
      toRollback = successful.slice(targetIndex + 1).reverse();
    } else {
      // Rollback last migration only
      toRollback = [successful[successful.length - 1]];
    }

    console.log(`📋 Rolling back ${toRollback.length} migrations`);

    const results: MigrationStatus[] = [];

    for (const migrationStatus of toRollback) {
      const migration = this.migrations.get(migrationStatus.id);
      if (!migration) {
        console.warn(`⚠️ Migration ${migrationStatus.id} not found in code`);
        continue;
      }

      const result = await this.rollbackMigration(migration);
      results.push(result);

      if (!result.success) {
        console.error(`❌ Rollback ${migration.id} failed, stopping`);
        break;
      }
    }

    const successful_rollbacks = results.filter((r) => r.success).length;
    console.log(
      `✅ Rolled back ${successful_rollbacks}/${toRollback.length} migrations`,
    );

    return results;
  }

  /**
   * Rollback a single migration
   */
  private async rollbackMigration(
    migration: Migration,
  ): Promise<MigrationStatus> {
    const startTime = Date.now();

    console.log(
      `⏳ Rolling back migration: ${migration.name} (${migration.version})`,
    );

    try {
      await this.prisma.$transaction(
        async (tx: PrismaClient) => {
          // Execute rollback
          await (migration.down as (tx: PrismaClient) => Promise<void>)(tx);

          // Remove migration record
          await tx.$executeRawUnsafe(
            `DELETE FROM "${this.config.tableName}" WHERE id = $1`,
            migration.id,
          );
        },
        {
          timeout: this.config.timeout,
        },
      );

      const executionTime = Date.now() - startTime;

      console.log(
        `✅ Rollback ${migration.name} completed in ${executionTime}ms`,
      );

      return {
        id: migration.id,
        name: migration.name,
        version: migration.version,
        appliedAt: new Date(),
        checksum: await this.calculateChecksum(migration),
        executionTime,
        success: true,
      };
    } catch (error) {
      const executionTime = Date.now() - startTime;
      const errorMessage =
        error instanceof Error ? error.message : String(error);

      console.error(`❌ Rollback ${migration.name} failed:`, errorMessage);

      return {
        id: migration.id,
        name: migration.name,
        version: migration.version,
        appliedAt: new Date(),
        checksum: await this.calculateChecksum(migration),
        executionTime,
        success: false,
        errorMessage,
      };
    }
  }

  /**
   * Get migration status
   */
  async getStatus(): Promise<{
    applied: MigrationStatus[];
    pending: Migration[];
    total: number;
    lastMigration?: MigrationStatus;
  }> {
    const applied = await this.getAppliedMigrations();
    const pending = await this.getPendingMigrations();

    return {
      applied,
      pending,
      total: this.migrations.size,
      lastMigration: applied[applied.length - 1],
    };
  }

  /**
   * Validate migration integrity
   */
  async validateIntegrity(): Promise<{
    valid: boolean;
    issues: string[];
  }> {
    const issues: string[] = [];

    if (!this.config.validateChecksums) {
      return { valid: true, issues: [] };
    }

    const applied = await this.getAppliedMigrations();

    for (const appliedMigration of applied) {
      const migration = this.migrations.get(appliedMigration.id);

      if (!migration) {
        issues.push(
          `Applied migration ${appliedMigration.id} not found in code`,
        );
        continue;
      }

      const currentChecksum = await this.calculateChecksum(migration);
      if (currentChecksum !== appliedMigration.checksum) {
        issues.push(`Checksum mismatch for migration ${appliedMigration.id}`);
      }
    }

    return {
      valid: issues.length === 0,
      issues,
    };
  }

  /**
   * Create new migration file
   */
  async createMigration(name: string, description: string): Promise<string> {
    const timestamp = new Date()
      .toISOString()
      .replace(/[-:]/g, "")
      .split(".")[0];
    const version = `${timestamp}`;
    const filename = `${version}_${name.toLowerCase().replace(/\s+/g, "_")}.ts`;
    const filePath = path.join(this.config.migrationsPath, filename);

    const template = `/**
 * Migration: ${name}
 * Description: ${description}
 * Created: ${new Date().toISOString()}
 */

import { PrismaClient } from '@prisma/client';

export default {
  id: '${version}_${name.toLowerCase().replace(/\s+/g, "_")}',
  name: '${name}',
  version: '${version}',
  description: '${description}',
  dependencies: [],

  async up(prisma: PrismaClient): Promise<void> {
    // TODO: Implement migration logic here
    console.log('Running migration: ${name}');
    
    // Example:
    // await prisma.$executeRaw\`
    //   ALTER TABLE "User" ADD COLUMN "newColumn" TEXT;
    // \`;
  },

  async down(prisma: PrismaClient): Promise<void> {
    // TODO: Implement rollback logic here
    console.log('Rolling back migration: ${name}');
    
    // Example:
    // await prisma.$executeRaw\`
    //   ALTER TABLE "User" DROP COLUMN "newColumn";
    // \`;
  }
};
`;

    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, template);

    console.log(`✅ Created migration: ${filename}`);
    return filePath;
  }

  /**
   * Clean up failed migrations
   */
  async cleanup(): Promise<void> {
    console.log("🧹 Cleaning up failed migrations...");

    const query = `
      DELETE FROM "${this.config.tableName}" 
      WHERE success = false
    `;

    await this.prisma.$executeRawUnsafe(query);
    console.log("✅ Cleaned up failed migrations");
  }
}

// Export singleton instance
let migrationRunner: MigrationRunner | null = null;

export const getMigrationRunner = () => {
  if (!migrationRunner) {
    const prisma = new PrismaClient({
      datasources: {
        db: {
          url: config.database.url,
        },
      },
    });

    migrationRunner = new MigrationRunner(prisma, {
      migrationsPath: "./src/lib/migrations/files",
      enableRollback: config.app.isDevelopment,
    });
  }

  return migrationRunner;
};

// Export utility functions
export const runMigrations = async () => {
  const runner = getMigrationRunner();
  await runner.initialize();
  return await runner.migrate();
};

export const rollbackMigrations = async (targetVersion?: string) => {
  const runner = getMigrationRunner();
  await runner.initialize();
  return await runner.rollback(targetVersion);
};

export const getMigrationStatus = async () => {
  const runner = getMigrationRunner();
  await runner.initialize();
  return await runner.getStatus();
};
