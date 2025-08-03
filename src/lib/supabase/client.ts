/**
 * Supabase Client Configuration
 * Provides authenticated and public clients for database operations
 * Includes error handling, type safety, and performance optimizations
 */

import { createClient } from '@supabase/supabase-js'
import { createBrowserClient } from '@supabase/ssr'
import type { Database } from './database.types'

// Environment variables with fallbacks for development
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://your-project.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'your-anon-key'
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

// Public client for client-side operations
export const supabase = createBrowserClient<Database>(
  supabaseUrl,
  supabaseAnonKey,
  {
    cookies: {
      getAll() {
        return []
      },
      setAll() {
        // No-op for server-side usage
      },
    },
  }
)

// Server-side client for API routes and server components
export const createServerClient = () => {
  return createClient<Database>(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false
    }
  })
}

// Admin client with service role key for seeding and admin operations
export const createAdminClient = () => {
  if (!supabaseServiceRoleKey) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is required for admin operations')
  }
  
  return createClient<Database>(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false
    }
  })
}

// Error handling utilities
export class SupabaseError extends Error {
  constructor(
    message: string,
    public code?: string,
    public details?: Record<string, unknown>,
    public hint?: string
  ) {
    super(message)
    this.name = 'SupabaseError'
  }
}

export function handleSupabaseError(error: unknown): SupabaseError {
  if (error && typeof error === 'object' && 'code' in error && 'message' in error) {
    const typedError = error as { code: string; message: string; details?: Record<string, unknown>; hint?: string };
    return new SupabaseError(
      typedError.message,
      typedError.code,
      typedError.details,
      typedError.hint
    )
  }
  return new SupabaseError('An unknown database error occurred')
}

// Query result wrapper for better error handling
export interface QueryResult<T> {
  data: T | null
  error: SupabaseError | null
  loading?: boolean
}

// Generic query wrapper with error handling
export async function executeQuery<T>(
  queryFn: () => Promise<{ data: T | null; error: unknown }>
): Promise<QueryResult<T>> {
  try {
    const { data, error } = await queryFn()
    
    if (error) {
      return {
        data: null,
        error: handleSupabaseError(error)
      }
    }
    
    return {
      data,
      error: null
    }
  } catch (err) {
    return {
      data: null,
      error: handleSupabaseError(err)
    }
  }
}

// Connection health check
export async function checkSupabaseConnection(): Promise<boolean> {
  try {
    const { error } = await supabase.from('bands').select('count').limit(1)
    return !error
  } catch {
    return false
  }
}

// Performance monitoring utilities
export const supabaseMetrics = {
  startTime: 0,
  
  startQuery: (queryName: string) => {
    supabaseMetrics.startTime = performance.now()
    if (process.env.NODE_ENV === 'development') {
      console.log(`🔍 Starting query: ${queryName}`)
    }
  },
  
  endQuery: (queryName: string, recordCount?: number) => {
    const duration = performance.now() - supabaseMetrics.startTime
    if (process.env.NODE_ENV === 'development') {
      const recordInfo = recordCount ? ` (${recordCount} records)` : ''
      console.log(`✅ Query completed: ${queryName}${recordInfo} in ${duration.toFixed(2)}ms`)
      
      // Warn about slow queries
      if (duration > 1000) {
        console.warn(`⚠️ Slow query detected: ${queryName} took ${duration.toFixed(2)}ms`)
      }
    }
  }
}

export default supabase