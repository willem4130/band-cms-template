/**
 * Real-time Collaboration System
 * Multi-user editing with conflict resolution and live updates
 */

import { z } from "zod";
import { EventEmitter } from "events";
import { logger } from "@/lib/monitoring/logger";
import { recordPerformanceMetric } from "@/lib/monitoring/performance-monitor";

// User presence schema
export const UserPresenceSchema = z.object({
  userId: z.string(),
  tenantId: z.string(),
  sessionId: z.string(),
  name: z.string(),
  email: z.string(),
  avatar: z.string().optional(),
  status: z.enum(["online", "away", "busy", "offline"]).default("online"),
  currentPage: z.string().optional(),
  currentSection: z.string().optional(),
  cursor: z
    .object({
      x: z.number(),
      y: z.number(),
      element: z.string().optional(),
    })
    .optional(),
  lastActivity: z.date(),
  permissions: z.array(z.string()).default([]),
});

export type UserPresence = z.infer<typeof UserPresenceSchema>;

// Collaboration event schema
export const CollaborationEventSchema = z.object({
  id: z.string(),
  type: z.enum([
    "user_joined",
    "user_left",
    "user_typing",
    "user_stopped_typing",
    "cursor_moved",
    "selection_changed",
    "content_changed",
    "lock_acquired",
    "lock_released",
    "comment_added",
    "comment_updated",
    "comment_deleted",
    "page_viewed",
    "section_edited",
  ]),
  userId: z.string(),
  tenantId: z.string(),
  sessionId: z.string(),
  timestamp: z.date(),
  data: z.record(z.string(), z.unknown()),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export type CollaborationEvent = z.infer<typeof CollaborationEventSchema>;

// Content lock schema
export const ContentLockSchema = z.object({
  id: z.string(),
  resourceType: z.enum(["page", "section", "component", "media"]),
  resourceId: z.string(),
  tenantId: z.string(),
  userId: z.string(),
  sessionId: z.string(),
  lockType: z.enum(["read", "write", "exclusive"]).default("write"),
  acquiredAt: z.date(),
  expiresAt: z.date(),
  autoRelease: z.boolean().default(true),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export type ContentLock = z.infer<typeof ContentLockSchema>;

// Operation schema for operational transformation
export const OperationSchema = z.object({
  id: z.string(),
  type: z.enum(["insert", "delete", "retain", "format", "move"]),
  position: z.number(),
  length: z.number().optional(),
  content: z.string().optional(),
  attributes: z.record(z.string(), z.unknown()).optional(),
  timestamp: z.date(),
  userId: z.string(),
  sessionId: z.string(),
});

export type Operation = z.infer<typeof OperationSchema>;

// Comment schema
export const CommentSchema = z.object({
  id: z.string(),
  resourceType: z.enum(["page", "section", "component"]),
  resourceId: z.string(),
  tenantId: z.string(),
  userId: z.string(),
  userName: z.string(),
  userAvatar: z.string().optional(),
  content: z.string(),
  position: z
    .object({
      x: z.number(),
      y: z.number(),
      element: z.string().optional(),
    })
    .optional(),
  thread: z
    .array(
      z.object({
        id: z.string(),
        userId: z.string(),
        userName: z.string(),
        content: z.string(),
        timestamp: z.date(),
      }),
    )
    .default([]),
  status: z.enum(["open", "resolved", "archived"]).default("open"),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
  createdAt: z.date(),
  updatedAt: z.date(),
  resolvedAt: z.date().optional(),
  resolvedBy: z.string().optional(),
});

export type Comment = z.infer<typeof CommentSchema>;

/**
 * Operational Transformation Engine
 */
export class OperationalTransform {
  /**
   * Transform operation against another operation
   */
  static transform(op1: Operation, op2: Operation): Operation {
    // Simplified operational transformation
    // In a real implementation, this would be much more complex

    if (op1.type === "insert" && op2.type === "insert") {
      return this.transformInsertInsert(op1, op2);
    }

    if (op1.type === "delete" && op2.type === "insert") {
      return this.transformDeleteInsert(op1, op2);
    }

    if (op1.type === "insert" && op2.type === "delete") {
      return this.transformInsertDelete(op1, op2);
    }

    if (op1.type === "delete" && op2.type === "delete") {
      return this.transformDeleteDelete(op1, op2);
    }

    return op2;
  }

  private static transformInsertInsert(
    op1: Operation,
    op2: Operation,
  ): Operation {
    // Both inserts: if op1 position is before or at op2, shift op2 right
    if (op1.position <= op2.position) {
      return {
        ...op2,
        position: op2.position + (op1.content?.length || 0),
      };
    }
    return op2;
  }

  private static transformDeleteInsert(
    op1: Operation,
    op2: Operation,
  ): Operation {
    if (op1.position < op2.position) {
      return {
        ...op2,
        position: Math.max(op1.position, op2.position - (op1.length || 0)),
      };
    }
    return op2;
  }

  private static transformInsertDelete(
    op1: Operation,
    op2: Operation,
  ): Operation {
    // Insert before delete: adjust delete position and potentially length
    const insertLength = op1.content?.length || 0;

    if (op1.position < op2.position) {
      // Insert is completely before delete
      return {
        ...op2,
        position: op2.position + insertLength,
      };
    } else if (op1.position < op2.position + (op2.length || 0)) {
      // Insert is within delete range - extend delete length
      return {
        ...op2,
        length: (op2.length || 0) + insertLength,
      };
    }

    return op2;
  }

  private static transformDeleteDelete(
    op1: Operation,
    op2: Operation,
  ): Operation {
    if (op1.position < op2.position) {
      return {
        ...op2,
        position: Math.max(op1.position, op2.position - (op1.length || 0)),
        length: op2.length,
      };
    }
    return op2;
  }

  /**
   * Apply operation to content
   */
  static apply(content: string, operation: Operation): string {
    switch (operation.type) {
      case "insert":
        return (
          content.slice(0, operation.position) +
          (operation.content || "") +
          content.slice(operation.position)
        );

      case "delete":
        return (
          content.slice(0, operation.position) +
          content.slice(operation.position + (operation.length || 0))
        );

      case "retain":
        return content;

      default:
        return content;
    }
  }

  /**
   * Compose multiple operations
   */
  static compose(ops: Operation[]): Operation[] {
    // Simplified composition - in reality this would be more complex
    return ops.reduce((composed, op) => {
      // Merge consecutive operations of the same type
      const last = composed[composed.length - 1];

      if (last && last.type === op.type && last.userId === op.userId) {
        if (
          op.type === "insert" &&
          last.position + (last.content?.length || 0) === op.position
        ) {
          last.content = (last.content || "") + (op.content || "");
          last.timestamp = op.timestamp;
          return composed;
        }

        if (op.type === "delete" && last.position === op.position) {
          last.length = (last.length || 0) + (op.length || 0);
          last.timestamp = op.timestamp;
          return composed;
        }
      }

      return [...composed, op];
    }, [] as Operation[]);
  }
}

/**
 * Presence Manager
 */
export class PresenceManager extends EventEmitter {
  private readonly users: Map<string, UserPresence> = new Map();
  private readonly cleanupInterval: NodeJS.Timeout;
  private readonly heartbeatInterval: number = 30000; // 30 seconds

  constructor() {
    super();

    // Clean up inactive users
    this.cleanupInterval = setInterval(() => {
      this.cleanupInactiveUsers();
    }, this.heartbeatInterval);
  }

  /**
   * Add or update user presence
   */
  updatePresence(
    presence: Partial<UserPresence> & { userId: string; sessionId: string },
  ): void {
    const existing = this.users.get(presence.sessionId);

    const updated: UserPresence = {
      ...existing,
      ...presence,
      lastActivity: new Date(),
    } as UserPresence;

    this.users.set(presence.sessionId, updated);

    this.emit("presence_updated", updated);

    if (!existing) {
      this.emit("user_joined", updated);
      logger.info("User joined collaboration session", {
        userId: updated.userId,
        sessionId: updated.sessionId,
        tenantId: updated.tenantId,
      });
    }
  }

  /**
   * Remove user presence
   */
  removePresence(sessionId: string): void {
    const user = this.users.get(sessionId);

    if (user) {
      this.users.delete(sessionId);
      this.emit("user_left", user);

      logger.info("User left collaboration session", {
        userId: user.userId,
        sessionId: user.sessionId,
        tenantId: user.tenantId,
      });
    }
  }

  /**
   * Get all users for a tenant
   */
  getUsers(tenantId: string): UserPresence[] {
    return Array.from(this.users.values())
      .filter((user) => user.tenantId === tenantId)
      .sort((a, b) => b.lastActivity.getTime() - a.lastActivity.getTime());
  }

  /**
   * Get users viewing a specific page
   */
  getUsersOnPage(tenantId: string, pageId: string): UserPresence[] {
    return this.getUsers(tenantId).filter(
      (user) => user.currentPage === pageId,
    );
  }

  /**
   * Get users editing a specific section
   */
  getUsersEditingSection(tenantId: string, sectionId: string): UserPresence[] {
    return this.getUsers(tenantId).filter(
      (user) => user.currentSection === sectionId,
    );
  }

  /**
   * Update user cursor position
   */
  updateCursor(sessionId: string, cursor: UserPresence["cursor"]): void {
    const user = this.users.get(sessionId);

    if (user) {
      user.cursor = cursor;
      user.lastActivity = new Date();

      this.emit("cursor_moved", { user, cursor });
    }
  }

  /**
   * Clean up inactive users
   */
  private cleanupInactiveUsers(): void {
    const now = new Date();
    const timeout = 5 * 60 * 1000; // 5 minutes

    for (const [sessionId, user] of this.users.entries()) {
      if (now.getTime() - user.lastActivity.getTime() > timeout) {
        this.removePresence(sessionId);
      }
    }
  }

  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
    this.users.clear();
    this.removeAllListeners();
  }
}

/**
 * Lock Manager
 */
export class LockManager {
  private readonly locks: Map<string, ContentLock> = new Map();
  private readonly cleanupInterval: NodeJS.Timeout;

  constructor() {
    // Clean up expired locks
    this.cleanupInterval = setInterval(() => {
      this.cleanupExpiredLocks();
    }, 30000); // Every 30 seconds
  }

  /**
   * Acquire a lock on a resource
   */
  async acquireLock(
    resourceType: ContentLock["resourceType"],
    resourceId: string,
    userId: string,
    sessionId: string,
    tenantId: string,
    lockType: ContentLock["lockType"] = "write",
    durationMs: number = 300000, // 5 minutes default
  ): Promise<ContentLock | null> {
    const lockKey = `${tenantId}:${resourceType}:${resourceId}`;
    const existing = this.locks.get(lockKey);

    // Check if resource is already locked by someone else
    if (
      existing &&
      existing.userId !== userId &&
      !this.isLockExpired(existing)
    ) {
      return null;
    }

    const lock: ContentLock = {
      id: `lock_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`,
      resourceType,
      resourceId,
      tenantId,
      userId,
      sessionId,
      lockType,
      acquiredAt: new Date(),
      expiresAt: new Date(Date.now() + durationMs),
      autoRelease: true,
    };

    this.locks.set(lockKey, lock);

    logger.info("Lock acquired", {
      lockId: lock.id,
      resourceType,
      resourceId,
      userId,
      lockType,
      expiresAt: lock.expiresAt,
    });

    return lock;
  }

  /**
   * Release a lock
   */
  releaseLock(
    resourceType: ContentLock["resourceType"],
    resourceId: string,
    userId: string,
    tenantId: string,
  ): boolean {
    const lockKey = `${tenantId}:${resourceType}:${resourceId}`;
    const lock = this.locks.get(lockKey);

    if (lock && lock.userId === userId) {
      this.locks.delete(lockKey);

      logger.info("Lock released", {
        lockId: lock.id,
        resourceType,
        resourceId,
        userId,
      });

      return true;
    }

    return false;
  }

  /**
   * Check if resource is locked
   */
  isLocked(
    resourceType: ContentLock["resourceType"],
    resourceId: string,
    tenantId: string,
    userId?: string,
  ): boolean {
    const lockKey = `${tenantId}:${resourceType}:${resourceId}`;
    const lock = this.locks.get(lockKey);

    if (!lock || this.isLockExpired(lock)) {
      return false;
    }

    // If user is specified, check if they own the lock
    if (userId) {
      return lock.userId !== userId;
    }

    return true;
  }

  /**
   * Get lock information
   */
  getLock(
    resourceType: ContentLock["resourceType"],
    resourceId: string,
    tenantId: string,
  ): ContentLock | null {
    const lockKey = `${tenantId}:${resourceType}:${resourceId}`;
    const lock = this.locks.get(lockKey);

    if (lock && !this.isLockExpired(lock)) {
      return lock;
    }

    return null;
  }

  /**
   * Get all locks for a user
   */
  getUserLocks(userId: string, tenantId: string): ContentLock[] {
    return Array.from(this.locks.values()).filter(
      (lock) =>
        lock.userId === userId &&
        lock.tenantId === tenantId &&
        !this.isLockExpired(lock),
    );
  }

  /**
   * Extend lock duration
   */
  extendLock(
    resourceType: ContentLock["resourceType"],
    resourceId: string,
    userId: string,
    tenantId: string,
    additionalMs: number,
  ): boolean {
    const lockKey = `${tenantId}:${resourceType}:${resourceId}`;
    const lock = this.locks.get(lockKey);

    if (lock && lock.userId === userId && !this.isLockExpired(lock)) {
      lock.expiresAt = new Date(lock.expiresAt.getTime() + additionalMs);
      return true;
    }

    return false;
  }

  /**
   * Check if lock is expired
   */
  private isLockExpired(lock: ContentLock): boolean {
    return new Date() > lock.expiresAt;
  }

  /**
   * Clean up expired locks
   */
  private cleanupExpiredLocks(): void {
    let cleanedCount = 0;

    for (const [key, lock] of this.locks.entries()) {
      if (this.isLockExpired(lock)) {
        this.locks.delete(key);
        cleanedCount++;

        logger.debug("Expired lock cleaned up", {
          lockId: lock.id,
          resourceType: lock.resourceType,
          resourceId: lock.resourceId,
          userId: lock.userId,
        });
      }
    }

    if (cleanedCount > 0) {
      logger.info(`Cleaned up ${cleanedCount} expired locks`);
    }
  }

  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
    this.locks.clear();
  }
}

/**
 * Comment Manager
 */
export class CommentManager extends EventEmitter {
  private readonly comments: Map<string, Comment> = new Map();

  /**
   * Add a comment
   */
  addComment(
    comment: Omit<Comment, "id" | "createdAt" | "updatedAt">,
  ): Comment {
    const newComment: Comment = {
      ...comment,
      id: `comment_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.comments.set(newComment.id, newComment);
    this.emit("comment_added", newComment);

    logger.info("Comment added", {
      commentId: newComment.id,
      resourceType: newComment.resourceType,
      resourceId: newComment.resourceId,
      userId: newComment.userId,
    });

    return newComment;
  }

  /**
   * Update a comment
   */
  updateComment(commentId: string, updates: Partial<Comment>): Comment | null {
    const comment = this.comments.get(commentId);

    if (!comment) {
      return null;
    }

    const updated = {
      ...comment,
      ...updates,
      updatedAt: new Date(),
    };

    this.comments.set(commentId, updated);
    this.emit("comment_updated", updated);

    return updated;
  }

  /**
   * Delete a comment
   */
  deleteComment(commentId: string): boolean {
    const comment = this.comments.get(commentId);

    if (comment) {
      this.comments.delete(commentId);
      this.emit("comment_deleted", comment);
      return true;
    }

    return false;
  }

  /**
   * Get comments for a resource
   */
  getComments(
    resourceType: Comment["resourceType"],
    resourceId: string,
    tenantId: string,
  ): Comment[] {
    return Array.from(this.comments.values())
      .filter(
        (comment) =>
          comment.resourceType === resourceType &&
          comment.resourceId === resourceId &&
          comment.tenantId === tenantId,
      )
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  /**
   * Add reply to comment thread
   */
  addReply(
    commentId: string,
    userId: string,
    userName: string,
    content: string,
  ): Comment | null {
    const comment = this.comments.get(commentId);

    if (!comment) {
      return null;
    }

    const reply = {
      id: `reply_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`,
      userId,
      userName,
      content,
      timestamp: new Date(),
    };

    comment.thread.push(reply);
    comment.updatedAt = new Date();

    this.emit("comment_updated", comment);
    return comment;
  }

  /**
   * Resolve a comment
   */
  resolveComment(commentId: string, resolvedBy: string): Comment | null {
    const comment = this.comments.get(commentId);

    if (!comment) {
      return null;
    }

    comment.status = "resolved";
    comment.resolvedAt = new Date();
    comment.resolvedBy = resolvedBy;
    comment.updatedAt = new Date();

    this.emit("comment_resolved", comment);
    return comment;
  }
}

/**
 * Main Collaboration Manager
 */
export class CollaborationManager extends EventEmitter {
  private readonly presenceManager: PresenceManager;
  private readonly lockManager: LockManager;
  private readonly commentManager: CommentManager;
  private readonly operations: Map<string, Operation[]> = new Map();

  constructor() {
    super();

    this.presenceManager = new PresenceManager();
    this.lockManager = new LockManager();
    this.commentManager = new CommentManager();

    // Forward events
    this.presenceManager.on("user_joined", (user) =>
      this.emit("user_joined", user),
    );
    this.presenceManager.on("user_left", (user) =>
      this.emit("user_left", user),
    );
    this.presenceManager.on("cursor_moved", (data) =>
      this.emit("cursor_moved", data),
    );

    this.commentManager.on("comment_added", (comment) =>
      this.emit("comment_added", comment),
    );
    this.commentManager.on("comment_updated", (comment) =>
      this.emit("comment_updated", comment),
    );
    this.commentManager.on("comment_deleted", (comment) =>
      this.emit("comment_deleted", comment),
    );
  }

  /**
   * User joins collaboration
   */
  userJoin(
    presence: Partial<UserPresence> & { userId: string; sessionId: string },
  ): void {
    this.presenceManager.updatePresence(presence);
  }

  /**
   * User leaves collaboration
   */
  userLeave(sessionId: string): void {
    // Release all locks for this session
    const user = this.presenceManager
      .getUsers("")
      .find((u) => u.sessionId === sessionId);
    if (user) {
      const userLocks = this.lockManager.getUserLocks(
        user.userId,
        user.tenantId,
      );
      for (const lock of userLocks) {
        this.lockManager.releaseLock(
          lock.resourceType,
          lock.resourceId,
          user.userId,
          user.tenantId,
        );
      }
    }

    this.presenceManager.removePresence(sessionId);
  }

  /**
   * Apply operation with operational transformation
   */
  async applyOperation(
    operation: Operation,
    resourceId: string,
  ): Promise<void> {
    const startTime = Date.now();

    try {
      const key = `${operation.userId}:${resourceId}`;
      const existingOps = this.operations.get(key) || [];

      // Transform against existing operations
      let transformedOp = operation;
      for (const existingOp of existingOps) {
        transformedOp = OperationalTransform.transform(
          existingOp,
          transformedOp,
        );
      }

      // Store the operation
      existingOps.push(transformedOp);
      this.operations.set(key, existingOps);

      // Emit the transformed operation
      this.emit("operation_applied", {
        original: operation,
        transformed: transformedOp,
        resourceId,
      });

      // Clean up old operations (keep last 100)
      if (existingOps.length > 100) {
        existingOps.splice(0, existingOps.length - 100);
      }
    } finally {
      const duration = Date.now() - startTime;
      recordPerformanceMetric({
        metricType: "api_response_time",
        value: duration,
        unit: "ms",
        metadata: {
          operationType: operation.type,
          resourceId,
          operation: "collaboration_operation",
        },
      });
    }
  }

  /**
   * Get collaboration statistics
   */
  getStats(): {
    totalUsers: number;
    totalLocks: number;
    totalComments: number;
    totalOperations: number;
  } {
    return {
      totalUsers: this.presenceManager.getUsers("").length,
      totalLocks: this.lockManager.getUserLocks("", "").length,
      totalComments: this.commentManager.getComments("page", "", "").length,
      totalOperations: Array.from(this.operations.values()).reduce(
        (sum, ops) => sum + ops.length,
        0,
      ),
    };
  }

  // Expose sub-managers
  get presence(): PresenceManager {
    return this.presenceManager;
  }

  get locks(): LockManager {
    return this.lockManager;
  }

  get comments(): CommentManager {
    return this.commentManager;
  }

  /**
   * Cleanup and shutdown
   */
  destroy(): void {
    this.presenceManager.destroy();
    this.lockManager.destroy();
    this.operations.clear();
    this.removeAllListeners();
  }
}

// Export singleton instance
let collaborationManager: CollaborationManager | null = null;

export const getCollaborationManager = (): CollaborationManager => {
  if (!collaborationManager) {
    collaborationManager = new CollaborationManager();
  }
  return collaborationManager;
};

// Export utility functions
export const collaboration = {
  userJoin: (
    presence: Partial<UserPresence> & { userId: string; sessionId: string },
  ) => getCollaborationManager().userJoin(presence),
  userLeave: (sessionId: string) =>
    getCollaborationManager().userLeave(sessionId),
  getUsers: (tenantId: string) =>
    getCollaborationManager().presence.getUsers(tenantId),
  acquireLock: (
    resourceType: ContentLock["resourceType"],
    resourceId: string,
    userId: string,
    sessionId: string,
    tenantId: string,
  ) =>
    getCollaborationManager().locks.acquireLock(
      resourceType,
      resourceId,
      userId,
      sessionId,
      tenantId,
    ),
  releaseLock: (
    resourceType: ContentLock["resourceType"],
    resourceId: string,
    userId: string,
    tenantId: string,
  ) =>
    getCollaborationManager().locks.releaseLock(
      resourceType,
      resourceId,
      userId,
      tenantId,
    ),
  addComment: (comment: Omit<Comment, "id" | "createdAt" | "updatedAt">) =>
    getCollaborationManager().comments.addComment(comment),
  getComments: (
    resourceType: Comment["resourceType"],
    resourceId: string,
    tenantId: string,
  ) =>
    getCollaborationManager().comments.getComments(
      resourceType,
      resourceId,
      tenantId,
    ),
};
