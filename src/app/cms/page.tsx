/**
 * Band CMS - Production Ready Content Management System
 * Complete CMS solution with professional UX and enterprise features
 * 
 * Features:
 * - Advanced media management with UploadThing
 * - Rich text editing with WYSIWYG editor
 * - Real-time analytics dashboard
 * - Theme customization system
 * - Page builder with drag & drop
 * - Error handling and reporting
 * - Performance monitoring
 * - SEO optimization tools
 */

'use client';

import React from 'react';
import { CMSProvider } from '@/contexts/cms-provider';
import { CMSIntegration } from '@/components/cms/cms-integration';
import { Toaster } from '@/components/ui/toaster';
import { CriticalErrorBoundary } from '@/components/error/error-boundary';

export default function CMSPage() {
  return (
    <CriticalErrorBoundary>
      <div className="min-h-screen bg-black">
        <CMSProvider>
          <CMSIntegration tenantId="default" />
          <Toaster />
        </CMSProvider>
      </div>
    </CriticalErrorBoundary>
  );
}