/**
 * Fixed CMS Page - Testing BigInt serialization fix
 */

'use client';

import React from 'react';
import { CMSProvider } from '@/contexts/cms-provider';
import { CMSIntegration } from '@/components/cms/cms-integration';
import { Toaster } from '@/components/ui/toaster';
import { CriticalErrorBoundary } from '@/components/error/error-boundary';

// Simple test layout instead of full CMS layout
function SimpleCMSLayout() {
  return (
    <div className="min-h-screen bg-black text-white p-8">
      <h1 className="text-3xl font-bold mb-6">CMS System</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-gray-800 p-6 rounded-lg">
          <h2 className="text-xl font-semibold mb-3">Dashboard</h2>
          <p className="text-gray-400">Overview of your website performance</p>
        </div>
        <div className="bg-gray-800 p-6 rounded-lg">
          <h2 className="text-xl font-semibold mb-3">Content</h2>
          <p className="text-gray-400">Manage pages, posts, and media</p>
        </div>
        <div className="bg-gray-800 p-6 rounded-lg">
          <h2 className="text-xl font-semibold mb-3">Settings</h2>
          <p className="text-gray-400">Configure your website preferences</p>
        </div>
      </div>
    </div>
  );
}

export default function CMSFixedPage() {
  return (
    <CriticalErrorBoundary>
      <div className="min-h-screen bg-black">
        <CMSProvider>
          <CMSIntegration tenantId="default">
            <SimpleCMSLayout />
          </CMSIntegration>
          <Toaster />
        </CMSProvider>
      </div>
    </CriticalErrorBoundary>
  );
}