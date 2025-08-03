/**
 * Migration: Initial Deployment Setup
 * Description: Set up production deployment tables and indexes
 * Created: 2025-08-03T00:00:01.000Z
 */

import { PrismaClient } from '@prisma/client';

export default {
  id: '20250803000001_initial_deployment_setup',
  name: 'Initial Deployment Setup',
  version: '20250803000001',
  description: 'Set up production deployment tables and indexes for optimal performance',
  dependencies: [],

  async up(prisma: PrismaClient): Promise<void> {
    console.log('Running migration: Initial Deployment Setup');
    
    // Create deployment tracking table
    await prisma.$executeRaw`
      CREATE TABLE IF NOT EXISTS "DeploymentLog" (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        version VARCHAR(50) NOT NULL,
        environment VARCHAR(20) NOT NULL,
        deployed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        deployed_by VARCHAR(255),
        git_commit VARCHAR(40),
        status VARCHAR(20) DEFAULT 'pending',
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // Create performance monitoring table
    await prisma.$executeRaw`
      CREATE TABLE IF NOT EXISTS "PerformanceMetrics" (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID REFERENCES "Tenant"(id) ON DELETE CASCADE,
        metric_type VARCHAR(50) NOT NULL,
        metric_value DECIMAL(10,2) NOT NULL,
        unit VARCHAR(20),
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        metadata JSONB DEFAULT '{}',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // Create system health table
    await prisma.$executeRaw`
      CREATE TABLE IF NOT EXISTS "SystemHealth" (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        service_name VARCHAR(100) NOT NULL,
        status VARCHAR(20) NOT NULL,
        response_time INTEGER,
        memory_usage INTEGER,
        cpu_usage DECIMAL(5,2),
        disk_usage DECIMAL(5,2),
        last_check TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        error_message TEXT,
        metadata JSONB DEFAULT '{}',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // Create optimized indexes for performance
    console.log('Creating performance indexes...');

    // User table indexes
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS "idx_user_email" ON "User"(email);
    `;
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS "idx_user_tenant_role" ON "User"(tenant_id, role);
    `;
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS "idx_user_created_at" ON "User"(created_at);
    `;

    // Page table indexes
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS "idx_page_tenant_slug" ON "Page"(tenant_id, slug);
    `;
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS "idx_page_published" ON "Page"(is_published, published_at);
    `;
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS "idx_page_updated_at" ON "Page"(updated_at);
    `;

    // Section table indexes
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS "idx_section_page_order" ON "Section"(page_id, sort_order);
    `;
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS "idx_section_type_enabled" ON "Section"(type, is_enabled);
    `;
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS "idx_section_tenant" ON "Section"(tenant_id);
    `;

    // Media table indexes
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS "idx_media_tenant_type" ON "Media"(tenant_id, file_type);
    `;
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS "idx_media_created_at" ON "Media"(created_at);
    `;
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS "idx_media_file_size" ON "Media"(file_size);
    `;

    // Component table indexes
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS "idx_component_tenant_type" ON "Component"(tenant_id, type);
    `;
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS "idx_component_enabled" ON "Component"(is_enabled);
    `;

    // Tenant table indexes
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS "idx_tenant_slug" ON "Tenant"(slug);
    `;
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS "idx_tenant_subscription" ON "Tenant"(subscription);
    `;
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS "idx_tenant_status" ON "Tenant"(status);
    `;

    // Performance metrics indexes
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS "idx_performance_tenant_type" ON "PerformanceMetrics"(tenant_id, metric_type);
    `;
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS "idx_performance_timestamp" ON "PerformanceMetrics"(timestamp);
    `;

    // System health indexes
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS "idx_system_health_service" ON "SystemHealth"(service_name, last_check);
    `;
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS "idx_system_health_status" ON "SystemHealth"(status, last_check);
    `;

    // Create composite indexes for common queries
    console.log('Creating composite indexes...');

    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS "idx_user_tenant_email" ON "User"(tenant_id, email);
    `;
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS "idx_page_tenant_published" ON "Page"(tenant_id, is_published, published_at);
    `;
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS "idx_section_page_enabled_order" ON "Section"(page_id, is_enabled, sort_order);
    `;

    // Add partial indexes for better performance
    console.log('Creating partial indexes...');

    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS "idx_user_active" ON "User"(id) WHERE deleted_at IS NULL;
    `;
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS "idx_page_published_only" ON "Page"(tenant_id, slug) WHERE is_published = true;
    `;
    await prisma.$executeRaw`
      CREATE INDEX IF NOT EXISTS "idx_section_enabled_only" ON "Section"(page_id, sort_order) WHERE is_enabled = true;
    `;

    // Create database functions for performance
    console.log('Creating database functions...');

    // Function to update updated_at timestamp
    await prisma.$executeRaw`
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
      END;
      $$ language plpgsql;
    `;

    // Create triggers for automatic timestamp updates
    await prisma.$executeRaw`
      CREATE TRIGGER update_user_updated_at BEFORE UPDATE ON "User"
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    `;
    await prisma.$executeRaw`
      CREATE TRIGGER update_tenant_updated_at BEFORE UPDATE ON "Tenant"
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    `;
    await prisma.$executeRaw`
      CREATE TRIGGER update_page_updated_at BEFORE UPDATE ON "Page"
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    `;
    await prisma.$executeRaw`
      CREATE TRIGGER update_section_updated_at BEFORE UPDATE ON "Section"
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    `;

    // Create database views for common queries
    console.log('Creating database views...');

    // View for active users with tenant information
    await prisma.$executeRaw`
      CREATE OR REPLACE VIEW "ActiveUsersView" AS
      SELECT 
        u.id,
        u.email,
        u.name,
        u.role,
        u.created_at,
        u.last_login_at,
        t.name as tenant_name,
        t.slug as tenant_slug,
        t.subscription,
        t.status as tenant_status
      FROM "User" u
      JOIN "Tenant" t ON u.tenant_id = t.id
      WHERE u.deleted_at IS NULL AND t.status = 'ACTIVE';
    `;

    // View for published pages with section counts
    await prisma.$executeRaw`
      CREATE OR REPLACE VIEW "PublishedPagesView" AS
      SELECT 
        p.id,
        p.title,
        p.slug,
        p.published_at,
        p.tenant_id,
        t.name as tenant_name,
        COUNT(s.id) as section_count,
        COUNT(CASE WHEN s.is_enabled = true THEN 1 END) as enabled_sections
      FROM "Page" p
      JOIN "Tenant" t ON p.tenant_id = t.id
      LEFT JOIN "Section" s ON p.id = s.page_id
      WHERE p.is_published = true
      GROUP BY p.id, p.title, p.slug, p.published_at, p.tenant_id, t.name;
    `;

    // Insert initial deployment record
    await prisma.$executeRaw`
      INSERT INTO "DeploymentLog" (version, environment, deployed_by, status, notes)
      VALUES (
        '1.0.0',
        'production',
        'Migration System',
        'completed',
        'Initial production deployment setup completed'
      );
    `;

    console.log('✅ Initial deployment setup completed');
  },

  async down(prisma: PrismaClient): Promise<void> {
    console.log('Rolling back migration: Initial Deployment Setup');
    
    // Drop views
    await prisma.$executeRaw`DROP VIEW IF EXISTS "PublishedPagesView";`;
    await prisma.$executeRaw`DROP VIEW IF EXISTS "ActiveUsersView";`;
    
    // Drop triggers
    await prisma.$executeRaw`DROP TRIGGER IF EXISTS update_section_updated_at ON "Section";`;
    await prisma.$executeRaw`DROP TRIGGER IF EXISTS update_page_updated_at ON "Page";`;
    await prisma.$executeRaw`DROP TRIGGER IF EXISTS update_tenant_updated_at ON "Tenant";`;
    await prisma.$executeRaw`DROP TRIGGER IF EXISTS update_user_updated_at ON "User";`;
    
    // Drop functions
    await prisma.$executeRaw`DROP FUNCTION IF EXISTS update_updated_at_column();`;
    
    // Drop performance indexes (most critical ones)
    await prisma.$executeRaw`DROP INDEX IF EXISTS "idx_user_email";`;
    await prisma.$executeRaw`DROP INDEX IF EXISTS "idx_user_tenant_role";`;
    await prisma.$executeRaw`DROP INDEX IF EXISTS "idx_page_tenant_slug";`;
    await prisma.$executeRaw`DROP INDEX IF EXISTS "idx_page_published";`;
    await prisma.$executeRaw`DROP INDEX IF EXISTS "idx_section_page_order";`;
    await prisma.$executeRaw`DROP INDEX IF EXISTS "idx_section_type_enabled";`;
    await prisma.$executeRaw`DROP INDEX IF EXISTS "idx_media_tenant_type";`;
    await prisma.$executeRaw`DROP INDEX IF EXISTS "idx_tenant_slug";`;
    await prisma.$executeRaw`DROP INDEX IF EXISTS "idx_tenant_subscription";`;
    
    // Drop tables
    await prisma.$executeRaw`DROP TABLE IF EXISTS "SystemHealth";`;
    await prisma.$executeRaw`DROP TABLE IF EXISTS "PerformanceMetrics";`;
    await prisma.$executeRaw`DROP TABLE IF EXISTS "DeploymentLog";`;
    
    console.log('✅ Initial deployment setup rollback completed');
  }
};