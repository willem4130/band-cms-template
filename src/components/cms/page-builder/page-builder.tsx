/**
 * Visual Page Builder - Professional Drag & Drop Interface
 * Advanced page building system with component library and live preview
 */

'use client';

import React, { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus,
  Layout,
  Type,
  Image,
  Video,
  Music,
  Calendar,
  Users,
  Mail,
  Phone,
  MapPin,
  Star,
  Heart,
  Zap,
  Layers,
  Eye,
  EyeOff,
  Settings,
  Copy,
  Trash2,
  Move,
  ArrowUp,
  ArrowDown,
  Smartphone,
  Monitor,
  Tablet,
  Save,
  Undo,
  Redo,
  Grid,
  Mouse
} from 'lucide-react';
import { useCMS } from '@/contexts/cms-provider';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LivePreview } from './live-preview';

// Page Builder Types
interface PageElement {
  id: string;
  type: 'hero' | 'about' | 'music' | 'tour' | 'gallery' | 'contact' | 'newsletter' | 'social' | 'text' | 'image' | 'video';
  data: Record<string, any>;
  styles: ElementStyles;
  position: { x: number; y: number };
  size: { width: string; height: string };
  isVisible: boolean;
  locked: boolean;
}

interface ElementStyles {
  backgroundColor?: string;
  textColor?: string;
  fontSize?: string;
  fontWeight?: string;
  padding?: string;
  margin?: string;
  borderRadius?: string;
  boxShadow?: string;
  animation?: string;
}

interface PageTemplate {
  id: string;
  name: string;
  description: string;
  thumbnail: string;
  elements: PageElement[];
  category: 'band' | 'artist' | 'dj' | 'venue' | 'label';
}

// Component Library Categories
const componentCategories = [
  {
    id: 'layout',
    name: 'Layout',
    icon: Layout,
    components: [
      { id: 'hero', name: 'Hero Section', icon: Zap, description: 'Main hero banner with title and CTA' },
      { id: 'about', name: 'About Section', icon: Users, description: 'About the band/artist information' },
      { id: 'two-column', name: 'Two Column', icon: Grid, description: 'Flexible two-column layout' },
    ]
  },
  {
    id: 'content',
    name: 'Content',
    icon: Type,
    components: [
      { id: 'text', name: 'Text Block', icon: Type, description: 'Rich text content block' },
      { id: 'image', name: 'Image', icon: Image, description: 'Single image with caption' },
      { id: 'gallery', name: 'Photo Gallery', icon: Image, description: 'Image gallery with lightbox' },
      { id: 'video', name: 'Video Player', icon: Video, description: 'Embedded video player' },
    ]
  },
  {
    id: 'music',
    name: 'Music',
    icon: Music,
    components: [
      { id: 'music-player', name: 'Music Player', icon: Music, description: 'Audio player for tracks' },
      { id: 'album-showcase', name: 'Album Showcase', icon: Star, description: 'Featured album display' },
      { id: 'discography', name: 'Discography', icon: Music, description: 'Complete album collection' },
    ]
  },
  {
    id: 'events',
    name: 'Events',
    icon: Calendar,
    components: [
      { id: 'tour-dates', name: 'Tour Dates', icon: Calendar, description: 'Upcoming shows and events' },
      { id: 'event-card', name: 'Event Card', icon: Calendar, description: 'Single event display' },
      { id: 'venue-info', name: 'Venue Info', icon: MapPin, description: 'Venue details and location' },
    ]
  },
  {
    id: 'social',
    name: 'Social',
    icon: Heart,
    components: [
      { id: 'social-links', name: 'Social Links', icon: Heart, description: 'Social media icons' },
      { id: 'newsletter', name: 'Newsletter', icon: Mail, description: 'Email signup form' },
      { id: 'contact-form', name: 'Contact Form', icon: Phone, description: 'Contact form with validation' },
    ]
  }
];

// Page Templates
const pageTemplates: PageTemplate[] = [
  {
    id: 'band-landing',
    name: 'Band Landing',
    description: 'Complete landing page for rock/pop bands',
    thumbnail: '/templates/band-landing.jpg',
    category: 'band',
    elements: []
  },
  {
    id: 'artist-showcase',
    name: 'Artist Showcase',
    description: 'Solo artist portfolio and music showcase',
    thumbnail: '/templates/artist-showcase.jpg',
    category: 'artist',
    elements: []
  },
  {
    id: 'dj-profile',
    name: 'DJ Profile',
    description: 'Electronic music DJ profile and mixes',
    thumbnail: '/templates/dj-profile.jpg',
    category: 'dj',
    elements: []
  }
];

export function PageBuilder() {
  const { state, actions } = useCMS();
  const canvasRef = useRef<HTMLDivElement>(null);
  
  const [elements, setElements] = useState<PageElement[]>([]);
  const [selectedElement, setSelectedElement] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [showGrid, setShowGrid] = useState(true);
  const [showPreview, setShowPreview] = useState(false);
  const [history, setHistory] = useState<PageElement[][]>([[]]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [draggedComponent, setDraggedComponent] = useState<string | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  // Add element to canvas
  const addElement = useCallback((componentType: string, position?: { x: number; y: number }) => {
    const newElement: PageElement = {
      id: crypto.randomUUID(),
      type: componentType as any,
      data: getDefaultData(componentType),
      styles: getDefaultStyles(componentType),
      position: position || { x: 50, y: 50 },
      size: getDefaultSize(componentType),
      isVisible: true,
      locked: false,
    };

    const newElements = [...elements, newElement];
    setElements(newElements);
    
    // Update history
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newElements);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);

    setSelectedElement(newElement.id);
    
    actions.addNotification({
      type: 'success',
      title: 'Component Added',
      message: `${componentType} component added to page.`,
    });
  }, [elements, history, historyIndex, actions]);

  // Update element
  const updateElement = useCallback((elementId: string, updates: Partial<PageElement>) => {
    const newElements = elements.map(el => 
      el.id === elementId ? { ...el, ...updates } : el
    );
    setElements(newElements);
    
    // Update history
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newElements);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  }, [elements, history, historyIndex]);

  // Delete element
  const deleteElement = useCallback((elementId: string) => {
    const newElements = elements.filter(el => el.id !== elementId);
    setElements(newElements);
    
    if (selectedElement === elementId) {
      setSelectedElement(null);
    }
    
    // Update history
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newElements);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    
    actions.addNotification({
      type: 'success',
      title: 'Component Deleted',
      message: 'Component removed from page.',
    });
  }, [elements, selectedElement, history, historyIndex, actions]);

  // Undo/Redo
  const undo = useCallback(() => {
    if (historyIndex > 0) {
      const prevIndex = historyIndex - 1;
      setHistoryIndex(prevIndex);
      setElements(history[prevIndex]);
    }
  }, [history, historyIndex]);

  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      setHistoryIndex(nextIndex);
      setElements(history[nextIndex]);
    }
  }, [history, historyIndex]);

  // Handle component drag and drop
  const handleDragStart = (componentType: string) => {
    setDraggedComponent(componentType);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(true);
  };

  const handleDragLeave = () => {
    setIsDraggingOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
    
    if (!draggedComponent || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    addElement(draggedComponent, { x, y });
    setDraggedComponent(null);
  };

  // Get viewport dimensions based on view mode
  const getViewportDimensions = () => {
    switch (viewMode) {
      case 'mobile':
        return { width: '375px', height: '812px' };
      case 'tablet':
        return { width: '768px', height: '1024px' };
      default:
        return { width: '100%', height: '100%' };
    }
  };

  return (
    <div className="h-full flex bg-gray-950" data-testid="page-builder">
      {/* Component Library Sidebar */}
      <motion.div
        className="w-80 bg-gray-900 border-r border-gray-800 flex flex-col"
        initial={{ x: -320 }}
        animate={{ x: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      >
        {/* Header */}
        <div className="p-4 border-b border-gray-800">
          <h2 className="text-lg font-semibold text-white mb-2">Page Builder</h2>
          <p className="text-sm text-gray-400">Drag components to canvas</p>
        </div>

        {/* Templates */}
        <div className="p-4 border-b border-gray-800">
          <h3 className="text-sm font-medium text-white mb-3">Templates</h3>
          <div className="grid grid-cols-1 gap-2">
            {pageTemplates.slice(0, 2).map((template) => (
              <Card 
                key={template.id}
                className="bg-gray-800 border-gray-700 cursor-pointer hover:bg-gray-750 transition-colors"
                onClick={() => {
                  // Load template logic would go here
                  actions.addNotification({
                    type: 'info',
                    title: 'Template Loading',
                    message: `${template.name} template will be available soon.`,
                  });
                }}
              >
                <CardContent className="p-3">
                  <div className="text-sm font-medium text-white">{template.name}</div>
                  <div className="text-xs text-gray-400 mt-1">{template.description}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Component Categories */}
        <div className="flex-1 overflow-auto">
          <Tabs defaultValue="layout" className="h-full">
            <TabsList className="grid w-full grid-cols-3 bg-gray-800 m-4">
              <TabsTrigger value="layout" className="text-xs">Layout</TabsTrigger>
              <TabsTrigger value="content" className="text-xs">Content</TabsTrigger>
              <TabsTrigger value="music" className="text-xs">Music</TabsTrigger>
            </TabsList>
            
            {componentCategories.slice(0, 3).map((category) => (
              <TabsContent key={category.id} value={category.id} className="p-4 pt-0">
                <div className="space-y-2">
                  {category.components.map((component) => (
                    <motion.div
                      key={component.id}
                      draggable
                      onDragStart={() => handleDragStart(component.id)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="p-3 bg-gray-800 rounded-lg border border-gray-700 cursor-move hover:border-orange-500/50 transition-colors"
                      data-testid={`component-${component.id}`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-orange-500/20 rounded-lg flex items-center justify-center">
                          <component.icon className="w-4 h-4 text-orange-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-white">{component.name}</div>
                          <div className="text-xs text-gray-400 truncate">{component.description}</div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </motion.div>

      {/* Main Canvas Area */}
      <div className="flex-1 flex flex-col">
        {/* Toolbar */}
        <div className="h-16 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-4">
          <div className="flex items-center space-x-2">
            {/* Undo/Redo */}
            <Button
              onClick={undo}
              disabled={historyIndex <= 0}
              variant="ghost"
              size="sm"
            >
              <Undo className="w-4 h-4" />
            </Button>
            <Button
              onClick={redo}
              disabled={historyIndex >= history.length - 1}
              variant="ghost"
              size="sm"
            >
              <Redo className="w-4 h-4" />
            </Button>

            <div className="w-px h-6 bg-gray-700 mx-2" />

            {/* View Mode Toggle */}
            <div className="flex rounded-md overflow-hidden border border-gray-700">
              <Button
                onClick={() => setViewMode('desktop')}
                variant={viewMode === 'desktop' ? 'default' : 'ghost'}
                size="sm"
                className="rounded-none"
              >
                <Monitor className="w-4 h-4" />
              </Button>
              <Button
                onClick={() => setViewMode('tablet')}
                variant={viewMode === 'tablet' ? 'default' : 'ghost'}
                size="sm"
                className="rounded-none"
              >
                <Tablet className="w-4 h-4" />
              </Button>
              <Button
                onClick={() => setViewMode('mobile')}
                variant={viewMode === 'mobile' ? 'default' : 'ghost'}
                size="sm"
                className="rounded-none"
              >
                <Smartphone className="w-4 h-4" />
              </Button>
            </div>

            <div className="w-px h-6 bg-gray-700 mx-2" />

            {/* Grid Toggle */}
            <Button
              onClick={() => setShowGrid(!showGrid)}
              variant={showGrid ? 'default' : 'ghost'}
              size="sm"
            >
              <Grid className="w-4 h-4" />
            </Button>
          </div>

          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="text-gray-400">
              {elements.length} components
            </Badge>
            
            <Button
              onClick={() => setShowPreview(!showPreview)}
              variant={showPreview ? 'default' : 'ghost'}
              size="sm"
            >
              {showPreview ? <EyeOff className="w-4 h-4 mr-2" /> : <Eye className="w-4 h-4 mr-2" />}
              Preview
            </Button>

            <Button variant="ghost" size="sm">
              <Save className="w-4 h-4 mr-2" />
              Save
            </Button>
          </div>
        </div>

        {/* Canvas & Preview */}
        <div className="flex-1 flex overflow-hidden">
          {/* Canvas */}
          <div className={`${showPreview ? 'w-1/2' : 'w-full'} overflow-auto bg-gray-800 p-8 transition-all duration-300`}>
            <div className="flex justify-center">
              <motion.div
              ref={canvasRef}
              className={`bg-white rounded-lg shadow-2xl overflow-hidden relative ${
                isDraggingOver ? 'ring-2 ring-orange-500' : ''
              }`}
              style={getViewportDimensions()}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              data-testid="page-canvas"
            >
              {/* Grid Overlay */}
              {showGrid && (
                <div 
                  className="absolute inset-0 pointer-events-none opacity-10"
                  style={{
                    backgroundImage: `
                      linear-gradient(rgba(0, 0, 0, 0.1) 1px, transparent 1px),
                      linear-gradient(90deg, rgba(0, 0, 0, 0.1) 1px, transparent 1px)
                    `,
                    backgroundSize: '20px 20px'
                  }}
                />
              )}

              {/* Drop Zone Message */}
              {elements.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center text-gray-400">
                  <div className="text-center">
                    <Mouse className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p className="text-lg font-medium">Drag components here</p>
                    <p className="text-sm">Start building your page</p>
                  </div>
                </div>
              )}

              {/* Elements */}
              <AnimatePresence>
                {elements.map((element) => (
                  <PageElement
                    key={element.id}
                    element={element}
                    isSelected={selectedElement === element.id}
                    onSelect={() => setSelectedElement(element.id)}
                    onUpdate={(updates) => updateElement(element.id, updates)}
                    onDelete={() => deleteElement(element.id)}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          </div>
        </div>

          {/* Live Preview Panel */}
          <AnimatePresence>
            {showPreview && (
              <motion.div
                className="w-1/2 border-l border-gray-800"
                initial={{ x: '100%', opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: '100%', opacity: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              >
                <LivePreview
                  elements={elements}
                  selectedElement={selectedElement}
                  onElementSelect={setSelectedElement}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Properties Panel */}
      <AnimatePresence>
        {selectedElement && (
          <motion.div
            className="w-80 bg-gray-900 border-l border-gray-800"
            initial={{ x: 320 }}
            animate={{ x: 0 }}
            exit={{ x: 320 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            <ElementProperties
              element={elements.find(el => el.id === selectedElement)}
              onUpdate={(updates) => selectedElement && updateElement(selectedElement, updates)}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Individual page element component
function PageElement({ 
  element, 
  isSelected, 
  onSelect, 
  onUpdate, 
  onDelete 
}: {
  element: PageElement;
  isSelected: boolean;
  onSelect: () => void;
  onUpdate: (updates: Partial<PageElement>) => void;
  onDelete: () => void;
}) {
  const [isDragging, setIsDragging] = useState(false);

  return (
    <motion.div
      className={`absolute cursor-pointer ${
        isSelected ? 'ring-2 ring-orange-500' : 'hover:ring-1 hover:ring-gray-400'
      }`}
      style={{
        left: `${element.position.x}%`,
        top: `${element.position.y}%`,
        width: element.size.width,
        height: element.size.height,
      }}
      onClick={onSelect}
      whileHover={{ scale: isSelected ? 1 : 1.02 }}
      drag
      onDragStart={() => setIsDragging(true)}
      onDragEnd={(_, info) => {
        setIsDragging(false);
        // Update position based on drag
        const canvas = document.querySelector('[data-testid="page-canvas"]') as HTMLElement;
        if (canvas) {
          const rect = canvas.getBoundingClientRect();
          const x = ((info.point.x - rect.left) / rect.width) * 100;
          const y = ((info.point.y - rect.top) / rect.height) * 100;
          onUpdate({ position: { x: Math.max(0, Math.min(90, x)), y: Math.max(0, Math.min(90, y)) } });
        }
      }}
      data-testid={`element-${element.id}`}
    >
      {/* Element Content */}
      <div className="w-full h-full bg-gray-100 border-2 border-dashed border-gray-300 rounded flex items-center justify-center">
        <div className="text-center">
          <div className="text-sm font-medium text-gray-600">{element.type}</div>
          <div className="text-xs text-gray-400 mt-1">Click to edit</div>
        </div>
      </div>

      {/* Selection Controls */}
      {isSelected && (
        <div className="absolute -top-8 left-0 flex space-x-1">
          <Button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            variant="destructive"
            size="sm"
            className="h-6 px-2"
          >
            <Trash2 className="w-3 h-3" />
          </Button>
          <Button
            onClick={(e) => {
              e.stopPropagation();
              // Copy functionality would go here
            }}
            variant="ghost"
            size="sm"
            className="h-6 px-2 bg-gray-800 text-white"
          >
            <Copy className="w-3 h-3" />
          </Button>
        </div>
      )}
    </motion.div>
  );
}

// Element properties panel
function ElementProperties({ 
  element, 
  onUpdate 
}: {
  element?: PageElement;
  onUpdate: (updates: Partial<PageElement>) => void;
}) {
  if (!element) return null;

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-gray-800">
        <h3 className="text-lg font-semibold text-white">Properties</h3>
        <p className="text-sm text-gray-400">{element.type} element</p>
      </div>

      <div className="flex-1 overflow-auto p-4 space-y-4">
        {/* Basic Properties */}
        <div>
          <h4 className="text-sm font-medium text-white mb-2">Basic</h4>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-300">Visible</span>
              <Button
                onClick={() => onUpdate({ isVisible: !element.isVisible })}
                variant={element.isVisible ? 'default' : 'ghost'}
                size="sm"
              >
                {element.isVisible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </Button>
            </div>
          </div>
        </div>

        {/* Position & Size */}
        <div>
          <h4 className="text-sm font-medium text-white mb-2">Position & Size</h4>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <label className="text-gray-400 block mb-1">X</label>
              <div className="text-white">{Math.round(element.position.x)}%</div>
            </div>
            <div>
              <label className="text-gray-400 block mb-1">Y</label>
              <div className="text-white">{Math.round(element.position.y)}%</div>
            </div>
            <div>
              <label className="text-gray-400 block mb-1">Width</label>
              <div className="text-white">{element.size.width}</div>
            </div>
            <div>
              <label className="text-gray-400 block mb-1">Height</label>
              <div className="text-white">{element.size.height}</div>
            </div>
          </div>
        </div>

        {/* Style Properties */}
        <div>
          <h4 className="text-sm font-medium text-white mb-2">Styles</h4>
          <p className="text-xs text-gray-500">Advanced styling options coming soon</p>
        </div>
      </div>
    </div>
  );
}

// Helper functions
function getDefaultData(componentType: string): Record<string, any> {
  switch (componentType) {
    case 'hero':
      return { title: 'Welcome to Our Band', subtitle: 'Experience the music', buttonText: 'Listen Now' };
    case 'text':
      return { content: 'Your text content goes here...' };
    case 'image':
      return { src: '', alt: 'Image description', caption: '' };
    default:
      return {};
  }
}

function getDefaultStyles(componentType: string): ElementStyles {
  return {
    backgroundColor: 'transparent',
    textColor: '#000000',
    padding: '1rem',
    borderRadius: '0.5rem',
  };
}

function getDefaultSize(componentType: string): { width: string; height: string } {
  switch (componentType) {
    case 'hero':
      return { width: '80%', height: '300px' };
    case 'text':
      return { width: '60%', height: '100px' };
    case 'image':
      return { width: '40%', height: '200px' };
    default:
      return { width: '50%', height: '150px' };
  }
}