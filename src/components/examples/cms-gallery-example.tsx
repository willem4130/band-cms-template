/**
 * CMS Gallery Integration Example
 * Shows how to use the gallery section with CMS data
 */

"use client";

import React from "react";
import { GallerySection } from "@/components/sections/gallery-section";

interface CMSGalleryExampleProps {
  tenantId?: string;
}

export function CMSGalleryExample({
  tenantId = "cmdtcaqhv0000obf3kofv9h62",
}: CMSGalleryExampleProps) {
  return (
    <div className="space-y-8">
      {/* CMS-Connected Gallery */}
      <GallerySection
        title="CMS Gallery"
        subtitle="Media from the CMS system"
        useCMSData={true}
        tenantId={tenantId}
        showCategories={true}
        showStats={true}
      />

      {/* Static Gallery for Comparison */}
      <GallerySection
        title="Static Gallery"
        subtitle="Hardcoded gallery items for comparison"
        useCMSData={false}
        showCategories={true}
        showStats={true}
      />
    </div>
  );
}

/**
 * Usage Examples:
 *
 * 1. Use CMS data:
 * <GallerySection useCMSData={true} tenantId="your-tenant-id" />
 *
 * 2. Use static data (default):
 * <GallerySection />
 *
 * 3. Filter by category:
 * <GallerySection useCMSData={true} tenantId="tenant-id" />
 * // Category filtering is handled in the UI
 *
 * 4. Custom hook usage in other components:
 * const { items, loading, loadMedia } = useGalleryMedia({
 *   tenantId: 'your-tenant-id',
 *   category: 'concert',
 *   featured: true,
 *   limit: 10
 * });
 */
