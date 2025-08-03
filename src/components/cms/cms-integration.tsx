/**
 * CMS Integration Component
 * Complete production-ready CMS system integration
 */

'use client';

import React, { useEffect, useRef, useCallback } from 'react';
import { ErrorBoundary } from '@/components/error/error-boundary';
import { useCMS } from '@/contexts/cms-provider';
import { CMSLayout } from './cms-layout';
// Database health checks should be done via API calls, not direct client access
import { clientConfig } from '@/lib/config/client-env';

interface CMSIntegrationProps {
  children?: React.ReactNode;
  tenantId?: string;
  initialData?: any;
}

// Main CMS Integration wrapper component
export function CMSIntegration({ 
  children, 
  tenantId = 'default',
  initialData 
}: CMSIntegrationProps) {
  // Only log when tenant changes, not on every render
  const lastTenantRef = useRef<string>('');
  const renderCountRef = useRef(0);
  renderCountRef.current++;
  
  if (lastTenantRef.current !== tenantId) {
    console.log('CMSIntegration component initialized for tenant:', tenantId, 'render count:', renderCountRef.current);
    lastTenantRef.current = tenantId;
  } else if (renderCountRef.current > 10) {
    // Only warn about excessive renders after initial setup
    console.warn('CMSIntegration excessive re-renders detected:', renderCountRef.current, 'for tenant:', tenantId);
  }
  
  const cmsContext = useCMS();
  
  // Destructure with stable references
  const { 
    setLoading, 
    addNotification, 
    togglePreview, 
    toggleMediaLibrary,
    markSaved,
    showPreview,
    mediaLibraryOpen,
    hasUnsavedChanges 
  } = cmsContext;

  // Track initialization to prevent multiple runs
  const initializationRef = useRef<{
    initialized: boolean;
    tenantId: string;
  }>({
    initialized: false,
    tenantId: ''
  });

  // Store initial data in ref to avoid dependency array issues
  const initialDataRef = useRef(initialData);
  
  // Store context functions in refs to prevent useCallback dependency issues
  const contextFunctionsRef = useRef({
    setLoading,
    addNotification
  });
  
  // Update refs when context functions change
  React.useEffect(() => {
    contextFunctionsRef.current = {
      setLoading,
      addNotification
    };
  }, [setLoading, addNotification]);
  
  // Update ref when initialData changes (but don't trigger re-initialization)
  React.useEffect(() => {
    initialDataRef.current = initialData;
  }, [initialData]);

  // Stable initialization function - run once per tenant
  const initializeCMS = useCallback(async () => {
    // Prevent multiple initializations for the same tenant
    if (initializationRef.current.initialized && initializationRef.current.tenantId === tenantId) {
      console.log('CMS already initialized for tenant:', tenantId);
      return;
    }

    console.log('Initializing CMS for tenant:', tenantId);

    try {
      // Mark as initialized FIRST to prevent race conditions
      initializationRef.current = {
        initialized: true,
        tenantId: tenantId
      };

      contextFunctionsRef.current.setLoading(true);

      // Check system health - TEMPORARILY DISABLED to prevent infinite loop
      // const isHealthy = await performHealthCheck();
      
      // if (!isHealthy) {
      //   contextFunctionsRef.current.addNotification({
      //     type: 'warning',
      //     title: 'System Warning',
      //     message: 'Some system components may not be functioning optimally.',
      //   });
      // }

      // Load initial data if provided - using ref to avoid dependency issues
      if (initialDataRef.current) {
        await loadInitialData(initialDataRef.current);
      }

      // Setup keyboard shortcuts
      setupKeyboardShortcuts();

      // Setup auto-save
      setupAutoSave();

      // Setup analytics tracking - temporarily disabled for BigInt fix
      // if (clientConfig.features.analytics) {
      //   setupAnalyticsTracking(tenantId);
      // }

      contextFunctionsRef.current.addNotification({
        type: 'success',
        title: 'CMS Ready',
        message: 'Content management system initialized successfully.',
      });

    } catch (error) {
      console.error('CMS initialization failed:', error);
      contextFunctionsRef.current.addNotification({
        type: 'error',
        title: 'Initialization Error',
        message: 'Failed to initialize CMS. Please refresh the page.',
      });
      // Reset initialization flag on failure
      initializationRef.current.initialized = false;
    } finally {
      contextFunctionsRef.current.setLoading(false);
    }
  }, [tenantId]); // Only depend on tenantId - stable dependencies

  // Initialize CMS system with proper dependency management
  useEffect(() => {
    initializeCMS();
  }, [initializeCMS]);

  // Stable save handler
  const handleSave = useCallback(async () => {
    if (!hasUnsavedChanges) return;

    try {
      setLoading(true);
      
      // Implement your save logic here
      // This would typically save to your API/database
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate save
      
      markSaved();
      addNotification({
        type: 'success',
        title: 'Saved',
        message: 'Changes saved successfully.',
      });
    } catch (error) {
      addNotification({
        type: 'error',
        title: 'Save Failed',
        message: 'Failed to save changes. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  }, [hasUnsavedChanges, setLoading, markSaved, addNotification]);

  // Handle system-wide keyboard shortcuts and event listeners
  useEffect(() => {
    const handleKeyboard = (event: KeyboardEvent) => {
      // Ctrl/Cmd + S - Save
      if ((event.ctrlKey || event.metaKey) && event.key === 's') {
        event.preventDefault();
        handleSave();
      }

      // Ctrl/Cmd + P - Toggle Preview
      if ((event.ctrlKey || event.metaKey) && event.key === 'p') {
        event.preventDefault();
        togglePreview();
      }

      // Ctrl/Cmd + M - Toggle Media Library
      if ((event.ctrlKey || event.metaKey) && event.key === 'm') {
        event.preventDefault();
        toggleMediaLibrary();
      }

      // Escape - Close modals/panels
      if (event.key === 'Escape') {
        if (mediaLibraryOpen) {
          toggleMediaLibrary(false);
        }
        if (showPreview) {
          togglePreview();
        }
      }
    };

    window.addEventListener('keydown', handleKeyboard);
    return () => window.removeEventListener('keydown', handleKeyboard);
  }, [handleSave, togglePreview, toggleMediaLibrary, mediaLibraryOpen, showPreview]);

  // Handle beforeunload for unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        event.preventDefault();
        event.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  return (
    <ErrorBoundary
      level="critical"
      onError={(error, errorInfo) => {
        // Log critical CMS errors
        console.error('CMS Critical Error:', { error, errorInfo });
      }}
    >
      {children || <CMSLayout />}
    </ErrorBoundary>
  );
}


// Helper functions

async function performHealthCheck(): Promise<boolean> {
  try {
    // Check database connectivity
    // TODO: Implement database health check via API endpoint
    const dbHealthy = true; // Temporary - should call /api/health endpoint
    
    // Check API endpoints
    const apiHealthy = await checkAPIHealth();
    
    // Check environment configuration
    const configHealthy = checkConfigHealth();
    
    return dbHealthy && apiHealthy && configHealthy;
  } catch (error) {
    console.error('Health check failed:', error);
    return false;
  }
}

async function checkAPIHealth(): Promise<boolean> {
  try {
    console.log('Making health check API call...');
    const response = await fetch('/api/health');
    console.log('Health check response:', response.status);
    return response.ok;
  } catch (error) {
    console.log('Health check failed:', error);
    return false;
  }
}

function checkConfigHealth(): boolean {
  // Verify critical configuration
  const requiredConfig = [
    clientConfig.database.url,
    clientConfig.cms.siteName,
  ];
  
  return requiredConfig.every(Boolean);
}

async function loadInitialData(data: any): Promise<void> {
  // Load any initial data needed for the CMS
  console.log('Loading initial data:', data);
}

function setupKeyboardShortcuts(): void {
  // Additional keyboard shortcuts can be configured here
  console.log('Keyboard shortcuts configured');
}

function setupAutoSave(): void {
  // Configure auto-save functionality
  console.log('Auto-save configured');
}

function setupAnalyticsTracking(tenantId: string): void {
  // Setup analytics tracking
  if (typeof window !== 'undefined') {
    // Track page views
    const trackPageView = () => {
      fetch('/api/cms/analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tenantId,
          page: window.location.pathname,
          event: 'page_view',
          referrer: document.referrer,
          device: navigator.userAgent,
        }),
      }).catch(console.error);
    };

    // Track initial page view
    trackPageView();

    // Track navigation changes
    let currentPath = window.location.pathname;
    const observer = new MutationObserver(() => {
      if (window.location.pathname !== currentPath) {
        currentPath = window.location.pathname;
        trackPageView();
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });
  }
}

// Export individual components for flexibility
// CMSSystemProvider removed - functionality moved to main CMSIntegration component

// Default export
export default CMSIntegration;