'use client';

import { CMSProvider } from '@/contexts/cms-provider';

export default function CMSTest() {
  return (
    <div className="min-h-screen bg-black text-white p-8">
      <h1 className="text-4xl font-bold text-center">CMS Provider Test</h1>
      <CMSProvider>
        <div className="text-center mt-4">
          <p>CMS Provider loaded successfully</p>
        </div>
      </CMSProvider>
    </div>
  );
}