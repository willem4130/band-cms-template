/**
 * Admin Dashboard Page
 * Main entry point for the animation and effects admin interface
 */

'use client';

// Force dynamic rendering for this admin page
export const dynamic = 'force-dynamic';

import React, { useEffect } from 'react';
import { Metadata } from 'next';
import AdminLayout from '@/components/admin/admin-layout';
import { useAdminConfig } from '@/hooks/admin/use-admin-config';

// This would be uncommented in production with proper metadata
// export const metadata: Metadata = {
//   title: 'Animation Admin Dashboard',
//   description: 'Real-time control panel for GSAP animations and ReactBits effects',
// };

/**
 * Admin Dashboard Page Component
 */
export default function AdminPage() {
  const { setAdminPanelOpen } = useAdminConfig();

  // Auto-open admin panel when accessing admin route
  useEffect(() => {
    setAdminPanelOpen(true);
  }, [setAdminPanelOpen]);

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Background Pattern */}
      <div className="fixed inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `
            radial-gradient(circle at 20% 50%, rgba(255, 0, 128, 0.3) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(0, 255, 255, 0.3) 0%, transparent 50%),
            radial-gradient(circle at 40% 80%, rgba(138, 43, 226, 0.3) 0%, transparent 50%)
          `
        }} />
      </div>

      {/* Main Content */}
      <div className="relative z-10">
        {/* Page Header */}
        <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-white">
                  Animation Admin Dashboard
                </h1>
                <p className="text-gray-400 mt-1">
                  Real-time control panel for GSAP animations and ReactBits effects
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-neon-cyan rounded-full animate-pulse" />
                <span className="text-sm text-gray-400">System Active</span>
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="max-w-7xl mx-auto px-6 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Welcome Section */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-gray-900/50 backdrop-blur-sm rounded-lg border border-gray-800 p-6">
                <h2 className="text-xl font-semibold text-white mb-4">
                  Welcome to the Animation Control Center
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <h3 className="text-lg font-medium text-neon-pink">Features</h3>
                    <ul className="space-y-2 text-sm text-gray-300">
                      <li className="flex items-center space-x-2">
                        <div className="w-1 h-1 bg-neon-cyan rounded-full" />
                        <span>Real-time GSAP animation editing</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <div className="w-1 h-1 bg-neon-cyan rounded-full" />
                        <span>ReactBits effects configuration</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <div className="w-1 h-1 bg-neon-cyan rounded-full" />
                        <span>Performance monitoring dashboard</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <div className="w-1 h-1 bg-neon-cyan rounded-full" />
                        <span>Preset management system</span>
                      </li>
                    </ul>
                  </div>
                  <div className="space-y-3">
                    <h3 className="text-lg font-medium text-neon-green">Quick Actions</h3>
                    <ul className="space-y-2 text-sm text-gray-300">
                      <li className="flex items-center space-x-2">
                        <kbd className="px-2 py-1 text-xs bg-gray-800 rounded border border-gray-700">
                          Ctrl+Shift+A
                        </kbd>
                        <span>Toggle Admin Panel</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <kbd className="px-2 py-1 text-xs bg-gray-800 rounded border border-gray-700">
                          Ctrl+S
                        </kbd>
                        <span>Save Configuration</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <kbd className="px-2 py-1 text-xs bg-gray-800 rounded border border-gray-700">
                          1-4
                        </kbd>
                        <span>Switch Tabs</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <kbd className="px-2 py-1 text-xs bg-gray-800 rounded border border-gray-700">
                          Esc
                        </kbd>
                        <span>Close Panel</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* System Status */}
              <div className="bg-gray-900/50 backdrop-blur-sm rounded-lg border border-gray-800 p-6">
                <h3 className="text-lg font-semibold text-white mb-4">System Status</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                    </div>
                    <p className="text-sm text-gray-400">GSAP Engine</p>
                    <p className="text-xs text-green-500">Active</p>
                  </div>
                  <div className="text-center">
                    <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-2">
                      <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse" />
                    </div>
                    <p className="text-sm text-gray-400">Effects System</p>
                    <p className="text-xs text-blue-500">Running</p>
                  </div>
                  <div className="text-center">
                    <div className="w-12 h-12 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-2">
                      <div className="w-3 h-3 bg-purple-500 rounded-full animate-pulse" />
                    </div>
                    <p className="text-sm text-gray-400">Performance</p>
                    <p className="text-xs text-purple-500">Monitoring</p>
                  </div>
                  <div className="text-center">
                    <div className="w-12 h-12 bg-yellow-500/20 rounded-full flex items-center justify-center mx-auto mb-2">
                      <div className="w-3 h-3 bg-yellow-500 rounded-full animate-pulse" />
                    </div>
                    <p className="text-sm text-gray-400">Preview Mode</p>
                    <p className="text-xs text-yellow-500">Ready</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Getting Started */}
              <div className="bg-gray-900/50 backdrop-blur-sm rounded-lg border border-gray-800 p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Getting Started</h3>
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-neon-pink/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs text-neon-pink font-bold">1</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">Open Admin Panel</p>
                      <p className="text-xs text-gray-400">Press Ctrl+Shift+A or click the admin button</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-neon-cyan/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs text-neon-cyan font-bold">2</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">Choose Your Tool</p>
                      <p className="text-xs text-gray-400">Select animations, effects, performance, or presets</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-neon-green/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs text-neon-green font-bold">3</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">Configure & Preview</p>
                      <p className="text-xs text-gray-400">Make changes and see them in real-time</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-volt-purple/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs text-volt-purple font-bold">4</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">Save Your Work</p>
                      <p className="text-xs text-gray-400">Save configurations and create presets</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="bg-gray-900/50 backdrop-blur-sm rounded-lg border border-gray-800 p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Recent Activity</h3>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                    <div className="flex-1">
                      <p className="text-sm text-white">System initialized</p>
                      <p className="text-xs text-gray-400">Just now</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full" />
                    <div className="flex-1">
                      <p className="text-sm text-white">Admin panel ready</p>
                      <p className="text-xs text-gray-400">1 minute ago</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-purple-500 rounded-full" />
                    <div className="flex-1">
                      <p className="text-sm text-white">Performance monitoring started</p>
                      <p className="text-xs text-gray-400">2 minutes ago</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Admin Layout Overlay */}
      <AdminLayout />

      {/* Demo Elements for Preview */}
      <div className="fixed bottom-4 left-4 space-y-2 pointer-events-none">
        <div className="animated-element bg-neon-pink/20 p-4 rounded-lg border border-neon-pink/50">
          <p className="text-white text-sm">Animation Target</p>
        </div>
        <div className="reveal-element bg-neon-cyan/20 p-4 rounded-lg border border-neon-cyan/50">
          <p className="text-white text-sm">Scroll Reveal Target</p>
        </div>
        <div className="aurora-target bg-gradient-to-r from-volt-purple/20 to-neon-green/20 p-4 rounded-lg border border-volt-purple/50">
          <p className="text-white text-sm">Aurora Effect Target</p>
        </div>
        <div className="magnetic-target bg-neon-green/20 p-4 rounded-lg border border-neon-green/50 cursor-pointer pointer-events-auto">
          <p className="text-white text-sm">Magnetic Button Target</p>
        </div>
        <div className="particles-target bg-electric-cyan/20 p-4 rounded-lg border border-electric-cyan/50 relative">
          <p className="text-white text-sm">Particles Target</p>
        </div>
        <div className="glowCursor-target bg-retro-orange/20 p-4 rounded-lg border border-retro-orange/50">
          <p className="text-white text-sm">Glow Cursor Target</p>
        </div>
        <div className="wavyText-target bg-tech-yellow/20 p-4 rounded-lg border border-tech-yellow/50">
          <p className="text-white text-sm">Wavy Text Target</p>
        </div>
      </div>
    </div>
  );
}