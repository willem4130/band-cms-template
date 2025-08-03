/**
 * Component Configuration API
 * Manages component variants, layouts, and section configurations
 */

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@/generated/prisma';
import { z } from 'zod';

const prisma = new PrismaClient();

// Component configuration schemas
const ComponentConfigSchema = z.object({
  component: z.string().min(1),
  variant: z.string().optional().nullable(),
  section: z.string().optional().nullable(),
  config: z.record(z.string(), z.any()),
  styles: z.record(z.string(), z.any()).optional().nullable(),
  responsive: z.record(z.string(), z.any()).optional().nullable(),
  isActive: z.boolean().optional()
});

const ComponentUpdateSchema = ComponentConfigSchema.partial();

// Predefined component variants
const COMPONENT_VARIANTS = {
  hero: {
    aurora: {
      name: 'Aurora Hero',
      description: 'Hero section with animated aurora background',
      config: {
        type: 'aurora-hero',
        backgroundType: 'aurora',
        enableParticles: true,
        textAnimation: 'fadeInUp'
      }
    },
    video: {
      name: 'Video Hero',
      description: 'Hero section with background video',
      config: {
        type: 'video-hero',
        backgroundType: 'video',
        enableOverlay: true,
        textAnimation: 'slideInLeft'
      }
    },
    minimal: {
      name: 'Minimal Hero',
      description: 'Clean, minimal hero section',
      config: {
        type: 'minimal-hero',
        backgroundType: 'gradient',
        enableEffects: false,
        textAnimation: 'fadeIn'
      }
    }
  },
  gallery: {
    grid: {
      name: 'Grid Gallery',
      description: 'Standard grid layout for images',
      config: {
        layout: 'grid',
        columns: { desktop: 3, tablet: 2, mobile: 1 },
        spacing: 'md',
        lightbox: true
      }
    },
    masonry: {
      name: 'Masonry Gallery',
      description: 'Pinterest-style masonry layout',
      config: {
        layout: 'masonry',
        columns: { desktop: 4, tablet: 3, mobile: 2 },
        spacing: 'sm',
        lightbox: true
      }
    },
    carousel: {
      name: 'Carousel Gallery',
      description: 'Horizontal scrolling carousel',
      config: {
        layout: 'carousel',
        autoplay: true,
        duration: 5000,
        showDots: true,
        showArrows: true
      }
    }
  },
  music: {
    albums: {
      name: 'Album Grid',
      description: 'Grid display of albums with covers',
      config: {
        displayType: 'albums',
        layout: 'grid',
        showStreamingLinks: true,
        showReleaseDate: true
      }
    },
    tracks: {
      name: 'Track List',
      description: 'List of individual tracks',
      config: {
        displayType: 'tracks',
        layout: 'list',
        showDuration: true,
        enablePlayback: false
      }
    },
    player: {
      name: 'Music Player',
      description: 'Integrated music player widget',
      config: {
        displayType: 'player',
        layout: 'widget',
        showWaveform: true,
        enablePlaylist: true
      }
    }
  },
  about: {
    standard: {
      name: 'Standard About',
      description: 'Traditional about section layout',
      config: {
        layout: 'standard',
        showImage: true,
        imagePosition: 'left',
        enableTimeline: false
      }
    },
    timeline: {
      name: 'Timeline About',
      description: 'About section with timeline',
      config: {
        layout: 'timeline',
        showImage: true,
        enableTimeline: true,
        timelineStyle: 'vertical'
      }
    },
    cards: {
      name: 'Card Layout',
      description: 'About information in card format',
      config: {
        layout: 'cards',
        cardStyle: 'elevated',
        columns: 2,
        enableIcons: true
      }
    }
  },
  contact: {
    form: {
      name: 'Contact Form',
      description: 'Standard contact form',
      config: {
        type: 'form',
        fields: ['name', 'email', 'subject', 'message'],
        enableCaptcha: true,
        showSocial: true
      }
    },
    info: {
      name: 'Contact Info',
      description: 'Contact information display',
      config: {
        type: 'info',
        showAddress: true,
        showPhone: true,
        showEmail: true,
        showMap: false
      }
    },
    combined: {
      name: 'Form + Info',
      description: 'Combined form and contact info',
      config: {
        type: 'combined',
        layout: 'side-by-side',
        formWidth: '60%',
        infoWidth: '40%'
      }
    }
  }
} as const;

// GET - Fetch component configurations
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantSlug = searchParams.get('tenantSlug');
    const component = searchParams.get('component');
    const section = searchParams.get('section');
    const includeVariants = searchParams.get('includeVariants') === 'true';
    const activeOnly = searchParams.get('activeOnly') === 'true';

    if (!tenantSlug) {
      return NextResponse.json(
        { error: 'tenantSlug query parameter is required' },
        { status: 400 }
      );
    }

    // Build filter conditions
    const whereConditions: any = {};
    if (component) whereConditions.component = component;
    if (section) whereConditions.section = section;
    if (activeOnly) whereConditions.isActive = true;

    // Get tenant component configurations
    const tenant = await prisma.tenant.findUnique({
      where: { slug: tenantSlug },
      include: {
        components: {
          where: whereConditions,
          orderBy: [
            { component: 'asc' },
            { section: 'asc' },
            { updatedAt: 'desc' }
          ]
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
      configurations: tenant.components
    };

    // Include available variants if requested
    if (includeVariants) {
      responseData.availableVariants = COMPONENT_VARIANTS;
    }

    return NextResponse.json({
      success: true,
      data: responseData
    });

  } catch (error) {
    console.error('Get components error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch component configurations', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// POST - Create new component configuration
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
    const validatedData = ComponentConfigSchema.parse(body);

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

    // Check for existing configuration with same component/variant/section
    const existingConfig = await prisma.componentConfig.findFirst({
      where: {
        tenantId: tenant.id,
        component: validatedData.component,
        variant: validatedData.variant || null,
        section: validatedData.section || null
      }
    });

    if (existingConfig) {
      return NextResponse.json(
        { error: 'Component configuration already exists for this combination' },
        { status: 409 }
      );
    }

    // Create component configuration
    const newComponent = await prisma.componentConfig.create({
      data: {
        ...validatedData,
        tenantId: tenant.id,
        isActive: validatedData.isActive ?? true,
        version: 1
      } as any
    });

    return NextResponse.json({
      success: true,
      message: 'Component configuration created successfully',
      data: newComponent
    }, { status: 201 });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.issues },
        { status: 400 }
      );
    }

    console.error('Create component error:', error);
    return NextResponse.json(
      { error: 'Failed to create component configuration', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// PUT - Apply component variant or bulk update configurations
export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantSlug = searchParams.get('tenantSlug');
    const action = searchParams.get('action'); // 'apply-variant' or 'bulk-update'
    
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

    if (action === 'apply-variant') {
      const { component, variant, section } = body;
      
      if (!component || !variant) {
        return NextResponse.json(
          { error: 'component and variant are required' },
          { status: 400 }
        );
      }

      // Get variant configuration
      const componentVariants = COMPONENT_VARIANTS[component as keyof typeof COMPONENT_VARIANTS];
      if (!componentVariants) {
        return NextResponse.json(
          { error: 'Unknown component type' },
          { status: 400 }
        );
      }

      const variantConfig = componentVariants[variant as keyof typeof componentVariants] as any;
      if (!variantConfig) {
        return NextResponse.json(
          { error: 'Unknown variant for this component' },
          { status: 400 }
        );
      }

      // Find or create component configuration
      let componentConfig = await prisma.componentConfig.findFirst({
        where: {
          tenantId: tenant.id,
          component,
          variant,
          section: section || null
        }
      });

      if (componentConfig) {
        // Update existing
        componentConfig = await prisma.componentConfig.update({
          where: { id: componentConfig.id },
          data: {
            config: variantConfig.config,
            version: { increment: 1 },
            isActive: true,
            updatedAt: new Date()
          }
        });
      } else {
        // Create new
        componentConfig = await prisma.componentConfig.create({
          data: {
            tenantId: tenant.id,
            component,
            variant,
            section: section || null,
            config: variantConfig.config,
            version: 1,
            isActive: true
          }
        });
      }

      return NextResponse.json({
        success: true,
        message: `${variantConfig.name} variant applied successfully`,
        data: componentConfig
      });

    } else if (action === 'bulk-update') {
      const { configurations } = body;
      
      if (!Array.isArray(configurations)) {
        return NextResponse.json(
          { error: 'configurations must be an array' },
          { status: 400 }
        );
      }

      // Update multiple configurations in transaction
      const results = await prisma.$transaction(async (tx: any) => {
        const updatePromises = configurations.map(async (config: any) => {
          const { id, ...updateData } = config;
          
          if (!id) {
            // Create new configuration
            return await tx.componentConfig.create({
              data: {
                ...updateData,
                tenantId: tenant.id,
                version: 1,
                isActive: true
              }
            });
          } else {
            // Update existing configuration
            return await tx.componentConfig.update({
              where: { 
                id,
                tenantId: tenant.id // Ensure ownership
              },
              data: {
                ...updateData,
                version: { increment: 1 },
                updatedAt: new Date()
              }
            });
          }
        });

        return await Promise.all(updatePromises);
      });

      return NextResponse.json({
        success: true,
        message: `${results.length} component configurations updated successfully`,
        data: results
      });

    } else {
      return NextResponse.json(
        { error: 'Invalid action. Use "apply-variant" or "bulk-update"' },
        { status: 400 }
      );
    }

  } catch (error) {
    console.error('Component action error:', error);
    return NextResponse.json(
      { error: 'Failed to perform component action', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}