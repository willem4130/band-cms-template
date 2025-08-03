/**
 * Effects Panel Component
 * Control panel for ReactBits-inspired visual effects
 */

'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  Palette, 
  Sparkles, 
  MousePointer, 
  Type, 
  Zap,
  Eye,
  Square,
  ChevronDown,
  ChevronRight,
  Settings,
  RefreshCw,
  Sliders
} from 'lucide-react';

import { EffectsConfig, NEON_VOLTAGE_DEFAULTS, NEON_VOLTAGE_COLORS } from '@/types/effects';
import { EFFECTS_CONSTRAINTS } from '@/lib/admin/admin-config';
import { usePreviewMode } from '@/hooks/admin/use-preview-mode';
import { useCustomizationStore } from '@/lib/store/customization-store';

interface EffectsPanelProps {
  compact?: boolean;
  showAdvanced?: boolean;
}

interface EffectSection {
  id: keyof EffectsConfig;
  name: string;
  icon: React.ReactNode;
  description: string;
  color: string;
}

/**
 * Effects Configuration Panel
 */
export default function EffectsPanel({ compact = false, showAdvanced = false }: EffectsPanelProps) {
  const { previewEffect, stopPreview } = usePreviewMode();
  const [effectsConfig, setEffectsConfig] = useState<EffectsConfig>(NEON_VOLTAGE_DEFAULTS);
  const [activeEffect, setActiveEffect] = useState<keyof EffectsConfig | null>('aurora');
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['aurora']));
  const [isLoading, setIsLoading] = useState(false);

  const effectSections: EffectSection[] = [
    {
      id: 'aurora',
      name: 'Aurora Background',
      icon: <Sparkles className="w-4 h-4" />,
      description: 'Animated gradient background with wave effects',
      color: 'text-purple-400'
    },
    {
      id: 'magnetic',
      name: 'Magnetic Buttons',
      icon: <MousePointer className="w-4 h-4" />,
      description: 'Interactive magnetic attraction effects',
      color: 'text-blue-400'
    },
    {
      id: 'wavyText',
      name: 'Wavy Text',
      icon: <Type className="w-4 h-4" />,
      description: 'Animated wave text effects',
      color: 'text-green-400'
    },
    {
      id: 'particles',
      name: 'Floating Particles',
      icon: <Zap className="w-4 h-4" />,
      description: 'Animated floating particle system',
      color: 'text-yellow-400'
    },
    {
      id: 'glowCursor',
      name: 'Glow Cursor',
      icon: <MousePointer className="w-4 h-4" />,
      description: 'Glowing cursor trail effect',
      color: 'text-pink-400'
    }
  ];

  const handleEffectChange = useCallback((
    effectType: keyof EffectsConfig,
    property: string,
    value: any
  ) => {
    const updatedConfig = {
      ...effectsConfig,
      [effectType]: {
        ...effectsConfig[effectType],
        [property]: value
      }
    };
    
    setEffectsConfig(updatedConfig);

    // Preview the change
    previewEffect(effectType, updatedConfig[effectType], `.${effectType}-target`);
  }, [effectsConfig, previewEffect]);

  const handleGlobalSettingChange = useCallback((property: string, value: any) => {
    const updatedConfig = {
      ...effectsConfig,
      globalSettings: {
        ...effectsConfig.globalSettings,
        [property]: value
      }
    };
    
    setEffectsConfig(updatedConfig);
  }, [effectsConfig]);

  const toggleSection = (section: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(section)) {
      newExpanded.delete(section);
    } else {
      newExpanded.add(section);
    }
    setExpandedSections(newExpanded);
    setActiveEffect(section as keyof EffectsConfig);
  };

  const resetEffectToDefault = (effectType: keyof EffectsConfig) => {
    const defaultEffect = NEON_VOLTAGE_DEFAULTS[effectType];
    setEffectsConfig(prev => ({
      ...prev,
      [effectType]: defaultEffect
    }));
  };

  const ColorPicker = ({ 
    colors, 
    onChange, 
    maxColors = 3 
  }: { 
    colors: string[]; 
    onChange: (colors: string[]) => void;
    maxColors?: number;
  }) => {
    const addColor = () => {
      if (colors.length < maxColors) {
        onChange([...colors, '#FF0080']);
      }
    };

    const removeColor = (index: number) => {
      if (colors.length > 1) {
        onChange(colors.filter((_, i) => i !== index));
      }
    };

    const updateColor = (index: number, color: string) => {
      const newColors = [...colors];
      newColors[index] = color;
      onChange(newColors);
    };

    return (
      <div className="space-y-2">
        {colors.map((color, index) => (
          <div key={index} className="flex items-center space-x-2">
            <Input
              type="color"
              value={color}
              onChange={(e) => updateColor(index, e.target.value)}
              className="w-12 h-8 p-1 bg-gray-800 border-gray-700"
            />
            <Input
              value={color}
              onChange={(e) => updateColor(index, e.target.value)}
              className="flex-1 bg-gray-800 border-gray-700 text-white text-sm font-mono"
            />
            {colors.length > 1 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeColor(index)}
                className="text-red-400 hover:text-red-300 p-1"
              >
                ×
              </Button>
            )}
          </div>
        ))}
        {colors.length < maxColors && (
          <Button
            variant="ghost"
            size="sm"
            onClick={addColor}
            className="text-green-400 hover:text-green-300 text-xs"
          >
            + Add Color
          </Button>
        )}
      </div>
    );
  };

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white">Visual Effects</h3>
          <p className="text-sm text-gray-400">Configure ReactBits-inspired effects</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setEffectsConfig(NEON_VOLTAGE_DEFAULTS)}
            className="text-orange-400 hover:text-orange-300"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Global Settings */}
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader 
          className="pb-3 cursor-pointer"
          onClick={() => toggleSection('global')}
        >
          <div className="flex items-center justify-between">
            <CardTitle className="text-white text-sm flex items-center">
              <Settings className="w-4 h-4 mr-2" />
              Global Settings
            </CardTitle>
            {expandedSections.has('global') ? 
              <ChevronDown className="w-4 h-4 text-gray-400" /> : 
              <ChevronRight className="w-4 h-4 text-gray-400" />
            }
          </div>
        </CardHeader>
        {expandedSections.has('global') && (
          <CardContent className="space-y-4">
            {/* Performance Mode */}
            <div>
              <Label className="text-xs text-gray-400">Performance Mode</Label>
              <Select
                value={effectsConfig.globalSettings.performanceMode}
                onValueChange={(value) => handleGlobalSettingChange('performanceMode', value)}
              >
                <SelectTrigger className="bg-gray-800 border-gray-700 text-white text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700">
                  <SelectItem value="auto" className="text-white">Auto</SelectItem>
                  <SelectItem value="high" className="text-white">High Quality</SelectItem>
                  <SelectItem value="medium" className="text-white">Medium Quality</SelectItem>
                  <SelectItem value="low" className="text-white">Low Quality</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Reduce Motion */}
            <div className="flex items-center space-x-2">
              <Switch
                checked={effectsConfig.globalSettings.reduceMotion}
                onCheckedChange={(checked) => handleGlobalSettingChange('reduceMotion', checked)}
              />
              <Label className="text-xs text-gray-400">Respect Reduced Motion</Label>
            </div>

            {/* Preferred Frame Rate */}
            <div>
              <Label className="text-xs text-gray-400">
                Target FPS: {effectsConfig.globalSettings.preferredFrameRate}
              </Label>
              <Slider
                value={[effectsConfig.globalSettings.preferredFrameRate]}
                onValueChange={(value) => handleGlobalSettingChange('preferredFrameRate', value[0])}
                max={120}
                min={30}
                step={15}
                className="mt-2"
              />
            </div>
          </CardContent>
        )}
      </Card>

      {/* Effect Sections */}
      {effectSections.map((section) => {
        const effect = effectsConfig[section.id];
        const constraints = EFFECTS_CONSTRAINTS[section.id as keyof typeof EFFECTS_CONSTRAINTS];

        return (
          <Card key={section.id} className="bg-gray-900 border-gray-800">
            <CardHeader 
              className="pb-3 cursor-pointer"
              onClick={() => toggleSection(section.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <CardTitle className={`text-white text-sm flex items-center ${section.color}`}>
                    {section.icon}
                    <span className="ml-2">{section.name}</span>
                  </CardTitle>
                  <Badge variant={(effect as any)?.enabled ? "default" : "secondary"} className="text-xs">
                    {(effect as any)?.enabled ? 'On' : 'Off'}
                  </Badge>
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      previewEffect(section.id, effect, `.${section.id}-target`);
                    }}
                    className="text-green-400 hover:text-green-300 p-1"
                  >
                    <Eye className="w-3 h-3" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      resetEffectToDefault(section.id);
                    }}
                    className="text-orange-400 hover:text-orange-300 p-1"
                  >
                    <RefreshCw className="w-3 h-3" />
                  </Button>
                  {expandedSections.has(section.id) ? 
                    <ChevronDown className="w-4 h-4 text-gray-400" /> : 
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  }
                </div>
              </div>
              {!compact && (
                <p className="text-xs text-gray-500 mt-1">{section.description}</p>
              )}
            </CardHeader>

            {expandedSections.has(section.id) && (
              <CardContent className="space-y-4">
                {/* Enable Toggle */}
                <div className="flex items-center space-x-2 pb-2 border-b border-gray-800">
                  <Switch
                    checked={(effect as any)?.enabled || false}
                    onCheckedChange={(checked) => handleEffectChange(section.id, 'enabled', checked)}
                  />
                  <Label className="text-sm text-gray-300">Enable {section.name}</Label>
                </div>

                {(effect as any)?.enabled && (
                  <>
                    {/* Common Properties */}
                    <div className="grid grid-cols-2 gap-3">
                      {/* Intensity */}
                      <div>
                        <Label className="text-xs text-gray-400">Intensity</Label>
                        <Select
                          value={(effect as any)?.intensity || 'medium'}
                          onValueChange={(value) => handleEffectChange(section.id, 'intensity', value)}
                        >
                          <SelectTrigger className="bg-gray-800 border-gray-700 text-white text-sm">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-gray-800 border-gray-700">
                            <SelectItem value="low" className="text-white">Low</SelectItem>
                            <SelectItem value="medium" className="text-white">Medium</SelectItem>
                            <SelectItem value="high" className="text-white">High</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Speed */}
                      <div>
                        <Label className="text-xs text-gray-400">
                          Speed: {(effect as any)?.speed || 1}x
                        </Label>
                        <Slider
                          value={[(effect as any)?.speed || 1]}
                          onValueChange={(value) => handleEffectChange(section.id, 'speed', value[0])}
                          max={3}
                          min={0.1}
                          step={0.1}
                          className="mt-2"
                        />
                      </div>
                    </div>

                    {/* Colors */}
                    {(effect as any)?.colors && (
                      <div>
                        <Label className="text-xs text-gray-400">Colors</Label>
                        <ColorPicker
                          colors={(effect as any)?.colors || []}
                          onChange={(colors) => handleEffectChange(section.id, 'colors', colors)}
                          maxColors={section.id === 'aurora' ? 5 : 3}
                        />
                      </div>
                    )}

                    {/* Effect-specific Properties */}
                    {section.id === 'aurora' && constraints && (
                      <>
                        <div>
                          <Label className="text-xs text-gray-400">
                            Wave Amplitude: {(effect as any).waveAmplitude}
                          </Label>
                          <Slider
                            value={[(effect as any).waveAmplitude]}
                            onValueChange={(value) => handleEffectChange(section.id, 'waveAmplitude', value[0])}
                            max={(constraints as any)?.waveAmplitude?.max || 200}
                            min={(constraints as any)?.waveAmplitude?.min || 20}
                            step={(constraints as any)?.waveAmplitude?.step || 5}
                            className="mt-2"
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-gray-400">
                            Wave Frequency: {(effect as any).waveFrequency}
                          </Label>
                          <Slider
                            value={[(effect as any).waveFrequency]}
                            onValueChange={(value) => handleEffectChange(section.id, 'waveFrequency', value[0])}
                            max={(constraints as any)?.waveFrequency?.max || 0.1}
                            min={(constraints as any)?.waveFrequency?.min || 0.01}
                            step={(constraints as any)?.waveFrequency?.step || 0.005}
                            className="mt-2"
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-gray-400">
                            Gradient Count: {(effect as any).gradientCount}
                          </Label>
                          <Slider
                            value={[(effect as any).gradientCount]}
                            onValueChange={(value) => handleEffectChange(section.id, 'gradientCount', value[0])}
                            max={(constraints as any)?.gradientCount?.max || 5}
                            min={(constraints as any)?.gradientCount?.min || 1}
                            step={(constraints as any)?.gradientCount?.step || 1}
                            className="mt-2"
                          />
                        </div>
                      </>
                    )}

                    {section.id === 'magnetic' && constraints && (
                      <>
                        <div>
                          <Label className="text-xs text-gray-400">
                            Magnetic Strength: {(effect as any).magneticStrength}
                          </Label>
                          <Slider
                            value={[(effect as any).magneticStrength]}
                            onValueChange={(value) => handleEffectChange(section.id, 'magneticStrength', value[0])}
                            max={(constraints as any)?.magneticStrength?.max || 1}
                            min={(constraints as any)?.magneticStrength?.min || 0.1}
                            step={(constraints as any)?.magneticStrength?.step || 0.05}
                            className="mt-2"
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-gray-400">
                            Attraction Radius: {(effect as any).attractionRadius}px
                          </Label>
                          <Slider
                            value={[(effect as any).attractionRadius]}
                            onValueChange={(value) => handleEffectChange(section.id, 'attractionRadius', value[0])}
                            max={(constraints as any)?.attractionRadius?.max || 300}
                            min={(constraints as any)?.attractionRadius?.min || 50}
                            step={(constraints as any)?.attractionRadius?.step || 10}
                            className="mt-2"
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-gray-400">
                            Scale Factor: {(effect as any).scaleFactor}
                          </Label>
                          <Slider
                            value={[(effect as any).scaleFactor]}
                            onValueChange={(value) => handleEffectChange(section.id, 'scaleFactor', value[0])}
                            max={(constraints as any)?.scaleFactor?.max || 1.5}
                            min={(constraints as any)?.scaleFactor?.min || 1}
                            step={(constraints as any)?.scaleFactor?.step || 0.05}
                            className="mt-2"
                          />
                        </div>
                      </>
                    )}

                    {section.id === 'particles' && constraints && (
                      <>
                        <div>
                          <Label className="text-xs text-gray-400">
                            Particle Count: {(effect as any).particleCount}
                          </Label>
                          <Slider
                            value={[(effect as any).particleCount]}
                            onValueChange={(value) => handleEffectChange(section.id, 'particleCount', value[0])}
                            max={(constraints as any)?.particleCount?.max || 200}
                            min={(constraints as any)?.particleCount?.min || 10}
                            step={(constraints as any)?.particleCount?.step || 5}
                            className="mt-2"
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-gray-400">
                            Float Range: {(effect as any).floatRange}px
                          </Label>
                          <Slider
                            value={[(effect as any).floatRange]}
                            onValueChange={(value) => handleEffectChange(section.id, 'floatRange', value[0])}
                            max={(constraints as any)?.floatRange?.max || 150}
                            min={(constraints as any)?.floatRange?.min || 20}
                            step={(constraints as any)?.floatRange?.step || 5}
                            className="mt-2"
                          />
                        </div>
                        <div className="flex items-center space-x-2">
                          <Switch
                            checked={(effect as any).fadeInOut}
                            onCheckedChange={(checked) => handleEffectChange(section.id, 'fadeInOut', checked)}
                          />
                          <Label className="text-xs text-gray-400">Fade In/Out</Label>
                        </div>
                      </>
                    )}

                    {section.id === 'wavyText' && constraints && (
                      <>
                        <div>
                          <Label className="text-xs text-gray-400">
                            Wave Amplitude: {(effect as any).waveAmplitude}px
                          </Label>
                          <Slider
                            value={[(effect as any).waveAmplitude]}
                            onValueChange={(value) => handleEffectChange(section.id, 'waveAmplitude', value[0])}
                            max={(constraints as any)?.waveAmplitude?.max || 200}
                            min={(constraints as any)?.waveAmplitude?.min || 20}
                            step={(constraints as any)?.waveAmplitude?.step || 5}
                            className="mt-2"
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-gray-400">
                            Animation Speed: {(effect as any).animationSpeed}
                          </Label>
                          <Slider
                            value={[(effect as any).animationSpeed]}
                            onValueChange={(value) => handleEffectChange(section.id, 'animationSpeed', value[0])}
                            max={(constraints as any)?.animationSpeed?.max || 5}
                            min={(constraints as any)?.animationSpeed?.min || 0.5}
                            step={(constraints as any)?.animationSpeed?.step || 0.1}
                            className="mt-2"
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-gray-400">
                            Stagger Delay: {(effect as any).staggerDelay}s
                          </Label>
                          <Slider
                            value={[(effect as any).staggerDelay]}
                            onValueChange={(value) => handleEffectChange(section.id, 'staggerDelay', value[0])}
                            max={(constraints as any)?.staggerDelay?.max || 0.3}
                            min={(constraints as any)?.staggerDelay?.min || 0.02}
                            step={(constraints as any)?.staggerDelay?.step || 0.01}
                            className="mt-2"
                          />
                        </div>
                      </>
                    )}

                    {section.id === 'glowCursor' && constraints && (
                      <>
                        <div>
                          <Label className="text-xs text-gray-400">
                            Glow Size: {(effect as any).glowSize}px
                          </Label>
                          <Slider
                            value={[(effect as any).glowSize]}
                            onValueChange={(value) => handleEffectChange(section.id, 'glowSize', value[0])}
                            max={(constraints as any)?.glowSize?.max || 50}
                            min={(constraints as any)?.glowSize?.min || 10}
                            step={(constraints as any)?.glowSize?.step || 2}
                            className="mt-2"
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-gray-400">
                            Trail Length: {(effect as any).trailLength}
                          </Label>
                          <Slider
                            value={[(effect as any).trailLength]}
                            onValueChange={(value) => handleEffectChange(section.id, 'trailLength', value[0])}
                            max={(constraints as any)?.trailLength?.max || 20}
                            min={(constraints as any)?.trailLength?.min || 3}
                            step={(constraints as any)?.trailLength?.step || 1}
                            className="mt-2"
                          />
                        </div>
                        <div className="flex items-center space-x-2">
                          <Switch
                            checked={(effect as any).clickEffect}
                            onCheckedChange={(checked) => handleEffectChange(section.id, 'clickEffect', checked)}
                          />
                          <Label className="text-xs text-gray-400">Click Effect</Label>
                        </div>
                      </>
                    )}
                  </>
                )}
              </CardContent>
            )}
          </Card>
        );
      })}

      {/* Save Button */}
      <div className="pt-4 border-t border-gray-800">
        <Button
          onClick={() => {
            setIsLoading(true);
            // Here you would save the effects configuration
            setTimeout(() => setIsLoading(false), 1000);
          }}
          disabled={isLoading}
          className="w-full bg-neon-cyan hover:bg-neon-cyan/80"
        >
          {isLoading ? 'Saving...' : 'Save Effects Configuration'}
        </Button>
      </div>
    </div>
  );
}