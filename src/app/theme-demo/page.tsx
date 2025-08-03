'use client';

// Force dynamic rendering for this theme demo page
export const dynamic = 'force-dynamic';

import { ThemeShowcase } from '@/components/demo/theme-showcase';

export default function ThemeDemoPage() {
  return (
    <div>
      <div className="bg-black text-white p-4 text-center border-b border-white/20">
        <h1 className="text-xl font-bold">7-Genre Theme System Demo</h1>
        <p className="text-sm text-white/70">Demo of the unified theme switching system (moved from main page)</p>
      </div>
      <ThemeShowcase />
    </div>
  );
}