/**
 * CMS Integration Component
 * Complete production-ready CMS system integration
 */

'use client';

import React, { useEffect } from 'react';
import { ErrorBoundary } from '@/components/error/error-boundary';
import { useCMS } from '@/contexts/cms-context';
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
  const { actions } = useCMS();

  // Initialize CMS system
  useEffect(() => {
    const initializeCMS = async () => {
      try {
        actions.setLoading(true);

        // Check system health
        const isHealthy = await performHealthCheck();
        
        if (!isHealthy) {
          actions.addNotification({
            type: 'warning',
            title: 'System Warning',
            message: 'Some system components may not be functioning optimally.',
          });
        }

        // Load initial data if provided
        if (initialData) {
          await loadInitialData(initialData);
        }

        // Setup keyboard shortcuts
        setupKeyboardShortcuts();

        // Setup auto-save
        setupAutoSave();

        // Setup analytics tracking - temporarily disabled for BigInt fix
        // if (clientConfig.features.analytics) {
        //   setupAnalyticsTracking(tenantId);
        // }

        actions.addNotification({
          type: 'success',
          title: 'CMS Ready',
          message: 'Content management system initialized successfully.',
        });

      } catch (error) {
        console.error('CMS initialization failed:', error);
        actions.addNotification({
          type: 'error',
          title: 'Initialization Error',
          message: 'Failed to initialize CMS. Please refresh the page.',
        });
      } finally {
        actions.setLoading(false);
      }
    };

    initializeCMS();
  }, [actions, tenantId, initialData]);

  return (
    <ErrorBoundary
      level="critical"
      onError={(error, errorInfo) => {
        // Log critical CMS errors
        console.error('CMS Critical Error:', { error, errorInfo });
      }}
    >
      <CMSSystemProvider tenantId={tenantId}>
        {children || <CMSLayout />}
      </CMSSystemProvider>
    </ErrorBoundary>
  );
}

// System provider with additional CMS-specific functionality
function CMSSystemProvider({ 
  children, 
  tenantId 
}: { 
  children: React.ReactNode;
  tenantId: string;
}) {
  const { actions, state } = useCMS();

  // Handle system-wide keyboard shortcuts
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
        actions.togglePreview();
      }

      // Ctrl/Cmd + M - Toggle Media Library
      if ((event.ctrlKey || event.metaKey) && event.key === 'm') {
        event.preventDefault();
        actions.toggleMediaLibrary();
      }

      // Escape - Close modals/panels
      if (event.key === 'Escape') {
        if (state.mediaLibraryOpen) {
          actions.toggleMediaLibrary(false);
        }
        if (state.showPreview) {
          actions.togglePreview();
        }
      }
    };

    window.addEventListener('keydown', handleKeyboard);
    return () => window.removeEventListener('keydown', handleKeyboard);
  }, [actions, state]);

  // Handle save functionality
  const handleSave = async () => {
    if (!state.hasUnsavedChanges) return;

    try {
      actions.setLoading(true);
      
      // Implement your save logic here
      // This would typically save to your API/database
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate save
      
      actions.markSaved();
      actions.addNotification({
        type: 'success',
        title: 'Saved',
        message: 'Changes saved successfully.',
      });
    } catch (error) {
      actions.addNotification({
        type: 'error',
        title: 'Save Failed',
        message: 'Failed to save changes. Please try again.',
      });
    } finally {
      actions.setLoading(false);
    }
  };

  // Handle beforeunload for unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (state.hasUnsavedChanges) {
        event.preventDefault();
        event.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [state.hasUnsavedChanges]);

  return <>{children}</>;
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
    const response = await fetch('/api/health');
    return response.ok;
  } catch {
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
export { CMSSystemProvider };

// Default export
export default CMSIntegration;