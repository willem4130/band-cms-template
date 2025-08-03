/**
 * CMS Theme Customizer Component
 * WordPress-style theme customization with live preview
 */

'use client';

import React, { useState } from 'react';
import { useCMS } from '@/contexts/cms-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Palette,
  Type,
  Layout,
  Move,
  Eye,
  Undo,
  Download,
  Upload,
  Save,
  RefreshCw,
  Zap,
  Sun,
  Moon,
  Monitor,
  Smartphone,
  Tablet
} from 'lucide-react';
// Local type definition for CMS Theme
interface CMSTheme {
  colors: Record<string, string>;
  fonts: Record<string, string>;
  spacing: Record<string, string>;
  layout: Record<string, any>;
}

// Color presets
const colorPresets = [
  {
    name: 'Neon Voltage',
    colors: {
      primary: '#ff007f',
      secondary: '#00ffff',
      accent: '#8a2be2',
      background: '#0a0a0a',
      text: '#ffffff'
    }
  },
  {
    name: 'Ocean Blue',
    colors: {
      primary: '#0066cc',
      secondary: '#33ccff',
      accent: '#0099ff',
      background: '#f8fafc',
      text: '#1e293b'
    }
  },
  {
    name: 'Sunset Orange',
    colors: {
      primary: '#ff6b47',
      secondary: '#ffab47',
      accent: '#ff8c47',
      background: '#fffbf7',
      text: '#2d1810'
    }
  },
  {
    name: 'Forest Green',
    colors: {
      primary: '#10b981',
      secondary: '#34d399',
      accent: '#059669',
      background: '#f0fdf4',
      text: '#064e3b'
    }
  },
  {
    name: 'Royal Purple',
    colors: {
      primary: '#7c3aed',
      secondary: '#a855f7',
      accent: '#8b5cf6',
      background: '#faf5ff',
      text: '#581c87'
    }
  },
  {
    name: 'Monochrome',
    colors: {
      primary: '#000000',
      secondary: '#666666',
      accent: '#333333',
      background: '#ffffff',
      text: '#000000'
    }
  }
];

// Font options
const fontOptions = [
  { name: 'Inter', family: 'Inter, sans-serif' },
  { name: 'Roboto', family: 'Roboto, sans-serif' },
  { name: 'Open Sans', family: 'Open Sans, sans-serif' },
  { name: 'Montserrat', family: 'Montserrat, sans-serif' },
  { name: 'Playfair Display', family: 'Playfair Display, serif' },
  { name: 'Merriweather', family: 'Merriweather, serif' },
  { name: 'Poppins', family: 'Poppins, sans-serif' },
  { name: 'Lato', family: 'Lato, sans-serif' }
];

export function CMSThemeCustomizer() {
  const { state, actions } = useCMS();
  
  // Local theme state with fallback values
  const [currentTheme, setCurrentTheme] = useState<CMSTheme>({
    colors: {
      primary: '#FF6B35',
      secondary: '#000000',
      accent: '#FFFFFF',
      background: '#000000'
    },
    fonts: {
      heading: 'Inter',
      body: 'Inter',
      accent: 'Inter'
    },
    spacing: {
      sections: 'medium',
      elements: 'medium'
    },
    layout: {
      maxWidth: '1200px',
      contentWidth: '100%'
    }
  });

  const updateTheme = (updates: Partial<CMSTheme>) => {
    setCurrentTheme(prev => ({ ...prev, ...updates }));
    // Theme updates are now handled locally since CMS provider no longer manages theme state
    // TODO: Integrate with root-level ThemeProvider if needed
  };

  const resetTheme = () => {
    setCurrentTheme({
      colors: {
        primary: '#FF6B35',
        secondary: '#000000',
        accent: '#FFFFFF',
        background: '#000000'
      },
      fonts: {
        heading: 'Inter',
        body: 'Inter',
        accent: 'Inter'
      },
      spacing: {
        sections: 'medium',
        elements: 'medium'
      },
      layout: {
        maxWidth: '1200px',
        contentWidth: '100%'
      }
    });
  };

  const [activeTab, setActiveTab] = useState('colors');
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [previewMode, setPreviewMode] = useState(false);

  const saveDraft = () => {
    // TODO: Implement save functionality
    console.log('Saving theme draft...', currentTheme);
  };

  const handleColorChange = (colorKey: keyof typeof currentTheme.colors, value: string) => {
    updateTheme({
      colors: {
        ...currentTheme.colors,
        [colorKey]: value
      }
    });
  };

  const handleFontChange = (fontKey: keyof typeof currentTheme.fonts, value: string) => {
    updateTheme({
      fonts: {
        ...currentTheme.fonts,
        [fontKey]: value
      }
    });
  };

  const handleSpacingChange = (spacingKey: keyof typeof currentTheme.spacing, value: string) => {
    updateTheme({
      spacing: {
        ...currentTheme.spacing,
        [spacingKey]: value
      }
    });
  };

  const applyPreset = (preset: typeof colorPresets[0]) => {
    updateTheme({
      colors: preset.colors
    });
  };

  const resetToDefaults = () => {
    const defaultTheme: CMSTheme = {
      colors: {
        primary: '#3b82f6',
        secondary: '#64748b',
        accent: '#8b5cf6',
        background: '#ffffff',
        text: '#1e293b'
      },
      fonts: {
        heading: 'Inter',
        body: 'Inter'
      },
      spacing: {
        sections: '6rem',
        elements: '2rem'
      },
      layout: {
        maxWidth: '1200px',
        contentWidth: '100%'
      }
    };
    updateTheme(defaultTheme);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Theme Customizer
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Customize your website's appearance and styling
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            onClick={() => setPreviewMode(!previewMode)}
          >
            <Eye className="w-4 h-4 mr-2" />
            {previewMode ? 'Exit Preview' : 'Preview Changes'}
          </Button>
          <Button onClick={saveDraft}>
            <Save className="w-4 h-4 mr-2" />
            Save Theme
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Customization Panel */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Customize Theme</CardTitle>
                <div className="flex items-center space-x-2">
                  <Button variant="outline" size="sm" onClick={resetToDefaults}>
                    <RefreshCw className="w-4 h-4 mr-1" />
                    Reset
                  </Button>
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-1" />
                    Export
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="colors" className="flex items-center space-x-1">
                    <Palette className="w-4 h-4" />
                    <span className="hidden sm:inline">Colors</span>
                  </TabsTrigger>
                  <TabsTrigger value="typography" className="flex items-center space-x-1">
                    <Type className="w-4 h-4" />
                    <span className="hidden sm:inline">Typography</span>
                  </TabsTrigger>
                  <TabsTrigger value="layout" className="flex items-center space-x-1">
                    <Layout className="w-4 h-4" />
                    <span className="hidden sm:inline">Layout</span>
                  </TabsTrigger>
                  <TabsTrigger value="effects" className="flex items-center space-x-1">
                    <Zap className="w-4 h-4" />
                    <span className="hidden sm:inline">Effects</span>
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="colors" className="space-y-6 mt-6">
                  {/* Color Presets */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                      Color Presets
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {colorPresets.map((preset, index) => (
                        <Button
                          key={index}
                          variant="outline"
                          className="h-auto p-3 flex flex-col items-start space-y-2"
                          onClick={() => applyPreset(preset)}
                        >
                          <div className="flex items-center space-x-2 w-full">
                            <div className="flex space-x-1">
                              <div 
                                className="w-4 h-4 rounded-full border border-gray-300"
                                style={{ backgroundColor: preset.colors.primary }}
                              />
                              <div 
                                className="w-4 h-4 rounded-full border border-gray-300"
                                style={{ backgroundColor: preset.colors.secondary }}
                              />
                              <div 
                                className="w-4 h-4 rounded-full border border-gray-300"
                                style={{ backgroundColor: preset.colors.accent }}
                              />
                            </div>
                            <span className="text-sm font-medium">{preset.name}</span>
                          </div>
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Custom Colors */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                      Custom Colors
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {Object.entries(currentTheme.colors).map(([key, value]) => (
                        <div key={key} className="space-y-2">
                          <Label className="text-sm font-medium capitalize">
                            {key.replace(/([A-Z])/g, ' $1').trim()}
                          </Label>
                          <div className="flex items-center space-x-2">
                            <div 
                              className="w-10 h-10 rounded-lg border-2 border-gray-300 dark:border-gray-600 cursor-pointer"
                              style={{ backgroundColor: value }}
                              onClick={() => {
                                const input = document.createElement('input');
                                input.type = 'color';
                                input.value = value;
                                input.onchange = (e) => {
                                  handleColorChange(key as keyof typeof currentTheme.colors, (e.target as HTMLInputElement).value);
                                };
                                input.click();
                              }}
                            />
                            <Input
                              value={value}
                              onChange={(e) => handleColorChange(key as keyof typeof currentTheme.colors, e.target.value)}
                              className="flex-1"
                              placeholder="#000000"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="typography" className="space-y-6 mt-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                      Font Families
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Heading Font</Label>
                        <select
                          value={currentTheme.fonts.heading}
                          onChange={(e) => handleFontChange('heading', e.target.value)}
                          className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                        >
                          {fontOptions.map((font) => (
                            <option key={font.name} value={font.name}>
                              {font.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <Label>Body Font</Label>
                        <select
                          value={currentTheme.fonts.body}
                          onChange={(e) => handleFontChange('body', e.target.value)}
                          className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                        >
                          {fontOptions.map((font) => (
                            <option key={font.name} value={font.name}>
                              {font.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Font Preview */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                      Typography Preview
                    </h3>
                    <div className="space-y-4 p-6 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <h1 
                        className="text-4xl font-bold"
                        style={{ 
                          fontFamily: fontOptions.find(f => f.name === currentTheme.fonts.heading)?.family,
                          color: currentTheme.colors.text
                        }}
                      >
                        Your Band Name
                      </h1>
                      <h2 
                        className="text-2xl font-semibold"
                        style={{ 
                          fontFamily: fontOptions.find(f => f.name === currentTheme.fonts.heading)?.family,
                          color: currentTheme.colors.text
                        }}
                      >
                        Section Heading
                      </h2>
                      <p 
                        className="text-base"
                        style={{ 
                          fontFamily: fontOptions.find(f => f.name === currentTheme.fonts.body)?.family,
                          color: currentTheme.colors.text
                        }}
                      >
                        This is how your body text will look. It should be easy to read and complement your heading font choice. The spacing and color contrast should work well together.
                      </p>
                      <Button 
                        style={{ 
                          backgroundColor: currentTheme.colors.primary,
                          color: currentTheme.colors.background
                        }}
                      >
                        Call to Action Button
                      </Button>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="layout" className="space-y-6 mt-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                      Spacing & Layout
                    </h3>
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <Label>Section Spacing</Label>
                        <select
                          value={currentTheme.spacing.sections}
                          onChange={(e) => handleSpacingChange('sections', e.target.value)}
                          className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                        >
                          <option value="3rem">Compact (3rem)</option>
                          <option value="4rem">Small (4rem)</option>
                          <option value="6rem">Medium (6rem)</option>
                          <option value="8rem">Large (8rem)</option>
                          <option value="10rem">Extra Large (10rem)</option>
                        </select>
                      </div>
                      
                      <div className="space-y-2">
                        <Label>Element Spacing</Label>
                        <select
                          value={currentTheme.spacing.elements}
                          onChange={(e) => handleSpacingChange('elements', e.target.value)}
                          className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                        >
                          <option value="1rem">Compact (1rem)</option>
                          <option value="1.5rem">Small (1.5rem)</option>
                          <option value="2rem">Medium (2rem)</option>
                          <option value="2.5rem">Large (2.5rem)</option>
                          <option value="3rem">Extra Large (3rem)</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Layout Preview */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                      Layout Preview
                    </h3>
                    <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 space-y-4">
                      <div 
                        className="bg-gray-100 dark:bg-gray-800 rounded p-4"
                        style={{ marginBottom: currentTheme.spacing.sections }}
                      >
                        <div className="text-sm text-gray-600 dark:text-gray-400">Section 1</div>
                        <div 
                          className="space-y-2 mt-2"
                          style={{ gap: currentTheme.spacing.elements }}
                        >
                          <div className="bg-gray-200 dark:bg-gray-700 h-4 rounded"></div>
                          <div className="bg-gray-200 dark:bg-gray-700 h-4 rounded w-3/4"></div>
                        </div>
                      </div>
                      <div 
                        className="bg-gray-100 dark:bg-gray-800 rounded p-4"
                        style={{ marginBottom: currentTheme.spacing.sections }}
                      >
                        <div className="text-sm text-gray-600 dark:text-gray-400">Section 2</div>
                        <div 
                          className="space-y-2 mt-2"
                          style={{ gap: currentTheme.spacing.elements }}
                        >
                          <div className="bg-gray-200 dark:bg-gray-700 h-4 rounded"></div>
                          <div className="bg-gray-200 dark:bg-gray-700 h-4 rounded w-2/3"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="effects" className="space-y-6 mt-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                      Animation & Effects
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Card>
                        <CardContent className="p-4">
                          <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                            Scroll Animations
                          </h4>
                          <div className="space-y-2">
                            <label className="flex items-center space-x-2">
                              <input type="checkbox" className="rounded" defaultChecked />
                              <span className="text-sm">Fade in on scroll</span>
                            </label>
                            <label className="flex items-center space-x-2">
                              <input type="checkbox" className="rounded" defaultChecked />
                              <span className="text-sm">Slide up animations</span>
                            </label>
                            <label className="flex items-center space-x-2">
                              <input type="checkbox" className="rounded" />
                              <span className="text-sm">Parallax effects</span>
                            </label>
                          </div>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardContent className="p-4">
                          <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                            Interactive Effects
                          </h4>
                          <div className="space-y-2">
                            <label className="flex items-center space-x-2">
                              <input type="checkbox" className="rounded" defaultChecked />
                              <span className="text-sm">Hover animations</span>
                            </label>
                            <label className="flex items-center space-x-2">
                              <input type="checkbox" className="rounded" />
                              <span className="text-sm">Mouse cursor effects</span>
                            </label>
                            <label className="flex items-center space-x-2">
                              <input type="checkbox" className="rounded" />
                              <span className="text-sm">Particle effects</span>
                            </label>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                      Performance Settings
                    </h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <Label>Animation Duration</Label>
                        <div className="flex items-center space-x-2 w-48">
                          <Slider defaultValue={[300]} max={1000} min={100} step={50} />
                          <span className="text-sm text-gray-600 dark:text-gray-400">300ms</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <Label>Reduced Motion</Label>
                        <input type="checkbox" className="rounded" />
                      </div>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        {/* Live Preview */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Live Preview</CardTitle>
                <div className="flex items-center border rounded-lg">
                  <Button
                    variant={previewDevice === 'desktop' ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setPreviewDevice('desktop')}
                    className="rounded-r-none px-2"
                  >
                    <Monitor className="w-4 h-4" />
                  </Button>
                  <Button
                    variant={previewDevice === 'tablet' ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setPreviewDevice('tablet')}
                    className="rounded-none px-2"
                  >
                    <Tablet className="w-4 h-4" />
                  </Button>
                  <Button
                    variant={previewDevice === 'mobile' ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setPreviewDevice('mobile')}
                    className="rounded-l-none px-2"
                  >
                    <Smartphone className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div 
                className={`border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden ${
                  previewDevice === 'mobile' ? 'max-w-sm mx-auto' :
                  previewDevice === 'tablet' ? 'max-w-md mx-auto' : ''
                }`}
                style={{ backgroundColor: currentTheme.colors.background }}
              >
                {/* Preview Header */}
                <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                  <h3 
                    className="text-lg font-bold"
                    style={{ 
                      fontFamily: fontOptions.find(f => f.name === currentTheme.fonts.heading)?.family,
                      color: currentTheme.colors.text
                    }}
                  >
                    Your Band Name
                  </h3>
                  <div className="flex space-x-2 mt-2">
                    <span 
                      className="px-2 py-1 rounded text-xs"
                      style={{ 
                        backgroundColor: currentTheme.colors.primary,
                        color: currentTheme.colors.background
                      }}
                    >
                      Home
                    </span>
                    <span 
                      className="px-2 py-1 rounded text-xs"
                      style={{ color: currentTheme.colors.text }}
                    >
                      About
                    </span>
                    <span 
                      className="px-2 py-1 rounded text-xs"
                      style={{ color: currentTheme.colors.text }}
                    >
                      Music
                    </span>
                  </div>
                </div>

                {/* Preview Content */}
                <div className="p-4 space-y-4">
                  <div 
                    className="h-20 rounded"
                    style={{ backgroundColor: currentTheme.colors.primary + '20' }}
                  >
                    <div className="p-3">
                      <h4 
                        className="font-semibold"
                        style={{ 
                          fontFamily: fontOptions.find(f => f.name === currentTheme.fonts.heading)?.family,
                          color: currentTheme.colors.text
                        }}
                      >
                        Hero Section
                      </h4>
                      <p 
                        className="text-xs mt-1"
                        style={{ 
                          fontFamily: fontOptions.find(f => f.name === currentTheme.fonts.body)?.family,
                          color: currentTheme.colors.text + 'cc'
                        }}
                      >
                        Your amazing headline here
                      </p>
                    </div>
                  </div>
                  
                  <div 
                    className="h-16 rounded"
                    style={{ backgroundColor: currentTheme.colors.secondary + '20' }}
                  >
                    <div className="p-2">
                      <div 
                        className="text-xs font-medium"
                        style={{ color: currentTheme.colors.text }}
                      >
                        About Section
                      </div>
                      <div 
                        className="text-xs mt-1 opacity-70"
                        style={{ color: currentTheme.colors.text }}
                      >
                        Content preview...
                      </div>
                    </div>
                  </div>
                  
                  <div 
                    className="h-12 rounded"
                    style={{ backgroundColor: currentTheme.colors.accent + '20' }}
                  >
                    <div className="p-2">
                      <div 
                        className="text-xs font-medium"
                        style={{ color: currentTheme.colors.text }}
                      >
                        Music Section
                      </div>
                    </div>
                  </div>
                </div>

                {/* Preview Footer */}
                <div className="p-4 border-t border-gray-200 dark:border-gray-700 text-center">
                  <Button 
                    size="sm"
                    style={{ 
                      backgroundColor: currentTheme.colors.primary,
                      color: currentTheme.colors.background
                    }}
                  >
                    Call to Action
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Theme Info */}
          <Card className="mt-4">
            <CardHeader>
              <CardTitle>Current Theme</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Name:</span>
                <span className="font-medium">Custom Theme</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Heading Font:</span>
                <span className="font-medium">{currentTheme.fonts.heading}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Body Font:</span>
                <span className="font-medium">{currentTheme.fonts.body}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Colors:</span>
                <div className="flex space-x-1">
                  <div 
                    className="w-4 h-4 rounded-full border"
                    style={{ backgroundColor: currentTheme.colors.primary }}
                  />
                  <div 
                    className="w-4 h-4 rounded-full border"
                    style={{ backgroundColor: currentTheme.colors.secondary }}
                  />
                  <div 
                    className="w-4 h-4 rounded-full border"
                    style={{ backgroundColor: currentTheme.colors.accent }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}