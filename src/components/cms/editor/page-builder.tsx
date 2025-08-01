'use client';

import React, { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import { 
  Plus,
  Grip,
  Eye,
  Settings,
  Copy,
  Trash2,
  Undo,
  Redo,
  Save,
  Layout,
  Type,
  Image as ImageIcon,
  Video,
  Music,
  Calendar,
  Users,
  Grid,
  Layers,
  Monitor,
  Tablet,
  Smartphone,
  MousePointer,
  Move,
  Edit,
  ChevronDown,
  ChevronRight,
  Zap,
  Sparkles,
  Square,
  Circle
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface PageSection {
  id: string;
  type: 'hero' | 'about' | 'music' | 'gallery' | 'events' | 'contact' | 'custom';
  title: string;
  content: any;
  settings: {
    background: string;
    padding: string;
    alignment: 'left' | 'center' | 'right';
    animation: string;
    visible: boolean;
  };
  isEditing?: boolean;
}

interface ComponentTemplate {
  id: string;
  name: string;
  category: 'content' | 'media' | 'interactive' | 'layout';
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  preview: string;
}

type DeviceView = 'desktop' | 'tablet' | 'mobile';
type ToolMode = 'select' | 'edit' | 'drag';

export function PageBuilder() {
  const [sections, setSections] = useState<PageSection[]>([
    {
      id: '1',
      type: 'hero',
      title: 'Hero Section',
      content: {
        headline: 'Welcome to Our Band',
        subheadline: 'Experience the energy of live music',
        backgroundImage: '/images/hero/neon-voltage-live.png',
        ctaText: 'Listen Now',
        ctaLink: '#music'
      },
      settings: {
        background: 'gradient',
        padding: 'large',
        alignment: 'center',
        animation: 'fade-in',
        visible: true
      }
    },
    {
      id: '2',
      type: 'about',
      title: 'About Section',
      content: {
        title: 'About the Band',
        text: 'We are a passionate group of musicians bringing you the best in modern rock.',
        image: '/images/band-photo.jpg'
      },
      settings: {
        background: 'transparent',
        padding: 'medium',
        alignment: 'left',
        animation: 'slide-up',
        visible: true
      }
    }
  ]);

  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const [deviceView, setDeviceView] = useState<DeviceView>('desktop');
  const [toolMode, setToolMode] = useState<ToolMode>('select');
  const [showComponentLibrary, setShowComponentLibrary] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [history, setHistory] = useState<PageSection[][]>([sections]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const componentTemplates: ComponentTemplate[] = [
    {
      id: 'hero-banner',
      name: 'Hero Banner',
      category: 'content',
      icon: Layout,
      description: 'Large banner with title, subtitle and CTA',
      preview: '/previews/hero-banner.jpg'
    },
    {
      id: 'text-block',
      name: 'Text Block',
      category: 'content',
      icon: Type,
      description: 'Rich text editor with formatting options',
      preview: '/previews/text-block.jpg'
    },
    {
      id: 'image-gallery',
      name: 'Image Gallery',
      category: 'media',
      icon: ImageIcon,
      description: 'Responsive image grid with lightbox',
      preview: '/previews/image-gallery.jpg'
    },
    {
      id: 'video-player',
      name: 'Video Player',
      category: 'media',
      icon: Video,
      description: 'Embedded video player with controls',
      preview: '/previews/video-player.jpg'
    },
    {
      id: 'music-player',
      name: 'Music Player',
      category: 'interactive',
      icon: Music,
      description: 'Audio player with playlist support',
      preview: '/previews/music-player.jpg'
    },
    {
      id: 'event-list',
      name: 'Event List',
      category: 'content',
      icon: Calendar,
      description: 'Upcoming shows and events',
      preview: '/previews/event-list.jpg'
    },
    {
      id: 'contact-form',
      name: 'Contact Form',
      category: 'interactive',
      icon: Users,
      description: 'Contact form with validation',
      preview: '/previews/contact-form.jpg'
    },
    {
      id: 'two-column',
      name: 'Two Column',
      category: 'layout',
      icon: Grid,
      description: 'Split content into two columns',
      preview: '/previews/two-column.jpg'
    }
  ];

  const addToHistory = useCallback((newSections: PageSection[]) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newSections);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setHasUnsavedChanges(true);
  }, [history, historyIndex]);

  const undo = useCallback(() => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setSections(history[historyIndex - 1]);
    }
  }, [history, historyIndex]);

  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setSections(history[historyIndex + 1]);
    }
  }, [history, historyIndex]);

  const addSection = useCallback((template: ComponentTemplate) => {
    const newSection: PageSection = {
      id: Date.now().toString(),
      type: 'custom',
      title: template.name,
      content: {
        template: template.id,
        data: {}
      },
      settings: {
        background: 'transparent',
        padding: 'medium',
        alignment: 'center',
        animation: 'fade-in',
        visible: true
      }
    };

    const newSections = [...sections, newSection];
    setSections(newSections);
    addToHistory(newSections);
    setShowComponentLibrary(false);
  }, [sections, addToHistory]);

  const duplicateSection = useCallback((sectionId: string) => {
    const section = sections.find(s => s.id === sectionId);
    if (!section) return;

    const duplicatedSection = {
      ...section,
      id: Date.now().toString(),
      title: `${section.title} (Copy)`
    };

    const sectionIndex = sections.findIndex(s => s.id === sectionId);
    const newSections = [
      ...sections.slice(0, sectionIndex + 1),
      duplicatedSection,
      ...sections.slice(sectionIndex + 1)
    ];

    setSections(newSections);
    addToHistory(newSections);
  }, [sections, addToHistory]);

  const deleteSection = useCallback((sectionId: string) => {
    const newSections = sections.filter(s => s.id !== sectionId);
    setSections(newSections);
    addToHistory(newSections);
    if (selectedSection === sectionId) {
      setSelectedSection(null);
    }
  }, [sections, addToHistory, selectedSection]);

  const toggleSectionVisibility = useCallback((sectionId: string) => {
    const newSections = sections.map(section =>
      section.id === sectionId
        ? {
            ...section,
            settings: {
              ...section.settings,
              visible: !section.settings.visible
            }
          }
        : section
    );
    setSections(newSections);
    addToHistory(newSections);
  }, [sections, addToHistory]);

  const updateSectionContent = useCallback((sectionId: string, newContent: any) => {
    const newSections = sections.map(section =>
      section.id === sectionId
        ? { ...section, content: { ...section.content, ...newContent } }
        : section
    );
    setSections(newSections);
    addToHistory(newSections);
  }, [sections, addToHistory]);

  const saveChanges = useCallback(() => {
    setHasUnsavedChanges(false);
    console.log('Saving page...', sections);
  }, [sections]);

  const getSectionIcon = (type: string) => {
    switch (type) {
      case 'hero': return Layout;
      case 'about': return Type;
      case 'music': return Music;
      case 'gallery': return ImageIcon;
      case 'events': return Calendar;
      case 'contact': return Users;
      default: return Square;
    }
  };

  const renderSectionPreview = (section: PageSection) => {
    const SectionIcon = getSectionIcon(section.type);
    
    return (
      <motion.div
        className={cn(
          "relative group cursor-pointer border-2 border-dashed transition-all duration-200",
          selectedSection === section.id
            ? "border-[var(--neon-primary)] bg-[var(--neon-primary)]/5"
            : "border-white/20 hover:border-white/40",
          !section.settings.visible && "opacity-50"
        )}
        onClick={() => setSelectedSection(section.id)}
        whileHover={{ scale: 1.01 }}
        layout
      >
        {/* Section Content Preview */}
        <div className="min-h-[120px] p-6 flex items-center justify-center">
          {section.type === 'hero' && (
            <div className="text-center">
              <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2">
                {section.content.headline || 'Hero Section'}
              </h2>
              <p className="text-[var(--text-secondary)]">
                {section.content.subheadline || 'Hero subtitle goes here'}
              </p>
            </div>
          )}
          
          {section.type === 'about' && (
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-[var(--surface-elevated)] rounded-lg flex items-center justify-center">
                <SectionIcon className="w-8 h-8 text-[var(--neon-primary)]" />
              </div>
              <div>
                <h3 className="font-semibold text-[var(--text-primary)]">
                  {section.content.title || 'About Section'}
                </h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  {section.content.text?.substring(0, 50) || 'About content'}...
                </p>
              </div>
            </div>
          )}
          
          {section.type === 'custom' && (
            <div className="text-center">
              <SectionIcon className="w-12 h-12 text-[var(--neon-primary)] mx-auto mb-2" />
              <h3 className="font-semibold text-[var(--text-primary)]">
                {section.title}
              </h3>
            </div>
          )}
        </div>

        {/* Section Controls */}
        <div className={cn(
          "absolute top-2 right-2 flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity",
          selectedSection === section.id && "opacity-100"
        )}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleSectionVisibility(section.id);
            }}
            className={cn(
              "p-1 rounded glass-button",
              !section.settings.visible && "bg-[var(--neon-red)]/20"
            )}
          >
            <Eye className="w-4 h-4" />
          </button>
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              duplicateSection(section.id);
            }}
            className="p-1 rounded glass-button"
          >
            <Copy className="w-4 h-4" />
          </button>
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              deleteSection(section.id);
            }}
            className="p-1 rounded glass-button hover:bg-[var(--neon-red)]/20"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        {/* Drag Handle */}
        <div className="absolute left-2 top-1/2 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
          <Grip className="w-5 h-5 text-[var(--text-tertiary)] cursor-grab" />
        </div>

        {/* Section Label */}
        <div className="absolute bottom-2 left-2 text-xs text-[var(--text-tertiary)] font-medium">
          {section.title}
        </div>
      </motion.div>
    );
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Left Sidebar - Components & Layers */}
      <div className="w-80 flex-shrink-0 glass-panel border-r border-white/10 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-white/10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-[var(--text-primary)] flex items-center space-x-2">
              <Layers className="w-5 h-5 text-[var(--neon-primary)]" />
              <span>Page Builder</span>
            </h2>
            
            <div className="flex items-center space-x-1">
              {/* Save Status */}
              <AnimatePresence>
                {hasUnsavedChanges && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    onClick={saveChanges}
                    className="btn-primary text-xs px-2 py-1"
                  >
                    <Save className="w-3 h-3 mr-1" />
                    Save
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Tool Controls */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-1 glass-panel p-1 rounded-lg">
              <button
                onClick={() => setToolMode('select')}
                className={cn(
                  "p-2 rounded transition-colors",
                  toolMode === 'select'
                    ? "bg-[var(--neon-primary)] text-black"
                    : "hover:bg-white/10"
                )}
              >
                <MousePointer className="w-4 h-4" />
              </button>
              <button
                onClick={() => setToolMode('edit')}
                className={cn(
                  "p-2 rounded transition-colors",
                  toolMode === 'edit'
                    ? "bg-[var(--neon-primary)] text-black"
                    : "hover:bg-white/10"
                )}
              >
                <Edit className="w-4 h-4" />
              </button>
              <button
                onClick={() => setToolMode('drag')}
                className={cn(
                  "p-2 rounded transition-colors",
                  toolMode === 'drag'
                    ? "bg-[var(--neon-primary)] text-black"
                    : "hover:bg-white/10"
                )}
              >
                <Move className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center space-x-1">
              <button
                onClick={undo}
                disabled={historyIndex <= 0}
                className="p-2 glass-button disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Undo className="w-4 h-4" />
              </button>
              <button
                onClick={redo}
                disabled={historyIndex >= history.length - 1}
                className="p-2 glass-button disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Redo className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Component Library Toggle */}
        <div className="p-4 border-b border-white/10">
          <button
            onClick={() => setShowComponentLibrary(!showComponentLibrary)}
            className="w-full btn-primary flex items-center justify-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add Component</span>
          </button>
        </div>

        {/* Component Library */}
        <AnimatePresence>
          {showComponentLibrary && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="border-b border-white/10 overflow-hidden"
            >
              <div className="p-4 space-y-3 max-h-60 overflow-y-auto cms-scrollbar">
                {componentTemplates.map((template) => (
                  <motion.button
                    key={template.id}
                    onClick={() => addSection(template)}
                    className="w-full glass-card p-3 text-left hover:scale-105 transition-transform"
                    whileHover={{ scale: 1.02 }}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="p-2 rounded-lg bg-[var(--neon-primary)]/10 border border-[var(--neon-primary)]/20">
                        <template.icon className="w-4 h-4 text-[var(--neon-primary)]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-[var(--text-primary)] text-sm">
                          {template.name}
                        </h4>
                        <p className="text-xs text-[var(--text-secondary)] truncate">
                          {template.description}
                        </p>
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Page Structure */}
        <div className="flex-1 overflow-y-auto cms-scrollbar">
          <div className="p-4">
            <h3 className="font-semibold text-[var(--text-primary)] mb-4 flex items-center space-x-2">
              <Layers className="w-4 h-4" />
              <span>Page Structure</span>
              <span className="text-xs text-[var(--text-tertiary)]">({sections.length})</span>
            </h3>
            
            <Reorder.Group
              axis="y"
              values={sections}
              onReorder={(newSections) => {
                setSections(newSections);
                addToHistory(newSections);
              }}
              className="space-y-2"
            >
              {sections.map((section) => (
                <Reorder.Item
                  key={section.id}
                  value={section}
                  className="list-none"
                >
                  <motion.div
                    className={cn(
                      "glass-card p-3 cursor-pointer transition-all",
                      selectedSection === section.id && 
                      "ring-2 ring-[var(--neon-primary)] bg-[var(--neon-primary)]/10"
                    )}
                    onClick={() => setSelectedSection(section.id)}
                    whileHover={{ scale: 1.02 }}
                  >
                    <div className="flex items-center space-x-3">
                      <Grip className="w-4 h-4 text-[var(--text-tertiary)] cursor-grab" />
                      
                      <div className="p-1.5 rounded bg-[var(--surface-elevated)]">
                        {React.createElement(getSectionIcon(section.type), {
                          className: "w-4 h-4 text-[var(--neon-primary)]"
                        })}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-[var(--text-primary)] text-sm truncate">
                          {section.title}
                        </h4>
                        <p className="text-xs text-[var(--text-tertiary)]">
                          {section.type} • {section.settings.visible ? 'Visible' : 'Hidden'}
                        </p>
                      </div>
                      
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleSectionVisibility(section.id);
                          }}
                          className={cn(
                            "p-1 rounded hover:bg-white/10",
                            !section.settings.visible && "text-[var(--neon-red)]"
                          )}
                        >
                          <Eye className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                </Reorder.Item>
              ))}
            </Reorder.Group>
          </div>
        </div>
      </div>

      {/* Main Canvas */}
      <div className="flex-1 flex flex-col">
        {/* Canvas Header */}
        <div className="glass-panel border-b border-white/10 p-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h3 className="font-semibold text-[var(--text-primary)]">Visual Editor</h3>
            <div className="text-sm text-[var(--text-secondary)]">
              {sections.length} section{sections.length !== 1 ? 's' : ''}
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {/* Device Toggle */}
            <div className="glass-panel rounded-lg p-1 flex">
              {[
                { id: 'desktop', icon: Monitor },
                { id: 'tablet', icon: Tablet },
                { id: 'mobile', icon: Smartphone }
              ].map((device) => (
                <button
                  key={device.id}
                  onClick={() => setDeviceView(device.id as DeviceView)}
                  className={cn(
                    "p-2 rounded transition-colors",
                    deviceView === device.id
                      ? "bg-[var(--neon-primary)] text-black"
                      : "hover:bg-white/10"
                  )}
                >
                  <device.icon className="w-4 h-4" />
                </button>
              ))}
            </div>
            
            <button className="btn-secondary">
              <Eye className="w-4 h-4 mr-2" />
              Preview
            </button>
          </div>
        </div>

        {/* Canvas */}
        <div className="flex-1 overflow-y-auto bg-[var(--surface-base)] p-6">
          <motion.div
            className={cn(
              "mx-auto bg-white rounded-lg shadow-2xl overflow-hidden transition-all duration-300",
              deviceView === 'desktop' && "max-w-6xl",
              deviceView === 'tablet' && "max-w-2xl",
              deviceView === 'mobile' && "max-w-sm"
            )}
            layout
          >
            <Reorder.Group
              axis="y"
              values={sections}
              onReorder={(newSections) => {
                setSections(newSections);
                addToHistory(newSections);
              }}
              className="min-h-screen"
            >
              {sections.map((section) => (
                <Reorder.Item
                  key={section.id}
                  value={section}
                  className="list-none"
                >
                  {renderSectionPreview(section)}
                </Reorder.Item>
              ))}
            </Reorder.Group>
            
            {/* Empty State */}
            {sections.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-96 flex items-center justify-center text-center"
              >
                <div>
                  <Layout className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-600 mb-2">
                    Start Building Your Page
                  </h3>
                  <p className="text-gray-500 mb-4">
                    Add components from the sidebar to create your page
                  </p>
                  <button
                    onClick={() => setShowComponentLibrary(true)}
                    className="btn-primary"
                  >
                    Add Your First Component
                  </button>
                </div>
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>

      {/* Right Sidebar - Properties */}
      <AnimatePresence>
        {selectedSection && (
          <motion.div
            initial={{ opacity: 0, x: 320 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 320 }}
            className="w-80 flex-shrink-0 glass-panel border-l border-white/10 overflow-y-auto cms-scrollbar"
          >
            <div className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-[var(--text-primary)]">Properties</h3>
                <button
                  onClick={() => setSelectedSection(null)}
                  className="p-1 rounded hover:bg-white/10"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              
              {/* Section Properties Form */}
              <div className="space-y-6">
                <div className="cms-form-group">
                  <label className="cms-label">Section Title</label>
                  <input
                    type="text"
                    value={sections.find(s => s.id === selectedSection)?.title || ''}
                    onChange={(e) => {
                      const section = sections.find(s => s.id === selectedSection);
                      if (section) {
                        const newSections = sections.map(s =>
                          s.id === selectedSection
                            ? { ...s, title: e.target.value }
                            : s
                        );
                        setSections(newSections);
                        addToHistory(newSections);
                      }
                    }}
                    className="cms-input"
                  />
                </div>

                <div className="cms-form-group">
                  <label className="cms-label">Background</label>
                  <select className="cms-select">
                    <option>Transparent</option>
                    <option>Solid Color</option>
                    <option>Gradient</option>
                    <option>Image</option>
                  </select>
                </div>

                <div className="cms-form-group">
                  <label className="cms-label">Padding</label>
                  <select className="cms-select">
                    <option>None</option>
                    <option>Small</option>
                    <option>Medium</option>
                    <option>Large</option>
                  </select>
                </div>

                <div className="cms-form-group">
                  <label className="cms-label">Text Alignment</label>
                  <select className="cms-select">
                    <option>Left</option>
                    <option>Center</option>
                    <option>Right</option>
                  </select>
                </div>

                <div className="cms-form-group">
                  <label className="cms-label">Animation</label>
                  <select className="cms-select">
                    <option>None</option>
                    <option>Fade In</option>
                    <option>Slide Up</option>
                    <option>Slide Left</option>
                    <option>Scale In</option>
                  </select>
                </div>

                <div className="cms-form-group">
                  <label className="cms-label flex items-center space-x-2">
                    <input 
                      type="checkbox" 
                      checked={sections.find(s => s.id === selectedSection)?.settings.visible || false}
                      onChange={(e) => toggleSectionVisibility(selectedSection)}
                      className="rounded" 
                    />
                    <span>Visible on page</span>
                  </label>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}