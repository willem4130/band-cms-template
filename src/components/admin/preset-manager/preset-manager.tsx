/**
 * Preset Manager Component
 * Save, load, and manage animation and effects presets
 */

'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Layers, 
  Plus, 
  Download, 
  Upload, 
  Copy, 
  Trash2, 
  Star, 
  Clock, 
  Tag,
  Search,
  Filter,
  Eye,
  Edit,
  Save,
  X,
  FileText,
  Palette,
  Zap
} from 'lucide-react';

import { GSAPConfig } from '@/types/animation';
import { EffectsConfig } from '@/types/effects';
import { ADMIN_PRESET_CATEGORIES, adminUtils } from '@/lib/admin/admin-config';
import { useAdminConfigActions } from '@/hooks/admin/use-admin-config';
import { usePreviewMode } from '@/hooks/admin/use-preview-mode';

interface PresetManagerProps {
  compact?: boolean;
}

interface AnimationPreset {
  id: string;
  name: string;
  description: string;
  category: keyof typeof ADMIN_PRESET_CATEGORIES;
  genre: string[];
  animationConfig?: GSAPConfig;
  effectsConfig?: Partial<EffectsConfig>;
  thumbnail?: string;
  isBuiltIn: boolean;
  isFavorite: boolean;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  usageCount: number;
}

/**
 * Preset Management Interface
 */
export default function PresetManager({ compact = false }: PresetManagerProps) {
  const { exportConfiguration, importConfiguration } = useAdminConfigActions();
  const { previewAnimation, previewEffect, stopPreview } = usePreviewMode();

  const [presets, setPresets] = useState<AnimationPreset[]>([]);
  const [filteredPresets, setFilteredPresets] = useState<AnimationPreset[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedGenre, setSelectedGenre] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [editingPreset, setEditingPreset] = useState<AnimationPreset | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Mock presets data - in real app, this would come from your database
  useEffect(() => {
    const mockPresets: AnimationPreset[] = [
      {
        id: 'hero-fade-in',
        name: 'Hero Fade In',
        description: 'Smooth fade in animation for hero sections',
        category: 'entrance',
        genre: ['rock', 'electronic', 'pop'],
        animationConfig: {
          id: 'hero-fade-in',
          name: 'Hero Fade In',
          selector: '.hero-section',
          from: { opacity: 0, y: 50 },
          to: { opacity: 1, y: 0 },
          timeline: { duration: 1.2, ease: 'power2.out' },
          trigger: { type: 'load' }
        },
        isBuiltIn: true,
        isFavorite: false,
        tags: ['hero', 'fade', 'entrance'],
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
        usageCount: 45
      },
      {
        id: 'button-magnetic',
        name: 'Magnetic Button Effect',
        description: 'Interactive magnetic attraction for buttons',
        category: 'hover',
        genre: ['electronic', 'pop'],
        effectsConfig: {
          magnetic: {
            enabled: true,
            intensity: 'high',
            speed: 1,
            magneticStrength: 0.4,
            attractionRadius: 120,
            returnSpeed: 0.8,
            scaleFactor: 1.1,
            rotationIntensity: 3
          }
        },
        isBuiltIn: true,
        isFavorite: true,
        tags: ['button', 'magnetic', 'interactive'],
        createdAt: new Date('2024-01-05'),
        updatedAt: new Date('2024-01-10'),
        usageCount: 32
      },
      {
        id: 'scroll-reveal',
        name: 'Scroll Reveal Animation',
        description: 'Elements reveal as they enter viewport',
        category: 'scroll',
        genre: ['rock', 'jazz', 'classical'],
        animationConfig: {
          id: 'scroll-reveal',
          name: 'Scroll Reveal',
          selector: '.reveal-element',
          from: { opacity: 0, y: 100, scale: 0.8 },
          to: { opacity: 1, y: 0, scale: 1 },
          timeline: { duration: 0.8, ease: 'power3.out' },
          trigger: { type: 'scroll' },
          scrollTrigger: {
            start: 'top 80%',
            end: 'bottom 20%',
            toggleActions: 'play none none reverse'
          }
        },
        isBuiltIn: true,
        isFavorite: false,
        tags: ['scroll', 'reveal', 'viewport'],
        createdAt: new Date('2024-01-03'),
        updatedAt: new Date('2024-01-08'),
        usageCount: 28
      },
      {
        id: 'neon-aurora',
        name: 'Neon Aurora Background',
        description: 'Dynamic neon aurora background effect',
        category: 'attention',
        genre: ['electronic', 'rock'],
        effectsConfig: {
          aurora: {
            enabled: true,
            intensity: 'high',
            speed: 1.5,
            colors: ['#FF0080', '#00FFFF', '#8A2BE2', '#39FF14'],
            opacity: 0.9,
            gradientCount: 4,
            waveAmplitude: 150,
            waveFrequency: 0.03,
            animationDuration: 6,
            blendMode: 'screen'
          }
        },
        isBuiltIn: true,
        isFavorite: true,
        tags: ['aurora', 'background', 'neon'],
        createdAt: new Date('2024-01-02'),
        updatedAt: new Date('2024-01-12'),
        usageCount: 67
      }
    ];
    
    setPresets(mockPresets);
    setFilteredPresets(mockPresets);
  }, []);

  // Filter presets based on search and filters
  useEffect(() => {
    let filtered = presets;

    // Category filter
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(preset => preset.category === selectedCategory);
    }

    // Genre filter
    if (selectedGenre !== 'all') {
      filtered = filtered.filter(preset => preset.genre.includes(selectedGenre));
    }

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(preset => 
        preset.name.toLowerCase().includes(query) ||
        preset.description.toLowerCase().includes(query) ||
        preset.tags.some(tag => tag.toLowerCase().includes(query))
      );
    }

    setFilteredPresets(filtered);
  }, [presets, selectedCategory, selectedGenre, searchQuery]);

  const handleCreatePreset = useCallback((presetData: {
    name: string;
    description: string;
    category: keyof typeof ADMIN_PRESET_CATEGORIES;
    genre: string[];
    tags: string[];
  }) => {
    const newPreset: AnimationPreset = {
      id: adminUtils.generateAnimationId('preset'),
      ...presetData,
      isBuiltIn: false,
      isFavorite: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      usageCount: 0
    };

    setPresets(prev => [...prev, newPreset]);
    setIsCreateDialogOpen(false);
  }, []);

  const handleDuplicatePreset = useCallback((preset: AnimationPreset) => {
    const duplicated: AnimationPreset = {
      ...preset,
      id: adminUtils.generateAnimationId('copy'),
      name: `${preset.name} Copy`,
      isBuiltIn: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      usageCount: 0
    };

    setPresets(prev => [...prev, duplicated]);
  }, []);

  const handleDeletePreset = useCallback((presetId: string) => {
    setPresets(prev => prev.filter(p => p.id !== presetId));
  }, []);

  const handleToggleFavorite = useCallback((presetId: string) => {
    setPresets(prev => prev.map(p => 
      p.id === presetId ? { ...p, isFavorite: !p.isFavorite } : p
    ));
  }, []);

  const handleApplyPreset = useCallback((preset: AnimationPreset) => {
    setIsLoading(true);
    
    // Increment usage count
    setPresets(prev => prev.map(p => 
      p.id === preset.id ? { ...p, usageCount: p.usageCount + 1 } : p
    ));

    // Apply the preset configuration
    // In a real app, this would update your animation/effects system
    setTimeout(() => {
      setIsLoading(false);
    }, 1000);
  }, []);

  const handlePreviewPreset = useCallback((preset: AnimationPreset) => {
    if (preset.animationConfig) {
      previewAnimation(preset.animationConfig, preset.animationConfig.selector);
    } else if (preset.effectsConfig) {
      const effectType = Object.keys(preset.effectsConfig)[0] as keyof EffectsConfig;
      if (effectType && preset.effectsConfig[effectType]) {
        previewEffect(effectType, preset.effectsConfig[effectType], `.${effectType}-target`);
      }
    }
  }, [previewAnimation, previewEffect]);

  const handleExportPreset = useCallback((preset: AnimationPreset) => {
    const exportData = {
      preset,
      timestamp: Date.now(),
      version: '1.0.0'
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `preset-${preset.name.toLowerCase().replace(/\s+/g, '-')}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, []);

  const CreatePresetDialog = () => {
    const [formData, setFormData] = useState({
      name: '',
      description: '',
      category: 'entrance' as keyof typeof ADMIN_PRESET_CATEGORIES,
      genre: [] as string[],
      tags: [] as string[]
    });

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (formData.name && formData.description) {
        handleCreatePreset(formData);
        setFormData({
          name: '',
          description: '',
          category: 'entrance',
          genre: [],
          tags: []
        });
      }
    };

    return (
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="bg-gray-900 border-gray-800 text-white max-w-md">
          <DialogHeader>
            <DialogTitle>Create New Preset</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="preset-name" className="text-xs text-gray-400">Name</Label>
              <Input
                id="preset-name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className="bg-gray-800 border-gray-700 text-white"
                placeholder="Enter preset name"
                required
              />
            </div>

            <div>
              <Label htmlFor="preset-description" className="text-xs text-gray-400">Description</Label>
              <Textarea
                id="preset-description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="bg-gray-800 border-gray-700 text-white resize-none"
                placeholder="Describe this preset..."
                rows={3}
                required
              />
            </div>

            <div>
              <Label className="text-xs text-gray-400">Category</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData(prev => ({ ...prev, category: value as keyof typeof ADMIN_PRESET_CATEGORIES }))}
              >
                <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700">
                  {Object.entries(ADMIN_PRESET_CATEGORIES).map(([key, category]) => (
                    <SelectItem key={key} value={key} className="text-white">
                      {category.icon} {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="preset-tags" className="text-xs text-gray-400">Tags (comma-separated)</Label>
              <Input
                id="preset-tags"
                onChange={(e) => setFormData(prev => ({ 
                  ...prev, 
                  tags: e.target.value.split(',').map(tag => tag.trim()).filter(Boolean)
                }))}
                className="bg-gray-800 border-gray-700 text-white"
                placeholder="hero, fade, entrance"
              />
            </div>

            <div className="flex justify-end space-x-2 pt-4">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setIsCreateDialogOpen(false)}
                className="text-gray-400 hover:text-white"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-neon-pink hover:bg-neon-pink/80"
              >
                Create Preset
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    );
  };

  const PresetCard = ({ preset }: { preset: AnimationPreset }) => {
    const categoryInfo = ADMIN_PRESET_CATEGORIES[preset.category];
    
    return (
      <Card className="bg-gray-900 border-gray-800 hover:border-gray-700 transition-colors">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2 mb-1">
                <h4 className="text-sm font-medium text-white truncate">{preset.name}</h4>
                {preset.isBuiltIn && (
                  <Badge variant="secondary" className="text-xs">Built-in</Badge>
                )}
                {preset.isFavorite && (
                  <Star className="w-3 h-3 text-yellow-400 fill-current" />
                )}
              </div>
              <p className="text-xs text-gray-400 line-clamp-2">{preset.description}</p>
            </div>
            <div className="flex flex-col items-end space-y-1">
              <div className={`p-1 rounded ${categoryInfo.color}`}>
                {preset.animationConfig ? <Zap className="w-3 h-3" /> : <Palette className="w-3 h-3" />}
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-3">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center space-x-2">
              <span className={`px-2 py-1 rounded text-xs ${categoryInfo.color} bg-current bg-opacity-20`}>
                {categoryInfo.icon} {categoryInfo.name}
              </span>
            </div>
            <div className="flex items-center space-x-1 text-gray-500">
              <Clock className="w-3 h-3" />
              <span>{preset.usageCount}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1">
            {preset.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="outline" className="text-xs border-gray-700 text-gray-400">
                {tag}
              </Badge>
            ))}
            {preset.tags.length > 3 && (
              <Badge variant="outline" className="text-xs border-gray-700 text-gray-400">
                +{preset.tags.length - 3}
              </Badge>
            )}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-gray-800">
            <div className="flex items-center space-x-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handlePreviewPreset(preset)}
                className="text-green-400 hover:text-green-300 p-1"
              >
                <Eye className="w-3 h-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleToggleFavorite(preset.id)}
                className={`p-1 ${preset.isFavorite ? 'text-yellow-400' : 'text-gray-400 hover:text-yellow-400'}`}
              >
                <Star className={`w-3 h-3 ${preset.isFavorite ? 'fill-current' : ''}`} />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDuplicatePreset(preset)}
                className="text-blue-400 hover:text-blue-300 p-1"
              >
                <Copy className="w-3 h-3" />
              </Button>
            </div>

            <div className="flex items-center space-x-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleExportPreset(preset)}
                className="text-purple-400 hover:text-purple-300 p-1"
              >
                <Download className="w-3 h-3" />
              </Button>
              {!preset.isBuiltIn && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDeletePreset(preset.id)}
                  className="text-red-400 hover:text-red-300 p-1"
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              )}
            </div>
          </div>

          <Button
            onClick={() => handleApplyPreset(preset)}
            disabled={isLoading}
            className="w-full bg-neon-cyan hover:bg-neon-cyan/80 text-sm"
          >
            {isLoading ? 'Applying...' : 'Apply Preset'}
          </Button>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white">Preset Manager</h3>
          <p className="text-sm text-gray-400">Save and manage animation presets</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsCreateDialogOpen(true)}
            className="text-green-400 hover:text-green-300"
          >
            <Plus className="w-4 h-4" />
            {!compact && <span className="ml-1">Create</span>}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsImportDialogOpen(true)}
            className="text-blue-400 hover:text-blue-300"
          >
            <Upload className="w-4 h-4" />
            {!compact && <span className="ml-1">Import</span>}
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="bg-gray-900 border-gray-800">
        <CardContent className="p-4 space-y-3">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search presets..."
              className="pl-10 bg-gray-800 border-gray-700 text-white"
            />
          </div>

          {/* Filter Controls */}
          <div className="flex items-center space-x-3">
            <div className="flex-1">
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="bg-gray-800 border-gray-700 text-white text-sm">
                  <Filter className="w-3 h-3 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700">
                  <SelectItem value="all" className="text-white">All Categories</SelectItem>
                  {Object.entries(ADMIN_PRESET_CATEGORIES).map(([key, category]) => (
                    <SelectItem key={key} value={key} className="text-white">
                      {category.icon} {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex-1">
              <Select value={selectedGenre} onValueChange={setSelectedGenre}>
                <SelectTrigger className="bg-gray-800 border-gray-700 text-white text-sm">
                  <Tag className="w-3 h-3 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700">
                  <SelectItem value="all" className="text-white">All Genres</SelectItem>
                  <SelectItem value="rock" className="text-white">Rock</SelectItem>
                  <SelectItem value="electronic" className="text-white">Electronic</SelectItem>
                  <SelectItem value="jazz" className="text-white">Jazz</SelectItem>
                  <SelectItem value="classical" className="text-white">Classical</SelectItem>
                  <SelectItem value="pop" className="text-white">Pop</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Results Count */}
          <div className="flex items-center justify-between text-xs text-gray-400">
            <span>{filteredPresets.length} presets found</span>
            {(selectedCategory !== 'all' || selectedGenre !== 'all' || searchQuery) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSelectedCategory('all');
                  setSelectedGenre('all');
                  setSearchQuery('');
                }}
                className="text-orange-400 hover:text-orange-300 text-xs p-1"
              >
                Clear Filters
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Presets Grid */}
      {filteredPresets.length > 0 ? (
        <div className={`grid gap-4 ${compact ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'}`}>
          {filteredPresets.map((preset) => (
            <PresetCard key={preset.id} preset={preset} />
          ))}
        </div>
      ) : (
        <Card className="bg-gray-900 border-gray-800">
          <CardContent className="p-8 text-center">
            <Layers className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">No Presets Found</h3>
            <p className="text-gray-400 text-sm mb-4">
              {searchQuery || selectedCategory !== 'all' || selectedGenre !== 'all' 
                ? 'Try adjusting your filters or search terms'
                : 'Create your first preset to get started'
              }
            </p>
            <Button
              onClick={() => setIsCreateDialogOpen(true)}
              className="bg-neon-pink hover:bg-neon-pink/80"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create New Preset
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Dialogs */}
      <CreatePresetDialog />
    </div>
  );
}