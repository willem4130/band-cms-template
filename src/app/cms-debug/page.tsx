/**
 * CMS Debug Page - Step by step component testing
 */

'use client';

import React from 'react';

// Test 1: Just the CriticalErrorBoundary
import { CriticalErrorBoundary } from '@/components/error/error-boundary';
// Test 2: Add CMSProvider
import { CMSProvider } from '@/contexts/cms-provider';
// Test 3: Add CMSIntegration
import { CMSIntegration } from '@/components/cms/cms-integration';
// Test 4: Check CMSHeader specifically
import { CMSHeader } from '@/components/cms/cms-header';
// Test 5: Check CMSContent
import { CMSContent } from '@/components/cms/cms-content';
// Test 6: Check PageBuilder specifically
import { PageBuilder } from '@/components/cms/page-builder/page-builder';
// Test 7: Check MediaLibrary specifically
import { MediaLibrary } from '@/components/cms/media/media-library';

export default function CMSDebugPage() {
  return (
    <CriticalErrorBoundary>
      <CMSProvider>
        <div className="min-h-screen bg-black text-white p-8">
          <h1 className="text-2xl font-bold">CMS Debug Page</h1>
          <p>Test 7: Testing MediaLibrary</p>
          <MediaLibrary />
        </div>
      </CMSProvider>
    </CriticalErrorBoundary>
  );
}