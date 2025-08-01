'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Palette,
  Type,
  Layout,
  Zap,
  Eye,
  Save,
  RotateCcw,
  Monitor,
  Tablet,
  Smartphone,
  Settings,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  Upload,
  Sparkles,
  Paintbrush,
  Grid,
  Square,
  Circle,
  Triangle,
  Move,
  MoreHorizontal
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ColorPalette {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  foreground: string;
}

interface FontPair {
  id: string;
  name: string;
  display: string;
  body: string;
  category: string;
}

interface LayoutOption {
  id: string;
  name: string;
  preview: string;
  description: string;
}

type DeviceView = 'desktop' | 'tablet' | 'mobile';
type CustomizerTab = 'colors' | 'typography' | 'layout' | 'effects';

export function ThemeCustomizer() {
  const [activeTab, setActiveTab] = useState<CustomizerTab>('colors');
  const [deviceView, setDeviceView] = useState<DeviceView>('desktop');
  const [selectedPalette, setSelectedPalette] = useState('neon-voltage');
  const [selectedFont, setSelectedFont] = useState('modern-rock');
  const [selectedLayout, setSelectedLayout] = useState('hero-center');
  const [showPreview, setShowPreview] = useState(true);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['primary-colors', 'typography-scale']));

  const colorPalettes: ColorPalette[] = [
    {
      id: 'neon-voltage',
      name: 'Neon Voltage',
      primary: '#FF6B35',
      secondary: '#00D9FF',
      accent: '#39FF14',
      background: '#0A0A0A',
      foreground: '#FFFFFF'
    },
    {
      id: 'midnight-purple',
      name: 'Midnight Purple',
      primary: '#8B5CF6',
      secondary: '#06B6D4',
      accent: '#F59E0B',
      background: '#0F0F1A',
      foreground: '#F8FAFC'
    },
    {
      id: 'cyber-pink',
      name: 'Cyber Pink',
      primary: '#EC4899',
      secondary: '#10B981',
      accent: '#F59E0B',
      background: '#111827',
      foreground: '#F9FAFB'
    },
    {
      id: 'electric-blue',
      name: 'Electric Blue',
      primary: '#3B82F6',
      secondary: '#8B5CF6',
      accent: '#EF4444',
      background: '#0C0C0F',
      foreground: '#FFFFFF'
    }
  ];

  const fontPairs: FontPair[] = [
    {
      id: 'modern-rock',
      name: 'Modern Rock',
      display: 'Orbitron',
      body: 'Inter',
      category: 'Electronic/Rock'
    },
    {
      id: 'classic-serif',
      name: 'Classic Serif',
      display: 'Playfair Display',
      body: 'Source Sans 3',
      category: 'Classical/Jazz'
    },
    {
      id: 'bold-sans',
      name: 'Bold Sans',
      display: 'Montserrat',
      body: 'Inter',
      category: 'Pop/Modern'
    },
    {
      id: 'industrial',
      name: 'Industrial',
      display: 'Oswald',
      body: 'Inter',
      category: 'Metal/Rock'
    }
  ];

  const layoutOptions: LayoutOption[] = [
    {
      id: 'hero-center',
      name: 'Centered Hero',
      preview: '/previews/hero-center.jpg',
      description: 'Classic centered layout with prominent hero section'
    },
    {
      id: 'hero-split',
      name: 'Split Hero',
      preview: '/previews/hero-split.jpg',
      description: 'Split screen layout with media and content'
    },
    {
      id: 'hero-fullscreen',
      name: 'Fullscreen Hero',
      preview: '/previews/hero-fullscreen.jpg',
      description: 'Immersive fullscreen hero with overlay content'
    },
    {
      id: 'minimal-grid',
      name: 'Minimal Grid',
      preview: '/previews/minimal-grid.jpg',
      description: 'Clean grid-based layout for content focus'
    }
  ];

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(sectionId)) {
        newSet.delete(sectionId);
      } else {
        newSet.add(sectionId);
      }
      return newSet;
    });
  };

  const handleChange = () => {
    setHasUnsavedChanges(true);
  };

  const saveChanges = () => {
    setHasUnsavedChanges(false);
    console.log('Saving theme changes...');
  };

  const resetChanges = () => {
    setHasUnsavedChanges(false);
    console.log('Resetting theme changes...');
  };

  const ColorPicker = ({ value, onChange, label }: { value: string; onChange: (color: string) => void; label: string }) => (
    <div className="space-y-2">
      <label className="cms-label">{label}</label>
      <div className="flex items-center space-x-3">
        <div 
          className="w-10 h-10 rounded-lg border-2 border-white/20 cursor-pointer neon-glow"
          style={{ backgroundColor: value }}
          onClick={() => {
            const input = document.createElement('input');
            input.type = 'color';
            input.value = value;
            input.onchange = (e) => onChange((e.target as HTMLInputElement).value);
            input.click();
          }}
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="cms-input flex-1 font-mono text-sm"
          placeholder="#FF6B35"
        />
        <button
          onClick={() => navigator.clipboard.writeText(value)}
          className="btn-ghost p-2"
        >
          <Copy className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  const SectionHeader = ({ id, title, children }: { id: string; title: string; children: React.ReactNode }) => {
    const isExpanded = expandedSections.has(id);
    
    return (
      <div className="space-y-4">
        <button
          onClick={() => toggleSection(id)}
          className="w-full flex items-center justify-between p-3 glass-card hover:bg-white/10 transition-colors"
        >
          <h3 className="font-semibold text-[var(--text-primary)] flex items-center space-x-2">
            <span>{title}</span>
          </h3>
          <motion.div
            animate={{ rotate: isExpanded ? 90 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronRight className="w-4 h-4" />
          </motion.div>
        </button>
        
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <div className="space-y-4 px-3">
                {children}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Customizer Panel */}
      <div className="w-80 flex-shrink-0 glass-panel border-r border-white/10 overflow-y-auto cms-scrollbar">
        {/* Header */}
        <div className="sticky top-0 bg-[var(--surface-base)] border-b border-white/10 p-4 z-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-[var(--text-primary)] flex items-center space-x-2">
              <Zap className="w-5 h-5 text-[var(--neon-primary)]" />
              <span>Theme Customizer</span>
            </h2>
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setShowPreview(!showPreview)}
                className={cn(
                  "p-2 rounded-lg transition-colors",
                  showPreview 
                    ? "bg-[var(--neon-primary)] text-black" 
                    : "glass-button"
                )}
              >
                <Eye className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Save Actions */}
          <AnimatePresence>
            {hasUnsavedChanges && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex items-center space-x-2 mb-4"
              >
                <button
                  onClick={saveChanges}
                  className="btn-primary flex-1 text-sm py-2"
                >
                  <Save className="w-4 h-4 mr-1" />
                  Save Changes
                </button>
                <button
                  onClick={resetChanges}
                  className="btn-secondary text-sm py-2 px-3"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Tabs */}
          <div className="grid grid-cols-4 gap-1 glass-panel p-1 rounded-lg">
            {[
              { id: 'colors', icon: Palette, label: 'Colors' },
              { id: 'typography', icon: Type, label: 'Type' },
              { id: 'layout', icon: Layout, label: 'Layout' },
              { id: 'effects', icon: Sparkles, label: 'Effects' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as CustomizerTab)}
                className={cn(
                  "p-2 rounded transition-colors text-xs font-medium",
                  activeTab === tab.id
                    ? "bg-[var(--neon-primary)] text-black"
                    : "hover:bg-white/10"
                )}
              >
                <tab.icon className="w-4 h-4 mx-auto mb-1" />
                <div>{tab.label}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div className="p-4 space-y-6">
          {activeTab === 'colors' && (
            <div className="space-y-6">
              {/* Color Palettes */}
              <SectionHeader id="color-palettes" title="Color Palettes">
                <div className="grid grid-cols-1 gap-3">
                  {colorPalettes.map((palette) => (
                    <motion.button
                      key={palette.id}
                      onClick={() => {
                        setSelectedPalette(palette.id);
                        handleChange();
                      }}
                      className={cn(
                        "glass-card p-3 text-left transition-all",
                        selectedPalette === palette.id && 
                        "ring-2 ring-[var(--neon-primary)] bg-[var(--neon-primary)]/10"
                      )}
                      whileHover={{ scale: 1.02 }}
                    >
                      <div className="flex items-center space-x-3 mb-2">
                        <div className="flex space-x-1">
                          <div 
                            className="w-4 h-4 rounded-full border border-white/20"
                            style={{ backgroundColor: palette.primary }}
                          />
                          <div 
                            className="w-4 h-4 rounded-full border border-white/20"
                            style={{ backgroundColor: palette.secondary }}
                          />
                          <div 
                            className="w-4 h-4 rounded-full border border-white/20"
                            style={{ backgroundColor: palette.accent }}
                          />
                        </div>
                        <span className="font-medium text-[var(--text-primary)]">
                          {palette.name}
                        </span>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </SectionHeader>

              {/* Custom Colors */}
              <SectionHeader id="primary-colors" title="Primary Colors">
                <div className="space-y-4">
                  <ColorPicker 
                    value="#FF6B35" 
                    onChange={handleChange} 
                    label="Primary Color" 
                  />
                  <ColorPicker 
                    value="#00D9FF" 
                    onChange={handleChange} 
                    label="Secondary Color" 
                  />
                  <ColorPicker 
                    value="#39FF14" 
                    onChange={handleChange} 
                    label="Accent Color" 
                  />
                </div>
              </SectionHeader>

              {/* Background Colors */}
              <SectionHeader id="background-colors" title="Background Colors">
                <div className="space-y-4">
                  <ColorPicker 
                    value="#0A0A0A" 
                    onChange={handleChange} 
                    label="Background" 
                  />
                  <ColorPicker 
                    value="#FFFFFF" 
                    onChange={handleChange} 
                    label="Text Color" 
                  />
                </div>
              </SectionHeader>
            </div>
          )}

          {activeTab === 'typography' && (
            <div className="space-y-6">
              {/* Font Pairs */}
              <SectionHeader id="font-pairs" title="Font Combinations">
                <div className="space-y-3">
                  {fontPairs.map((font) => (
                    <motion.button
                      key={font.id}
                      onClick={() => {
                        setSelectedFont(font.id);
                        handleChange();
                      }}
                      className={cn(
                        "glass-card p-4 text-left w-full transition-all",
                        selectedFont === font.id && 
                        "ring-2 ring-[var(--neon-primary)] bg-[var(--neon-primary)]/10"
                      )}
                      whileHover={{ scale: 1.02 }}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <h4 className="font-semibold text-[var(--text-primary)]">
                            {font.name}
                          </h4>
                          <span className="text-xs text-[var(--text-tertiary)]">
                            {font.category}
                          </span>
                        </div>
                        <div className="space-y-1">
                          <div 
                            className="text-lg font-bold text-[var(--text-primary)]"
                            style={{ fontFamily: font.display }}
                          >
                            Heading Sample
                          </div>
                          <div 
                            className="text-sm text-[var(--text-secondary)]"
                            style={{ fontFamily: font.body }}
                          >
                            Body text sample with good readability
                          </div>
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </SectionHeader>

              {/* Typography Scale */}
              <SectionHeader id="typography-scale" title="Typography Scale">
                <div className="space-y-4">
                  <div className="cms-form-group">
                    <label className="cms-label">Base Font Size</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="range"
                        min="14"
                        max="18"
                        defaultValue="16"
                        className="flex-1"
                        onChange={handleChange}
                      />
                      <span className="text-sm text-[var(--text-secondary)] w-12">16px</span>
                    </div>
                  </div>
                  
                  <div className="cms-form-group">
                    <label className="cms-label">Line Height</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="range"
                        min="1.2"
                        max="2"
                        step="0.1"
                        defaultValue="1.5"
                        className="flex-1"
                        onChange={handleChange}
                      />
                      <span className="text-sm text-[var(--text-secondary)] w-12">1.5</span>
                    </div>
                  </div>
                </div>
              </SectionHeader>
            </div>
          )}

          {activeTab === 'layout' && (
            <div className="space-y-6">
              {/* Layout Options */}
              <SectionHeader id="layout-templates" title="Layout Templates">
                <div className="space-y-3">
                  {layoutOptions.map((layout) => (
                    <motion.button
                      key={layout.id}
                      onClick={() => {
                        setSelectedLayout(layout.id);
                        handleChange();
                      }}
                      className={cn(
                        "glass-card p-3 text-left w-full transition-all",
                        selectedLayout === layout.id && 
                        "ring-2 ring-[var(--neon-primary)] bg-[var(--neon-primary)]/10"
                      )}
                      whileHover={{ scale: 1.02 }}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-16 h-12 bg-[var(--surface-elevated)] rounded border border-white/10 flex-shrink-0">
                          <div className="w-full h-full bg-gradient-to-br from-[var(--neon-primary)]/20 to-transparent rounded"></div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-[var(--text-primary)] mb-1">
                            {layout.name}
                          </h4>
                          <p className="text-xs text-[var(--text-secondary)]">
                            {layout.description}
                          </p>
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </SectionHeader>

              {/* Spacing */}
              <SectionHeader id="spacing" title="Spacing & Layout">
                <div className="space-y-4">
                  <div className="cms-form-group">
                    <label className="cms-label">Section Spacing</label>
                    <select className="cms-select">
                      <option>Compact</option>
                      <option>Normal</option>
                      <option>Spacious</option>
                    </select>
                  </div>
                  
                  <div className="cms-form-group">
                    <label className="cms-label">Container Width</label>
                    <select className="cms-select">
                      <option>Narrow (1200px)</option>
                      <option>Normal (1400px)</option>
                      <option>Wide (1600px)</option>
                      <option>Full Width</option>
                    </select>
                  </div>
                </div>
              </SectionHeader>
            </div>
          )}

          {activeTab === 'effects' && (
            <div className="space-y-6">
              {/* Glass Effects */}
              <SectionHeader id="glass-effects" title="Glass Morphism">
                <div className="space-y-4">
                  <div className="cms-form-group">
                    <label className="cms-label">Blur Intensity</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="range"
                        min="0"
                        max="20"
                        defaultValue="12"
                        className="flex-1"
                        onChange={handleChange}
                      />
                      <span className="text-sm text-[var(--text-secondary)] w-12">12px</span>
                    </div>
                  </div>
                  
                  <div className="cms-form-group">
                    <label className="cms-label">Transparency</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        defaultValue="10"
                        className="flex-1"
                        onChange={handleChange}
                      />
                      <span className="text-sm text-[var(--text-secondary)] w-12">10%</span>
                    </div>
                  </div>
                </div>
              </SectionHeader>

              {/* Neon Effects */}
              <SectionHeader id="neon-effects" title="Neon Effects">
                <div className="space-y-4">
                  <div className="cms-form-group">
                    <label className="cms-label flex items-center space-x-2">
                      <input type="checkbox" defaultChecked className="rounded" />
                      <span>Enable Neon Glow</span>
                    </label>
                  </div>
                  
                  <div className="cms-form-group">
                    <label className="cms-label">Glow Intensity</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="range"
                        min="0"
                        max="10"
                        defaultValue="5"
                        className="flex-1"
                        onChange={handleChange}
                      />
                      <span className="text-sm text-[var(--text-secondary)] w-12">5px</span>
                    </div>
                  </div>
                </div>
              </SectionHeader>

              {/* Animations */}
              <SectionHeader id="animations" title="Animations">
                <div className="space-y-4">
                  <div className="cms-form-group">
                    <label className="cms-label">Animation Speed</label>
                    <select className="cms-select" onChange={handleChange}>
                      <option>Slow</option>
                      <option>Normal</option>
                      <option>Fast</option>
                      <option>Disabled</option>
                    </select>
                  </div>
                  
                  <div className="cms-form-group">
                    <label className="cms-label flex items-center space-x-2">
                      <input type="checkbox" defaultChecked className="rounded" />
                      <span>Hover Effects</span>
                    </label>
                  </div>
                </div>
              </SectionHeader>
            </div>
          )}
        </div>
      </div>

      {/* Preview Area */}
      <div className="flex-1 flex flex-col">
        {/* Preview Controls */}
        <div className="glass-panel border-b border-white/10 p-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h3 className="font-semibold text-[var(--text-primary)]">Live Preview</h3>
            <div className="text-sm text-[var(--text-secondary)]">
              Changes apply in real-time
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
              <Settings className="w-4 h-4 mr-2" />
              Preview Settings
            </button>
          </div>
        </div>

        {/* Preview Frame */}
        <div className="flex-1 p-6 bg-[var(--surface-base)]">
          <motion.div
            className={cn(
              "mx-auto bg-white rounded-lg overflow-hidden shadow-2xl transition-all duration-300",
              deviceView === 'desktop' && "max-w-6xl aspect-video",
              deviceView === 'tablet' && "max-w-2xl aspect-[4/3]",
              deviceView === 'mobile' && "max-w-sm aspect-[9/16]"
            )}
            layout
          >
            {/* Mock Website Preview */}
            <div className="h-full bg-gradient-to-br from-gray-900 to-black relative overflow-hidden">
              {/* Header */}
              <div className="absolute top-0 left-0 right-0 h-16 bg-black/50 backdrop-blur-md border-b border-white/10 flex items-center justify-between px-6">
                <div className="text-white font-bold">Band Name</div>
                <div className="hidden md:flex space-x-6 text-sm text-white/80">
                  <div>Home</div>
                  <div>Music</div>
                  <div>Tours</div>
                  <div>About</div>
                </div>
              </div>

              {/* Hero Section */}
              <div 
                className="h-full flex items-center justify-center relative"
                style={{
                  background: `linear-gradient(135deg, ${selectedPalette === 'neon-voltage' ? '#FF6B35' : '#8B5CF6'}20, transparent)`
                }}
              >
                <div className="text-center z-10">
                  <h1 
                    className="text-4xl md:text-6xl font-bold text-white mb-4"
                    style={{ 
                      fontFamily: fontPairs.find(f => f.id === selectedFont)?.display || 'Orbitron',
                      textShadow: '0 0 20px currentColor'
                    }}
                  >
                    Live Preview
                  </h1>
                  <p 
                    className="text-lg text-white/80 mb-8"
                    style={{ 
                      fontFamily: fontPairs.find(f => f.id === selectedFont)?.body || 'Inter'
                    }}
                  >
                    See your changes in real-time
                  </p>
                  <button 
                    className="px-8 py-3 rounded-lg font-semibold transition-all hover:scale-105"
                    style={{ 
                      backgroundColor: colorPalettes.find(p => p.id === selectedPalette)?.primary || '#FF6B35',
                      color: '#000',
                      boxShadow: `0 0 20px ${colorPalettes.find(p => p.id === selectedPalette)?.primary || '#FF6B35'}`
                    }}
                  >
                    Get Started
                  </button>
                </div>

                {/* Background Effects */}
                <div className="absolute inset-0 opacity-30">
                  <div 
                    className="absolute top-1/4 left-1/4 w-32 h-32 rounded-full blur-3xl"
                    style={{ backgroundColor: colorPalettes.find(p => p.id === selectedPalette)?.primary || '#FF6B35' }}
                  />
                  <div 
                    className="absolute bottom-1/4 right-1/4 w-48 h-48 rounded-full blur-3xl"
                    style={{ backgroundColor: colorPalettes.find(p => p.id === selectedPalette)?.secondary || '#00D9FF' }}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}