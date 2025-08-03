/**
 * CMS Page Builder Component
 * WordPress-style drag & drop page builder
 */

'use client';

import React, { useState } from 'react';
import { useCMS } from '@/contexts/cms-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Plus,
  Grip,
  Eye,
  EyeOff,
  Settings,
  Trash2,
  Copy,
  ArrowUp,
  ArrowDown,
  Layout,
  Type,
  Image,
  Video,
  Music,
  Users,
  Calendar,
  Mail,
  Star,
  Zap
} from 'lucide-react';
// Drag and drop functionality removed for React 19 compatibility
// import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';

// Local type definition for CMS Section
interface CMSSection {
  id: string;
  type: string;
  title: string;
  content: Record<string, any>;
  settings?: Record<string, any>;
}

// Section Templates
const sectionTemplates = [
  {
    id: 'hero',
    name: 'Hero Section',
    icon: Layout,
    description: 'Large banner with title, subtitle, and call-to-action',
    category: 'Layout',
    preview: '/previews/hero.jpg'
  },
  {
    id: 'about',
    name: 'About Section',
    icon: Type,
    description: 'Text content with optional image and features list',
    category: 'Content',
    preview: '/previews/about.jpg'
  },
  {
    id: 'gallery',
    name: 'Gallery',
    icon: Image,
    description: 'Image gallery with lightbox functionality',
    category: 'Media',
    preview: '/previews/gallery.jpg'
  },
  {
    id: 'music',
    name: 'Music Player',
    icon: Music,
    description: 'Album showcase with embedded music player',
    category: 'Media',
    preview: '/previews/music.jpg'
  },
  {
    id: 'tours',
    name: 'Tour Dates',
    icon: Calendar,
    description: 'Upcoming shows and tour information',
    category: 'Content',
    preview: '/previews/tours.jpg'
  },
  {
    id: 'contact',
    name: 'Contact Form',
    icon: Mail,
    description: 'Contact form with social media links',
    category: 'Forms',
    preview: '/previews/contact.jpg'
  },
  {
    id: 'custom',
    name: 'Custom Section',
    icon: Star,
    description: 'Build your own custom section',
    category: 'Advanced',
    preview: '/previews/custom.jpg'
  }
];

export function CMSPageBuilder() {
  const { state, actions } = useCMS();

  // Local page builder state
  const [currentPage, setCurrentPage] = useState<{ sections: CMSSection[] }>({ sections: [] });
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const [showTemplates, setShowTemplates] = useState(false);

  // Page builder actions
  const updateSection = (sectionId: string, updates: Partial<CMSSection>) => {
    setCurrentPage(prev => ({
      ...prev,
      sections: prev.sections.map(section => 
        section.id === sectionId ? { ...section, ...updates } : section
      )
    }));
  };

  const deleteSection = (sectionId: string) => {
    setCurrentPage(prev => ({
      ...prev,
      sections: prev.sections.filter(section => section.id !== sectionId)
    }));
  };

  const addSection = (section: Omit<CMSSection, 'id'>) => {
    const newSection: CMSSection = {
      ...section,
      id: Date.now().toString()
    };
    setCurrentPage(prev => ({
      ...prev,
      sections: [...prev.sections, newSection]
    }));
  };

  const reorderSections = (startIndex: number, endIndex: number) => {
    setCurrentPage(prev => {
      const sections = Array.from(prev.sections);
      const [removed] = sections.splice(startIndex, 1);
      sections.splice(endIndex, 0, removed);
      return { ...prev, sections };
    });
  };

  if (!currentPage) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Layout className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            No Page Selected
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Select a page from the sidebar to start editing
          </p>
          <Button>Create New Page</Button>
        </div>
      </div>
    );
  }

  const moveSectionUp = (sectionId: string) => {
    if (!currentPage) return;
    const sectionIndex = currentPage.sections.findIndex(s => s.id === sectionId);
    if (sectionIndex <= 0) return;
    
    const newSections = [...currentPage.sections];
    [newSections[sectionIndex], newSections[sectionIndex - 1]] = 
    [newSections[sectionIndex - 1], newSections[sectionIndex]];
    
    setCurrentPage(prev => ({ ...prev, sections: newSections }));
  };

  const moveSectionDown = (sectionId: string) => {
    if (!currentPage) return;
    const sectionIndex = currentPage.sections.findIndex(s => s.id === sectionId);
    if (sectionIndex >= currentPage.sections.length - 1) return;
    
    const newSections = [...currentPage.sections];
    [newSections[sectionIndex], newSections[sectionIndex + 1]] = 
    [newSections[sectionIndex + 1], newSections[sectionIndex]];
    
    setCurrentPage(prev => ({ ...prev, sections: newSections }));
  };

  const handleAddSection = (template: any) => {
    if (!currentPage) return;

    const newSection: Omit<CMSSection, 'id'> = {
      type: template.id,
      title: template.name,
      content: getDefaultContent(template.id),
      settings: {
        visible: true,
        order: currentPage.sections.length,
        background: 'default',
        padding: 'medium',
        animation: 'none'
      }
    };

    addSection(newSection);
    setShowTemplates(false);
  };

  const getDefaultContent = (type: string) => {
    switch (type) {
      case 'hero':
        return {
          headline: 'Your Amazing Headline',
          subheadline: 'Supporting text goes here',
          ctaText: 'Call to Action',
          ctaLink: '#',
          backgroundImage: '',
          backgroundVideo: ''
        };
      case 'about':
        return {
          title: 'About Section',
          description: 'Tell your story here...',
          image: '',
          features: []
        };
      case 'gallery':
        return {
          title: 'Gallery',
          images: [],
          layout: 'grid'
        };
      case 'music':
        return {
          title: 'Our Music',
          albums: [],
          featured: null
        };
      case 'tours':
        return {
          title: 'Tour Dates',
          shows: [],
          announcement: ''
        };
      case 'contact':
        return {
          title: 'Get In Touch',
          email: '',
          phone: '',
          address: '',
          socialMedia: []
        };
      default:
        return {};
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Page Builder
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Editing: Page Builder
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            onClick={() => actions.togglePreview()}
          >
            {state.showPreview ? <EyeOff className="w-4 h-4 mr-2" /> : <Eye className="w-4 h-4 mr-2" />}
            {state.showPreview ? 'Edit Mode' : 'Preview'}
          </Button>
          <Button onClick={() => setShowTemplates(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Section
          </Button>
        </div>
      </div>

      {state.showPreview ? (
        <PagePreview />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sections List */}
          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <CardTitle>Page Sections</CardTitle>
              </CardHeader>
              <CardContent>
                {currentPage.sections.length === 0 ? (
                  <div className="text-center py-12">
                    <Layout className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                      No Sections Yet
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                      Start building your page by adding sections
                    </p>
                    <Button onClick={() => setShowTemplates(true)}>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Your First Section
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {currentPage.sections.map((section, index) => (
                      <div
                        key={section.id}
                        className={`border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-white dark:bg-gray-800 ${
                          selectedSection === section.id ? 'ring-2 ring-blue-500' : ''
                        }`}
                        onClick={() => setSelectedSection(section.id)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="flex flex-col space-y-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  moveSectionUp(section.id);
                                }}
                                disabled={index === 0}
                                className="p-1 h-6 w-6"
                              >
                                <ArrowUp className="w-3 h-3" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  moveSectionDown(section.id);
                                }}
                                disabled={index === currentPage.sections.length - 1}
                                className="p-1 h-6 w-6"
                              >
                                <ArrowDown className="w-3 h-3" />
                              </Button>
                            </div>
                            <div>
                              <h3 className="font-medium text-gray-900 dark:text-white">
                                {section.title}
                              </h3>
                              <p className="text-sm text-gray-500 dark:text-gray-400">
                                {section.type} section
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge variant={section.settings?.visible ? "default" : "secondary"}>
                              {section.settings?.visible ? 'Visible' : 'Hidden'}
                            </Badge>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                updateSection(section.id, {
                                  settings: {
                                    ...section.settings,
                                    visible: !section.settings?.visible
                                  }
                                });
                              }}
                            >
                              {section.settings?.visible ? 
                                <Eye className="w-4 h-4" /> : 
                                <EyeOff className="w-4 h-4" />
                              }
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                // Copy section logic
                              }}
                            >
                              <Copy className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-red-600 hover:text-red-700"
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteSection(section.id);
                              }}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Section Editor */}
          <div className="lg:col-span-1">
            {selectedSection ? (
              <SectionEditor 
                section={currentPage.sections.find(s => s.id === selectedSection)!}
                onUpdate={(updates) => 
                  updateSection(selectedSection, updates)
                }
              />
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>Section Settings</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    Select a section to edit its settings and content.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* Section Templates Modal */}
      {showTemplates && (
        <SectionTemplatesModal
          templates={sectionTemplates}
          onSelect={handleAddSection}
          onClose={() => setShowTemplates(false)}
        />
      )}
    </div>
  );
}

function SectionEditor({ section, onUpdate }: { 
  section: CMSSection; 
  onUpdate: (updates: Partial<CMSSection>) => void; 
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Settings className="w-5 h-5" />
          <span>Edit Section</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Section Title
          </label>
          <input
            type="text"
            value={section.title}
            onChange={(e) => onUpdate({ title: e.target.value })}
            className="w-full mt-1 p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          />
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Visibility
          </label>
          <div className="flex items-center space-x-2 mt-1">
            <input
              type="checkbox"
              checked={section.settings?.visible}
              onChange={(e) => onUpdate({
                settings: { ...section.settings, visible: e.target.checked }
              })}
              className="rounded"
            />
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Show on website
            </span>
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Background
          </label>
          <select
            value={section.settings?.background || 'default'}
            onChange={(e) => onUpdate({
              settings: { ...section.settings, background: e.target.value }
            })}
            className="w-full mt-1 p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          >
            <option value="default">Default</option>
            <option value="dark">Dark</option>
            <option value="light">Light</option>
            <option value="gradient">Gradient</option>
            <option value="image">Image</option>
          </select>
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Padding
          </label>
          <select
            value={section.settings?.padding || 'medium'}
            onChange={(e) => onUpdate({
              settings: { ...section.settings, padding: e.target.value }
            })}
            className="w-full mt-1 p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          >
            <option value="none">None</option>
            <option value="small">Small</option>
            <option value="medium">Medium</option>
            <option value="large">Large</option>
          </select>
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Animation
          </label>
          <select
            value={section.settings?.animation || 'none'}
            onChange={(e) => onUpdate({
              settings: { ...section.settings, animation: e.target.value }
            })}
            className="w-full mt-1 p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          >
            <option value="none">None</option>
            <option value="fadeIn">Fade In</option>
            <option value="slideUp">Slide Up</option>
            <option value="slideLeft">Slide Left</option>
            <option value="zoom">Zoom</option>
          </select>
        </div>

        {/* Section-specific content editor would go here */}
        <SectionContentEditor section={section} onUpdate={onUpdate} />
      </CardContent>
    </Card>
  );
}

function SectionContentEditor({ section, onUpdate }: {
  section: CMSSection;
  onUpdate: (updates: Partial<CMSSection>) => void;
}) {
  const updateContent = (updates: any) => {
    onUpdate({
      content: { ...section.content, ...updates }
    });
  };

  switch (section.type) {
    case 'hero':
      return (
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Headline
            </label>
            <input
              type="text"
              value={section.content.headline || ''}
              onChange={(e) => updateContent({ headline: e.target.value })}
              className="w-full mt-1 p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Subheadline
            </label>
            <textarea
              value={section.content.subheadline || ''}
              onChange={(e) => updateContent({ subheadline: e.target.value })}
              rows={3}
              className="w-full mt-1 p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              CTA Button Text
            </label>
            <input
              type="text"
              value={section.content.ctaText || ''}
              onChange={(e) => updateContent({ ctaText: e.target.value })}
              className="w-full mt-1 p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              CTA Link
            </label>
            <input
              type="text"
              value={section.content.ctaLink || ''}
              onChange={(e) => updateContent({ ctaLink: e.target.value })}
              className="w-full mt-1 p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
          </div>
        </div>
      );
    
    case 'about':
      return (
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Title
            </label>
            <input
              type="text"
              value={section.content.title || ''}
              onChange={(e) => updateContent({ title: e.target.value })}
              className="w-full mt-1 p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Description
            </label>
            <textarea
              value={section.content.description || ''}
              onChange={(e) => updateContent({ description: e.target.value })}
              rows={4}
              className="w-full mt-1 p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
          </div>
        </div>
      );
    
    default:
      return (
        <div className="text-center py-4">
          <Settings className="w-8 h-8 text-gray-400 mx-auto mb-2" />
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Content editor for {section.type} sections coming soon
          </p>
        </div>
      );
  }
}

function SectionTemplatesModal({ templates, onSelect, onClose }: {
  templates: any[];
  onSelect: (template: any) => void;
  onClose: () => void;
}) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const categories = ['All', ...Array.from(new Set(templates.map(t => t.category)))];

  const filteredTemplates = selectedCategory === 'All' 
    ? templates 
    : templates.filter(t => t.category === selectedCategory);

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-4xl w-full max-h-[80vh] overflow-hidden">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Add Section
            </h2>
            <Button variant="ghost" onClick={onClose}>
              ×
            </Button>
          </div>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Choose a section template to add to your page
          </p>
        </div>

        <div className="p-6">
          <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
            <TabsList className="grid w-full grid-cols-5">
              {categories.map(category => (
                <TabsTrigger key={category} value={category}>
                  {category}
                </TabsTrigger>
              ))}
            </TabsList>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-96 overflow-y-auto">
              {filteredTemplates.map(template => (
                <Card 
                  key={template.id} 
                  className="cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => onSelect(template)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-3 mb-3">
                      <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                        <template.icon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-white">
                          {template.name}
                        </h3>
                        <Badge variant="outline" className="text-xs">
                          {template.category}
                        </Badge>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {template.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

function PagePreview() {
  // Mock preview for now
  const currentPage: { sections: CMSSection[] } = { sections: [] };

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
        <h3 className="font-medium text-gray-900 dark:text-white">Live Preview</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          This is how your page will look to visitors
        </p>
      </div>
      <div className="p-8">
        {currentPage?.sections.filter(s => s.settings?.visible).map(section => (
          <div key={section.id} className="mb-8 p-6 border border-gray-200 dark:border-gray-700 rounded-lg">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-medium text-gray-900 dark:text-white">
                {section.title}
              </h4>
              <Badge variant="outline">{section.type}</Badge>
            </div>
            <div className="text-gray-600 dark:text-gray-400">
              Preview content for {section.type} section would be rendered here
            </div>
          </div>
        ))}
        {(!currentPage?.sections || currentPage.sections.filter(s => s.settings?.visible).length === 0) && (
          <div className="text-center py-12">
            <Layout className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">
              No visible sections to preview
            </p>
          </div>
        )}
      </div>
    </div>
  );
}