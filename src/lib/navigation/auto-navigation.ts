/**
 * Automatic Navigation Generation
 * Dynamically generates navigation menus based on enabled sections
 */

import { z } from "zod";

// Navigation item schema
export const NavigationItemSchema: z.ZodType<{
  id: string;
  label: string;
  href: string;
  order: number;
  isActive: boolean;
  isVisible: boolean;
  icon?: string;
  badge?: string;
  children?: NavigationItem[];
  metadata?: Record<string, unknown>;
}> = z.object({
  id: z.string(),
  label: z.string(),
  href: z.string(),
  order: z.number(),
  isActive: z.boolean(),
  isVisible: z.boolean(),
  icon: z.string().optional(),
  badge: z.string().optional(),
  children: z.array(z.lazy(() => NavigationItemSchema)).optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export type NavigationItem = z.infer<typeof NavigationItemSchema>;

// Navigation configuration schema
export const NavigationConfigSchema = z.object({
  style: z.enum(["horizontal", "vertical", "sidebar", "mobile"]),
  showIcons: z.boolean().default(false),
  showBadges: z.boolean().default(false),
  maxDepth: z.number().default(2),
  homeLabel: z.string().default("Home"),
  includeHome: z.boolean().default(true),
  customOrder: z.array(z.string()).optional(),
  excludeSections: z.array(z.string()).default([]),
  grouping: z.enum(["none", "category", "type"]).default("none"),
  responsive: z.boolean().default(true),
});

export type NavigationConfig = z.infer<typeof NavigationConfigSchema>;

// Section information for navigation generation
export interface SectionInfo {
  id: string;
  type: string;
  title: string;
  slug: string;
  isEnabled: boolean;
  sortOrder: number;
  category?: string;
  icon?: string;
  badge?: string;
  isVisible?: boolean;
  metadata?: Record<string, unknown>;
}

// Default navigation labels and icons for section types
export const SECTION_NAVIGATION_CONFIG = {
  hero: {
    label: "Home",
    icon: "home",
    order: 0,
    includeInNav: false, // Hero is usually not in navigation
    badge: undefined,
  },
  about: {
    label: "About",
    icon: "users",
    order: 10,
    includeInNav: true,
    badge: undefined,
  },
  music: {
    label: "Music",
    icon: "music",
    order: 20,
    includeInNav: true,
    badge: undefined,
  },
  gallery: {
    label: "Gallery",
    icon: "image",
    order: 30,
    includeInNav: true,
    badge: undefined,
  },
  video: {
    label: "Videos",
    icon: "play-circle",
    order: 40,
    includeInNav: true,
    badge: undefined,
  },
  tours: {
    label: "Tour Dates",
    icon: "calendar",
    order: 50,
    includeInNav: true,
    badge: undefined,
  },
  news: {
    label: "News",
    icon: "newspaper",
    order: 60,
    includeInNav: true,
    badge: undefined,
  },
  store: {
    label: "Store",
    icon: "shopping-bag",
    order: 70,
    includeInNav: true,
    badge: "new",
  },
  press: {
    label: "Press",
    icon: "file-text",
    order: 80,
    includeInNav: true,
    badge: undefined,
  },
  contact: {
    label: "Contact",
    icon: "mail",
    order: 90,
    includeInNav: true,
    badge: undefined,
  },
};

// Theme-specific navigation configurations
export const THEME_NAVIGATION_CONFIGS = {
  "neon-voltage": {
    style: "horizontal" as const,
    showIcons: true,
    includeHome: true,
    homeLabel: "Home",
    effects: ["neon-glow", "hover-pulse"],
  },
  "classic-rock": {
    style: "horizontal" as const,
    showIcons: false,
    includeHome: true,
    homeLabel: "Home",
    effects: ["bold-shadows", "metal-texture"],
  },
  "jazz-lounge": {
    style: "horizontal" as const,
    showIcons: false,
    includeHome: true,
    homeLabel: "Home",
    effects: ["smooth-transitions", "elegant-hover"],
  },
  "indie-aesthetic": {
    style: "horizontal" as const,
    showIcons: true,
    includeHome: false,
    homeLabel: "Start",
    effects: ["minimal-hover", "artistic-spacing"],
  },
};

/**
 * Automatic Navigation Generator
 */
export class AutoNavigationGenerator {
  /**
   * Generate navigation from enabled sections
   */
  static generateNavigation(
    sections: SectionInfo[],
    config: Partial<NavigationConfig> = {},
  ): NavigationItem[] {
    const fullConfig = this.mergeConfig(config);

    // Filter and sort sections
    const enabledSections = sections
      .filter((section) => section.isEnabled && section.isVisible !== false)
      .filter((section) => !fullConfig.excludeSections.includes(section.type))
      .sort((a, b) => {
        // Use custom order if provided
        if (fullConfig.customOrder) {
          const aIndex = fullConfig.customOrder.indexOf(a.type);
          const bIndex = fullConfig.customOrder.indexOf(b.type);

          if (aIndex !== -1 && bIndex !== -1) {
            return aIndex - bIndex;
          }
          if (aIndex !== -1) return -1;
          if (bIndex !== -1) return 1;
        }

        // Use section sort order, then default navigation order
        if (a.sortOrder !== b.sortOrder) {
          return a.sortOrder - b.sortOrder;
        }

        const aNavConfig =
          SECTION_NAVIGATION_CONFIG[
            a.type as keyof typeof SECTION_NAVIGATION_CONFIG
          ];
        const bNavConfig =
          SECTION_NAVIGATION_CONFIG[
            b.type as keyof typeof SECTION_NAVIGATION_CONFIG
          ];

        return (aNavConfig?.order || 999) - (bNavConfig?.order || 999);
      });

    const navigationItems: NavigationItem[] = [];

    // Add home link if configured
    if (fullConfig.includeHome) {
      const homeSection = sections.find((s) => s.type === "hero");
      navigationItems.push({
        id: "nav-home",
        label: fullConfig.homeLabel,
        href: homeSection ? `#${homeSection.slug}` : "#top",
        order: 0,
        isActive: false,
        isVisible: true,
        icon: fullConfig.showIcons ? "home" : undefined,
        metadata: {
          type: "home",
          isGenerated: true,
        },
      });
    }

    // Generate navigation items from sections
    enabledSections.forEach((section, index) => {
      const navConfig =
        SECTION_NAVIGATION_CONFIG[
          section.type as keyof typeof SECTION_NAVIGATION_CONFIG
        ];

      // Skip sections that shouldn't be in navigation
      if (navConfig && !navConfig.includeInNav) {
        return;
      }

      const navigationItem: NavigationItem = {
        id: `nav-${section.id}`,
        label:
          section.title || navConfig?.label || this.formatLabel(section.type),
        href: `#${section.slug}`,
        order: (fullConfig.includeHome ? 1 : 0) + index,
        isActive: false,
        isVisible: true,
        icon: fullConfig.showIcons
          ? section.icon || navConfig?.icon
          : undefined,
        badge: fullConfig.showBadges
          ? section.badge || navConfig?.badge
          : undefined,
        metadata: {
          sectionId: section.id,
          sectionType: section.type,
          category: section.category,
          isGenerated: true,
          ...section.metadata,
        },
      };

      navigationItems.push(navigationItem);
    });

    // Apply grouping if configured
    if (fullConfig.grouping !== "none") {
      return this.applyGrouping(navigationItems, fullConfig.grouping);
    }

    return navigationItems;
  }

  /**
   * Generate breadcrumb navigation
   */
  static generateBreadcrumbs(
    currentSection: SectionInfo,
    allSections: SectionInfo[],
    includeHome: boolean = true,
  ): NavigationItem[] {
    const breadcrumbs: NavigationItem[] = [];

    if (includeHome) {
      breadcrumbs.push({
        id: "breadcrumb-home",
        label: "Home",
        href: "#top",
        order: 0,
        isActive: false,
        isVisible: true,
        metadata: { type: "breadcrumb-home" },
      });
    }

    // Add parent categories if section has hierarchy
    if (currentSection.category) {
      breadcrumbs.push({
        id: `breadcrumb-${currentSection.category}`,
        label: this.formatLabel(currentSection.category),
        href: `#${currentSection.category}`,
        order: 1,
        isActive: false,
        isVisible: true,
        metadata: { type: "breadcrumb-category" },
      });
    }

    // Add current section
    breadcrumbs.push({
      id: `breadcrumb-${currentSection.id}`,
      label: currentSection.title,
      href: `#${currentSection.slug}`,
      order: breadcrumbs.length,
      isActive: true,
      isVisible: true,
      metadata: {
        type: "breadcrumb-current",
        sectionId: currentSection.id,
      },
    });

    return breadcrumbs;
  }

  /**
   * Generate mobile navigation menu
   */
  static generateMobileNavigation(
    sections: SectionInfo[],
    config: Partial<NavigationConfig> = {},
  ): NavigationItem[] {
    const mobileConfig = {
      ...config,
      style: "mobile" as const,
      showIcons: true,
      maxDepth: 1, // Flatten for mobile
    };

    return this.generateNavigation(sections, mobileConfig);
  }

  /**
   * Generate footer navigation
   */
  static generateFooterNavigation(
    sections: SectionInfo[],
    includeSecondary: boolean = true,
  ): {
    primary: NavigationItem[];
    secondary?: NavigationItem[];
  } {
    const primarySections = sections.filter(
      (section) =>
        ["about", "music", "tours", "contact"].includes(section.type) &&
        section.isEnabled,
    );

    const primary = this.generateNavigation(primarySections, {
      includeHome: false,
      showIcons: false,
    });

    let secondary: NavigationItem[] | undefined;

    if (includeSecondary) {
      const secondarySections = sections.filter(
        (section) =>
          ["gallery", "news", "store", "press"].includes(section.type) &&
          section.isEnabled,
      );

      secondary = this.generateNavigation(secondarySections, {
        includeHome: false,
        showIcons: false,
      });
    }

    return { primary, secondary };
  }

  /**
   * Update navigation item active state
   */
  static updateActiveNavigation(
    navigationItems: NavigationItem[],
    currentSectionId: string,
  ): NavigationItem[] {
    return navigationItems.map((item) => ({
      ...item,
      isActive: item.metadata?.sectionId === currentSectionId,
      children: item.children
        ? this.updateActiveNavigation(item.children, currentSectionId)
        : undefined,
    }));
  }

  /**
   * Generate navigation for specific theme
   */
  static generateThemeNavigation(
    sections: SectionInfo[],
    theme: string,
  ): NavigationItem[] {
    const themeConfig =
      THEME_NAVIGATION_CONFIGS[theme as keyof typeof THEME_NAVIGATION_CONFIGS];

    if (!themeConfig) {
      return this.generateNavigation(sections);
    }

    return this.generateNavigation(sections, themeConfig);
  }

  /**
   * Validate navigation structure
   */
  static validateNavigation(navigation: NavigationItem[]): {
    valid: boolean;
    errors: string[];
    warnings: string[];
  } {
    const errors: string[] = [];
    const warnings: string[] = [];

    navigation.forEach((item, index) => {
      try {
        NavigationItemSchema.parse(item);
      } catch (error) {
        if (error instanceof z.ZodError) {
          errors.push(`Item ${index}: ${error.issues[0].message}`);
        }
      }

      // Check for duplicate hrefs
      const duplicates = navigation.filter((other) => other.href === item.href);
      if (duplicates.length > 1) {
        warnings.push(`Duplicate href found: ${item.href}`);
      }

      // Check for missing labels
      if (!item.label.trim()) {
        errors.push(`Item ${index}: Label cannot be empty`);
      }

      // Validate children recursively
      if (item.children) {
        const childValidation = this.validateNavigation(item.children);
        errors.push(
          ...childValidation.errors.map((e) => `${item.label} > ${e}`),
        );
        warnings.push(
          ...childValidation.warnings.map((w) => `${item.label} > ${w}`),
        );
      }
    });

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  }

  // Private helper methods
  private static mergeConfig(
    config: Partial<NavigationConfig>,
  ): NavigationConfig {
    const defaultConfig: NavigationConfig = {
      style: "horizontal",
      showIcons: false,
      showBadges: false,
      maxDepth: 2,
      homeLabel: "Home",
      includeHome: true,
      excludeSections: [],
      grouping: "none",
      responsive: true,
    };

    return { ...defaultConfig, ...config };
  }

  private static formatLabel(text: string): string {
    return text
      .split(/[-_\s]+/)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  }

  private static applyGrouping(
    items: NavigationItem[],
    grouping: "category" | "type",
  ): NavigationItem[] {
    const groups = new Map<string, NavigationItem[]>();

    items.forEach((item) => {
      const groupKey =
        grouping === "category"
          ? String(item.metadata?.category || "Other")
          : String(item.metadata?.sectionType || "Other");

      if (!groups.has(groupKey)) {
        groups.set(groupKey, []);
      }
      groups.get(groupKey)!.push(item);
    });

    const groupedItems: NavigationItem[] = [];

    groups.forEach((groupItems, groupKey) => {
      if (groupItems.length === 1) {
        // Single item, don't create group
        groupedItems.push(groupItems[0]);
      } else {
        // Create group with children
        groupedItems.push({
          id: `group-${groupKey.toLowerCase()}`,
          label: this.formatLabel(groupKey),
          href: `#${groupKey.toLowerCase()}`,
          order: Math.min(...groupItems.map((item) => item.order)),
          isActive: false,
          isVisible: true,
          children: groupItems,
          metadata: {
            type: "group",
            groupKey,
            isGenerated: true,
          },
        });
      }
    });

    return groupedItems.sort((a, b) => a.order - b.order);
  }
}

// Utility functions for common navigation operations
export const navigationUtils = {
  /**
   * Get navigation item by href
   */
  findByHref: (
    navigation: NavigationItem[],
    href: string,
  ): NavigationItem | undefined => {
    for (const item of navigation) {
      if (item.href === href) return item;
      if (item.children) {
        const found = navigationUtils.findByHref(item.children, href);
        if (found) return found;
      }
    }
    return undefined;
  },

  /**
   * Get all navigation hrefs as flat array
   */
  getAllHrefs: (navigation: NavigationItem[]): string[] => {
    const hrefs: string[] = [];
    navigation.forEach((item) => {
      hrefs.push(item.href);
      if (item.children) {
        hrefs.push(...navigationUtils.getAllHrefs(item.children));
      }
    });
    return hrefs;
  },

  /**
   * Filter visible navigation items
   */
  filterVisible: (navigation: NavigationItem[]): NavigationItem[] => {
    return navigation
      .filter((item) => item.isVisible)
      .map((item) => ({
        ...item,
        children: item.children
          ? navigationUtils.filterVisible(item.children)
          : undefined,
      }));
  },

  /**
   * Count total navigation items
   */
  countItems: (navigation: NavigationItem[]): number => {
    let count = navigation.length;
    navigation.forEach((item) => {
      if (item.children) {
        count += navigationUtils.countItems(item.children);
      }
    });
    return count;
  },
};
