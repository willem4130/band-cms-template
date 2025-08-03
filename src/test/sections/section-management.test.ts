/**
 * Comprehensive Section Management Testing Suite
 * Tests for Phase 8 section management features
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { SectionTemplateManager, SECTION_TEMPLATES } from '@/lib/sections/section-templates';
import { AutoNavigationGenerator } from '@/lib/navigation/auto-navigation';
import { VisibilityRuleEngine, VISIBILITY_RULE_TEMPLATES } from '@/lib/sections/visibility-rules';
import { SectionPerformanceOptimizer } from '@/lib/sections/performance-optimizer';
import { createSectionItem, useSectionReordering } from '@/components/cms/section-manager/drag-drop-reorder';

// Mock data
const mockSections = [
  {
    id: 'hero-1',
    type: 'hero',
    title: 'Welcome Hero',
    slug: 'hero',
    isEnabled: true,
    sortOrder: 0,
    category: 'essential'
  },
  {
    id: 'about-1',
    type: 'about',
    title: 'About Us',
    slug: 'about',
    isEnabled: true,
    sortOrder: 1,
    category: 'content'
  },
  {
    id: 'music-1',
    type: 'music',
    title: 'Our Music',
    slug: 'music',
    isEnabled: true,
    sortOrder: 2,
    category: 'content'
  },
  {
    id: 'contact-1',
    type: 'contact',
    title: 'Contact',
    slug: 'contact',
    isEnabled: false,
    sortOrder: 3,
    category: 'engagement'
  }
];

const mockUser = {
  id: 'user-1',
  role: 'ADMIN',
  subscription: 'PRO',
  location: {
    country: 'US',
    region: 'CA',
    timezone: 'America/Los_Angeles'
  }
};

const mockTenant = {
  id: 'tenant-1',
  subscription: 'PRO' as const,
  features: ['beta_access', 'advanced_analytics'],
  settings: {}
};

const mockContext = {
  user: mockUser,
  tenant: mockTenant,
  page: {
    path: '/music',
    query: {}
  },
  date: {
    current: new Date('2025-08-03T14:30:00Z'),
    timezone: 'America/Los_Angeles'
  },
  device: {
    type: 'desktop' as const,
    browser: 'chrome',
    os: 'macOS'
  }
};

describe('Section Template System', () => {
  it('should load all section templates', () => {
    const templates = SectionTemplateManager.getAllTemplates();
    expect(templates).toHaveLength(SECTION_TEMPLATES.length);
    expect(templates.length).toBeGreaterThan(5);
  });

  it('should filter templates by category', () => {
    const essentialTemplates = SectionTemplateManager.getTemplatesByCategory('essential');
    const contentTemplates = SectionTemplateManager.getTemplatesByCategory('content');
    
    expect(essentialTemplates.length).toBeGreaterThan(0);
    expect(contentTemplates.length).toBeGreaterThan(0);
    expect(essentialTemplates.every(t => t.category === 'essential')).toBe(true);
    expect(contentTemplates.every(t => t.category === 'content')).toBe(true);
  });

  it('should filter templates by type', () => {
    const heroTemplates = SectionTemplateManager.getTemplatesByType('hero');
    const musicTemplates = SectionTemplateManager.getTemplatesByType('music');
    
    expect(heroTemplates.length).toBeGreaterThan(0);
    expect(heroTemplates.every(t => t.type === 'hero')).toBe(true);
  });

  it('should get template by ID', () => {
    const template = SectionTemplateManager.getTemplateById('hero-basic');
    expect(template).toBeDefined();
    expect(template?.id).toBe('hero-basic');
    expect(template?.type).toBe('hero');
  });

  it('should return undefined for non-existent template', () => {
    const template = SectionTemplateManager.getTemplateById('non-existent');
    expect(template).toBeUndefined();
  });

  it('should get beginner templates', () => {
    const beginnerTemplates = SectionTemplateManager.getBeginnerTemplates();
    expect(beginnerTemplates.every(t => t.difficulty === 'beginner')).toBe(true);
  });

  it('should search templates by tags', () => {
    const heroTags = SectionTemplateManager.searchTemplatesByTags(['hero']);
    const landingTags = SectionTemplateManager.searchTemplatesByTags(['landing']);
    
    expect(heroTags.length).toBeGreaterThan(0);
    expect(landingTags.length).toBeGreaterThan(0);
  });

  it('should create section from template', () => {
    const result = SectionTemplateManager.createSectionFromTemplate('hero-basic', {
      bandName: 'Test Band',
      tagline: 'Test Tagline'
    });

    expect(result.success).toBe(true);
    expect(result.section).toBeDefined();
    expect(result.section.type).toBe('hero');
    expect(result.section.content.bandName).toBe('Test Band');
    expect(result.section.content.tagline).toBe('Test Tagline');
  });

  it('should fail to create section with missing required fields', () => {
    const result = SectionTemplateManager.createSectionFromTemplate('hero-basic', {
      // Missing required bandName and tagline
    });

    expect(result.success).toBe(false);
    expect(result.error).toContain('Missing required fields');
  });

  it('should apply theme variations', () => {
    const result = SectionTemplateManager.createSectionFromTemplate('hero-basic', {
      bandName: 'Test Band',
      tagline: 'Test Tagline'
    }, 'neon-voltage');

    expect(result.success).toBe(true);
    expect(result.section.content.effects).toContain('neon-glow');
    expect(result.section.content.colors?.accent).toBe('#ff007f');
  });

  it('should get recommended templates', () => {
    const recommendations = SectionTemplateManager.getRecommendedTemplates(['hero', 'about']);
    
    expect(recommendations.length).toBeGreaterThan(0);
    // Should recommend music and contact since they're missing essentials
    expect(recommendations.some(t => t.type === 'music')).toBe(true);
    expect(recommendations.some(t => t.type === 'contact')).toBe(true);
  });

  it('should validate template configuration', () => {
    const validTemplate = SECTION_TEMPLATES[0];
    const invalidTemplate = { id: 'test', type: 'invalid-type' };

    const validResult = SectionTemplateManager.validateTemplate(validTemplate);
    const invalidResult = SectionTemplateManager.validateTemplate(invalidTemplate);

    expect(validResult.valid).toBe(true);
    expect(invalidResult.valid).toBe(false);
    expect(invalidResult.errors.length).toBeGreaterThan(0);
  });
});

describe('Automatic Navigation Generation', () => {
  it('should generate basic navigation from sections', () => {
    const navigation = AutoNavigationGenerator.generateNavigation(mockSections);
    
    expect(navigation.length).toBeGreaterThan(0);
    // Should include home by default
    expect(navigation[0].label).toBe('Home');
    // Should only include enabled sections
    expect(navigation.every(item => 
      item.id === 'nav-home' || 
      mockSections.find(s => s.id === item.metadata?.sectionId)?.isEnabled
    )).toBe(true);
  });

  it('should generate navigation without home', () => {
    const navigation = AutoNavigationGenerator.generateNavigation(mockSections, {
      includeHome: false
    });
    
    expect(navigation.find(item => item.id === 'nav-home')).toBeUndefined();
  });

  it('should respect custom section order', () => {
    const navigation = AutoNavigationGenerator.generateNavigation(mockSections, {
      customOrder: ['contact', 'music', 'about', 'hero']
    });
    
    const navItems = navigation.filter(item => item.id !== 'nav-home');
    expect(navItems[0].metadata?.sectionType).toBe('music'); // contact is disabled
    expect(navItems[1].metadata?.sectionType).toBe('about');
  });

  it('should exclude specified sections', () => {
    const navigation = AutoNavigationGenerator.generateNavigation(mockSections, {
      excludeSections: ['hero']
    });
    
    expect(navigation.find(item => item.metadata?.sectionType === 'hero')).toBeUndefined();
  });

  it('should show icons when configured', () => {
    const navigation = AutoNavigationGenerator.generateNavigation(mockSections, {
      showIcons: true
    });
    
    const aboutItem = navigation.find(item => item.metadata?.sectionType === 'about');
    expect(aboutItem?.icon).toBeDefined();
  });

  it('should generate breadcrumbs', () => {
    const currentSection = mockSections[1]; // about section
    const breadcrumbs = AutoNavigationGenerator.generateBreadcrumbs(currentSection, mockSections);
    
    expect(breadcrumbs.length).toBeGreaterThan(0);
    expect(breadcrumbs[0].label).toBe('Home');
    expect(breadcrumbs[breadcrumbs.length - 1].isActive).toBe(true);
    expect(breadcrumbs[breadcrumbs.length - 1].label).toBe(currentSection.title);
  });

  it('should generate mobile navigation', () => {
    const mobileNav = AutoNavigationGenerator.generateMobileNavigation(mockSections);
    
    expect(mobileNav.length).toBeGreaterThan(0);
    // Mobile nav should show icons by default
    expect(mobileNav.some(item => item.icon)).toBe(true);
  });

  it('should generate footer navigation', () => {
    const footerNav = AutoNavigationGenerator.generateFooterNavigation(mockSections);
    
    expect(footerNav.primary).toBeDefined();
    expect(footerNav.secondary).toBeDefined();
    expect(footerNav.primary.length).toBeGreaterThan(0);
  });

  it('should update active navigation state', () => {
    const navigation = AutoNavigationGenerator.generateNavigation(mockSections);
    const updatedNav = AutoNavigationGenerator.updateActiveNavigation(navigation, 'about-1');
    
    const activeItem = updatedNav.find(item => item.isActive);
    expect(activeItem).toBeDefined();
    expect(activeItem?.metadata?.sectionId).toBe('about-1');
  });

  it('should generate theme-specific navigation', () => {
    const neonNav = AutoNavigationGenerator.generateThemeNavigation(mockSections, 'neon-voltage');
    const classicNav = AutoNavigationGenerator.generateThemeNavigation(mockSections, 'classic-rock');
    
    expect(neonNav.length).toBeGreaterThan(0);
    expect(classicNav.length).toBeGreaterThan(0);
    // Theme configs should be applied (would need to check metadata for effects)
  });

  it('should validate navigation structure', () => {
    const navigation = AutoNavigationGenerator.generateNavigation(mockSections);
    const validation = AutoNavigationGenerator.validateNavigation(navigation);
    
    expect(validation.valid).toBe(true);
    expect(validation.errors).toHaveLength(0);
  });

  it('should detect invalid navigation', () => {
    const invalidNav = [
      {
        id: 'invalid',
        label: '', // Empty label should cause error
        href: '/test',
        order: 0,
        isActive: false,
        isVisible: true
      }
    ];
    
    const validation = AutoNavigationGenerator.validateNavigation(invalidNav);
    expect(validation.valid).toBe(false);
    expect(validation.errors.length).toBeGreaterThan(0);
  });
});

describe('Visibility Rule Engine', () => {
  it('should evaluate simple equality condition', () => {
    const condition = {
      id: 'test-condition',
      field: 'user.role',
      operator: 'equals' as const,
      value: 'ADMIN'
    };

    const result = VisibilityRuleEngine.evaluateCondition(condition, mockContext);
    expect(result).toBe(true);
  });

  it('should evaluate subscription-based condition', () => {
    const condition = {
      id: 'pro-check',
      field: 'tenant.subscription',
      operator: 'in' as const,
      value: ['PRO', 'ENTERPRISE']
    };

    const result = VisibilityRuleEngine.evaluateCondition(condition, mockContext);
    expect(result).toBe(true);
  });

  it('should evaluate feature flag condition', () => {
    const condition = {
      id: 'feature-check',
      field: 'tenant.features',
      operator: 'contains' as const,
      value: 'beta_access'
    };

    const result = VisibilityRuleEngine.evaluateCondition(condition, mockContext);
    expect(result).toBe(true);
  });

  it('should evaluate time-based condition', () => {
    const condition = {
      id: 'business-hours',
      field: 'date.current',
      operator: 'time_between' as const,
      value: { start: '09:00', end: '17:00' }
    };

    const result = VisibilityRuleEngine.evaluateCondition(condition, mockContext);
    expect(result).toBe(true); // 14:30 is between 9:00 and 17:00
  });

  it('should evaluate device-based condition', () => {
    const condition = {
      id: 'device-check',
      field: 'device.type',
      operator: 'equals' as const,
      value: 'desktop'
    };

    const result = VisibilityRuleEngine.evaluateCondition(condition, mockContext);
    expect(result).toBe(true);
  });

  it('should evaluate AND condition group', () => {
    const group = {
      id: 'and-group',
      operator: 'AND' as const,
      conditions: [
        {
          id: 'role-check',
          field: 'user.role',
          operator: 'equals' as const,
          value: 'ADMIN'
        },
        {
          id: 'subscription-check',
          field: 'tenant.subscription',
          operator: 'equals' as const,
          value: 'PRO'
        }
      ]
    };

    const result = VisibilityRuleEngine.evaluateConditionGroup(group, mockContext);
    expect(result).toBe(true);
  });

  it('should evaluate OR condition group', () => {
    const group = {
      id: 'or-group',
      operator: 'OR' as const,
      conditions: [
        {
          id: 'role-check',
          field: 'user.role',
          operator: 'equals' as const,
          value: 'VIEWER'
        },
        {
          id: 'subscription-check',
          field: 'tenant.subscription',
          operator: 'equals' as const,
          value: 'PRO'
        }
      ]
    };

    const result = VisibilityRuleEngine.evaluateConditionGroup(group, mockContext);
    expect(result).toBe(true); // PRO subscription matches
  });

  it('should evaluate complete visibility rule', () => {
    const rule = {
      id: 'pro-feature-rule',
      name: 'Pro Feature Access',
      isActive: true,
      priority: 0,
      defaultVisibility: false,
      conditions: {
        id: 'pro-condition',
        field: 'tenant.subscription',
        operator: 'in' as const,
        value: ['PRO', 'ENTERPRISE']
      },
      actions: {
        show: true
      }
    };

    const result = VisibilityRuleEngine.evaluateRule(rule, mockContext);
    expect(result.visible).toBe(true);
    expect(result.reason).toContain('Condition met');
  });

  it('should handle inactive rules', () => {
    const rule = {
      id: 'inactive-rule',
      name: 'Inactive Rule',
      isActive: false,
      priority: 0,
      defaultVisibility: true,
      conditions: {
        id: 'test-condition',
        field: 'user.role',
        operator: 'equals' as const,
        value: 'ADMIN'
      }
    };

    const result = VisibilityRuleEngine.evaluateRule(rule, mockContext);
    expect(result.visible).toBe(true); // Should use defaultVisibility
    expect(result.reason).toBe('Rule is inactive');
  });

  it('should evaluate multiple rules with priority', () => {
    const rules = [
      {
        id: 'low-priority',
        name: 'Low Priority',
        isActive: true,
        priority: 1,
        defaultVisibility: true,
        conditions: {
          id: 'condition-1',
          field: 'user.role',
          operator: 'equals' as const,
          value: 'VIEWER'
        }
      },
      {
        id: 'high-priority',
        name: 'High Priority',
        isActive: true,
        priority: 10,
        defaultVisibility: false,
        conditions: {
          id: 'condition-2',
          field: 'tenant.subscription',
          operator: 'equals' as const,
          value: 'PRO'
        },
        actions: { show: true }
      }
    ];

    const result = VisibilityRuleEngine.evaluateRules(rules, mockContext);
    expect(result.visible).toBe(true);
    expect(result.matchedRule?.id).toBe('high-priority'); // Higher priority rule should match
  });

  it('should create rule from template', () => {
    const rule = VisibilityRuleEngine.createRuleFromTemplate('proOnly', {
      name: 'Custom Pro Rule'
    });

    expect(rule.name).toBe('Custom Pro Rule');
    expect(rule.conditions).toBeDefined();
  });

  it('should validate visibility rule', () => {
    const validRule = {
      id: 'valid-rule',
      name: 'Valid Rule',
      isActive: true,
      priority: 0,
      defaultVisibility: true,
      conditions: {
        id: 'condition',
        field: 'user.role',
        operator: 'equals',
        value: 'ADMIN'
      }
    };

    const invalidRule = {
      id: 'invalid-rule',
      // Missing required fields
    };

    const validResult = VisibilityRuleEngine.validateRule(validRule);
    const invalidResult = VisibilityRuleEngine.validateRule(invalidRule);

    expect(validResult.valid).toBe(true);
    expect(invalidResult.valid).toBe(false);
  });
});

describe('Section Performance Optimizer', () => {
  let optimizer: SectionPerformanceOptimizer;

  beforeEach(() => {
    optimizer = new SectionPerformanceOptimizer();
  });

  it('should optimize section bundle', () => {
    const testSections = [
      {
        id: 'section-1',
        type: 'hero',
        content: {
          title: 'Test Hero',
          images: [{ src: '/test.jpg', width: 2000, height: 1000 }]
        }
      },
      {
        id: 'section-2',
        type: 'about',
        content: {
          html: '   <p>Test content</p>   '
        }
      }
    ];

    const result = optimizer.optimizeSectionBundle(testSections);
    
    expect(result.optimized).toHaveLength(testSections.length);
    expect(result.metrics.originalSize).toBeGreaterThan(0);
    expect(result.metrics.optimizedSize).toBeLessThanOrEqual(result.metrics.originalSize);
    expect(result.metrics.reductionPercent).toBeGreaterThanOrEqual(0);
  });

  it('should cache and retrieve sections', () => {
    const testData = { id: 'test', content: 'test data' };
    
    // Cache doesn't exist initially
    expect(optimizer.getCachedSection('test-section')).toBeNull();
    
    // Set cache
    optimizer.setCachedSection('test-section', testData);
    
    // Retrieve from cache
    const cached = optimizer.getCachedSection('test-section');
    expect(cached).toEqual(testData);
  });

  it('should invalidate cache', () => {
    const testData = { id: 'test', content: 'test data' };
    
    optimizer.setCachedSection('test-section', testData);
    expect(optimizer.getCachedSection('test-section')).toEqual(testData);
    
    optimizer.invalidateCache('test-section');
    expect(optimizer.getCachedSection('test-section')).toBeNull();
  });

  it('should record and retrieve performance metrics', () => {
    const metrics = {
      renderTime: 100,
      bundleSize: 1024,
      memoryUsage: 2048,
      networkRequests: 5,
      cacheHitRate: 0.8,
      timestamp: new Date()
    };

    expect(optimizer.getPerformanceMetrics()).toHaveLength(0);
    
    // Simulate recording metrics through optimization
    optimizer.optimizeSectionBundle([{ id: 'test', type: 'hero', content: {} }]);
    
    expect(optimizer.getPerformanceMetrics().length).toBeGreaterThan(0);
  });

  it('should calculate average metrics', () => {
    // Start with empty metrics
    expect(optimizer.getAverageMetrics()).toEqual({});
    
    // Add some test data through optimization
    optimizer.optimizeSectionBundle([{ id: 'test1', type: 'hero', content: {} }]);
    optimizer.optimizeSectionBundle([{ id: 'test2', type: 'about', content: {} }]);
    
    const averages = optimizer.getAverageMetrics();
    expect(averages.renderTime).toBeGreaterThanOrEqual(0);
  });

  it('should preload critical sections', async () => {
    // Mock fetch for testing
    global.fetch = vi.fn().mockResolvedValue({
      json: () => Promise.resolve({ id: 'test', content: 'test data' })
    });

    await optimizer.preloadCriticalSections(['section-1', 'section-2']);
    
    // Verify sections were cached
    expect(optimizer.getCachedSection('section-1')).toBeTruthy();
    expect(optimizer.getCachedSection('section-2')).toBeTruthy();
  });
});

describe('Drag & Drop Section Reordering', () => {
  it('should create section item from raw data', () => {
    const rawSection = {
      id: 'test-section',
      type: 'hero',
      title: 'Test Hero',
      isEnabled: true,
      sortOrder: 0,
      status: 'published',
      lastModified: '2025-08-03T00:00:00Z'
    };

    const sectionItem = createSectionItem(rawSection);
    
    expect(sectionItem.id).toBe('test-section');
    expect(sectionItem.type).toBe('hero');
    expect(sectionItem.title).toBe('Test Hero');
    expect(sectionItem.isEnabled).toBe(true);
    expect(sectionItem.status).toBe('published');
    expect(sectionItem.lastModified).toBeInstanceOf(Date);
  });

  it('should create section item with defaults', () => {
    const rawSection = {};
    const sectionItem = createSectionItem(rawSection);
    
    expect(sectionItem.id).toMatch(/section-\d+/);
    expect(sectionItem.type).toBe('about');
    expect(sectionItem.title).toBe('Untitled Section');
    expect(sectionItem.isEnabled).toBe(true);
    expect(sectionItem.status).toBe('draft');
  });
});

describe('Integration Tests', () => {
  it('should work together: template -> navigation -> visibility', () => {
    // 1. Create sections from templates
    const heroResult = SectionTemplateManager.createSectionFromTemplate('hero-basic', {
      bandName: 'Test Band',
      tagline: 'Test Tagline'
    });
    
    const aboutResult = SectionTemplateManager.createSectionFromTemplate('about-story', {
      bandStory: 'Our story...'
    });

    expect(heroResult.success).toBe(true);
    expect(aboutResult.success).toBe(true);

    // 2. Create section info for navigation
    const sections = [
      {
        id: heroResult.section.id,
        type: heroResult.section.type,
        title: heroResult.section.title,
        slug: 'hero',
        isEnabled: true,
        sortOrder: 0
      },
      {
        id: aboutResult.section.id,
        type: aboutResult.section.type,
        title: aboutResult.section.title,
        slug: 'about',
        isEnabled: true,
        sortOrder: 1
      }
    ];

    // 3. Generate navigation
    const navigation = AutoNavigationGenerator.generateNavigation(sections);
    expect(navigation.length).toBeGreaterThan(0);

    // 4. Apply visibility rules
    const proOnlyRule = VisibilityRuleEngine.createRuleFromTemplate('proOnly');
    const ruleResult = VisibilityRuleEngine.evaluateRule(proOnlyRule, mockContext);
    
    expect(ruleResult.visible).toBe(true); // PRO subscription should pass

    // 5. Optimize for performance
    const optimizer = new SectionPerformanceOptimizer();
    const optimizationResult = optimizer.optimizeSectionBundle([
      heroResult.section,
      aboutResult.section
    ]);
    
    expect(optimizationResult.optimized.length).toBe(2);
    expect(optimizationResult.metrics.reductionPercent).toBeGreaterThanOrEqual(0);
  });

  it('should handle error cases gracefully', () => {
    // Test invalid template
    const invalidTemplate = SectionTemplateManager.createSectionFromTemplate('non-existent');
    expect(invalidTemplate.success).toBe(false);

    // Test invalid visibility rule
    const invalidRule = VisibilityRuleEngine.validateRule({});
    expect(invalidRule.valid).toBe(false);

    // Test navigation with empty sections
    const emptyNavigation = AutoNavigationGenerator.generateNavigation([]);
    expect(emptyNavigation.length).toBeLessThanOrEqual(1); // Only home if included
  });
});

describe('Performance Benchmarks', () => {
  it('should complete template operations under performance thresholds', async () => {
    const start = performance.now();
    
    // Simulate realistic workload
    const templates = SectionTemplateManager.getAllTemplates();
    const heroTemplates = SectionTemplateManager.getTemplatesByType('hero');
    const recommendations = SectionTemplateManager.getRecommendedTemplates(['hero']);
    
    const end = performance.now();
    const duration = end - start;
    
    // Should complete template operations in under 10ms
    expect(duration).toBeLessThan(10);
    expect(templates.length).toBeGreaterThan(0);
    expect(heroTemplates.length).toBeGreaterThan(0);
    expect(recommendations.length).toBeGreaterThan(0);
  });

  it('should complete navigation generation under performance thresholds', () => {
    const start = performance.now();
    
    // Generate multiple navigation types
    const mainNav = AutoNavigationGenerator.generateNavigation(mockSections);
    const mobileNav = AutoNavigationGenerator.generateMobileNavigation(mockSections);
    const footerNav = AutoNavigationGenerator.generateFooterNavigation(mockSections);
    const breadcrumbs = AutoNavigationGenerator.generateBreadcrumbs(mockSections[1], mockSections);
    
    const end = performance.now();
    const duration = end - start;
    
    // Should complete navigation operations in under 5ms
    expect(duration).toBeLessThan(5);
    expect(mainNav.length).toBeGreaterThan(0);
    expect(mobileNav.length).toBeGreaterThan(0);
    expect(footerNav.primary.length).toBeGreaterThan(0);
    expect(breadcrumbs.length).toBeGreaterThan(0);
  });

  it('should complete visibility rule evaluation under performance thresholds', () => {
    const start = performance.now();
    
    // Create multiple rules and evaluate them
    const rules = [
      VisibilityRuleEngine.createRuleFromTemplate('proOnly'),
      VisibilityRuleEngine.createRuleFromTemplate('adminOnly'),
      VisibilityRuleEngine.createRuleFromTemplate('mobileOnly'),
      VisibilityRuleEngine.createRuleFromTemplate('businessHours')
    ];
    
    const results = rules.map(rule => 
      VisibilityRuleEngine.evaluateRule(rule, mockContext)
    );
    
    const multiRuleResult = VisibilityRuleEngine.evaluateRules(rules, mockContext);
    
    const end = performance.now();
    const duration = end - start;
    
    // Should complete rule evaluation in under 5ms
    expect(duration).toBeLessThan(5);
    expect(results.length).toBe(4);
    expect(multiRuleResult).toBeDefined();
  });
});