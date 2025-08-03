/**
 * Error Boundary System
 * Production-ready error handling with reporting and recovery
 */

'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, RefreshCw, Home, Bug } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { clientConfig } from '@/lib/config/client-env';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  level?: 'page' | 'component' | 'critical';
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
  errorId?: string;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    // Generate unique error ID for tracking
    const errorId = Math.random().toString(36).substr(2, 9);
    return {
      hasError: true,
      error,
      errorId,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({ errorInfo });

    // Log error details
    this.logError(error, errorInfo);

    // Call custom error handler if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  private logError = (error: Error, errorInfo: ErrorInfo) => {
    const errorDetails = {
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      errorId: this.state.errorId,
      timestamp: new Date().toISOString(),
      url: typeof window !== 'undefined' ? window.location.href : '',
      userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : '',
      level: this.props.level || 'component',
    };

    // Log to console in development
    if (clientConfig.env.isDevelopment) {
      console.error('Error Boundary caught an error:', errorDetails);
    }

    // In production, send to error reporting service
    if (clientConfig.env.isProduction) {
      this.reportError(errorDetails);
    }
  };

  private reportError = async (errorDetails: unknown) => {
    try {
      // Send to your error reporting service (e.g., Sentry, LogRocket, etc.)
      await fetch('/api/errors', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(errorDetails),
      });
    } catch (reportingError) {
      console.error('Failed to report error:', reportingError);
    }
  };

  private handleRetry = () => {
    this.setState({
      hasError: false,
      error: undefined,
      errorInfo: undefined,
      errorId: undefined,
    });
  };

  private handleReload = () => {
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  private handleGoHome = () => {
    if (typeof window !== 'undefined') {
      window.location.href = '/';
    }
  };

  render() {
    if (this.state.hasError) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI based on error level
      return (
        <ErrorFallback
          error={this.state.error}
          errorInfo={this.state.errorInfo}
          errorId={this.state.errorId}
          level={this.props.level}
          onRetry={this.handleRetry}
          onReload={this.handleReload}
          onGoHome={this.handleGoHome}
        />
      );
    }

    return this.props.children;
  }
}

interface ErrorFallbackProps {
  error?: Error;
  errorInfo?: ErrorInfo;
  errorId?: string;
  level?: 'page' | 'component' | 'critical';
  onRetry: () => void;
  onReload: () => void;
  onGoHome: () => void;
}

function ErrorFallback({
  error,
  errorInfo,
  errorId,
  level = 'component',
  onRetry,
  onReload,
  onGoHome,
}: ErrorFallbackProps) {
  const isCritical = level === 'critical' || level === 'page';
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`
        flex flex-col items-center justify-center p-8 rounded-lg border
        ${isCritical 
          ? 'min-h-screen bg-gray-950 border-red-500/20 text-white' 
          : 'min-h-[300px] bg-gray-900 border-gray-700 text-gray-300'
        }
      `}
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
        className={`
          w-16 h-16 rounded-full flex items-center justify-center mb-6
          ${isCritical 
            ? 'bg-red-500/20 text-red-400' 
            : 'bg-yellow-500/20 text-yellow-400'
          }
        `}
      >
        <AlertTriangle className="w-8 h-8" />
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-center max-w-md"
      >
        <h2 className={`text-2xl font-bold mb-4 ${isCritical ? 'text-white' : 'text-gray-200'}`}>
          {isCritical ? 'Something went wrong' : 'Component Error'}
        </h2>
        
        <p className="text-gray-400 mb-6">
          {isCritical 
            ? 'We encountered an unexpected error. Our team has been notified and is working on a fix.'
            : 'This component encountered an error and could not be displayed.'
          }
        </p>

        {clientConfig.env.isDevelopment && error && (
          <details className="mb-6 text-left">
            <summary className="cursor-pointer text-sm text-gray-500 hover:text-gray-400 mb-2">
              Error Details (Development Only)
            </summary>
            <div className="bg-gray-800 p-4 rounded border border-gray-700 text-xs font-mono">
              <p className="text-red-400 mb-2">{error.message}</p>
              {error.stack && (
                <pre className="text-gray-400 whitespace-pre-wrap overflow-auto max-h-32">
                  {error.stack}
                </pre>
              )}
            </div>
          </details>
        )}

        {errorId && (
          <p className="text-xs text-gray-500 mb-6">
            Error ID: {errorId}
          </p>
        )}
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="flex flex-col sm:flex-row gap-3"
      >
        {!isCritical && (
          <Button
            onClick={onRetry}
            variant="outline"
            className="flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </Button>
        )}
        
        {isCritical && (
          <>
            <Button
              onClick={onReload}
              variant="outline"
              className="flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Reload Page
            </Button>
            
            <Button
              onClick={onGoHome}
              className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600"
            >
              <Home className="w-4 h-4" />
              Go Home
            </Button>
          </>
        )}

        {clientConfig.env.isDevelopment && (
          <Button
            variant="ghost"
            onClick={() => {
              console.log('Error details:', { error, errorInfo, errorId });
            }}
            className="flex items-center gap-2 text-gray-500 hover:text-gray-400"
          >
            <Bug className="w-4 h-4" />
            Debug
          </Button>
        )}
      </motion.div>
    </motion.div>
  );
}

// Higher-order component for wrapping components with error boundaries
export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  errorBoundaryProps?: Omit<Props, 'children'>
) {
  const WrappedComponent = (props: P) => (
    <ErrorBoundary {...errorBoundaryProps}>
      <Component {...props} />
    </ErrorBoundary>
  );

  WrappedComponent.displayName = `withErrorBoundary(${Component.displayName || Component.name})`;

  return WrappedComponent;
}

// Specialized error boundaries for different use cases
export function CMSErrorBoundary({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary
      level="page"
      onError={(error, errorInfo) => {
        // CMS-specific error handling
        console.error('CMS Error:', { error, errorInfo });
      }}
    >
      {children}
    </ErrorBoundary>
  );
}

export function ComponentErrorBoundary({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary level="component">
      {children}
    </ErrorBoundary>
  );
}

export function CriticalErrorBoundary({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary
      level="critical"
      onError={(error, errorInfo) => {
        // Critical error handling - maybe send alerts
        console.error('Critical Error:', { error, errorInfo });
      }}
    >
      {children}
    </ErrorBoundary>
  );
}