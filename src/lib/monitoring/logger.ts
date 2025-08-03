/**
 * Production Logging System
 * Structured logging with multiple transports and log levels
 */

import { z } from "zod";
import fs from "fs/promises";
import path from "path";
import { config } from "@/lib/config/environment";

// Log level enum
export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  FATAL = 4,
}

// Log entry schema
export const LogEntrySchema = z.object({
  timestamp: z.date(),
  level: z.number().min(0).max(4),
  message: z.string(),
  service: z.string().default("band-cms"),
  component: z.string().optional(),
  tenantId: z.string().optional(),
  userId: z.string().optional(),
  requestId: z.string().optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
  error: z
    .object({
      name: z.string(),
      message: z.string(),
      stack: z.string().optional(),
      code: z.string().optional(),
    })
    .optional(),
  performance: z
    .object({
      duration: z.number(),
      memory: z.number().optional(),
      cpu: z.number().optional(),
    })
    .optional(),
});

export type LogEntry = z.infer<typeof LogEntrySchema>;

// Log format type alias
type LogFormat = "json" | "text" | "structured";

// Console method type alias
type ConsoleMethod = "debug" | "info" | "warn" | "error";

// Express/Next.js types
type RequestType = {
  method: string;
  url: string;
  headers: Record<string, string | string[] | undefined>;
  ip?: string;
  connection: { remoteAddress?: string };
  query?: Record<string, unknown>;
};

type ResponseType = {
  statusCode: number;
  send: (data: unknown) => ResponseType;
};

type NextFunctionType = () => void;

// Logger configuration
export interface LoggerConfig {
  level: LogLevel;
  service: string;
  transports: LogTransport[];
  enableStackTrace: boolean;
  enablePerformanceLogging: boolean;
  maxLogFileSize: number;
  maxLogFiles: number;
  logDirectory: string;
}

// Log transport interface
export interface LogTransport {
  name: string;
  level: LogLevel;
  format: LogFormat;
  write(entry: LogEntry): Promise<void>;
}

// Default configuration
export const DEFAULT_LOGGER_CONFIG: LoggerConfig = {
  level: config.app.isDevelopment ? LogLevel.DEBUG : LogLevel.INFO,
  service: "band-cms",
  transports: [],
  enableStackTrace: true,
  enablePerformanceLogging: true,
  maxLogFileSize: 10 * 1024 * 1024, // 10MB
  maxLogFiles: 10,
  logDirectory: "./logs",
};

/**
 * Console Transport
 */
export class ConsoleTransport implements LogTransport {
  name = "console";
  level: LogLevel;
  format: LogFormat;

  constructor(level: LogLevel = LogLevel.INFO, format: LogFormat = "text") {
    this.level = level;
    this.format = format;
  }

  async write(entry: LogEntry): Promise<void> {
    if (entry.level < this.level) return;

    const formatted = this.formatEntry(entry);
    const logMethod = this.getConsoleMethod(entry.level);

    console[logMethod](formatted);
  }

  private formatEntry(entry: LogEntry): string {
    const timestamp = entry.timestamp.toISOString();
    const level = LogLevel[entry.level].padEnd(5);
    const service = `[${entry.service}]`;
    const component = entry.component ? `[${entry.component}]` : "";

    if (this.format === "json") {
      return JSON.stringify(entry);
    }

    if (this.format === "structured") {
      const parts = [
        timestamp,
        level,
        service,
        component,
        entry.message,
      ].filter(Boolean);
      let output = parts.join(" ");

      if (entry.metadata && Object.keys(entry.metadata).length > 0) {
        output += ` ${JSON.stringify(entry.metadata)}`;
      }

      if (entry.error) {
        output += `\nError: ${entry.error.name}: ${entry.error.message}`;
        if (entry.error.stack) {
          output += `\n${entry.error.stack}`;
        }
      }

      return output;
    }

    // Simple text format
    return `${timestamp} ${level} ${service}${component} ${entry.message}`;
  }

  private getConsoleMethod(level: LogLevel): ConsoleMethod {
    switch (level) {
      case LogLevel.DEBUG:
        return "debug";
      case LogLevel.INFO:
        return "info";
      case LogLevel.WARN:
        return "warn";
      case LogLevel.ERROR:
      case LogLevel.FATAL:
        return "error";
      default:
        return "info";
    }
  }
}

/**
 * File Transport
 */
export class FileTransport implements LogTransport {
  name = "file";
  level: LogLevel;
  format: LogFormat;
  private readonly filename: string;
  private readonly directory: string;
  private readonly maxFileSize: number;
  private readonly maxFiles: number;

  constructor(
    filename: string,
    directory: string = "./logs",
    level: LogLevel = LogLevel.INFO,
    format: LogFormat = "json",
    maxFileSize: number = 10 * 1024 * 1024,
    maxFiles: number = 10,
  ) {
    this.filename = filename;
    this.directory = directory;
    this.level = level;
    this.format = format;
    this.maxFileSize = maxFileSize;
    this.maxFiles = maxFiles;
  }

  async write(entry: LogEntry): Promise<void> {
    if (entry.level < this.level) return;

    try {
      // Ensure log directory exists
      await fs.mkdir(this.directory, { recursive: true });

      const logPath = path.join(this.directory, this.filename);
      const formatted = this.formatEntry(entry);

      // Check file size and rotate if necessary
      await this.rotateIfNeeded(logPath);

      // Append to log file
      await fs.appendFile(logPath, formatted + "\n");
    } catch (error) {
      // Don't let logging errors break the application
      console.error("Failed to write to log file:", error);
    }
  }

  private formatEntry(entry: LogEntry): string {
    if (this.format === "json") {
      return JSON.stringify(entry);
    }

    const timestamp = entry.timestamp.toISOString();
    const level = LogLevel[entry.level];

    if (this.format === "structured") {
      const base = `${timestamp} [${level}] [${entry.service}] ${entry.message}`;
      const extras = [];

      if (entry.component) extras.push(`component=${entry.component}`);
      if (entry.tenantId) extras.push(`tenant=${entry.tenantId}`);
      if (entry.userId) extras.push(`user=${entry.userId}`);
      if (entry.requestId) extras.push(`request=${entry.requestId}`);

      return extras.length > 0 ? `${base} | ${extras.join(" ")}` : base;
    }

    return `${timestamp} [${level}] ${entry.message}`;
  }

  private async rotateIfNeeded(logPath: string): Promise<void> {
    try {
      const stats = await fs.stat(logPath);

      if (stats.size >= this.maxFileSize) {
        await this.rotateLogFile(logPath);
      }
    } catch {
      // File doesn't exist yet, that's fine
    }
  }

  private async rotateLogFile(logPath: string): Promise<void> {
    const ext = path.extname(this.filename);
    const basename = path.basename(this.filename, ext);
    const dir = path.dirname(logPath);

    // Rotate existing files
    for (let i = this.maxFiles - 1; i >= 1; i--) {
      const oldFile = path.join(dir, `${basename}.${i}${ext}`);
      const newFile = path.join(dir, `${basename}.${i + 1}${ext}`);

      try {
        await fs.rename(oldFile, newFile);
      } catch {
        // File might not exist, continue
      }
    }

    // Move current log to .1
    const rotatedFile = path.join(dir, `${basename}.1${ext}`);
    try {
      await fs.rename(logPath, rotatedFile);
    } catch (error) {
      console.error("Failed to rotate log file:", error);
    }

    // Clean up old files beyond maxFiles
    try {
      const toDelete = path.join(dir, `${basename}.${this.maxFiles + 1}${ext}`);
      await fs.unlink(toDelete);
    } catch {
      // File might not exist, that's fine
    }
  }
}

/**
 * Database Transport
 */
export class DatabaseTransport implements LogTransport {
  name = "database";
  level: LogLevel;
  format: LogFormat = "json";
  private readonly buffer: LogEntry[] = [];
  private flushInterval: NodeJS.Timeout | null = null;
  private readonly batchSize: number;
  private readonly flushIntervalMs: number;

  constructor(
    level: LogLevel = LogLevel.WARN,
    batchSize: number = 100,
    flushIntervalMs: number = 5000,
  ) {
    this.level = level;
    this.batchSize = batchSize;
    this.flushIntervalMs = flushIntervalMs;

    // Start periodic flush
    this.startPeriodicFlush();
  }

  async write(entry: LogEntry): Promise<void> {
    if (entry.level < this.level) return;

    this.buffer.push(entry);

    // Flush immediately if buffer is full
    if (this.buffer.length >= this.batchSize) {
      await this.flush();
    }
  }

  private startPeriodicFlush(): void {
    this.flushInterval = setInterval(async () => {
      if (this.buffer.length > 0) {
        await this.flush();
      }
    }, this.flushIntervalMs);
  }

  private async flush(): Promise<void> {
    if (this.buffer.length === 0) return;

    const entries = this.buffer.splice(0, this.batchSize);

    try {
      // In a real implementation, this would write to a database
      // For now, we'll just write to a log file
      const logPath = path.join("./logs", "database.log");
      await fs.mkdir("./logs", { recursive: true });

      const batch =
        entries.map((entry) => JSON.stringify(entry)).join("\n") + "\n";
      await fs.appendFile(logPath, batch);
    } catch (error) {
      console.error("Failed to flush logs to database:", error);
      // Put entries back in buffer for retry
      this.buffer.unshift(...entries);
    }
  }

  async destroy(): Promise<void> {
    if (this.flushInterval) {
      clearInterval(this.flushInterval);
      this.flushInterval = null;
    }

    // Flush remaining entries
    await this.flush();
  }
}

/**
 * Logger Class
 */
export class Logger {
  private readonly config: LoggerConfig;
  private transports: LogTransport[];
  private context: Partial<LogEntry> = {};

  constructor(config: Partial<LoggerConfig> = {}) {
    this.config = { ...DEFAULT_LOGGER_CONFIG, ...config };
    this.transports = this.config.transports;

    // Add default console transport if no transports provided
    if (this.transports.length === 0) {
      this.addTransport(new ConsoleTransport());
    }
  }

  /**
   * Add a transport
   */
  addTransport(transport: LogTransport): void {
    this.transports.push(transport);
  }

  /**
   * Remove a transport
   */
  removeTransport(name: string): void {
    this.transports = this.transports.filter((t) => t.name !== name);
  }

  /**
   * Set context for all subsequent logs
   */
  setContext(context: Partial<LogEntry>): void {
    this.context = { ...this.context, ...context };
  }

  /**
   * Clear context
   */
  clearContext(): void {
    this.context = {};
  }

  /**
   * Create child logger with additional context
   */
  child(context: Partial<LogEntry>): Logger {
    const childLogger = new Logger(this.config);
    childLogger.transports = this.transports;
    childLogger.context = { ...this.context, ...context };
    return childLogger;
  }

  /**
   * Debug log
   */
  debug(message: string, metadata?: Record<string, unknown>): void {
    this.log(LogLevel.DEBUG, message, metadata);
  }

  /**
   * Info log
   */
  info(message: string, metadata?: Record<string, unknown>): void {
    this.log(LogLevel.INFO, message, metadata);
  }

  /**
   * Warning log
   */
  warn(message: string, metadata?: Record<string, unknown>): void {
    this.log(LogLevel.WARN, message, metadata);
  }

  /**
   * Error log
   */
  error(
    message: string,
    error?: Error,
    metadata?: Record<string, unknown>,
  ): void {
    const errorData = error
      ? {
          name: error.name,
          message: error.message,
          stack: this.config.enableStackTrace ? error.stack : undefined,
          code: (error as Error & { code?: string }).code,
        }
      : undefined;

    this.log(LogLevel.ERROR, message, metadata, errorData);
  }

  /**
   * Fatal log
   */
  fatal(
    message: string,
    error?: Error,
    metadata?: Record<string, unknown>,
  ): void {
    const errorData = error
      ? {
          name: error.name,
          message: error.message,
          stack: this.config.enableStackTrace ? error.stack : undefined,
          code: (error as Error & { code?: string }).code,
        }
      : undefined;

    this.log(LogLevel.FATAL, message, metadata, errorData);
  }

  /**
   * Log with performance data
   */
  perf(
    message: string,
    duration: number,
    metadata?: Record<string, unknown>,
  ): void {
    if (!this.config.enablePerformanceLogging) return;

    const performance = {
      duration,
      memory: process.memoryUsage().heapUsed,
      cpu: process.cpuUsage().user,
    };

    this.log(LogLevel.INFO, message, metadata, undefined, performance);
  }

  /**
   * Generic log method
   */
  private log(
    level: LogLevel,
    message: string,
    metadata?: Record<string, unknown>,
    error?: LogEntry["error"],
    performance?: LogEntry["performance"],
  ): void {
    if (level < this.config.level) return;

    const entry: LogEntry = {
      timestamp: new Date(),
      level,
      message,
      service: this.config.service,
      ...this.context,
      metadata: { ...this.context.metadata, ...metadata },
      error,
      performance,
    };

    // Write to all transports
    this.transports.forEach((transport) => {
      transport.write(entry).catch((error) => {
        console.error(`Transport ${transport.name} failed:`, error);
      });
    });
  }
}

// Create default logger instance
export const logger = new Logger({
  level: config.app.isDevelopment ? LogLevel.DEBUG : LogLevel.INFO,
  service: "band-cms",
  transports: [
    new ConsoleTransport(
      config.app.isDevelopment ? LogLevel.DEBUG : LogLevel.INFO,
      config.app.isDevelopment ? "structured" : "json",
    ),
    new FileTransport("app.log", "./logs", LogLevel.INFO, "json"),
    new FileTransport("error.log", "./logs", LogLevel.ERROR, "json"),
    new DatabaseTransport(LogLevel.WARN),
  ],
});

// Performance logging wrapper
export const withLogging = <T extends unknown[], R>(
  fn: (...args: T) => Promise<R>,
  message: string,
  metadata?: Record<string, unknown>,
) => {
  return async (...args: T): Promise<R> => {
    const startTime = Date.now();
    const requestId = Math.random().toString(36).substring(2, 11);

    const childLogger = logger.child({ requestId });

    childLogger.debug(`Starting: ${message}`, {
      ...metadata,
      args: args.length,
    });

    try {
      const result = await fn(...args);
      const duration = Date.now() - startTime;

      childLogger.perf(`Completed: ${message}`, duration, {
        ...metadata,
        success: true,
      });

      return result;
    } catch (error) {
      const duration = Date.now() - startTime;

      childLogger.error(
        `Failed: ${message}`,
        error instanceof Error ? error : new Error(String(error)),
        { ...metadata, duration, success: false },
      );

      throw error;
    }
  };
};

// Express/Next.js request logging middleware
export const requestLogger = (
  req: RequestType,
  res: ResponseType,
  next: NextFunctionType,
) => {
  const startTime = Date.now();
  const requestId = Array.isArray(req.headers["x-request-id"])
    ? req.headers["x-request-id"][0]
    : req.headers["x-request-id"] ||
      Math.random().toString(36).substring(2, 11);

  const childLogger = logger.child({
    requestId,
    metadata: {
      method: req.method,
      url: req.url,
      userAgent: req.headers["user-agent"],
      ip: req.ip || req.connection.remoteAddress,
    },
  });

  childLogger.info("Request started", {
    headers: req.headers,
    query: req.query,
  });

  const originalSend = res.send;
  res.send = function (data: unknown) {
    const duration = Date.now() - startTime;

    childLogger.perf("Request completed", duration, {
      statusCode: res.statusCode,
      contentLength: data && typeof data === "string" ? data.length : 0,
    });

    return originalSend.call(this, data);
  };

  next();
};

// Export utility functions
export const createLogger = (config?: Partial<LoggerConfig>) =>
  new Logger(config);

export const getLogger = (component?: string) => {
  return component ? logger.child({ component }) : logger;
};
