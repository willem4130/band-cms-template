/**
 * Effects Configuration API
 * Manages GSAP animations and ReactBits effects settings
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@/generated/prisma';
import { z } from 'zod';
import { EffectsConfig, NEON_VOLTAGE_DEFAULTS } from '@/types/effects';
import { genreEffectConfigs } from '@/lib/effects/effects-config';
import { MusicGenre } from '@/lib/themes/theme-config';

const prisma = new PrismaClient();

// Validation schemas
const AuroraConfigSchema = z.object({
  enabled: z.boolean(),
  intensity: z.enum(['low', 'medium', 'high']),
  speed: z.number().min(0.1).max(3),
  colors: z.array(z.string().regex(/^#[0-9A-Fa-f]{6}$/)).optional(),
  opacity: z.number().min(0.1).max(1).optional(),
  gradientCount: z.number().int().min(1).max(5),
  waveAmplitude: z.number().min(20).max(200),
  waveFrequency: z.number().min(0.01).max(0.1),
  animationDuration: z.number().min(1).max(30),
  blendMode: z.enum(['normal', 'multiply', 'screen', 'overlay', 'soft-light'])
});

const MagneticConfigSchema = z.object({
  enabled: z.boolean(),
  intensity: z.enum(['low', 'medium', 'high']),
  speed: z.number().min(0.1).max(3),
  magneticStrength: z.number().min(0.1).max(1),
  attractionRadius: z.number().min(50).max(300),
  returnSpeed: z.number().min(0.1).max(2),
  scaleFactor: z.number().min(1).max(1.5),
  rotationIntensity: z.number().min(0).max(10)
});

const ParticlesConfigSchema = z.object({
  enabled: z.boolean(),
  intensity: z.enum(['low', 'medium', 'high']),
  speed: z.number().min(0.1).max(3),
  particleCount: z.number().int().min(10).max(200),
  particleSize: z.object({
    min: z.number().min(1).max(10),
    max: z.number().min(2).max(20)
  }),
  floatRange: z.number().min(20).max(150),
  rotationSpeed: z.number().min(0.1).max(5),
  fadeInOut: z.boolean(),
  shapes: z.array(z.enum(['circle', 'square', 'triangle', 'diamond'])),
  colors: z.array(z.string().regex(/^#[0-9A-Fa-f]{6}$/)).optional()
});

const WavyTextConfigSchema = z.object({
  enabled: z.boolean(),
  intensity: z.enum(['low', 'medium', 'high']),
  speed: z.number().min(0.1).max(3),
  waveAmplitude: z.number().min(2).max(30),
  waveFrequency: z.number().min(0.05).max(0.3),
  animationSpeed: z.number().min(0.5).max(5),
  staggerDelay: z.number().min(0.02).max(0.3),
  rotationRange: z.number().min(0).max(15)
});

const GlowCursorConfigSchema = z.object({
  enabled: z.boolean(),
  intensity: z.enum(['low', 'medium', 'high']),
  speed: z.number().min(0.1).max(3),
  glowSize: z.number().min(10).max(50),
  trailLength: z.number().min(3).max(20),
  blurRadius: z.number().min(5).max(30),
  colorTransition: z.boolean(),
  clickEffect: z.boolean(),
  colors: z.array(z.string().regex(/^#[0-9A-Fa-f]{6}$/)).optional()
});

const GlobalSettingsSchema = z.object({
  performanceMode: z.enum(['auto', 'high', 'medium', 'low']),
  reduceMotion: z.boolean(),
  preferredFrameRate: z.number().int().min(24).max(120)
});

const EffectsConfigSchema = z.object({
  aurora: AuroraConfigSchema.optional(),
  magnetic: MagneticConfigSchema.optional(),
  particles: ParticlesConfigSchema.optional(),
  wavyText: WavyTextConfigSchema.optional(),
  glowCursor: GlowCursorConfigSchema.optional(),
  globalSettings: GlobalSettingsSchema.optional()
});

// GET - Fetch effects configuration
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantSlug = searchParams.get('tenantSlug');
    const component = searchParams.get('component');
    const includePresets = searchParams.get('includePresets') === 'true';

    if (!tenantSlug) {
      return NextResponse.json(
        { error: 'tenantSlug query parameter is required' },
        { status: 400 }
      );
    }

    // Get tenant animations
    const tenant = await prisma.tenant.findUnique({
      where: { slug: tenantSlug },
      include: {
        animations: {
          where: component ? { component } : { isActive: true },
          orderBy: { updatedAt: 'desc' }
        }
      }
    });

    if (!tenant) {
      return NextResponse.json(
        { error: 'Tenant not found' },
        { status: 404 }
      );
    }

    const responseData: any = {
      configurations: tenant.animations
    };

    // Include genre-based presets if requested
    if (includePresets) {
      const genrePresets = Object.entries(genreEffectConfigs).map(([genre, config]) => ({
        id: `preset-${genre}`,
        genre: genre as MusicGenre,
        name: `${genre.charAt(0).toUpperCase() + genre.slice(1)} Effects`,
        description: `Optimized effects configuration for ${genre} music`,
        config,
        isPreset: true
      }));

      responseData.presets = genrePresets;
      responseData.defaults = NEON_VOLTAGE_DEFAULTS;
    }

    return NextResponse.json({
      success: true,
      data: responseData
    });

  } catch (error) {
    console.error('Get effects error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch effects configuration', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// POST - Create new effects configuration
export async function POST(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantSlug = searchParams.get('tenantSlug');
    
    if (!tenantSlug) {
      return NextResponse.json(
        { error: 'tenantSlug query parameter is required' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { name, component, variant, config } = body;

    if (!name || !component || !config) {
      return NextResponse.json(
        { error: 'name, component, and config are required' },
        { status: 400 }
      );
    }

    // Validate effects configuration
    const validatedConfig = EffectsConfigSchema.parse(config);

    // Find tenant
    const tenant = await prisma.tenant.findUnique({
      where: { slug: tenantSlug }
    });

    if (!tenant) {
      return NextResponse.json(
        { error: 'Tenant not found' },
        { status: 404 }
      );
    }

    // Create animation configuration
    const newAnimation = await prisma.animationConfig.create({
      data: {
        tenantId: tenant.id,
        name,
        component,
        variant: variant || null,
        config: validatedConfig,
        version: 1,
        isActive: true
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Effects configuration created successfully',
      data: newAnimation
    }, { status: 201 });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Create effects error:', error);
    return NextResponse.json(
      { error: 'Failed to create effects configuration', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// PUT - Apply genre preset or update configuration
export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantSlug = searchParams.get('tenantSlug');
    const action = searchParams.get('action'); // 'apply-genre' or 'update-global'
    
    if (!tenantSlug) {
      return NextResponse.json(
        { error: 'tenantSlug query parameter is required' },
        { status: 400 }
      );
    }

    const body = await request.json();

    // Find tenant
    const tenant = await prisma.tenant.findUnique({
      where: { slug: tenantSlug }
    });

    if (!tenant) {
      return NextResponse.json(
        { error: 'Tenant not found' },
        { status: 404 }
      );
    }

    if (action === 'apply-genre') {
      const { genre } = body;
      
      if (!genre || !(genre in genreEffectConfigs)) {
        return NextResponse.json(
          { error: 'Valid genre is required for preset application' },
          { status: 400 }
        );
      }

      const genreConfig = genreEffectConfigs[genre as MusicGenre];
      
      // Find or create global animation config
      let globalConfig = await prisma.animationConfig.findFirst({
        where: { 
          tenantId: tenant.id, 
          component: 'global',
          variant: 'default'
        }
      });

      if (globalConfig) {
        // Update existing
        globalConfig = await prisma.animationConfig.update({
          where: { id: globalConfig.id },
          data: {
            config: genreConfig as any,
            version: { increment: 1 },
            updatedAt: new Date()
          }
        });
      } else {
        // Create new
        globalConfig = await prisma.animationConfig.create({
          data: {
            tenantId: tenant.id,
            name: `${genre.charAt(0).toUpperCase() + genre.slice(1)} Effects`,
            component: 'global',
            variant: 'default',
            config: genreConfig as any,
            version: 1,
            isActive: true
          }
        });
      }

      return NextResponse.json({
        success: true,
        message: `${genre} effects applied successfully`,
        data: globalConfig
      });

    } else if (action === 'update-global') {
      const { config } = body;
      
      if (!config) {
        return NextResponse.json(
          { error: 'config is required' },
          { status: 400 }
        );
      }

      // Validate configuration
      const validatedConfig = EffectsConfigSchema.parse(config);

      // Find or create global animation config
      let globalConfig = await prisma.animationConfig.findFirst({
        where: { 
          tenantId: tenant.id, 
          component: 'global',
          variant: 'default'
        }
      });

      if (globalConfig) {
        // Update existing
        globalConfig = await prisma.animationConfig.update({
          where: { id: globalConfig.id },
          data: {
            config: validatedConfig,
            version: { increment: 1 },
            updatedAt: new Date()
          }
        });
      } else {
        // Create new
        globalConfig = await prisma.animationConfig.create({
          data: {
            tenantId: tenant.id,
            name: 'Global Effects Configuration',
            component: 'global',
            variant: 'default',
            config: validatedConfig,
            version: 1,
            isActive: true
          }
        });
      }

      return NextResponse.json({
        success: true,
        message: 'Global effects configuration updated successfully',
        data: globalConfig
      });

    } else {
      return NextResponse.json(
        { error: 'Invalid action. Use "apply-genre" or "update-global"' },
        { status: 400 }
      );
    }

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Effects action error:', error);
    return NextResponse.json(
      { error: 'Failed to perform effects action', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}