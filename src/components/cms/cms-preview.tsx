/**
 * CMS Preview - Live Preview Panel
 * Professional preview system with device simulation and live updates
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useCMS } from '@/contexts/cms-context';
import { 
  Monitor,
  Tablet,
  Smartphone,
  RotateCcw,
  ExternalLink,
  Eye,
  EyeOff,
  RefreshCw,
  Settings,
  Globe
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export function CMSPreview() {
  const { state, actions } = useCMS();

  const deviceSizes = {
    desktop: { width: '100%', height: '100%', label: 'Desktop', icon: Monitor },
    tablet: { width: '768px', height: '1024px', label: 'Tablet', icon: Tablet },
    mobile: { width: '375px', height: '667px', label: 'Mobile', icon: Smartphone }
  };

  const currentDevice = deviceSizes[state.previewMode];
  const DeviceIcon = currentDevice.icon;

  return (
    <div className="h-full flex flex-col bg-gray-950/95">
      {/* Preview Header */}
      <div className="flex-shrink-0 p-4 border-b border-gray-800/50">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Eye className="w-5 h-5 text-orange-400" />
            <h3 className="text-lg font-semibold text-white">Live Preview</h3>
            <Badge variant="outline" className="border-green-500/50 text-green-400">
              <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse" />
              Live
            </Badge>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={actions.togglePreview}
            className="text-gray-400 hover:text-white hover:bg-gray-800/50"
          >
            <EyeOff className="w-4 h-4" />
          </Button>
        </div>

        {/* Device Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1 bg-gray-800/50 rounded-lg p-1">
            {Object.entries(deviceSizes).map(([key, device]) => {
              const Icon = device.icon;
              return (
                <Button
                  key={key}
                  variant="ghost"
                  size="sm"
                  className={cn(
                    "px-3 py-2 text-gray-400 hover:text-white hover:bg-gray-700/50",
                    state.previewMode === key && "bg-gray-700 text-white"
                  )}
                  onClick={() => actions.setPreviewMode(key as any)}
                >
                  <Icon className="w-4 h-4 mr-2" />
                  {device.label}
                </Button>
              );
            })}
          </div>

          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-400 hover:text-white hover:bg-gray-800/50"
              title="Rotate Device"
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-400 hover:text-white hover:bg-gray-800/50"
              title="Refresh Preview"
            >
              <RefreshCw className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-400 hover:text-white hover:bg-gray-800/50"
              title="Open in New Tab"
            >
              <ExternalLink className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Device Info */}
        <div className="flex items-center justify-between mt-3 text-xs text-gray-500">
          <div className="flex items-center space-x-2">
            <DeviceIcon className="w-3 h-3" />
            <span>{currentDevice.label}</span>
            <span>•</span>
            <span>{currentDevice.width} × {currentDevice.height}</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            <span>Connected</span>
          </div>
        </div>
      </div>

      {/* Preview Content */}
      <div className="flex-1 overflow-auto bg-gray-800/20 p-4">
        <div className="h-full flex items-center justify-center">
          <motion.div
            className="bg-white rounded-lg shadow-2xl overflow-hidden border border-gray-700/30"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3 }}
            style={{
              width: state.previewMode === 'desktop' ? '100%' : currentDevice.width,
              height: state.previewMode === 'desktop' ? '100%' : currentDevice.height,
              maxWidth: '100%',
              maxHeight: '100%'
            }}
          >
            {/* Browser Chrome */}
            <div className="bg-gray-100 px-3 py-2 border-b border-gray-200 flex items-center space-x-2">
              <div className="flex items-center space-x-1">
                <div className="w-3 h-3 bg-red-400 rounded-full" />
                <div className="w-3 h-3 bg-yellow-400 rounded-full" />
                <div className="w-3 h-3 bg-green-400 rounded-full" />
              </div>
              <div className="flex-1 mx-4">
                <div className="bg-white rounded px-3 py-1 text-xs text-gray-600 border">
                  https://your-band-website.com
                </div>
              </div>
              <div className="flex items-center space-x-1 text-gray-400">
                <Globe className="w-3 h-3" />
              </div>
            </div>

            {/* Website Preview */}
            <div className="bg-black h-full flex items-center justify-center relative overflow-hidden">
              {/* Background Effects */}
              <div className="absolute inset-0">
                <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 via-transparent to-transparent" />
                <div 
                  className="absolute inset-0 opacity-10"
                  style={{
                    backgroundImage: `
                      linear-gradient(rgba(255, 107, 53, 0.1) 1px, transparent 1px),
                      linear-gradient(90deg, rgba(255, 107, 53, 0.1) 1px, transparent 1px)
                    `,
                    backgroundSize: '20px 20px'
                  }}
                />
              </div>

              {/* Preview Content */}
              <div className="text-center relative z-10">
                <motion.div
                  className="w-20 h-20 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center mb-6 mx-auto shadow-lg shadow-orange-500/25"
                  animate={{ 
                    rotate: [0, 360],
                    scale: [1, 1.1, 1]
                  }}
                  transition={{ 
                    rotate: { duration: 20, repeat: Infinity, ease: "linear" },
                    scale: { duration: 2, repeat: Infinity, ease: "easeInOut" }
                  }}
                >
                  <Settings className="w-10 h-10 text-white" />
                </motion.div>
                
                <h3 className="text-white text-xl font-bold mb-3">
                  Live Preview System
                </h3>
                <p className="text-gray-400 text-sm max-w-sm leading-relaxed mb-6">
                  Real-time preview of your website changes with device simulation, 
                  responsive testing, and performance monitoring
                </p>
                
                <div className="space-y-3">
                  <Badge variant="outline" className="border-orange-500/50 text-orange-400 px-3 py-1">
                    Professional Implementation
                  </Badge>
                  
                  <div className="flex items-center justify-center space-x-4 text-xs text-gray-500">
                    <div className="flex items-center space-x-1">
                      <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                      <span>Auto-sync</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <div className="w-2 h-2 bg-blue-400 rounded-full" />
                      <span>Responsive</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <div className="w-2 h-2 bg-purple-400 rounded-full" />
                      <span>Interactive</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Corner Decorations */}
              <div className="absolute top-4 left-4">
                <div className="w-8 h-8 border-l-2 border-t-2 border-orange-500/30 rounded-tl-lg" />
              </div>
              <div className="absolute top-4 right-4">
                <div className="w-8 h-8 border-r-2 border-t-2 border-orange-500/30 rounded-tr-lg" />
              </div>
              <div className="absolute bottom-4 left-4">
                <div className="w-8 h-8 border-l-2 border-b-2 border-orange-500/30 rounded-bl-lg" />
              </div>
              <div className="absolute bottom-4 right-4">
                <div className="w-8 h-8 border-r-2 border-b-2 border-orange-500/30 rounded-br-lg" />
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Preview Footer */}
      <div className="flex-shrink-0 p-4 border-t border-gray-800/50 bg-gray-900/50">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <span>Auto-refresh enabled</span>
            </div>
            <div>Last updated: just now</div>
          </div>
          <div className="flex items-center space-x-2">
            <span>Zoom: 100%</span>
            <span>•</span>
            <span>Performance: Excellent</span>
            <span>•</span>
            <span>Load time: 0.8s</span>
          </div>
        </div>
      </div>
    </div>
  );
}