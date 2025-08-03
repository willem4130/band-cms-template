/**
 * Theme Configuration API
 * Manages theme switching, customization, and color palettes
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */

import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@/generated/prisma";
import { z } from "zod";
import { musicGenreThemes, MusicGenre } from "@/lib/themes/theme-config";

const prisma = new PrismaClient();

// Validation schemas
const ColorSchema = z
  .object({
    neonPink: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
    electricCyan: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
    voltPurple: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
    neonGreen: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  })
  .partial();

const TypographySchema = z.object({
  heading: z.string(),
  body: z.string(),
  accent: z.string().optional(),
});

const ThemeConfigSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  colors: z.object({
    primary: ColorSchema.optional(),
    accent: ColorSchema.optional(),
    neutral: z
      .object({
        midnightBlack: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
        carbonGray: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
        electricWhite: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
        ghostGray: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
      })
      .partial()
      .optional(),
  }),
  typography: TypographySchema.optional(),
  spacing: z.record(z.string(), z.any()).optional().nullable(),
  borders: z.record(z.string(), z.any()).optional().nullable(),
  shadows: z.record(z.string(), z.any()).optional().nullable(),
  logo: z.record(z.string(), z.any()).optional().nullable(),
  favicon: z.string().url().optional().nullable(),
  customCss: z.string().optional().nullable(),
  isActive: z.boolean().optional(),
  isDefault: z.boolean().optional(),
});

const ThemeUpdateSchema = ThemeConfigSchema.partial();

// GET - Fetch theme configurations
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantSlug = searchParams.get("tenantSlug");
    const activeOnly = searchParams.get("activeOnly") === "true";
    const includePresets = searchParams.get("includePresets") === "true";

    if (!tenantSlug) {
      return NextResponse.json(
        { error: "tenantSlug query parameter is required" },
        { status: 400 },
      );
    }

    // Get tenant themes
    const tenant = await prisma.tenant.findUnique({
      where: { slug: tenantSlug },
      include: {
        themes: {
          where: activeOnly ? { isActive: true } : {},
          orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
        },
      },
    });

    if (!tenant) {
      return NextResponse.json({ error: "Tenant not found" }, { status: 404 });
    }

    const responseData: any = {
      themes: tenant.themes,
    };

    // Include preset themes if requested
    if (includePresets) {
      const presetThemes = Object.entries(musicGenreThemes).map(
        ([key, theme]) => ({
          id: `preset-${key}`,
          name: theme.name,
          description: theme.description,
          genre: key as MusicGenre,
          colors: {
            primary: theme.primaryColor,
            secondary: theme.secondaryColor,
            accent: theme.accentColor,
            background: theme.backgroundColor,
            foreground: theme.foregroundColor,
          },
          typography: theme.fonts,
          characteristics: theme.characteristics,
          isPreset: true,
        }),
      );

      responseData.presets = presetThemes;
    }

    return NextResponse.json({
      success: true,
      data: responseData,
    });
  } catch (error) {
    console.error("Get themes error:", error);
    return NextResponse.json(
      {
        error: "Failed to fetch themes",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  } finally {
    await prisma.$disconnect();
  }
}

// POST - Create new theme configuration
export async function POST(request: NextRequest) {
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
    const validatedData = ThemeConfigSchema.parse(body);

    // Find tenant
    const tenant = await prisma.tenant.findUnique({
      where: { slug: tenantSlug },
    });

    if (!tenant) {
      return NextResponse.json({ error: "Tenant not found" }, { status: 404 });
    }

    // If this theme is being set as default, unset other defaults
    if (validatedData.isDefault) {
      await prisma.themeConfig.updateMany({
        where: { tenantId: tenant.id, isDefault: true },
        data: { isDefault: false },
      });
    }

    // Create theme
    const newTheme = await prisma.themeConfig.create({
      data: {
        ...validatedData,
        tenantId: tenant.id,
        isActive: validatedData.isActive ?? true,
        version: 1,
      } as any,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Theme created successfully",
        data: newTheme,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: error.issues },
        { status: 400 },
      );
    }

    console.error("Create theme error:", error);
    return NextResponse.json(
      {
        error: "Failed to create theme",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  } finally {
    await prisma.$disconnect();
  }
}

// PUT - Apply preset theme or update existing theme
export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantSlug = searchParams.get("tenantSlug");
    const action = searchParams.get("action"); // 'apply-preset' or 'set-default'

    if (!tenantSlug) {
      return NextResponse.json(
        { error: "tenantSlug query parameter is required" },
        { status: 400 },
      );
    }

    const body = await request.json();

    // Find tenant
    const tenant = await prisma.tenant.findUnique({
      where: { slug: tenantSlug },
    });

    if (!tenant) {
      return NextResponse.json({ error: "Tenant not found" }, { status: 404 });
    }

    if (action === "apply-preset") {
      const { genre } = body;

      if (!genre || !(genre in musicGenreThemes)) {
        return NextResponse.json(
          { error: "Valid genre is required for preset application" },
          { status: 400 },
        );
      }

      const presetTheme = musicGenreThemes[genre as MusicGenre];

      // Unset current default
      await prisma.themeConfig.updateMany({
        where: { tenantId: tenant.id, isDefault: true },
        data: { isDefault: false },
      });

      // Create new theme from preset
      const appliedTheme = await prisma.themeConfig.create({
        data: {
          tenantId: tenant.id,
          name: `${presetTheme.name} Theme`,
          description: `Applied ${presetTheme.description}`,
          colors: {
            primary: {
              main: presetTheme.primaryColor,
              secondary: presetTheme.secondaryColor,
              accent: presetTheme.accentColor,
            },
            background: presetTheme.backgroundColor,
            foreground: presetTheme.foregroundColor,
          },
          typography: presetTheme.fonts,
          version: 1,
          isActive: true,
          isDefault: true,
        },
      });

      return NextResponse.json({
        success: true,
        message: `${presetTheme.name} theme applied successfully`,
        data: appliedTheme,
      });
    } else if (action === "set-default") {
      const { themeId } = body;

      if (!themeId) {
        return NextResponse.json(
          { error: "themeId is required" },
          { status: 400 },
        );
      }

      // Verify theme belongs to tenant
      const theme = await prisma.themeConfig.findFirst({
        where: { id: themeId, tenantId: tenant.id },
      });

      if (!theme) {
        return NextResponse.json({ error: "Theme not found" }, { status: 404 });
      }

      // Unset current default and set new default
      await prisma.$transaction([
        prisma.themeConfig.updateMany({
          where: { tenantId: tenant.id, isDefault: true },
          data: { isDefault: false },
        }),
        prisma.themeConfig.update({
          where: { id: themeId },
          data: { isDefault: true, isActive: true },
        }),
      ]);

      const updatedTheme = await prisma.themeConfig.findUnique({
        where: { id: themeId },
      });

      return NextResponse.json({
        success: true,
        message: "Default theme updated successfully",
        data: updatedTheme,
      });
    } else {
      return NextResponse.json(
        { error: 'Invalid action. Use "apply-preset" or "set-default"' },
        { status: 400 },
      );
    }
  } catch (error) {
    console.error("Theme action error:", error);
    return NextResponse.json(
      {
        error: "Failed to perform theme action",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  } finally {
    await prisma.$disconnect();
  }
}
