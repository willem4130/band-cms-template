/**
 * Minimal CMS Test Page - Debug server rendering issues
 */

'use client';

export default function CMSTestPage() {
  return (
    <div className="min-h-screen bg-black text-white p-8">
      <h1 className="text-2xl font-bold">CMS Test Page</h1>
      <p>If you can see this, the basic page rendering works.</p>
    </div>
  );
}