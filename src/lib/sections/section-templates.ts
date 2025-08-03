/**
 * Section Template System
 * Pre-built section templates for rapid website creation
 */

import { z } from "zod";

// Section template configuration schema
export const SectionTemplateSchema = z.object({
  id: z.string(),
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
  name: z.string(),
  description: z.string(),
  category: z.enum(["essential", "content", "engagement", "commercial"]),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]),
  estimatedSetupTime: z.number(), // in minutes
  requiredFields: z.array(z.string()),
  optionalFields: z.array(z.string()),
  defaultContent: z.record(z.string(), z.unknown()),
  themeVariations: z.record(z.string(), z.unknown()).optional(),
  dependencies: z.array(z.string()).optional(),
  previewImage: z.string().optional(),
  tags: z.array(z.string()),
});

export type SectionTemplate = z.infer<typeof SectionTemplateSchema>;

// Pre-built section templates
export const SECTION_TEMPLATES: SectionTemplate[] = [
  // ESSENTIAL SECTIONS
  {
    id: "hero-basic",
    type: "hero",
    name: "Basic Hero",
    description:
      "Simple hero section with band name, tagline, and call-to-action",
    category: "essential",
    difficulty: "beginner",
    estimatedSetupTime: 5,
    requiredFields: ["bandName", "tagline"],
    optionalFields: ["backgroundImage", "ctaText", "ctaLink"],
    defaultContent: {
      bandName: "Your Band Name",
      tagline: "Making music that moves the world",
      ctaText: "Listen Now",
      ctaLink: "#music",
      layout: "centered",
      showSocialLinks: true,
    },
    themeVariations: {
      "neon-voltage": {
        effects: ["neon-glow", "particle-background"],
        colors: { accent: "#ff007f" },
      },
      "classic-rock": {
        effects: ["hard-shadows", "vintage-filter"],
        colors: { accent: "#dc2626" },
      },
    },
    previewImage: "/templates/hero-basic-preview.jpg",
    tags: ["hero", "landing", "introduction", "cta"],
  },

  {
    id: "hero-video",
    type: "hero",
    name: "Video Hero",
    description: "Hero section with background video and overlay content",
    category: "essential",
    difficulty: "intermediate",
    estimatedSetupTime: 15,
    requiredFields: ["bandName", "videoUrl"],
    optionalFields: ["tagline", "ctaText", "ctaLink", "videoFallbackImage"],
    defaultContent: {
      bandName: "Your Band Name",
      tagline: "Experience our sound",
      videoUrl: "",
      videoFallbackImage: "",
      ctaText: "Watch Latest Video",
      ctaLink: "#video",
      autoplay: true,
      muted: true,
      loop: true,
      overlay: "dark-gradient",
    },
    dependencies: ["video"],
    previewImage: "/templates/hero-video-preview.jpg",
    tags: ["hero", "video", "visual", "immersive"],
  },

  // CONTENT SECTIONS
  {
    id: "about-story",
    type: "about",
    name: "Band Story",
    description: "Compelling band biography with member highlights",
    category: "content",
    difficulty: "beginner",
    estimatedSetupTime: 20,
    requiredFields: ["bandStory"],
    optionalFields: ["foundedYear", "location", "achievements", "influences"],
    defaultContent: {
      bandStory: "Our journey began...",
      foundedYear: new Date().getFullYear(),
      location: "Your City, Country",
      showMembers: true,
      layout: "story-timeline",
      includeQuotes: true,
    },
    previewImage: "/templates/about-story-preview.jpg",
    tags: ["about", "biography", "story", "members"],
  },

  {
    id: "music-discography",
    type: "music",
    name: "Discography Showcase",
    description: "Professional album and track listing with streaming links",
    category: "content",
    difficulty: "intermediate",
    estimatedSetupTime: 30,
    requiredFields: ["albums"],
    optionalFields: ["featuredTrack", "streamingLinks", "purchaseLinks"],
    defaultContent: {
      layout: "grid",
      showAlbumArt: true,
      showTrackListing: true,
      enableAudioPreviews: true,
      streamingPlatforms: ["spotify", "apple", "youtube", "bandcamp"],
      sortBy: "releaseDate",
    },
    previewImage: "/templates/music-discography-preview.jpg",
    tags: ["music", "albums", "discography", "streaming"],
  },

  {
    id: "gallery-photos",
    type: "gallery",
    name: "Photo Gallery",
    description: "Professional photo gallery with lightbox and categorization",
    category: "content",
    difficulty: "beginner",
    estimatedSetupTime: 25,
    requiredFields: ["photos"],
    optionalFields: ["categories", "captions"],
    defaultContent: {
      layout: "masonry",
      showCaptions: true,
      enableLightbox: true,
      categorize: true,
      categories: ["Live Shows", "Studio", "Behind the Scenes", "Press"],
      imagesPerPage: 12,
      enableFiltering: true,
    },
    previewImage: "/templates/gallery-photos-preview.jpg",
    tags: ["gallery", "photos", "visual", "portfolio"],
  },

  // ENGAGEMENT SECTIONS
  {
    id: "tours-upcoming",
    type: "tours",
    name: "Upcoming Shows",
    description: "Tour dates with ticket links and venue information",
    category: "engagement",
    difficulty: "intermediate",
    estimatedSetupTime: 20,
    requiredFields: ["shows"],
    optionalFields: ["tourName", "ticketLinks"],
    defaultContent: {
      layout: "timeline",
      showVenueDetails: true,
      showTicketLinks: true,
      showMap: false,
      groupByMonth: true,
      showPastShows: false,
      enableRSVP: false,
    },
    previewImage: "/templates/tours-upcoming-preview.jpg",
    tags: ["tours", "concerts", "events", "tickets"],
  },

  {
    id: "news-updates",
    type: "news",
    name: "Band Updates",
    description: "Latest news, announcements, and blog posts",
    category: "engagement",
    difficulty: "beginner",
    estimatedSetupTime: 15,
    requiredFields: ["posts"],
    optionalFields: ["categories", "featured"],
    defaultContent: {
      layout: "cards",
      showExcerpts: true,
      showDates: true,
      showCategories: true,
      postsPerPage: 6,
      enablePagination: true,
      showFeaturedPost: true,
    },
    previewImage: "/templates/news-updates-preview.jpg",
    tags: ["news", "blog", "updates", "announcements"],
  },

  {
    id: "contact-connect",
    type: "contact",
    name: "Connect With Us",
    description: "Contact form with social media and booking information",
    category: "engagement",
    difficulty: "beginner",
    estimatedSetupTime: 10,
    requiredFields: ["contactEmail"],
    optionalFields: ["phone", "address", "socialMedia", "bookingEmail"],
    defaultContent: {
      showContactForm: true,
      showSocialMedia: true,
      showAddress: false,
      formFields: ["name", "email", "subject", "message"],
      enableCaptcha: true,
      autoReply: true,
      formStyle: "modern",
    },
    previewImage: "/templates/contact-connect-preview.jpg",
    tags: ["contact", "social", "booking", "communication"],
  },

  // COMMERCIAL SECTIONS
  {
    id: "store-merch",
    type: "store",
    name: "Merchandise Store",
    description: "Product showcase with purchase links and categories",
    category: "commercial",
    difficulty: "advanced",
    estimatedSetupTime: 45,
    requiredFields: ["products"],
    optionalFields: ["categories", "paymentMethods"],
    defaultContent: {
      layout: "grid",
      showPrices: true,
      showCategories: true,
      enableWishlist: false,
      paymentMethods: ["stripe", "paypal"],
      shippingInfo: true,
      productCategories: ["T-Shirts", "Vinyl", "CDs", "Accessories"],
    },
    dependencies: ["store"],
    previewImage: "/templates/store-merch-preview.jpg",
    tags: ["store", "merchandise", "products", "ecommerce"],
  },

  {
    id: "press-kit",
    type: "press",
    name: "Press Kit",
    description: "Professional press materials and media resources",
    category: "commercial",
    difficulty: "intermediate",
    estimatedSetupTime: 30,
    requiredFields: ["pressRelease"],
    optionalFields: ["pressPhotos", "reviews", "pressContacts"],
    defaultContent: {
      showBioSheet: true,
      showPressPhotos: true,
      showReviews: true,
      enableDownloads: true,
      pressContactInfo: true,
      layout: "professional",
    },
    previewImage: "/templates/press-kit-preview.jpg",
    tags: ["press", "media", "professional", "downloads"],
  },
];

// Helper functions for template management
export class SectionTemplateManager {
  /**
   * Get all templates
   */
  static getAllTemplates(): SectionTemplate[] {
    return SECTION_TEMPLATES;
  }

  /**
   * Get templates by category
   */
  static getTemplatesByCategory(
    category: SectionTemplate["category"],
  ): SectionTemplate[] {
    return SECTION_TEMPLATES.filter(
      (template) => template.category === category,
    );
  }

  /**
   * Get templates by type
   */
  static getTemplatesByType(type: SectionTemplate["type"]): SectionTemplate[] {
    return SECTION_TEMPLATES.filter((template) => template.type === type);
  }

  /**
   * Get template by ID
   */
  static getTemplateById(id: string): SectionTemplate | undefined {
    return SECTION_TEMPLATES.find((template) => template.id === id);
  }

  /**
   * Get beginner-friendly templates
   */
  static getBeginnerTemplates(): SectionTemplate[] {
    return SECTION_TEMPLATES.filter(
      (template) => template.difficulty === "beginner",
    );
  }

  /**
   * Search templates by tags
   */
  static searchTemplatesByTags(tags: string[]): SectionTemplate[] {
    return SECTION_TEMPLATES.filter((template) =>
      tags.some((tag) => template.tags.includes(tag)),
    );
  }

  /**
   * Get essential templates for new websites
   */
  static getEssentialTemplates(): SectionTemplate[] {
    return SECTION_TEMPLATES.filter(
      (template) => template.category === "essential",
    ).sort((a, b) => a.estimatedSetupTime - b.estimatedSetupTime);
  }

  /**
   * Create section from template
   */
  static createSectionFromTemplate(
    templateId: string,
    customContent: Record<string, unknown> = {},
    theme?: string,
  ): {
    success: boolean;
    section?: Record<string, unknown>;
    error?: string;
  } {
    const template = this.getTemplateById(templateId);

    if (!template) {
      return {
        success: false,
        error: `Template with ID "${templateId}" not found`,
      };
    }

    // Validate required fields
    const missingFields = template.requiredFields.filter(
      (field) =>
        !(field in customContent) && !(field in template.defaultContent),
    );

    if (missingFields.length > 0) {
      return {
        success: false,
        error: `Missing required fields: ${missingFields.join(", ")}`,
      };
    }

    // Merge template content with custom content
    let content = {
      ...template.defaultContent,
      ...customContent,
    };

    // Apply theme variations if specified
    if (theme && template.themeVariations?.[theme]) {
      content = {
        ...content,
        ...template.themeVariations[theme],
      };
    }

    const section = {
      id: `${template.type}-${Date.now()}`, // Generate unique ID
      type: template.type,
      title: template.name,
      content,
      isEnabled: true,
      sortOrder: 0,
      settings: {
        template: templateId,
        theme,
        createdFrom: "template",
      },
      metadata: {
        templateId,
        templateName: template.name,
        category: template.category,
        difficulty: template.difficulty,
        estimatedSetupTime: template.estimatedSetupTime,
      },
    };

    return {
      success: true,
      section,
    };
  }

  /**
   * Get recommended templates based on existing sections
   */
  static getRecommendedTemplates(
    existingSections: string[],
  ): SectionTemplate[] {
    // Logic to recommend templates based on what's already present
    const existingTypes = new Set(existingSections);

    // Always recommend essential sections first
    const recommendations: SectionTemplate[] = [];

    // Essential sections that are missing
    if (!existingTypes.has("hero")) {
      recommendations.push(...this.getTemplatesByType("hero"));
    }

    if (!existingTypes.has("about")) {
      recommendations.push(...this.getTemplatesByType("about"));
    }

    if (!existingTypes.has("music")) {
      recommendations.push(...this.getTemplatesByType("music"));
    }

    if (!existingTypes.has("contact")) {
      recommendations.push(...this.getTemplatesByType("contact"));
    }

    // Add engagement sections
    if (existingTypes.has("music") && !existingTypes.has("tours")) {
      recommendations.push(...this.getTemplatesByType("tours"));
    }

    // Add commercial sections for established bands
    if (existingTypes.size >= 4 && !existingTypes.has("store")) {
      recommendations.push(...this.getTemplatesByType("store").slice(0, 1));
    }

    return recommendations.slice(0, 6); // Limit recommendations
  }

  /**
   * Validate template configuration
   */
  static validateTemplate(template: unknown): {
    valid: boolean;
    errors: string[];
  } {
    try {
      SectionTemplateSchema.parse(template);
      return { valid: true, errors: [] };
    } catch (error) {
      if (error instanceof z.ZodError) {
        return {
          valid: false,
          errors: error.issues.map(
            (issue) => `${issue.path.join(".")}: ${issue.message}`,
          ),
        };
      }
      return {
        valid: false,
        errors: ["Unknown validation error"],
      };
    }
  }
}

// Export commonly used template collections
export const ESSENTIAL_TEMPLATES =
  SectionTemplateManager.getEssentialTemplates();
export const BEGINNER_TEMPLATES = SectionTemplateManager.getBeginnerTemplates();
export const CONTENT_TEMPLATES =
  SectionTemplateManager.getTemplatesByCategory("content");
export const ENGAGEMENT_TEMPLATES =
  SectionTemplateManager.getTemplatesByCategory("engagement");
export const COMMERCIAL_TEMPLATES =
  SectionTemplateManager.getTemplatesByCategory("commercial");
