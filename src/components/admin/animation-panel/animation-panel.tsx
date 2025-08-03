/**
 * Animation Panel Component
 * Live control panel for GSAP animations with real-time preview
 */

'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Play, 
  Pause, 
  Square, 
  RotateCcw, 
  Eye, 
  Settings,
  Zap,
  Target,
  Clock,
  Layers,
  ChevronDown,
  ChevronRight,
  Plus,
  Trash2,
  Copy
} from 'lucide-react';

import { GSAPConfig } from '@/types/animation';
import { GSAP_EASING_OPTIONS, ANIMATION_CONSTRAINTS, adminUtils } from '@/lib/admin/admin-config';
import { useAdminConfig, useAdminConfigActions } from '@/hooks/admin/use-admin-config';
import { usePreviewMode } from '@/hooks/admin/use-preview-mode';
import { getConfigurableGSAP } from '@/lib/gsap/configurable-gsap';

interface AnimationPanelProps {
  compact?: boolean;
  showAdvanced?: boolean;
}

interface AnimationListItem {
  id: string;
  name: string;
  selector: string;
  isActive: boolean;
  complexity: number;
  performance: 'good' | 'warning' | 'error';
}

/**
 * Animation Control Panel
 */
export default function AnimationPanel({ compact = false, showAdvanced = false }: AnimationPanelProps) {
  const { selectedAnimation, setSelectedAnimation } = useAdminConfig();
  const { loadAnimationConfig, saveAnimationConfig } = useAdminConfigActions();
  const { previewAnimation, previewAnimationProperty, stopPreview } = usePreviewMode();

  const [animations, setAnimations] = useState<AnimationListItem[]>([]);
  const [currentConfig, setCurrentConfig] = useState<GSAPConfig | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['basic']));

  // Mock animation list - in real app, this would come from your database
  useEffect(() => {
    const mockAnimations: AnimationListItem[] = [
      {
        id: 'hero-entrance',
        name: 'Hero Entrance',
        selector: '.hero-section',
        isActive: true,
        complexity: 3,
        performance: 'good'
      },
      {
        id: 'button-hover',
        name: 'Button Hover',
        selector: '.magnetic-button',
        isActive: true,
        complexity: 2,
        performance: 'good'
      },
      {
        id: 'scroll-reveal',
        name: 'Scroll Reveal',
        selector: '.reveal-element',
        isActive: false,
        complexity: 4,
        performance: 'warning'
      }
    ];
    setAnimations(mockAnimations);
  }, []);

  // Load selected animation configuration
  useEffect(() => {
    if (selectedAnimation) {
      loadSelectedAnimation(selectedAnimation);
    }
  }, [selectedAnimation]);

  const loadSelectedAnimation = async (animationId: string) => {
    setIsLoading(true);
    try {
      const config = await loadAnimationConfig(animationId);
      setCurrentConfig(config);
    } catch (error) {
      console.error('Failed to load animation:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfigChange = useCallback((property: string, value: any) => {
    if (!currentConfig) return;

    const updatedConfig = { ...currentConfig };
    
    // Handle nested property updates
    if (property.includes('.')) {
      const [parent, child] = property.split('.');
      if (parent === 'timeline') {
        updatedConfig.timeline = { ...updatedConfig.timeline, [child]: value };
      } else if (parent === 'to') {
        updatedConfig.to = { ...updatedConfig.to, [child]: value };
      } else if (parent === 'from') {
        updatedConfig.from = { ...updatedConfig.from, [child]: value };
      } else if (parent === 'scrollTrigger') {
        updatedConfig.scrollTrigger = { ...updatedConfig.scrollTrigger, [child]: value };
      }
    } else {
      (updatedConfig as any)[property] = value;
    }

    setCurrentConfig(updatedConfig);

    // Preview the change
    previewAnimationProperty(currentConfig.id, property, value, updatedConfig);
  }, [currentConfig, previewAnimationProperty]);

  const handleSaveAnimation = async () => {
    if (!currentConfig) return;
    
    setIsLoading(true);
    try {
      await saveAnimationConfig(currentConfig);
    } catch (error) {
      console.error('Failed to save animation:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSection = (section: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(section)) {
      newExpanded.delete(section);
    } else {
      newExpanded.add(section);
    }
    setExpandedSections(newExpanded);
  };

  const createNewAnimation = () => {
    const newConfig: GSAPConfig = {
      id: adminUtils.generateAnimationId('custom'),
      name: 'New Animation',
      selector: '.new-element',
      to: { opacity: 1, y: 0 },
      timeline: { duration: 1, ease: 'power2.out' },
      trigger: { type: 'scroll' }
    };
    
    setCurrentConfig(newConfig);
    setSelectedAnimation(newConfig.id);
  };

  const duplicateAnimation = () => {
    if (!currentConfig) return;
    
    const duplicatedConfig = {
      ...currentConfig,
      id: adminUtils.generateAnimationId('copy'),
      name: `${currentConfig.name} Copy`
    };
    
    setCurrentConfig(duplicatedConfig);
    setSelectedAnimation(duplicatedConfig.id);
  };

  const getPerformanceColor = (performance: string) => {
    switch (performance) {
      case 'good': return 'text-green-500';
      case 'warning': return 'text-yellow-500';
      case 'error': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  if (!currentConfig) {
    return (
      <div className="p-4 space-y-4">
        {/* Animation List */}
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-white text-sm">Animations</CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={createNewAnimation}
                className="text-neon-pink hover:text-neon-pink/80"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {animations.map((animation) => (
              <div
                key={animation.id}
                className="flex items-center justify-between p-2 rounded bg-gray-800 hover:bg-gray-700 cursor-pointer transition-colors"
                onClick={() => setSelectedAnimation(animation.id)}
              >
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <h4 className="text-sm font-medium text-white">{animation.name}</h4>
                    <Badge
                      variant={animation.isActive ? "default" : "secondary"}
                      className="text-xs"
                    >
                      {animation.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">{animation.selector}</p>
                </div>
                <div className="flex items-center space-x-1">
                  <div className={`w-2 h-2 rounded-full ${getPerformanceColor(animation.performance)}`} />
                  <span className="text-xs text-gray-400">
                    {animation.complexity}/5
                  </span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Getting Started */}
        <Card className="bg-gray-900 border-gray-800">
          <CardContent className="p-6 text-center">
            <Zap className="w-12 h-12 text-neon-pink mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">Select an Animation</h3>
            <p className="text-gray-400 text-sm mb-4">
              Choose an animation from the list above to edit its properties and preview changes in real-time.
            </p>
            <Button onClick={createNewAnimation} className="bg-neon-pink hover:bg-neon-pink/80">
              <Plus className="w-4 h-4 mr-2" />
              Create New Animation
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white">{currentConfig.name}</h3>
          <p className="text-sm text-gray-400">{currentConfig.selector}</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => previewAnimation(currentConfig, currentConfig.selector)}
            className="text-green-400 hover:text-green-300"
          >
            <Play className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={stopPreview}
            className="text-red-400 hover:text-red-300"
          >
            <Square className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={duplicateAnimation}
            className="text-blue-400 hover:text-blue-300"
          >
            <Copy className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Configuration Sections */}
      <div className="space-y-3">
        {/* Basic Properties */}
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader 
            className="pb-3 cursor-pointer"
            onClick={() => toggleSection('basic')}
          >
            <div className="flex items-center justify-between">
              <CardTitle className="text-white text-sm flex items-center">
                <Target className="w-4 h-4 mr-2" />
                Basic Properties
              </CardTitle>
              {expandedSections.has('basic') ? 
                <ChevronDown className="w-4 h-4 text-gray-400" /> : 
                <ChevronRight className="w-4 h-4 text-gray-400" />
              }
            </div>
          </CardHeader>
          {expandedSections.has('basic') && (
            <CardContent className="space-y-4">
              {/* Animation Name */}
              <div>
                <Label htmlFor="name" className="text-xs text-gray-400">Name</Label>
                <Input
                  id="name"
                  value={currentConfig.name}
                  onChange={(e) => handleConfigChange('name', e.target.value)}
                  className="bg-gray-800 border-gray-700 text-white text-sm"
                />
              </div>

              {/* Target Selector */}
              <div>
                <Label htmlFor="selector" className="text-xs text-gray-400">CSS Selector</Label>
                <Input
                  id="selector"
                  value={currentConfig.selector}
                  onChange={(e) => handleConfigChange('selector', e.target.value)}
                  className="bg-gray-800 border-gray-700 text-white text-sm font-mono"
                />
              </div>

              {/* Opacity */}
              <div>
                <Label className="text-xs text-gray-400">
                  Opacity: {currentConfig.to?.opacity || 1}
                </Label>
                <Slider
                  value={[currentConfig.to?.opacity || 1]}
                  onValueChange={(value) => handleConfigChange('to.opacity', value[0])}
                  max={ANIMATION_CONSTRAINTS.opacity.max}
                  min={ANIMATION_CONSTRAINTS.opacity.min}
                  step={ANIMATION_CONSTRAINTS.opacity.step}
                  className="mt-2"
                />
              </div>

              {/* Transform Properties */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs text-gray-400">
                    X: {currentConfig.to?.x || 0}
                  </Label>
                  <Slider
                    value={[Number(currentConfig.to?.x) || 0]}
                    onValueChange={(value) => handleConfigChange('to.x', value[0])}
                    max={ANIMATION_CONSTRAINTS.x.max}
                    min={ANIMATION_CONSTRAINTS.x.min}
                    step={ANIMATION_CONSTRAINTS.x.step}
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label className="text-xs text-gray-400">
                    Y: {currentConfig.to?.y || 0}
                  </Label>
                  <Slider
                    value={[Number(currentConfig.to?.y) || 0]}
                    onValueChange={(value) => handleConfigChange('to.y', value[0])}
                    max={ANIMATION_CONSTRAINTS.y.max}
                    min={ANIMATION_CONSTRAINTS.y.min}
                    step={ANIMATION_CONSTRAINTS.y.step}
                    className="mt-2"
                  />
                </div>
              </div>

              {/* Scale and Rotation */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs text-gray-400">
                    Scale: {currentConfig.to?.scale || 1}
                  </Label>
                  <Slider
                    value={[currentConfig.to?.scale || 1]}
                    onValueChange={(value) => handleConfigChange('to.scale', value[0])}
                    max={ANIMATION_CONSTRAINTS.scale.max}
                    min={ANIMATION_CONSTRAINTS.scale.min}
                    step={ANIMATION_CONSTRAINTS.scale.step}
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label className="text-xs text-gray-400">
                    Rotation: {currentConfig.to?.rotation || 0}°
                  </Label>
                  <Slider
                    value={[currentConfig.to?.rotation || 0]}
                    onValueChange={(value) => handleConfigChange('to.rotation', value[0])}
                    max={ANIMATION_CONSTRAINTS.rotation.max}
                    min={ANIMATION_CONSTRAINTS.rotation.min}
                    step={ANIMATION_CONSTRAINTS.rotation.step}
                    className="mt-2"
                  />
                </div>
              </div>
            </CardContent>
          )}
        </Card>

        {/* Timeline Properties */}
        <Card className="bg-gray-900 border-gray-800">
          <CardHeader 
            className="pb-3 cursor-pointer"
            onClick={() => toggleSection('timeline')}
          >
            <div className="flex items-center justify-between">
              <CardTitle className="text-white text-sm flex items-center">
                <Clock className="w-4 h-4 mr-2" />
                Timeline
              </CardTitle>
              {expandedSections.has('timeline') ? 
                <ChevronDown className="w-4 h-4 text-gray-400" /> : 
                <ChevronRight className="w-4 h-4 text-gray-400" />
              }
            </div>
          </CardHeader>
          {expandedSections.has('timeline') && (
            <CardContent className="space-y-4">
              {/* Duration */}
              <div>
                <Label className="text-xs text-gray-400">
                  Duration: {adminUtils.formatDuration(currentConfig.timeline?.duration || 1)}
                </Label>
                <Slider
                  value={[currentConfig.timeline?.duration || 1]}
                  onValueChange={(value) => handleConfigChange('timeline.duration', value[0])}
                  max={ANIMATION_CONSTRAINTS.duration.max}
                  min={ANIMATION_CONSTRAINTS.duration.min}
                  step={ANIMATION_CONSTRAINTS.duration.step}
                  className="mt-2"
                />
              </div>

              {/* Delay */}
              <div>
                <Label className="text-xs text-gray-400">
                  Delay: {adminUtils.formatDuration(currentConfig.timeline?.delay || 0)}
                </Label>
                <Slider
                  value={[currentConfig.timeline?.delay || 0]}
                  onValueChange={(value) => handleConfigChange('timeline.delay', value[0])}
                  max={ANIMATION_CONSTRAINTS.delay.max}
                  min={ANIMATION_CONSTRAINTS.delay.min}
                  step={ANIMATION_CONSTRAINTS.delay.step}
                  className="mt-2"
                />
              </div>

              {/* Easing */}
              <div>
                <Label className="text-xs text-gray-400">Easing</Label>
                <Select
                  value={currentConfig.timeline?.ease || 'power2.out'}
                  onValueChange={(value) => handleConfigChange('timeline.ease', value)}
                >
                  <SelectTrigger className="bg-gray-800 border-gray-700 text-white text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700">
                    {GSAP_EASING_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value} className="text-white">
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Repeat Options */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="repeat" className="text-xs text-gray-400">Repeat</Label>
                  <Input
                    id="repeat"
                    type="number"
                    value={currentConfig.timeline?.repeat || 0}
                    onChange={(e) => handleConfigChange('timeline.repeat', parseInt(e.target.value) || 0)}
                    className="bg-gray-800 border-gray-700 text-white text-sm"
                  />
                </div>
                <div className="flex items-center space-x-2 pt-6">
                  <Switch
                    checked={currentConfig.timeline?.yoyo || false}
                    onCheckedChange={(checked) => handleConfigChange('timeline.yoyo', checked)}
                  />
                  <Label className="text-xs text-gray-400">Yoyo</Label>
                </div>
              </div>
            </CardContent>
          )}
        </Card>

        {/* Advanced Properties (if enabled) */}
        {showAdvanced && (
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader 
              className="pb-3 cursor-pointer"
              onClick={() => toggleSection('advanced')}
            >
              <div className="flex items-center justify-between">
                <CardTitle className="text-white text-sm flex items-center">
                  <Settings className="w-4 h-4 mr-2" />
                  Advanced
                </CardTitle>
                {expandedSections.has('advanced') ? 
                  <ChevronDown className="w-4 h-4 text-gray-400" /> : 
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                }
              </div>
            </CardHeader>
            {expandedSections.has('advanced') && (
              <CardContent className="space-y-4">
                {/* Transform Origin */}
                <div>
                  <Label htmlFor="transform-origin" className="text-xs text-gray-400">Transform Origin</Label>
                  <Input
                    id="transform-origin"
                    value={currentConfig.to?.transformOrigin || '50% 50%'}
                    onChange={(e) => handleConfigChange('to.transformOrigin', e.target.value)}
                    className="bg-gray-800 border-gray-700 text-white text-sm"
                    placeholder="50% 50%"
                  />
                </div>

                {/* Scroll Trigger */}
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={!!currentConfig.scrollTrigger}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          handleConfigChange('scrollTrigger', { trigger: currentConfig.selector, start: 'top 80%', end: 'bottom 20%' });
                        } else {
                          handleConfigChange('scrollTrigger', undefined);
                        }
                      }}
                    />
                    <Label className="text-xs text-gray-400">Enable ScrollTrigger</Label>
                  </div>
                  
                  {currentConfig.scrollTrigger && (
                    <>
                      <div>
                        <Label className="text-xs text-gray-400">Start Position</Label>
                        <Input
                          value={currentConfig.scrollTrigger.start || 'top 80%'}
                          onChange={(e) => handleConfigChange('scrollTrigger.start', e.target.value)}
                          className="bg-gray-800 border-gray-700 text-white text-sm"
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-gray-400">End Position</Label>
                        <Input
                          value={currentConfig.scrollTrigger.end || 'bottom 20%'}
                          onChange={(e) => handleConfigChange('scrollTrigger.end', e.target.value)}
                          className="bg-gray-800 border-gray-700 text-white text-sm"
                        />
                      </div>
                    </>
                  )}
                </div>
              </CardContent>
            )}
          </Card>
        )}
      </div>

      {/* Save Button */}
      <div className="pt-4 border-t border-gray-800">
        <Button
          onClick={handleSaveAnimation}
          disabled={isLoading}
          className="w-full bg-neon-pink hover:bg-neon-pink/80"
        >
          {isLoading ? 'Saving...' : 'Save Animation'}
        </Button>
      </div>
    </div>
  );
}