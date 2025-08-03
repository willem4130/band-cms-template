/**
 * Live Preview - Real-time Page Preview with Device Views
 * Professional preview system with mobile/desktop responsive views
 */

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Monitor,
  Smartphone,
  Tablet,
  RotateCcw,
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  RefreshCw,
  ExternalLink,
  Zap,
  Layers,
  Settings
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Slider } from '@/components/ui/slider';
import { useCMS } from '@/contexts/cms-provider';

interface LivePreviewProps {
  elements: PageElement[];
  selectedElement?: string | null;
  onElementSelect?: (elementId: string) => void;
  className?: string;
}

interface PageElement {
  id: string;
  type: string;
  data: Record<string, any>;
  styles: Record<string, any>;
  position: { x: number; y: number };
  size: { width: string; height: string };
  isVisible: boolean;
  locked: boolean;
}

interface DevicePreset {
  name: string;
  width: number;
  height: number;
  icon: React.ComponentType<any>;
  category: 'mobile' | 'tablet' | 'desktop';
}

const devicePresets: DevicePreset[] = [
  { name: 'iPhone 14', width: 390, height: 844, icon: Smartphone, category: 'mobile' },
  { name: 'iPhone 14 Pro Max', width: 430, height: 932, icon: Smartphone, category: 'mobile' },
  { name: 'Samsung Galaxy', width: 360, height: 800, icon: Smartphone, category: 'mobile' },
  { name: 'iPad', width: 768, height: 1024, icon: Tablet, category: 'tablet' },
  { name: 'iPad Pro', width: 1024, height: 1366, icon: Tablet, category: 'tablet' },
  { name: 'MacBook Air', width: 1280, height: 800, icon: Monitor, category: 'desktop' },
  { name: 'Desktop HD', width: 1920, height: 1080, icon: Monitor, category: 'desktop' },
  { name: 'Desktop 4K', width: 2560, height: 1440, icon: Monitor, category: 'desktop' },
];

export function LivePreview({ 
  elements, 
  selectedElement, 
  onElementSelect, 
  className = "" 
}: LivePreviewProps) {
  const { actions } = useCMS();
  const previewRef = useRef<HTMLIFrameElement>(null);
  
  const [selectedDevice, setSelectedDevice] = useState<DevicePreset>(devicePresets[0]);
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [zoom, setZoom] = useState(100);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [showRulers, setShowRulers] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [previewMode, setPreviewMode] = useState<'interactive' | 'visual'>('interactive');

  // Get current viewport dimensions
  const getViewportDimensions = () => {
    const isLandscape = orientation === 'landscape';
    return {
      width: isLandscape ? selectedDevice.height : selectedDevice.width,
      height: isLandscape ? selectedDevice.width : selectedDevice.height,
    };
  };

  // Refresh preview
  const refreshPreview = () => {
    setIsLoading(true);
    if (previewRef.current) {
      previewRef.current.src = previewRef.current.src;
    }
    setTimeout(() => setIsLoading(false), 1000);
  };

  // Toggle device orientation
  const toggleOrientation = () => {
    setOrientation(prev => prev === 'portrait' ? 'landscape' : 'portrait');
    
    actions.addNotification({
      type: 'info',
      title: 'Orientation Changed',
      message: `Switched to ${orientation === 'portrait' ? 'landscape' : 'portrait'} mode`,
    });
  };

  // Handle device selection
  const handleDeviceSelect = (device: DevicePreset) => {
    setSelectedDevice(device);
    
    actions.addNotification({
      type: 'info',
      title: 'Device Changed',
      message: `Preview set to ${device.name}`,
    });
  };

  // Generate preview HTML
  const generatePreviewHTML = () => {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Live Preview</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      line-height: 1.6;
      background: #000;
      color: #fff;
      overflow-x: hidden;
    }
    .preview-element {
      position: absolute;
      transition: all 0.3s ease;
      cursor: pointer;
    }
    .preview-element:hover {
      outline: 2px solid #f97316;
      outline-offset: 2px;
    }
    .preview-element.selected {
      outline: 2px solid #f97316;
      outline-offset: 2px;
    }
    .grid-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      opacity: 0.1;
      background-image: 
        linear-gradient(rgba(255, 255, 255, 0.3) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255, 255, 255, 0.3) 1px, transparent 1px);
      background-size: 20px 20px;
    }
  </style>
</head>
<body>
  ${showGrid ? '<div class="grid-overlay"></div>' : ''}
  ${elements.filter(el => el.isVisible).map(element => `
    <div 
      class="preview-element ${selectedElement === element.id ? 'selected' : ''}"
      data-element-id="${element.id}"
      style="
        left: ${element.position.x}%;
        top: ${element.position.y}%; 
        width: ${element.size.width};
        height: ${element.size.height};
        background: ${element.styles.backgroundColor || '#1f2937'};
        color: ${element.styles.textColor || '#ffffff'};
        padding: ${element.styles.padding || '1rem'};
        border-radius: ${element.styles.borderRadius || '0.5rem'};
        ${element.styles.boxShadow ? `box-shadow: ${element.styles.boxShadow};` : ''}
      "
      onclick="parent.postMessage({type: 'elementSelect', elementId: '${element.id}'}, '*')"
    >
      <div style="display: flex; items-center: justify-center; height: 100%; text-align: center;">
        <div>
          <div style="font-weight: bold; margin-bottom: 0.5rem;">${element.type.toUpperCase()}</div>
          <div style="font-size: 0.875rem; opacity: 0.7;">
            ${element.data.title || element.data.content || 'Click to edit'}
          </div>
        </div>
      </div>
    </div>
  `).join('')}
  
  <script>
    // Handle element selection
    document.addEventListener('click', (e) => {
      const element = e.target.closest('.preview-element');
      if (element) {
        const elementId = element.dataset.elementId;
        parent.postMessage({type: 'elementSelect', elementId}, '*');
      }
    });
    
    // Handle responsive behavior
    window.addEventListener('resize', () => {
      parent.postMessage({type: 'resize', width: window.innerWidth, height: window.innerHeight}, '*');
    });
  </script>
</body>
</html>
    `;
  };

  // Handle messages from iframe
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data.type === 'elementSelect' && onElementSelect) {
        onElementSelect(event.data.elementId);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onElementSelect]);

  const { width, height } = getViewportDimensions();
  const scaledWidth = (width * zoom) / 100;
  const scaledHeight = (height * zoom) / 100;

  const DeviceIcon = selectedDevice.icon;

  return (
    <div className={`h-full flex flex-col bg-gray-950 ${className}`} data-testid="live-preview">
      {/* Preview Header */}
      <div className="flex-shrink-0 p-4 border-b border-gray-800">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <h2 className="text-lg font-semibold text-white">Live Preview</h2>
            <Badge variant="outline" className="text-gray-400">
              {selectedDevice.name}
            </Badge>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              onClick={refreshPreview}
              variant="ghost"
              size="sm"
              disabled={isLoading}
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
            
            <Button
              onClick={() => setIsFullscreen(!isFullscreen)}
              variant="ghost"
              size="sm"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </Button>
          </div>
        </div>

        {/* Device Selection */}
        <Tabs defaultValue="mobile" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-gray-800">
            <TabsTrigger value="mobile">Mobile</TabsTrigger>
            <TabsTrigger value="tablet">Tablet</TabsTrigger>
            <TabsTrigger value="desktop">Desktop</TabsTrigger>
          </TabsList>
          
          {(['mobile', 'tablet', 'desktop'] as const).map((category) => (
            <TabsContent key={category} value={category} className="mt-4">
              <div className="grid grid-cols-2 gap-2">
                {devicePresets
                  .filter(device => device.category === category)
                  .map((device) => (
                    <Button
                      key={device.name}
                      onClick={() => handleDeviceSelect(device)}
                      variant={selectedDevice.name === device.name ? 'default' : 'ghost'}
                      size="sm"
                      className="justify-start text-xs"
                    >
                      <device.icon className="w-3 h-3 mr-2" />
                      {device.name}
                    </Button>
                  ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>

        {/* Preview Controls */}
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-800">
          <div className="flex items-center space-x-2">
            <Button
              onClick={toggleOrientation}
              variant="ghost"
              size="sm"
              className="text-xs"
            >
              <RotateCcw className="w-3 h-3 mr-1" />
              {orientation === 'portrait' ? 'Portrait' : 'Landscape'}
            </Button>
            
            <Button
              onClick={() => setShowGrid(!showGrid)}
              variant={showGrid ? 'default' : 'ghost'}
              size="sm"
              className="text-xs"
            >
              <Layers className="w-3 h-3 mr-1" />
              Grid
            </Button>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs text-gray-400">Zoom:</span>
            <div className="w-20">
              <Slider
                value={[zoom]}
                onValueChange={([value]) => setZoom(value)}
                min={25}
                max={200}
                step={25}
                className="w-full"
              />
            </div>
            <span className="text-xs text-gray-400 min-w-[40px]">{zoom}%</span>
          </div>
        </div>
      </div>

      {/* Preview Area */}
      <div className="flex-1 overflow-auto bg-gray-800 p-4">
        <div 
          className="flex items-center justify-center min-h-full"
          style={{ 
            padding: isFullscreen ? '0' : '2rem' 
          }}
        >
          {/* Device Frame */}
          <motion.div
            className="relative bg-gray-900 rounded-xl shadow-2xl overflow-hidden"
            style={{
              width: Math.max(scaledWidth + 40, 300),
              height: Math.max(scaledHeight + 80, 200),
            }}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            {/* Device Header */}
            <div className="h-10 bg-gray-800 flex items-center justify-center border-b border-gray-700">
              <div className="flex items-center space-x-2">
                <DeviceIcon className="w-4 h-4 text-gray-400" />
                <span className="text-xs text-gray-400">{selectedDevice.name}</span>
                <Badge variant="outline" className="text-xs text-gray-500">
                  {width} × {height}
                </Badge>
              </div>
            </div>

            {/* Loading Overlay */}
            <AnimatePresence>
              {isLoading && (
                <motion.div
                  className="absolute inset-0 bg-black/50 flex items-center justify-center z-50"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <div className="flex items-center space-x-2 text-white">
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    <span>Refreshing preview...</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Preview Iframe */}
            <div 
              className="relative overflow-hidden bg-white"
              style={{
                width: scaledWidth,
                height: scaledHeight,
                margin: '20px auto',
                transform: `scale(${zoom / 100})`,
                transformOrigin: 'top center',
              }}
            >
              <iframe
                ref={previewRef}
                className="w-full h-full border-0"
                style={{
                  width: width,
                  height: height,
                  transform: `scale(${scaledWidth / width})`,
                  transformOrigin: 'top left',
                }}
                srcDoc={generatePreviewHTML()}
                title="Live Preview"
                sandbox="allow-scripts allow-same-origin"
              />
            </div>

            {/* Device Footer */}
            <div className="h-10 bg-gray-800 flex items-center justify-between px-4 border-t border-gray-700">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-400 rounded-full" />
                <span className="text-xs text-gray-400">Live</span>
              </div>
              
              <div className="flex items-center space-x-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 px-2 text-xs"
                  onClick={() => {
                    // Open in new window functionality
                    const newWindow = window.open('', '_blank', `width=${width},height=${height}`);
                    if (newWindow) {
                      newWindow.document.write(generatePreviewHTML());
                    }
                  }}
                >
                  <ExternalLink className="w-3 h-3 mr-1" />
                  Open
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Preview Stats */}
      <div className="flex-shrink-0 p-4 border-t border-gray-800">
        <div className="flex items-center justify-between text-xs text-gray-400">
          <div className="flex items-center space-x-4">
            <span>Elements: {elements.filter(el => el.isVisible).length}</span>
            <span>Viewport: {width} × {height}</span>
            <span>Zoom: {zoom}%</span>
          </div>
          
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-orange-400 rounded-full animate-pulse" />
            <span>Real-time preview</span>
          </div>
        </div>
      </div>
    </div>
  );
}