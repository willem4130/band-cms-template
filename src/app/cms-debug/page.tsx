/**
 * CMS Debug Page - Step by step component testing
 */

"use client";

import React from "react";

import { CriticalErrorBoundary } from "@/components/error/error-boundary";
import { CMSProvider } from "@/contexts/cms-provider";
import { MediaProvider } from "@/contexts/media-context";
import { CMSMediaLibrary } from "@/components/cms/media/cms-media-library";

export default function CMSDebugPage() {
  return (
    <CriticalErrorBoundary>
      <CMSProvider>
        <MediaProvider>
          <div className="min-h-screen bg-black text-white p-8">
            <h1 className="text-2xl font-bold">CMS Debug Page</h1>
            <p>Test 7: Testing CMSMediaLibrary</p>
            <CMSMediaLibrary />
          </div>
        </MediaProvider>
      </CMSProvider>
    </CriticalErrorBoundary>
  );
}
