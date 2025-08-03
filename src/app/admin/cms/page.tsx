'use client';

/**
 * Admin CMS Page
 * Entry point for the CMS from the admin section
 */

// Force dynamic rendering for this admin page
export const dynamic = 'force-dynamic';

import React, { useEffect } from 'react';
import { CMSProvider } from '@/contexts/cms-provider';
import { CMSIntegration } from '@/components/cms/cms-integration';
import { Toaster } from '@/components/ui/toaster';
import { CriticalErrorBoundary } from '@/components/error/error-boundary';

export default function AdminCMSPage() {
  return (
    <CriticalErrorBoundary>
      <div className="min-h-screen bg-black" data-testid="cms-dashboard">
        <CMSProvider>
          <CMSIntegration tenantId="admin" />
          <Toaster />
        </CMSProvider>
      </div>
    </CriticalErrorBoundary>
  );
}