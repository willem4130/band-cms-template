/**
 * Section Conditional Visibility Rules
 * Advanced visibility logic for dynamic section display
 */

import { z } from "zod";

// Condition operator types
export const ConditionOperatorSchema = z.enum([
  "equals",
  "not_equals",
  "contains",
  "not_contains",
  "greater_than",
  "less_than",
  "greater_equal",
  "less_equal",
  "in",
  "not_in",
  "exists",
  "not_exists",
  "regex_match",
  "date_before",
  "date_after",
  "time_between",
]);

export type ConditionOperator = z.infer<typeof ConditionOperatorSchema>;

// Visibility condition schema
export const VisibilityConditionSchema = z.object({
  id: z.string(),
  field: z.string(), // Field to check (e.g., 'user.role', 'subscription.tier', 'date.current')
  operator: ConditionOperatorSchema,
  value: z.unknown(), // Value to compare against
  description: z.string().optional(),
});

export type VisibilityCondition = z.infer<typeof VisibilityConditionSchema>;

// Condition group (AND/OR logic)
export const ConditionGroupSchema: z.ZodType<{
  id: string;
  operator: "AND" | "OR";
  conditions: Array<VisibilityCondition | ConditionGroup>;
  description?: string;
}> = z.object({
  id: z.string(),
  operator: z.enum(["AND", "OR"]),
  conditions: z.array(
    z.union([VisibilityConditionSchema, z.lazy(() => ConditionGroupSchema)]),
  ),
  description: z.string().optional(),
});

export type ConditionGroup = z.infer<typeof ConditionGroupSchema>;

// Visibility rule schema
export const VisibilityRuleSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  isActive: z.boolean().default(true),
  priority: z.number().default(0), // Higher priority rules evaluated first
  defaultVisibility: z.boolean().default(true), // Show if no conditions match
  conditions: z.union([
    VisibilityConditionSchema,
    ConditionGroupSchema,
    z.array(z.union([VisibilityConditionSchema, ConditionGroupSchema])),
  ]),
  actions: z
    .object({
      show: z.boolean().default(true),
      addClass: z.string().optional(),
      removeClass: z.string().optional(),
      redirect: z.string().optional(),
      message: z.string().optional(),
    })
    .optional(),
  schedule: z
    .object({
      startDate: z.date().optional(),
      endDate: z.date().optional(),
      timezone: z.string().default("UTC"),
      recurring: z
        .object({
          type: z.enum(["daily", "weekly", "monthly"]),
          interval: z.number().default(1),
          daysOfWeek: z.array(z.number().min(0).max(6)).optional(), // 0=Sunday
          daysOfMonth: z.array(z.number().min(1).max(31)).optional(),
        })
        .optional(),
    })
    .optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export type VisibilityRule = z.infer<typeof VisibilityRuleSchema>;

// Context data for rule evaluation
export interface EvaluationContext {
  user?: {
    id: string;
    role: string;
    subscription?: string;
    preferences?: Record<string, unknown>;
    location?: {
      country: string;
      region: string;
      timezone: string;
    };
  };
  tenant?: {
    id: string;
    subscription: "BASIC" | "PRO" | "ENTERPRISE";
    features: string[];
    settings: Record<string, unknown>;
  };
  page?: {
    path: string;
    query: Record<string, string>;
    referrer?: string;
  };
  date?: {
    current: Date;
    timezone: string;
  };
  device?: {
    type: "mobile" | "tablet" | "desktop";
    browser: string;
    os: string;
  };
  custom?: Record<string, unknown>;
}

// Pre-built visibility rule templates
export const VISIBILITY_RULE_TEMPLATES = {
  // Subscription-based visibility
  proOnly: {
    id: "pro-only",
    name: "Pro Plan Only",
    description: "Show only to Pro and Enterprise subscribers",
    conditions: {
      id: "pro-condition",
      field: "tenant.subscription",
      operator: "in" as ConditionOperator,
      value: ["PRO", "ENTERPRISE"],
    },
  },

  // Role-based visibility
  adminOnly: {
    id: "admin-only",
    name: "Admin Only",
    description: "Show only to admin users",
    conditions: {
      id: "admin-condition",
      field: "user.role",
      operator: "in" as ConditionOperator,
      value: ["OWNER", "ADMIN"],
    },
  },

  // Device-based visibility
  mobileOnly: {
    id: "mobile-only",
    name: "Mobile Only",
    description: "Show only on mobile devices",
    conditions: {
      id: "mobile-condition",
      field: "device.type",
      operator: "equals" as ConditionOperator,
      value: "mobile",
    },
  },

  // Time-based visibility
  businessHours: {
    id: "business-hours",
    name: "Business Hours",
    description: "Show during business hours (9 AM - 5 PM)",
    conditions: {
      id: "business-hours-condition",
      field: "date.current",
      operator: "time_between" as ConditionOperator,
      value: { start: "09:00", end: "17:00" },
    },
  },

  // Feature flag visibility
  betaFeature: {
    id: "beta-feature",
    name: "Beta Feature",
    description: "Show to users with beta access",
    conditions: {
      id: "beta-condition",
      field: "tenant.features",
      operator: "contains" as ConditionOperator,
      value: "beta_access",
    },
  },

  // Geographic visibility
  specificCountry: {
    id: "country-specific",
    name: "Country Specific",
    description: "Show to users from specific countries",
    conditions: {
      id: "country-condition",
      field: "user.location.country",
      operator: "in" as ConditionOperator,
      value: ["US", "CA", "GB"],
    },
  },
};

/**
 * Visibility Rule Engine
 */
export class VisibilityRuleEngine {
  /**
   * Evaluate a single condition
   */
  static evaluateCondition(
    condition: VisibilityCondition,
    context: EvaluationContext,
  ): boolean {
    const fieldValue = this.getFieldValue(condition.field, context);

    switch (condition.operator) {
      case "equals":
        return fieldValue === condition.value;

      case "not_equals":
        return fieldValue !== condition.value;

      case "contains":
        if (Array.isArray(fieldValue)) {
          return fieldValue.includes(condition.value);
        }
        return String(fieldValue).includes(String(condition.value));

      case "not_contains":
        if (Array.isArray(fieldValue)) {
          return !fieldValue.includes(condition.value);
        }
        return !String(fieldValue).includes(String(condition.value));

      case "greater_than":
        return Number(fieldValue) > Number(condition.value);

      case "less_than":
        return Number(fieldValue) < Number(condition.value);

      case "greater_equal":
        return Number(fieldValue) >= Number(condition.value);

      case "less_equal":
        return Number(fieldValue) <= Number(condition.value);

      case "in":
        return (
          Array.isArray(condition.value) && condition.value.includes(fieldValue)
        );

      case "not_in":
        return (
          Array.isArray(condition.value) &&
          !condition.value.includes(fieldValue)
        );

      case "exists":
        return fieldValue !== undefined && fieldValue !== null;

      case "not_exists":
        return fieldValue === undefined || fieldValue === null;

      case "regex_match":
        try {
          const regex = new RegExp(String(condition.value));
          return regex.test(String(fieldValue));
        } catch {
          return false;
        }

      case "date_before": {
        const beforeDate = new Date(String(condition.value));
        const fieldDate =
          fieldValue instanceof Date
            ? fieldValue
            : new Date(String(fieldValue));
        return fieldDate < beforeDate;
      }

      case "date_after": {
        const afterDate = new Date(String(condition.value));
        const fieldDateAfter =
          fieldValue instanceof Date
            ? fieldValue
            : new Date(String(fieldValue));
        return fieldDateAfter > afterDate;
      }

      case "time_between": {
        const timeValue = condition.value as { start?: string; end?: string };
        if (!timeValue?.start || !timeValue?.end) return false;
        const currentTime =
          fieldValue instanceof Date
            ? fieldValue
            : new Date(String(fieldValue));
        const currentHourMin = `${currentTime.getHours().toString().padStart(2, "0")}:${currentTime.getMinutes().toString().padStart(2, "0")}`;
        return (
          currentHourMin >= timeValue.start && currentHourMin <= timeValue.end
        );
      }

      default:
        return false;
    }
  }

  /**
   * Evaluate a condition group (AND/OR logic)
   */
  static evaluateConditionGroup(
    group: ConditionGroup,
    context: EvaluationContext,
  ): boolean {
    if (group.conditions.length === 0) return true;

    const results = group.conditions.map((condition) => {
      if (
        "operator" in condition &&
        (condition.operator === "AND" || condition.operator === "OR")
      ) {
        // Nested group
        return this.evaluateConditionGroup(
          condition as ConditionGroup,
          context,
        );
      } else {
        // Single condition
        return this.evaluateCondition(
          condition as VisibilityCondition,
          context,
        );
      }
    });

    return group.operator === "AND"
      ? results.every((result) => result)
      : results.some((result) => result);
  }

  /**
   * Evaluate a complete visibility rule
   */
  static evaluateRule(
    rule: VisibilityRule,
    context: EvaluationContext,
  ): {
    visible: boolean;
    reason: string;
    actions?: VisibilityRule["actions"];
  } {
    // Check if rule is active
    if (!rule.isActive) {
      return {
        visible: rule.defaultVisibility,
        reason: "Rule is inactive",
      };
    }

    // Check schedule if present
    if (rule.schedule) {
      const scheduleValid = this.evaluateSchedule(rule.schedule, context);
      if (!scheduleValid) {
        return {
          visible: rule.defaultVisibility,
          reason: "Outside scheduled time",
        };
      }
    }

    // Evaluate conditions
    let conditionsMet = false;
    let reason = "Default visibility";

    if (Array.isArray(rule.conditions)) {
      // Array of conditions (implicit AND)
      conditionsMet = rule.conditions.every((condition) => {
        if (
          "operator" in condition &&
          (condition.operator === "AND" || condition.operator === "OR")
        ) {
          return this.evaluateConditionGroup(
            condition as ConditionGroup,
            context,
          );
        } else {
          return this.evaluateCondition(
            condition as VisibilityCondition,
            context,
          );
        }
      });
      reason = conditionsMet ? "All conditions met" : "Some conditions not met";
    } else if (
      "operator" in rule.conditions &&
      (rule.conditions.operator === "AND" || rule.conditions.operator === "OR")
    ) {
      // Single condition group
      conditionsMet = this.evaluateConditionGroup(
        rule.conditions as ConditionGroup,
        context,
      );
      reason = conditionsMet
        ? "Condition group satisfied"
        : "Condition group not satisfied";
    } else {
      // Single condition
      conditionsMet = this.evaluateCondition(
        rule.conditions as VisibilityCondition,
        context,
      );
      reason = conditionsMet ? "Condition met" : "Condition not met";
    }

    const visible = conditionsMet
      ? (rule.actions?.show ?? true)
      : rule.defaultVisibility;

    return {
      visible,
      reason,
      actions: conditionsMet ? rule.actions : undefined,
    };
  }

  /**
   * Evaluate multiple rules (returns first matching rule or default)
   */
  static evaluateRules(
    rules: VisibilityRule[],
    context: EvaluationContext,
  ): {
    visible: boolean;
    reason: string;
    matchedRule?: VisibilityRule;
    actions?: VisibilityRule["actions"];
  } {
    // Sort rules by priority (higher first)
    const sortedRules = [...rules].sort(
      (a, b) => (b.priority || 0) - (a.priority || 0),
    );

    for (const rule of sortedRules) {
      const result = this.evaluateRule(rule, context);
      if (result.visible !== rule.defaultVisibility) {
        // Rule had an effect
        return {
          ...result,
          matchedRule: rule,
        };
      }
    }

    // No rules matched, return default
    return {
      visible: true,
      reason: "No matching rules, showing by default",
    };
  }

  /**
   * Get field value from context using dot notation
   */
  private static getFieldValue(
    fieldPath: string,
    context: EvaluationContext,
  ): unknown {
    const parts = fieldPath.split(".");
    let value: unknown = context;

    for (const part of parts) {
      if (value && typeof value === "object" && part in value) {
        value = (value as Record<string, unknown>)[part];
      } else {
        return undefined;
      }
    }

    return value;
  }

  /**
   * Evaluate schedule conditions
   */
  private static evaluateSchedule(
    schedule: NonNullable<VisibilityRule["schedule"]>,
    context: EvaluationContext,
  ): boolean {
    const now = context.date?.current || new Date();

    // Check date range
    if (schedule.startDate && now < schedule.startDate) {
      return false;
    }
    if (schedule.endDate && now > schedule.endDate) {
      return false;
    }

    // Check recurring schedule
    if (schedule.recurring) {
      const {
        type,
        interval = 1,
        daysOfWeek,
        daysOfMonth,
      } = schedule.recurring;

      switch (type) {
        case "weekly":
          if (daysOfWeek && !daysOfWeek.includes(now.getDay())) {
            return false;
          }
          break;

        case "monthly":
          if (daysOfMonth && !daysOfMonth.includes(now.getDate())) {
            return false;
          }
          break;

        case "daily":
          // Always valid for daily recurring
          break;
      }
    }

    return true;
  }

  /**
   * Create a rule from template
   */
  static createRuleFromTemplate(
    templateKey: keyof typeof VISIBILITY_RULE_TEMPLATES,
    customizations: Partial<VisibilityRule> = {},
  ): VisibilityRule {
    const template = VISIBILITY_RULE_TEMPLATES[templateKey];

    return {
      ...template,
      ...customizations,
      conditions: customizations.conditions || template.conditions,
      isActive: customizations.isActive ?? true,
      priority: customizations.priority ?? 0,
      defaultVisibility: customizations.defaultVisibility ?? true,
    } as VisibilityRule;
  }

  /**
   * Validate a visibility rule
   */
  static validateRule(rule: unknown): {
    valid: boolean;
    errors: string[];
  } {
    try {
      VisibilityRuleSchema.parse(rule);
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

// Utility functions for common visibility scenarios
export const visibilityUtils = {
  /**
   * Create subscription-based rule
   */
  createSubscriptionRule: (
    requiredPlans: string[],
    name?: string,
  ): VisibilityRule => {
    return VisibilityRuleEngine.createRuleFromTemplate("proOnly", {
      name: name || `${requiredPlans.join("/")} Only`,
      conditions: {
        id: "subscription-check",
        field: "tenant.subscription",
        operator: "in",
        value: requiredPlans,
      },
    });
  },

  /**
   * Create role-based rule
   */
  createRoleRule: (allowedRoles: string[], name?: string): VisibilityRule => {
    return VisibilityRuleEngine.createRuleFromTemplate("adminOnly", {
      name: name || `${allowedRoles.join("/")} Only`,
      conditions: {
        id: "role-check",
        field: "user.role",
        operator: "in",
        value: allowedRoles,
      },
    });
  },

  /**
   * Create date range rule
   */
  createDateRangeRule: (
    startDate: Date,
    endDate: Date,
    name?: string,
  ): VisibilityRule => {
    return {
      id: `date-range-${Date.now()}`,
      name: name || "Date Range Rule",
      isActive: true,
      priority: 0,
      defaultVisibility: false,
      conditions: {
        id: "date-range-condition",
        operator: "AND",
        conditions: [
          {
            id: "start-date",
            field: "date.current",
            operator: "date_after",
            value: startDate.toISOString(),
          },
          {
            id: "end-date",
            field: "date.current",
            operator: "date_before",
            value: endDate.toISOString(),
          },
        ],
      },
    };
  },

  /**
   * Create feature flag rule
   */
  createFeatureFlagRule: (flagName: string, name?: string): VisibilityRule => {
    return {
      id: `feature-flag-${flagName}`,
      name: name || `Feature: ${flagName}`,
      isActive: true,
      priority: 0,
      defaultVisibility: false,
      conditions: {
        id: "feature-flag-condition",
        field: "tenant.features",
        operator: "contains",
        value: flagName,
      },
    };
  },
};
