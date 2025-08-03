'use client';

// Force dynamic rendering for this theme test page
export const dynamic = 'force-dynamic';

import { useState } from 'react';
import { ThemeShowcase } from '@/components/demo/theme-showcase';

export default function ThemeTestPage() {
  const [testMode, setTestMode] = useState<'showcase' | 'minimal'>('showcase');

  if (testMode === 'minimal') {
    return (
      <div className="min-h-screen bg-bg-primary p-8">
        <div className="max-w-4xl mx-auto">
          <button 
            onClick={() => setTestMode('showcase')}
            className="btn-theme-primary px-4 py-2 rounded mb-8"
          >
            Switch to Full Showcase
          </button>
          
          <h1 className="text-4xl font-display font-bold text-text-primary mb-4">
            Theme System Test
          </h1>
          
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="card-theme p-4 rounded">
              <h2 className="text-xl font-primary text-text-primary mb-2">Primary Card</h2>
              <p className="text-text-secondary">Testing theme variables</p>
            </div>
            
            <div className="bg-secondary p-4 rounded">
              <h2 className="text-xl font-secondary text-white mb-2">Secondary Background</h2>
              <p className="text-white/80">Secondary color test</p>
            </div>
          </div>
          
          <div className="space-x-4">
            <button className="btn-theme-primary px-4 py-2 rounded">Primary Button</button>
            <button className="btn-theme-secondary px-4 py-2 rounded">Secondary Button</button>
            <button className="btn-theme-ghost px-4 py-2 rounded">Ghost Button</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="fixed top-4 right-4 z-50">
        <button 
          onClick={() => setTestMode('minimal')}
          className="bg-black/80 text-white px-4 py-2 rounded backdrop-blur-sm"
        >
          Switch to Minimal Test
        </button>
      </div>
      <ThemeShowcase />
    </div>
  );
}