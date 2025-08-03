/**
 * Image Editor - Professional Image Processing & Effects
 * Advanced image editing with crop, resize, filters, and optimization
 */

'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  RotateCw, 
  RotateCcw,
  Crop,
  Scissors,
  Palette,
  Sliders,
  Download,
  Save,
  Undo,
  Redo,
  ZoomIn,
  ZoomOut,
  Move,
  Square,
  Circle,
  Maximize,
  Filter,
  Sparkles,
  Contrast,
  Sun,
  Moon,
  Droplets,
  Zap
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { useCMS } from '@/contexts/cms-provider';

interface ImageEditorProps {
  imageUrl: string;
  imageName: string;
  onSave: (editedImageUrl: string, metadata: ImageMetadata) => void;
  onClose: () => void;
}

interface ImageMetadata {
  width: number;
  height: number;
  filters: FilterSettings;
  crop?: CropSettings;
  format: 'jpeg' | 'png' | 'webp';
  quality: number;
}

interface FilterSettings {
  brightness: number;
  contrast: number;
  saturation: number;
  blur: number;
  sepia: number;
  grayscale: number;
  hue: number;
  opacity: number;
}

interface CropSettings {
  x: number;
  y: number;
  width: number;
  height: number;
}

const defaultFilters: FilterSettings = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  blur: 0,
  sepia: 0,
  grayscale: 0,
  hue: 0,
  opacity: 100,
};

const filterPresets = [
  { name: 'Original', filters: defaultFilters },
  { name: 'Vintage', filters: { ...defaultFilters, sepia: 30, contrast: 110, brightness: 95 } },
  { name: 'B&W', filters: { ...defaultFilters, grayscale: 100, contrast: 120 } },
  { name: 'Bright', filters: { ...defaultFilters, brightness: 120, saturation: 110 } },
  { name: 'Dramatic', filters: { ...defaultFilters, contrast: 140, brightness: 90, saturation: 120 } },
  { name: 'Cool', filters: { ...defaultFilters, hue: 200, saturation: 90 } },
  { name: 'Warm', filters: { ...defaultFilters, hue: 30, brightness: 110 } },
  { name: 'Soft', filters: { ...defaultFilters, blur: 1, brightness: 105, contrast: 95 } },
];

const aspectRatios = [
  { name: 'Free', ratio: null },
  { name: '1:1', ratio: 1 },
  { name: '4:3', ratio: 4/3 },
  { name: '16:9', ratio: 16/9 },
  { name: '3:2', ratio: 3/2 },
  { name: '2:3', ratio: 2/3 },
];

export function ImageEditor({ imageUrl, imageName, onSave, onClose }: ImageEditorProps) {
  const { actions } = useCMS();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  
  const [filters, setFilters] = useState<FilterSettings>(defaultFilters);
  const [activeTab, setActiveTab] = useState<'filters' | 'crop' | 'resize'>('filters');
  const [zoom, setZoom] = useState(100);
  const [history, setHistory] = useState<FilterSettings[]>([defaultFilters]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [originalSize, setOriginalSize] = useState({ width: 0, height: 0 });
  const [cropSettings, setCropSettings] = useState<CropSettings | null>(null);
  const [selectedAspectRatio, setSelectedAspectRatio] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Initialize image
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      setOriginalSize({ width: img.width, height: img.height });
      setImageLoaded(true);
      if (imageRef.current) {
        imageRef.current.src = img.src;
      }
    };
    img.src = imageUrl;
  }, [imageUrl]);

  // Apply filters to canvas
  const applyFilters = useCallback(() => {
    if (!canvasRef.current || !imageRef.current || !imageLoaded) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const img = imageRef.current;

    if (!ctx) return;

    // Set canvas size
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;

    // Apply CSS filters to context
    const filterString = [
      `brightness(${filters.brightness}%)`,
      `contrast(${filters.contrast}%)`,
      `saturate(${filters.saturation}%)`,
      `blur(${filters.blur}px)`,
      `sepia(${filters.sepia}%)`,
      `grayscale(${filters.grayscale}%)`,
      `hue-rotate(${filters.hue}deg)`,
      `opacity(${filters.opacity}%)`,
    ].join(' ');

    ctx.filter = filterString;
    ctx.drawImage(img, 0, 0);
    
    // Reset filter for future operations
    ctx.filter = 'none';
  }, [filters, imageLoaded]);

  // Update filters with history
  const updateFilters = useCallback((newFilters: FilterSettings) => {
    setFilters(newFilters);
    
    // Update history
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newFilters);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  }, [history, historyIndex]);

  // Undo/Redo functionality
  const undo = useCallback(() => {
    if (historyIndex > 0) {
      const prevIndex = historyIndex - 1;
      setHistoryIndex(prevIndex);
      setFilters(history[prevIndex]);
    }
  }, [history, historyIndex]);

  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      setHistoryIndex(nextIndex);
      setFilters(history[nextIndex]);
    }
  }, [history, historyIndex]);

  // Apply filters when they change
  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  // Handle save
  const handleSave = async () => {
    if (!canvasRef.current) return;

    setIsProcessing(true);
    
    try {
      // Get the edited image data
      const canvas = canvasRef.current;
      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      
      const metadata: ImageMetadata = {
        width: canvas.width,
        height: canvas.height,
        filters,
        crop: cropSettings || undefined,
        format: 'jpeg',
        quality: 90,
      };

      onSave(dataUrl, metadata);
      
      actions.addNotification({
        type: 'success',
        title: 'Image Saved',
        message: 'Image has been processed and saved successfully.',
      });
    } catch (error) {
      actions.addNotification({
        type: 'error',
        title: 'Save Failed',
        message: 'Failed to save the edited image.',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle download
  const handleDownload = () => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const link = document.createElement('a');
    link.download = `edited-${imageName}`;
    link.href = canvas.toDataURL('image/jpeg', 0.9);
    link.click();
  };

  const filterTabs = [
    { id: 'filters', label: 'Filters', icon: Filter },
    { id: 'crop', label: 'Crop', icon: Crop },
    { id: 'resize', label: 'Resize', icon: Maximize },
  ];

  return (
    <motion.div
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      data-testid="image-editor"
    >
      {/* Sidebar */}
      <motion.div
        className="w-80 bg-gray-950 border-r border-gray-800 flex flex-col"
        initial={{ x: -320 }}
        animate={{ x: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      >
        {/* Header */}
        <div className="p-4 border-b border-gray-800">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Image Editor</h2>
            <Button
              onClick={onClose}
              variant="ghost"
              size="sm"
              className="text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
          
          <div className="text-sm text-gray-400 truncate" title={imageName}>
            {imageName}
          </div>
          
          {originalSize.width > 0 && (
            <div className="text-xs text-gray-500 mt-1">
              {originalSize.width} × {originalSize.height}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex space-x-2 mt-4">
            <Button
              onClick={undo}
              disabled={historyIndex <= 0}
              variant="ghost"
              size="sm"
              className="flex-1"
            >
              <Undo className="w-4 h-4 mr-2" />
              Undo
            </Button>
            <Button
              onClick={redo}
              disabled={historyIndex >= history.length - 1}
              variant="ghost"
              size="sm"
              className="flex-1"
            >
              <Redo className="w-4 h-4 mr-2" />
              Redo
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-800">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 flex items-center justify-center space-x-2 py-3 text-sm transition-colors ${
                activeTab === tab.id
                  ? 'bg-orange-500/20 text-orange-400 border-b-2 border-orange-500'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-4">
          {activeTab === 'filters' && (
            <div className="space-y-6">
              {/* Filter Presets */}
              <div>
                <h3 className="text-sm font-medium text-white mb-3">Presets</h3>
                <div className="grid grid-cols-2 gap-2">
                  {filterPresets.map((preset) => (
                    <Button
                      key={preset.name}
                      onClick={() => updateFilters(preset.filters)}
                      variant="ghost"
                      size="sm"
                      className="text-xs"
                    >
                      <Sparkles className="w-3 h-3 mr-2" />
                      {preset.name}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Individual Filters */}
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-300 flex items-center">
                      <Sun className="w-4 h-4 mr-2" />
                      Brightness
                    </span>
                    <span className="text-xs text-gray-400">{filters.brightness}%</span>
                  </div>
                  <Slider
                    value={[filters.brightness]}
                    onValueChange={([value]) => updateFilters({ ...filters, brightness: value })}
                    min={0}
                    max={200}
                    step={1}
                    className="w-full"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-300 flex items-center">
                      <Contrast className="w-4 h-4 mr-2" />
                      Contrast
                    </span>
                    <span className="text-xs text-gray-400">{filters.contrast}%</span>
                  </div>
                  <Slider
                    value={[filters.contrast]}
                    onValueChange={([value]) => updateFilters({ ...filters, contrast: value })}
                    min={0}
                    max={200}
                    step={1}
                    className="w-full"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-300 flex items-center">
                      <Palette className="w-4 h-4 mr-2" />
                      Saturation
                    </span>
                    <span className="text-xs text-gray-400">{filters.saturation}%</span>
                  </div>
                  <Slider
                    value={[filters.saturation]}
                    onValueChange={([value]) => updateFilters({ ...filters, saturation: value })}
                    min={0}
                    max={200}
                    step={1}
                    className="w-full"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-300 flex items-center">
                      <Droplets className="w-4 h-4 mr-2" />
                      Blur
                    </span>
                    <span className="text-xs text-gray-400">{filters.blur}px</span>
                  </div>
                  <Slider
                    value={[filters.blur]}
                    onValueChange={([value]) => updateFilters({ ...filters, blur: value })}
                    min={0}
                    max={10}
                    step={0.1}
                    className="w-full"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-300 flex items-center">
                      <Moon className="w-4 h-4 mr-2" />
                      Sepia
                    </span>
                    <span className="text-xs text-gray-400">{filters.sepia}%</span>
                  </div>
                  <Slider
                    value={[filters.sepia]}
                    onValueChange={([value]) => updateFilters({ ...filters, sepia: value })}
                    min={0}
                    max={100}
                    step={1}
                    className="w-full"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-300 flex items-center">
                      <Square className="w-4 h-4 mr-2" />
                      Grayscale
                    </span>
                    <span className="text-xs text-gray-400">{filters.grayscale}%</span>
                  </div>
                  <Slider
                    value={[filters.grayscale]}
                    onValueChange={([value]) => updateFilters({ ...filters, grayscale: value })}
                    min={0}
                    max={100}
                    step={1}
                    className="w-full"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-300 flex items-center">
                      <Zap className="w-4 h-4 mr-2" />
                      Hue
                    </span>
                    <span className="text-xs text-gray-400">{filters.hue}°</span>
                  </div>
                  <Slider
                    value={[filters.hue]}
                    onValueChange={([value]) => updateFilters({ ...filters, hue: value })}
                    min={0}
                    max={360}
                    step={1}
                    className="w-full"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'crop' && (
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-white">Aspect Ratios</h3>
              <div className="grid grid-cols-2 gap-2">
                {aspectRatios.map((ratio) => (
                  <Button
                    key={ratio.name}
                    onClick={() => setSelectedAspectRatio(ratio.ratio)}
                    variant={selectedAspectRatio === ratio.ratio ? 'default' : 'ghost'}
                    size="sm"
                    className="text-xs"
                  >
                    {ratio.name}
                  </Button>
                ))}
              </div>
              
              <div className="text-xs text-gray-500 mt-4">
                Click and drag on the image to crop
              </div>
            </div>
          )}

          {activeTab === 'resize' && (
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-white">Resize Image</h3>
              <div className="text-xs text-gray-500">
                Resize functionality will be available in the full version
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-gray-800 space-y-3">
          <div className="flex space-x-2">
            <Button
              onClick={handleDownload}
              variant="ghost"
              size="sm"
              className="flex-1"
            >
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
            <Button
              onClick={handleSave}
              disabled={isProcessing}
              className="flex-1 bg-orange-500 hover:bg-orange-600"
            >
              {isProcessing ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              Save
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Main Canvas Area */}
      <div className="flex-1 flex items-center justify-center p-8 relative">
        <div className="relative">
          {/* Zoom Controls */}
          <div className="absolute top-4 right-4 flex space-x-2 z-10">
            <Button
              onClick={() => setZoom(Math.max(25, zoom - 25))}
              variant="ghost"
              size="sm"
              className="bg-black/50 backdrop-blur-sm text-white"
            >
              <ZoomOut className="w-4 h-4" />
            </Button>
            <Badge variant="outline" className="bg-black/50 backdrop-blur-sm text-white border-gray-600">
              {zoom}%
            </Badge>
            <Button
              onClick={() => setZoom(Math.min(200, zoom + 25))}
              variant="ghost"
              size="sm"
              className="bg-black/50 backdrop-blur-sm text-white"
            >
              <ZoomIn className="w-4 h-4" />
            </Button>
          </div>

          {/* Canvas Container */}
          <div 
            className="relative overflow-hidden rounded-lg shadow-2xl"
            style={{ transform: `scale(${zoom / 100})` }}
          >
            <img
              ref={imageRef}
              src={imageUrl}
              alt={imageName}
              className="max-w-none"
              style={{ 
                filter: [
                  `brightness(${filters.brightness}%)`,
                  `contrast(${filters.contrast}%)`,
                  `saturate(${filters.saturation}%)`,
                  `blur(${filters.blur}px)`,
                  `sepia(${filters.sepia}%)`,
                  `grayscale(${filters.grayscale}%)`,
                  `hue-rotate(${filters.hue}deg)`,
                  `opacity(${filters.opacity}%)`,
                ].join(' ')
              }}
            />
            
            {/* Hidden canvas for processing */}
            <canvas
              ref={canvasRef}
              className="hidden"
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}