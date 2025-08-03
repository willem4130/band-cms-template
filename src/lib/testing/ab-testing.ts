/**
 * A/B Testing Framework
 * Feature flags and experimentation system with statistical analysis
 */

import { z } from "zod";
import { logger } from "@/lib/monitoring/logger";
import { recordPerformanceMetric } from "@/lib/monitoring/performance-monitor";
import { cache } from "@/lib/cache/advanced-cache";

// Experiment status enum
export enum ExperimentStatus {
  DRAFT = "draft",
  ACTIVE = "active",
  PAUSED = "paused",
  COMPLETED = "completed",
  ARCHIVED = "archived",
}

// Experiment schema
export const ExperimentSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  status: z.enum(["draft", "active", "paused", "completed", "archived"]),
  tenantId: z.string(),
  createdBy: z.string(),
  targetingRules: z.object({
    userProperties: z.record(z.string(), z.unknown()).optional(),
    geolocation: z.array(z.string()).optional(),
    deviceTypes: z.array(z.enum(["desktop", "mobile", "tablet"])).optional(),
    browsers: z.array(z.string()).optional(),
    trafficPercentage: z.number().min(0).max(100).default(100),
    customRules: z
      .array(
        z.object({
          property: z.string(),
          operator: z.enum([
            "equals",
            "not_equals",
            "contains",
            "not_contains",
            "greater_than",
            "less_than",
          ]),
          value: z.unknown(),
        }),
      )
      .default([]),
  }),
  variants: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        description: z.string(),
        trafficAllocation: z.number().min(0).max(100),
        configuration: z.record(z.string(), z.unknown()),
        isControl: z.boolean().default(false),
      }),
    )
    .min(2),
  metrics: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      type: z.enum(["conversion", "revenue", "engagement", "custom"]),
      eventName: z.string(),
      isPrimary: z.boolean().default(false),
      successCriteria: z
        .object({
          minimumDetectableEffect: z.number(),
          statisticalPower: z.number().default(0.8),
          significanceLevel: z.number().default(0.05),
        })
        .optional(),
    }),
  ),
  schedule: z.object({
    startDate: z.date(),
    endDate: z.date().optional(),
    duration: z.number().optional(), // days
  }),
  sampleSize: z.object({
    minimum: z.number(),
    maximum: z.number().optional(),
    current: z.number().default(0),
  }),
  createdAt: z.date(),
  updatedAt: z.date(),
  results: z
    .object({
      isSignificant: z.boolean().default(false),
      confidence: z.number().default(0),
      winningVariant: z.string().optional(),
      summary: z.string().optional(),
    })
    .optional(),
});

export type Experiment = z.infer<typeof ExperimentSchema>;

// User assignment schema
export const UserAssignmentSchema = z.object({
  userId: z.string(),
  sessionId: z.string().optional(),
  experimentId: z.string(),
  variantId: z.string(),
  tenantId: z.string(),
  assignedAt: z.date(),
  context: z.record(z.string(), z.unknown()).optional(),
});

export type UserAssignment = z.infer<typeof UserAssignmentSchema>;

// Event tracking schema
export const ExperimentEventSchema = z.object({
  id: z.string(),
  experimentId: z.string(),
  variantId: z.string(),
  userId: z.string(),
  sessionId: z.string().optional(),
  metricId: z.string(),
  eventName: z.string(),
  value: z.number().default(1),
  properties: z.record(z.string(), z.unknown()).optional(),
  timestamp: z.date(),
  tenantId: z.string(),
});

export type ExperimentEvent = z.infer<typeof ExperimentEventSchema>;

// Statistical result schema
export const StatisticalResultSchema = z.object({
  variantId: z.string(),
  variantName: z.string(),
  sampleSize: z.number(),
  conversionRate: z.number(),
  standardError: z.number(),
  confidenceInterval: z.object({
    lower: z.number(),
    upper: z.number(),
  }),
  pValue: z.number(),
  isSignificant: z.boolean(),
  lift: z.number(), // % improvement over control
  liftConfidenceInterval: z.object({
    lower: z.number(),
    upper: z.number(),
  }),
});

export type StatisticalResult = z.infer<typeof StatisticalResultSchema>;

/**
 * Statistical Analysis Engine
 */
export class StatisticalAnalysis {
  /**
   * Calculate Z-score for two proportions
   */
  static calculateZScore(
    conversions1: number,
    visitors1: number,
    conversions2: number,
    visitors2: number,
  ): number {
    const p1 = conversions1 / visitors1;
    const p2 = conversions2 / visitors2;
    const pooledP = (conversions1 + conversions2) / (visitors1 + visitors2);
    const standardError = Math.sqrt(
      pooledP * (1 - pooledP) * (1 / visitors1 + 1 / visitors2),
    );

    return (p1 - p2) / standardError;
  }

  /**
   * Calculate p-value from Z-score (two-tailed test)
   */
  static calculatePValue(zScore: number): number {
    // Simplified p-value calculation using normal distribution approximation
    return 2 * (1 - this.normalCDF(Math.abs(zScore)));
  }

  /**
   * Normal cumulative distribution function approximation
   */
  static normalCDF(x: number): number {
    // Abramowitz and Stegun approximation
    const t = 1 / (1 + 0.2316419 * Math.abs(x));
    const d = 0.3989423 * Math.exp((-x * x) / 2);
    const p =
      d *
      t *
      (0.3193815 +
        t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));

    return x >= 0 ? 1 - p : p;
  }

  /**
   * Calculate confidence interval for proportion
   */
  static calculateConfidenceInterval(
    conversions: number,
    visitors: number,
    confidenceLevel: number = 0.95,
  ): { lower: number; upper: number } {
    const p = conversions / visitors;
    const z = this.getZValue(confidenceLevel);
    const standardError = Math.sqrt((p * (1 - p)) / visitors);
    const margin = z * standardError;

    return {
      lower: Math.max(0, p - margin),
      upper: Math.min(1, p + margin),
    };
  }

  /**
   * Get Z-value for confidence level
   */
  static getZValue(confidenceLevel: number): number {
    const zValues: Record<number, number> = {
      0.9: 1.645,
      0.95: 1.96,
      0.99: 2.576,
    };

    return zValues[confidenceLevel] || 1.96;
  }

  /**
   * Calculate required sample size
   */
  static calculateSampleSize(
    baselineConversionRate: number,
    minimumDetectableEffect: number,
    statisticalPower: number = 0.8,
    significanceLevel: number = 0.05,
  ): number {
    const zAlpha = this.getZValue(1 - significanceLevel);
    const zBeta = this.getZValue(statisticalPower);

    const p1 = baselineConversionRate;
    const p2 = p1 * (1 + minimumDetectableEffect);

    const pooledP = (p1 + p2) / 2;
    const numerator = Math.pow(
      zAlpha * Math.sqrt(2 * pooledP * (1 - pooledP)) +
        zBeta * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2)),
      2,
    );
    const denominator = Math.pow(p1 - p2, 2);

    return Math.ceil(numerator / denominator);
  }
}

/**
 * Hash-based Assignment Engine
 */
export class AssignmentEngine {
  /**
   * Hash function for consistent user assignment
   */
  static hash(input: string): number {
    let hash = 0;
    for (let i = 0; i < input.length; i++) {
      const char = input.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash);
  }

  /**
   * Assign user to variant based on consistent hashing
   */
  static assignVariant(
    userId: string,
    experimentId: string,
    variants: Experiment["variants"],
  ): string {
    const hashInput = `${userId}:${experimentId}`;
    const hashValue = this.hash(hashInput);
    const bucket = hashValue % 100; // 0-99

    let cumulativeAllocation = 0;

    for (const variant of variants) {
      cumulativeAllocation += variant.trafficAllocation;
      if (bucket < cumulativeAllocation) {
        return variant.id;
      }
    }

    // Fallback to control variant
    return variants.find((v) => v.isControl)?.id || variants[0].id;
  }

  /**
   * Check if user should be included in experiment
   */
  static shouldIncludeUser(
    userId: string,
    experimentId: string,
    trafficPercentage: number,
  ): boolean {
    const hashInput = `${userId}:${experimentId}:include`;
    const hashValue = this.hash(hashInput);
    const bucket = hashValue % 100;

    return bucket < trafficPercentage;
  }
}

/**
 * Feature Flag Manager
 */
export class FeatureFlagManager {
  private flags: Map<string, unknown> = new Map();
  private experiments: Map<string, Experiment> = new Map();
  private readonly assignments: Map<string, UserAssignment> = new Map();

  /**
   * Initialize the feature flag manager (call after construction)
   */
  async initialize(): Promise<void> {
    await this.loadFromCache();
  }

  /**
   * Load flags and experiments from cache
   */
  private async loadFromCache(): Promise<void> {
    try {
      const [flagsData, experimentsData] = await Promise.all([
        cache.get("feature_flags"),
        cache.get("experiments"),
      ]);

      if (flagsData) {
        this.flags = new Map(Object.entries(flagsData));
      }

      if (experimentsData) {
        this.experiments = new Map(Object.entries(experimentsData));
      }
    } catch (error) {
      logger.error("Failed to load feature flags from cache", error as Error);
    }
  }

  /**
   * Save to cache
   */
  private async saveToCache(): Promise<void> {
    try {
      await Promise.all([
        cache.set("feature_flags", Object.fromEntries(this.flags), 300), // 5 minutes
        cache.set("experiments", Object.fromEntries(this.experiments), 300),
      ]);
    } catch (error) {
      logger.error("Failed to save feature flags to cache", error as Error);
    }
  }

  /**
   * Set feature flag
   */
  setFlag(key: string, value: unknown): void {
    this.flags.set(key, value);
    this.saveToCache();
  }

  /**
   * Get feature flag value
   */
  getFlag(key: string, defaultValue: unknown = false): unknown {
    return this.flags.get(key) ?? defaultValue;
  }

  /**
   * Check if feature is enabled
   */
  isEnabled(key: string): boolean {
    return Boolean(this.getFlag(key, false));
  }

  /**
   * Add experiment
   */
  addExperiment(experiment: Experiment): void {
    this.experiments.set(experiment.id, experiment);
    this.saveToCache();

    logger.info("Experiment added", {
      experimentId: experiment.id,
      name: experiment.name,
      status: experiment.status,
    });
  }

  /**
   * Get experiment by ID
   */
  getExperiment(experimentId: string): Experiment | null {
    return this.experiments.get(experimentId) || null;
  }

  /**
   * Get active experiments for tenant
   */
  getActiveExperiments(tenantId: string): Experiment[] {
    return Array.from(this.experiments.values()).filter(
      (exp) =>
        exp.tenantId === tenantId && exp.status === ExperimentStatus.ACTIVE,
    );
  }

  /**
   * Assign user to experiment
   */
  assignUser(
    userId: string,
    experimentId: string,
    context: Record<string, unknown> = {},
    sessionId?: string,
  ): UserAssignment | null {
    const experiment = this.getExperiment(experimentId);

    if (!experiment || experiment.status !== ExperimentStatus.ACTIVE) {
      return null;
    }

    // Check if user should be included
    if (
      !AssignmentEngine.shouldIncludeUser(
        userId,
        experimentId,
        experiment.targetingRules.trafficPercentage,
      )
    ) {
      return null;
    }

    // Check targeting rules
    if (!this.matchesTargetingRules(context, experiment.targetingRules)) {
      return null;
    }

    // Check existing assignment
    const assignmentKey = `${userId}:${experimentId}`;
    let assignment = this.assignments.get(assignmentKey);

    if (!assignment) {
      // Create new assignment
      const variantId = AssignmentEngine.assignVariant(
        userId,
        experimentId,
        experiment.variants,
      );

      assignment = {
        userId,
        sessionId,
        experimentId,
        variantId,
        tenantId: experiment.tenantId,
        assignedAt: new Date(),
        context,
      };

      this.assignments.set(assignmentKey, assignment);

      logger.info("User assigned to experiment", {
        userId,
        experimentId,
        variantId,
        sessionId,
      });
    }

    return assignment;
  }

  /**
   * Get user's variant for experiment
   */
  getVariant(
    userId: string,
    experimentId: string,
    context: Record<string, unknown> = {},
  ): string | null {
    const assignment = this.assignUser(userId, experimentId, context);
    return assignment?.variantId || null;
  }

  /**
   * Get variant configuration
   */
  getVariantConfig(
    userId: string,
    experimentId: string,
    context: Record<string, unknown> = {},
  ): Record<string, unknown> {
    const assignment = this.assignUser(userId, experimentId, context);

    if (!assignment) {
      return {};
    }

    const experiment = this.getExperiment(experimentId);
    const variant = experiment?.variants.find(
      (v) => v.id === assignment.variantId,
    );

    return variant?.configuration || {};
  }

  /**
   * Check if user matches targeting rules
   */
  private matchesTargetingRules(
    context: Record<string, unknown>,
    rules: Experiment["targetingRules"],
  ): boolean {
    return (
      this.checkUserProperties(context, rules.userProperties) &&
      this.checkDeviceTypes(context, rules.deviceTypes) &&
      this.checkBrowsers(context, rules.browsers) &&
      this.checkGeolocation(context, rules.geolocation) &&
      this.checkCustomRules(context, rules.customRules)
    );
  }

  private checkUserProperties(
    context: Record<string, unknown>,
    userProperties?: Record<string, unknown>,
  ): boolean {
    if (!userProperties) return true;

    for (const [key, value] of Object.entries(userProperties)) {
      if (context[key] !== value) {
        return false;
      }
    }
    return true;
  }

  private checkDeviceTypes(
    context: Record<string, unknown>,
    deviceTypes?: string[],
  ): boolean {
    if (!deviceTypes || deviceTypes.length === 0) return true;

    return Boolean(
      context.deviceType && deviceTypes.includes(context.deviceType as string),
    );
  }

  private checkBrowsers(
    context: Record<string, unknown>,
    browsers?: string[],
  ): boolean {
    if (!browsers || browsers.length === 0) return true;

    return Boolean(
      context.browser && browsers.includes(context.browser as string),
    );
  }

  private checkGeolocation(
    context: Record<string, unknown>,
    geolocation?: string[],
  ): boolean {
    if (!geolocation || geolocation.length === 0) return true;

    return Boolean(
      context.country && geolocation.includes(context.country as string),
    );
  }

  private checkCustomRules(
    context: Record<string, unknown>,
    customRules: Array<{ property: string; operator: string; value: unknown }>,
  ): boolean {
    for (const rule of customRules) {
      if (!this.evaluateCustomRule(context, rule)) {
        return false;
      }
    }
    return true;
  }

  /**
   * Evaluate custom targeting rule
   */
  private evaluateCustomRule(
    context: Record<string, unknown>,
    rule: { property: string; operator: string; value: unknown },
  ): boolean {
    const contextValue = context[rule.property];

    switch (rule.operator) {
      case "equals":
        return contextValue === rule.value;
      case "not_equals":
        return contextValue !== rule.value;
      case "contains":
        return String(contextValue).includes(String(rule.value));
      case "not_contains":
        return !String(contextValue).includes(String(rule.value));
      case "greater_than":
        return Number(contextValue) > Number(rule.value);
      case "less_than":
        return Number(contextValue) < Number(rule.value);
      default:
        return true;
    }
  }
}

/**
 * Experiment Analytics Engine
 */
export class ExperimentAnalytics {
  private readonly events: Map<string, ExperimentEvent[]> = new Map();

  /**
   * Track experiment event
   */
  async trackEvent(
    event: Omit<ExperimentEvent, "id" | "timestamp">,
  ): Promise<void> {
    const fullEvent: ExperimentEvent = {
      ...event,
      id: `event_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`,
      timestamp: new Date(),
    };

    const key = `${event.experimentId}:${event.metricId}`;
    const eventList = this.events.get(key) || [];
    eventList.push(fullEvent);
    this.events.set(key, eventList);

    // Record performance metric
    await recordPerformanceMetric({
      metricType: "api_response_time",
      value: event.value,
      unit: "count",
      metadata: {
        experimentId: event.experimentId,
        variantId: event.variantId,
        metricId: event.metricId,
        eventName: event.eventName,
        operation: "ab_test_event",
      },
    });

    logger.debug("Experiment event tracked", {
      experimentId: event.experimentId,
      variantId: event.variantId,
      metricId: event.metricId,
      eventName: event.eventName,
      value: event.value,
    });
  }

  /**
   * Calculate experiment results
   */
  calculateResults(
    experimentId: string,
    metricId: string,
  ): StatisticalResult[] {
    const key = `${experimentId}:${metricId}`;
    const events = this.events.get(key) || [];

    if (events.length === 0) {
      return [];
    }

    // Group events by variant
    const variantGroups = events.reduce(
      (groups, event) => {
        if (!groups[event.variantId]) {
          groups[event.variantId] = [];
        }
        groups[event.variantId].push(event);
        return groups;
      },
      {} as Record<string, ExperimentEvent[]>,
    );

    const results: StatisticalResult[] = [];
    const variantIds = Object.keys(variantGroups);

    if (variantIds.length < 2) {
      return results;
    }

    // Find control variant (assume first variant is control for now)
    const controlVariantId = variantIds[0];
    const controlEvents = variantGroups[controlVariantId];
    const controlConversions = controlEvents.filter((e) => e.value > 0).length;
    const controlVisitors = new Set(controlEvents.map((e) => e.userId)).size;
    const controlRate = controlConversions / controlVisitors;

    for (const variantId of variantIds) {
      const variantEvents = variantGroups[variantId];
      const conversions = variantEvents.filter((e) => e.value > 0).length;
      const visitors = new Set(variantEvents.map((e) => e.userId)).size;
      const conversionRate = conversions / visitors;

      let pValue = 1;
      let isSignificant = false;
      let lift = 0;

      if (
        variantId !== controlVariantId &&
        controlVisitors > 0 &&
        visitors > 0
      ) {
        const zScore = StatisticalAnalysis.calculateZScore(
          conversions,
          visitors,
          controlConversions,
          controlVisitors,
        );
        pValue = StatisticalAnalysis.calculatePValue(zScore);
        isSignificant = pValue < 0.05;
        lift = ((conversionRate - controlRate) / controlRate) * 100;
      }

      const confidenceInterval =
        StatisticalAnalysis.calculateConfidenceInterval(conversions, visitors);

      const liftConfidenceInterval =
        variantId === controlVariantId
          ? { lower: 0, upper: 0 }
          : {
              lower:
                ((confidenceInterval.lower - controlRate) / controlRate) * 100,
              upper:
                ((confidenceInterval.upper - controlRate) / controlRate) * 100,
            };

      results.push({
        variantId,
        variantName: `Variant ${variantId}`,
        sampleSize: visitors,
        conversionRate,
        standardError: Math.sqrt(
          (conversionRate * (1 - conversionRate)) / visitors,
        ),
        confidenceInterval,
        pValue,
        isSignificant,
        lift,
        liftConfidenceInterval,
      });
    }

    return results;
  }

  /**
   * Get experiment summary
   */
  getExperimentSummary(experimentId: string): {
    totalEvents: number;
    uniqueUsers: number;
    variantBreakdown: Record<string, { events: number; users: number }>;
  } {
    const allEvents = Array.from(this.events.values())
      .flat()
      .filter((event) => event.experimentId === experimentId);

    const uniqueUsers = new Set(allEvents.map((e) => e.userId)).size;

    const variantBreakdown = allEvents.reduce(
      (breakdown, event) => {
        if (!breakdown[event.variantId]) {
          breakdown[event.variantId] = { events: 0, users: new Set() };
        }
        breakdown[event.variantId].events++;
        breakdown[event.variantId].users.add(event.userId);
        return breakdown;
      },
      {} as Record<string, { events: number; users: Set<string> }>,
    );

    // Convert sets to counts
    const finalBreakdown = Object.entries(variantBreakdown).reduce(
      (result, [variantId, data]) => {
        result[variantId] = {
          events: data.events,
          users: data.users.size,
        };
        return result;
      },
      {} as Record<string, { events: number; users: number }>,
    );

    return {
      totalEvents: allEvents.length,
      uniqueUsers,
      variantBreakdown: finalBreakdown,
    };
  }
}

/**
 * Main A/B Testing Manager
 */
export class ABTestingManager {
  private readonly featureFlags: FeatureFlagManager;
  private readonly analytics: ExperimentAnalytics;

  constructor() {
    this.featureFlags = new FeatureFlagManager();
    this.analytics = new ExperimentAnalytics();
  }

  /**
   * Create new experiment
   */
  createExperiment(
    experiment: Omit<Experiment, "id" | "createdAt" | "updatedAt">,
  ): Experiment {
    const fullExperiment: Experiment = {
      ...experiment,
      id: `exp_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.featureFlags.addExperiment(fullExperiment);

    logger.info("A/B test experiment created", {
      experimentId: fullExperiment.id,
      name: fullExperiment.name,
      variants: fullExperiment.variants.length,
    });

    return fullExperiment;
  }

  /**
   * Get user's variant
   */
  getVariant(
    userId: string,
    experimentId: string,
    context: Record<string, unknown> = {},
  ): string | null {
    return this.featureFlags.getVariant(userId, experimentId, context);
  }

  /**
   * Get variant configuration
   */
  getVariantConfig(
    userId: string,
    experimentId: string,
    context: Record<string, unknown> = {},
  ): Record<string, unknown> {
    return this.featureFlags.getVariantConfig(userId, experimentId, context);
  }

  /**
   * Track conversion event
   */
  async trackConversion(
    userId: string,
    experimentId: string,
    metricId: string,
    value: number = 1,
    properties: Record<string, unknown> = {},
    sessionId?: string,
  ): Promise<void> {
    const assignment = this.featureFlags.assignUser(
      userId,
      experimentId,
      {},
      sessionId,
    );

    if (!assignment) {
      return;
    }

    await this.analytics.trackEvent({
      experimentId,
      variantId: assignment.variantId,
      userId,
      sessionId,
      metricId,
      eventName: "conversion",
      value,
      properties,
      tenantId: assignment.tenantId,
    });
  }

  /**
   * Get experiment results
   */
  getResults(experimentId: string, metricId: string): StatisticalResult[] {
    return this.analytics.calculateResults(experimentId, metricId);
  }

  /**
   * Feature flag methods
   */
  setFeatureFlag(key: string, value: unknown): void {
    this.featureFlags.setFlag(key, value);
  }

  isFeatureEnabled(key: string): boolean {
    return this.featureFlags.isEnabled(key);
  }

  getFeatureFlag(key: string, defaultValue: unknown = false): unknown {
    return this.featureFlags.getFlag(key, defaultValue);
  }

  /**
   * Get active experiments
   */
  getActiveExperiments(tenantId: string): Experiment[] {
    return this.featureFlags.getActiveExperiments(tenantId);
  }

  /**
   * Get experiment summary
   */
  getExperimentSummary(experimentId: string) {
    return this.analytics.getExperimentSummary(experimentId);
  }
}

// Export singleton instance
let abTestingManager: ABTestingManager | null = null;

export const getABTestingManager = (): ABTestingManager => {
  if (!abTestingManager) {
    abTestingManager = new ABTestingManager();
  }
  return abTestingManager;
};

// Export utility functions
export const abTest = {
  createExperiment: (
    experiment: Omit<Experiment, "id" | "createdAt" | "updatedAt">,
  ) => getABTestingManager().createExperiment(experiment),
  getVariant: (
    userId: string,
    experimentId: string,
    context?: Record<string, unknown>,
  ) => getABTestingManager().getVariant(userId, experimentId, context),
  getVariantConfig: (
    userId: string,
    experimentId: string,
    context?: Record<string, unknown>,
  ) => getABTestingManager().getVariantConfig(userId, experimentId, context),
  trackConversion: (
    userId: string,
    experimentId: string,
    metricId: string,
    value?: number,
    properties?: Record<string, unknown>,
    sessionId?: string,
  ) =>
    getABTestingManager().trackConversion(
      userId,
      experimentId,
      metricId,
      value,
      properties,
      sessionId,
    ),
  getResults: (experimentId: string, metricId: string) =>
    getABTestingManager().getResults(experimentId, metricId),
  setFeatureFlag: (key: string, value: unknown) =>
    getABTestingManager().setFeatureFlag(key, value),
  isFeatureEnabled: (key: string) =>
    getABTestingManager().isFeatureEnabled(key),
  getFeatureFlag: (key: string, defaultValue?: unknown) =>
    getABTestingManager().getFeatureFlag(key, defaultValue),
};
