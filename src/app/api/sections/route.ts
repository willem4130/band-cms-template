/**
 * Dynamic Section Management API
 * Handles CRUD operations for website sections with tenant isolation
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

import { NextResponse } from "next/server";
import { z } from "zod";
import { withAuth, requireEditor } from "@/lib/auth/jwt-middleware";
import { withTenant, requireContentAccess } from "@/lib/auth/tenant-middleware";
import { db } from "@/lib/db/client";

// Section configuration schema
const SectionConfigSchema = z.object({
  id: z.string().optional(),
  type: z.enum([
    "hero",
    "about",
    "music",
    "gallery",
    "video",
    "tours",
    "news",
    "contact",
    "store",
    "press",
  ]),
  title: z.string().min(1),
  content: z.any().optional(), // JSON content
  isEnabled: z.boolean().default(true),
  sortOrder: z.number().int().min(0),
  settings: z.record(z.string(), z.any()).optional(), // Section-specific settings
  theme: z.string().optional(), // Theme-specific overrides
});

const SectionUpdateSchema = SectionConfigSchema.partial().extend({
  id: z.string(),
});

const SectionBulkUpdateSchema = z.object({
  sections: z.array(
    z.object({
      id: z.string(),
      sortOrder: z.number().int().min(0).optional(),
      isEnabled: z.boolean().optional(),
    }),
  ),
});

// GET - Fetch all sections for a tenant
export const GET = withAuth(async (request) => {
  try {
    const { searchParams } = new URL(request.url);
    const tenantSlug = searchParams.get("tenantSlug");
    const enabledOnly = searchParams.get("enabledOnly") === "true";
    const includeContent = searchParams.get("includeContent") === "true";

    if (!tenantSlug) {
      return NextResponse.json(
        { error: "tenantSlug query parameter is required" },
        { status: 400 },
      );
    }

    const tenantResult = await withTenant(async (tenantRequest) => {
      const { tenant } = tenantRequest;

      // Get sections from pages table (treating each page as a section)
      const whereClause: any = { tenantId: tenant.tenantId };
      if (enabledOnly) {
        whereClause.isPublished = true;
      }

      const sections = await db.page.findMany({
        where: whereClause,
        select: {
          id: true,
          title: true,
          slug: true,
          layout: true,
          components: includeContent,
          content: includeContent,
          isPublished: true,
          publishedAt: true,
          createdAt: true,
          updatedAt: true,
          metaTitle: true,
          metaDescription: true,
        },
        orderBy: { createdAt: "asc" },
      });

      // Transform to section format
      const formattedSections = sections.map((page, index) => ({
        id: page.id,
        type: page.slug, // Map slug to section type
        title: page.title,
        content: includeContent ? page.content : undefined,
        components: includeContent ? page.components : undefined,
        isEnabled: page.isPublished,
        sortOrder: index,
        settings: {
          layout: page.layout,
          metaTitle: page.metaTitle,
          metaDescription: page.metaDescription,
        },
        publishedAt: page.publishedAt,
        createdAt: page.createdAt,
        updatedAt: page.updatedAt,
      }));

      return NextResponse.json({
        success: true,
        data: formattedSections,
        count: formattedSections.length,
        tenant: {
          slug: tenant.tenantSlug,
          subscription: tenant.subscription,
        },
      });
    })(request, request.user, tenantSlug);

    return tenantResult;
  } catch (error) {
    console.error("Get sections error:", error);
    return NextResponse.json(
      {
        error: "Failed to fetch sections",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
});

// POST - Create new section
export const POST = withAuth(async (request) => {
  try {
    const { searchParams } = new URL(request.url);
    const tenantSlug = searchParams.get("tenantSlug");

    if (!tenantSlug) {
      return NextResponse.json(
        { error: "tenantSlug query parameter is required" },
        { status: 400 },
      );
    }

    const body = await request.json();
    const validatedData = SectionConfigSchema.parse(body);

    const tenantResult = await withTenant(async (tenantRequest) => {
      const { tenant } = tenantRequest;

      // Check if section type already exists
      const existingSection = await db.page.findFirst({
        where: {
          tenantId: tenant.tenantId,
          slug: validatedData.type,
        },
      });

      if (existingSection) {
        return NextResponse.json(
          { error: `Section type '${validatedData.type}' already exists` },
          { status: 409 },
        );
      }

      // Create new section as a page
      const newSection = await db.page.create({
        data: {
          tenantId: tenant.tenantId,
          title: validatedData.title,
          slug: validatedData.type,
          content: validatedData.content
            ? JSON.stringify(validatedData.content)
            : "",
          components: validatedData.settings || {},
          layout: validatedData.theme || "default",
          isPublished: validatedData.isEnabled,
          publishedAt: validatedData.isEnabled ? new Date() : null,
          metaTitle: validatedData.title,
          metaDescription: `${validatedData.type} section for ${tenant.tenantSlug}`,
          metaKeywords: `["${validatedData.type}", "music", "band"]`,
        },
      });

      return NextResponse.json({
        success: true,
        message: "Section created successfully",
        data: {
          id: newSection.id,
          type: newSection.slug,
          title: newSection.title,
          content: newSection.content,
          components: newSection.components,
          isEnabled: newSection.isPublished,
          sortOrder: validatedData.sortOrder,
          settings: {
            layout: newSection.layout,
            metaTitle: newSection.metaTitle,
            metaDescription: newSection.metaDescription,
          },
          createdAt: newSection.createdAt,
          updatedAt: newSection.updatedAt,
        },
      });
    }, requireContentAccess)(request, request.user, tenantSlug);

    return tenantResult;
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: error.issues },
        { status: 400 },
      );
    }

    console.error("Create section error:", error);
    return NextResponse.json(
      {
        error: "Failed to create section",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}, requireEditor);

// PUT - Update section
export const PUT = withAuth(async (request) => {
  try {
    const { searchParams } = new URL(request.url);
    const tenantSlug = searchParams.get("tenantSlug");

    if (!tenantSlug) {
      return NextResponse.json(
        { error: "tenantSlug query parameter is required" },
        { status: 400 },
      );
    }

    const body = await request.json();
    const validatedData = SectionUpdateSchema.parse(body);

    const tenantResult = await withTenant(async (tenantRequest) => {
      const { tenant } = tenantRequest;

      // Check if section exists
      const existingSection = await db.page.findFirst({
        where: {
          id: validatedData.id,
          tenantId: tenant.tenantId,
        },
      });

      if (!existingSection) {
        return NextResponse.json(
          { error: "Section not found" },
          { status: 404 },
        );
      }

      // Prepare update data
      const updateData: any = {
        updatedAt: new Date(),
      };

      if (validatedData.title) updateData.title = validatedData.title;
      if (validatedData.content)
        updateData.content = JSON.stringify(validatedData.content);
      if (validatedData.settings)
        updateData.components = validatedData.settings;
      if (validatedData.theme) updateData.layout = validatedData.theme;
      if (validatedData.isEnabled !== undefined) {
        updateData.isPublished = validatedData.isEnabled;
        updateData.publishedAt = validatedData.isEnabled ? new Date() : null;
      }

      // Update section
      const updatedSection = await db.page.update({
        where: { id: validatedData.id },
        data: updateData,
      });

      return NextResponse.json({
        success: true,
        message: "Section updated successfully",
        data: {
          id: updatedSection.id,
          type: updatedSection.slug,
          title: updatedSection.title,
          content: updatedSection.content,
          components: updatedSection.components,
          isEnabled: updatedSection.isPublished,
          settings: {
            layout: updatedSection.layout,
            metaTitle: updatedSection.metaTitle,
            metaDescription: updatedSection.metaDescription,
          },
          updatedAt: updatedSection.updatedAt,
        },
      });
    }, requireContentAccess)(request, request.user, tenantSlug);

    return tenantResult;
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: error.issues },
        { status: 400 },
      );
    }

    console.error("Update section error:", error);
    return NextResponse.json(
      {
        error: "Failed to update section",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}, requireEditor);

// PATCH - Bulk update sections (for reordering/enabling/disabling)
export const PATCH = withAuth(async (request) => {
  try {
    const { searchParams } = new URL(request.url);
    const tenantSlug = searchParams.get("tenantSlug");

    if (!tenantSlug) {
      return NextResponse.json(
        { error: "tenantSlug query parameter is required" },
        { status: 400 },
      );
    }

    const body = await request.json();
    const validatedData = SectionBulkUpdateSchema.parse(body);

    const tenantResult = await withTenant(async (tenantRequest) => {
      const { tenant } = tenantRequest;

      // Perform bulk updates in a transaction
      const updatedSections = await db.$transaction(async (tx) => {
        const updates = [];

        for (const section of validatedData.sections) {
          const updateData: any = { updatedAt: new Date() };

          if (section.isEnabled !== undefined) {
            updateData.isPublished = section.isEnabled;
            updateData.publishedAt = section.isEnabled ? new Date() : null;
          }

          const updated = await tx.page.update({
            where: {
              id: section.id,
              tenantId: tenant.tenantId, // Ensure tenant isolation
            },
            data: updateData,
          });

          updates.push({
            id: updated.id,
            type: updated.slug,
            title: updated.title,
            isEnabled: updated.isPublished,
            sortOrder: section.sortOrder || 0,
            updatedAt: updated.updatedAt,
          });
        }

        return updates;
      });

      return NextResponse.json({
        success: true,
        message: "Sections updated successfully",
        data: updatedSections,
        count: updatedSections.length,
      });
    }, requireContentAccess)(request, request.user, tenantSlug);

    return tenantResult;
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: error.issues },
        { status: 400 },
      );
    }

    console.error("Bulk update sections error:", error);
    return NextResponse.json(
      {
        error: "Failed to update sections",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}, requireEditor);

// DELETE - Delete section
export const DELETE = withAuth(async (request) => {
  try {
    const { searchParams } = new URL(request.url);
    const tenantSlug = searchParams.get("tenantSlug");
    const sectionId = searchParams.get("sectionId");

    if (!tenantSlug || !sectionId) {
      return NextResponse.json(
        { error: "tenantSlug and sectionId query parameters are required" },
        { status: 400 },
      );
    }

    const tenantResult = await withTenant(async (tenantRequest) => {
      const { tenant } = tenantRequest;

      // Check if section exists
      const existingSection = await db.page.findFirst({
        where: {
          id: sectionId,
          tenantId: tenant.tenantId,
        },
      });

      if (!existingSection) {
        return NextResponse.json(
          { error: "Section not found" },
          { status: 404 },
        );
      }

      // Delete section
      await db.page.delete({
        where: { id: sectionId },
      });

      return NextResponse.json({
        success: true,
        message: "Section deleted successfully",
        data: {
          id: sectionId,
          type: existingSection.slug,
          title: existingSection.title,
        },
      });
    }, requireContentAccess)(request, request.user, tenantSlug);

    return tenantResult;
  } catch (error) {
    console.error("Delete section error:", error);
    return NextResponse.json(
      {
        error: "Failed to delete section",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}, requireEditor);
