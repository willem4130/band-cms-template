'use client';

// Force dynamic rendering for this effects demo page
export const dynamic = 'force-dynamic';

import React, { useState, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { 
  NeonVoltageAurora, 
  SubtleAurora, 
  IntenseAurora,
  NeonMagneticButton,
  SubtleMagneticButton,
  IntenseMagneticButton,
  NeonWavyText,
  SubtleWavyText,
  IntenseWavyText,
  BandNameWavyText,
  NeonParticles,
  SubtleParticles,
  IntenseParticles,
  NeonGlowCursor,
  SubtleGlowCursor,
  IntenseGlowCursor
} from '@/components/effects';
import { useEffectsConfig } from '@/lib/effects/effects-config';
import { MusicGenre } from '@/lib/themes/theme-config';
import { Play, Settings, Zap, Sparkles, MousePointer, Type, Users } from 'lucide-react';

/**
 * Effects Demo Page
 * 
 * Comprehensive showcase of all ReactBits-inspired effects
 * Interactive controls for testing configurations
 * Performance metrics and genre-specific presets
 */
export default function EffectsDemoPage() {
  const { config, updateConfig, applyGenreConfig, getPerformanceMetrics, getCSSCustomProperties } = useEffectsConfig();
  const [activeGenre, setActiveGenre] = useState<MusicGenre>('electronic');
  const [showMetrics, setShowMetrics] = useState(false);
  const demoContainerRef = useRef<HTMLDivElement>(null);

  const genres: { id: MusicGenre; name: string; color: string }[] = [
    { id: 'electronic', name: 'Electronic', color: 'from-cyan-500 to-purple-500' },
    { id: 'rock', name: 'Rock', color: 'from-red-500 to-orange-500' },
    { id: 'pop', name: 'Pop', color: 'from-pink-500 to-yellow-500' },
    { id: 'jazz', name: 'Jazz', color: 'from-amber-500 to-orange-600' },
    { id: 'classical', name: 'Classical', color: 'from-purple-600 to-indigo-600' },
    { id: 'neutral', name: 'Neutral', color: 'from-gray-500 to-gray-600' }
  ];

  const handleGenreChange = (genre: MusicGenre) => {
    setActiveGenre(genre);
    applyGenreConfig(genre);
  };

  const performanceMetrics = getPerformanceMetrics();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white">
      {/* Global Cursor Effect */}
      <NeonGlowCursor />
      
      {/* Header */}
      <header className="border-b border-white/10">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-pink-400 to-cyan-400 bg-clip-text text-transparent">
                ReactBits Effects Demo
              </h1>
              <p className="text-white/60 mt-2">Interactive showcase of premium visual effects</p>
            </div>
            
            {/* Performance Metrics Toggle */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Switch
                  checked={showMetrics}
                  onCheckedChange={setShowMetrics}
                />
                <span className="text-sm text-white/80">Show Metrics</span>
              </div>
              
              {showMetrics && (
                <Card className="bg-black/40 border-white/20">
                  <CardContent className="p-3">
                    <div className="flex items-center gap-4 text-xs">
                      <div>FPS: <span className="text-cyan-400">{performanceMetrics.fps}</span></div>
                      <div>Frame: <span className="text-pink-400">{performanceMetrics.frameTime.toFixed(1)}ms</span></div>
                      {performanceMetrics.isThrottled && (
                        <Badge variant="destructive" className="text-xs">Throttled</Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Genre Selector */}
      <section className="py-8 border-b border-white/10">
        <div className="container mx-auto px-4">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Settings className="h-5 w-5 text-cyan-400" />
            Genre Configuration
          </h2>
          <div className="flex flex-wrap gap-3">
            {genres.map((genre) => (
              <Button
                key={genre.id}
                variant={activeGenre === genre.id ? "default" : "outline"}
                onClick={() => handleGenreChange(genre.id)}
                className={`${
                  activeGenre === genre.id 
                    ? `bg-gradient-to-r ${genre.color} text-white` 
                    : 'border-white/20 text-white/80 hover:text-white'
                }`}
              >
                {genre.name}
              </Button>
            ))}
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="aurora" className="space-y-8">
          <TabsList className="grid w-full grid-cols-5 bg-black/40">
            <TabsTrigger value="aurora" className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              Aurora
            </TabsTrigger>
            <TabsTrigger value="magnetic" className="flex items-center gap-2">
              <MousePointer className="h-4 w-4" />
              Magnetic
            </TabsTrigger>
            <TabsTrigger value="wavy-text" className="flex items-center gap-2">
              <Type className="h-4 w-4" />
              Wavy Text
            </TabsTrigger>
            <TabsTrigger value="particles" className="flex items-center gap-2">
              <Zap className="h-4 w-4" />
              Particles
            </TabsTrigger>
            <TabsTrigger value="cursor" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Cursor
            </TabsTrigger>
          </TabsList>

          {/* Aurora Background Demo */}
          <TabsContent value="aurora" className="space-y-6">
            <Card className="bg-black/40 border-white/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-cyan-400" />
                  Aurora Background Effects
                </CardTitle>
                <CardDescription>
                  Dynamic gradient waves with GPU-accelerated animations
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Configuration Controls */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Intensity</label>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={config.aurora.enabled}
                        onCheckedChange={(enabled) => updateConfig({ aurora: { ...config.aurora, enabled } })}
                      />
                      <span className="text-xs text-white/60">
                        {config.aurora.enabled ? 'Enabled' : 'Disabled'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Animation Speed</label>
                    <Slider
                      value={[config.aurora.speed]}
                      onValueChange={([speed]) => updateConfig({ aurora: { ...config.aurora, speed } })}
                      max={3}
                      min={0.1}
                      step={0.1}
                      className="w-full"
                    />
                    <div className="text-xs text-white/60">{config.aurora.speed}x</div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Opacity</label>
                    <Slider
                      value={[config.aurora.opacity || 0.8]}
                      onValueChange={([opacity]) => updateConfig({ aurora: { ...config.aurora, opacity } })}
                      max={1}
                      min={0.1}
                      step={0.1}
                      className="w-full"
                    />
                    <div className="text-xs text-white/60">{((config.aurora.opacity || 0.8) * 100).toFixed(0)}%</div>
                  </div>
                </div>

                {/* Aurora Variants Demo */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="space-y-3">
                    <h4 className="font-semibold">Neon Voltage Style</h4>
                    <div className="relative h-48 rounded-lg overflow-hidden">
                      <NeonVoltageAurora>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-white font-bold">Neon Voltage</span>
                        </div>
                      </NeonVoltageAurora>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <h4 className="font-semibold">Subtle Aurora</h4>
                    <div className="relative h-48 rounded-lg overflow-hidden">
                      <SubtleAurora>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-white font-bold">Subtle</span>
                        </div>
                      </SubtleAurora>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <h4 className="font-semibold">Intense Aurora</h4>
                    <div className="relative h-48 rounded-lg overflow-hidden">
                      <IntenseAurora>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-white font-bold">Intense</span>
                        </div>
                      </IntenseAurora>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Magnetic Buttons Demo */}
          <TabsContent value="magnetic" className="space-y-6">
            <Card className="bg-black/40 border-white/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MousePointer className="h-5 w-5 text-pink-400" />
                  Magnetic Button Effects
                </CardTitle>
                <CardDescription>
                  Interactive buttons with cursor-following magnetic attraction
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Configuration Controls */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Magnetic Strength</label>
                    <Slider
                      value={[config.magnetic.magneticStrength]}
                      onValueChange={([magneticStrength]) => updateConfig({ magnetic: { ...config.magnetic, magneticStrength } })}
                      max={1}
                      min={0}
                      step={0.05}
                      className="w-full"
                    />
                    <div className="text-xs text-white/60">{config.magnetic.magneticStrength}</div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Attraction Radius</label>
                    <Slider
                      value={[config.magnetic.attractionRadius]}
                      onValueChange={([attractionRadius]) => updateConfig({ magnetic: { ...config.magnetic, attractionRadius } })}
                      max={200}
                      min={50}
                      step={10}
                      className="w-full"
                    />
                    <div className="text-xs text-white/60">{config.magnetic.attractionRadius}px</div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Scale Factor</label>
                    <Slider
                      value={[config.magnetic.scaleFactor]}
                      onValueChange={([scaleFactor]) => updateConfig({ magnetic: { ...config.magnetic, scaleFactor } })}
                      max={1.5}
                      min={1}
                      step={0.01}
                      className="w-full"
                    />
                    <div className="text-xs text-white/60">{config.magnetic.scaleFactor}x</div>
                  </div>
                </div>

                {/* Magnetic Button Variants */}
                <div className="flex flex-wrap gap-6 justify-center py-8">
                  <div className="text-center space-y-3">
                    <p className="text-sm text-white/80">Neon Style</p>
                    <NeonMagneticButton>
                      <Play className="h-4 w-4 mr-2" />
                      Play Music
                    </NeonMagneticButton>
                  </div>
                  
                  <div className="text-center space-y-3">
                    <p className="text-sm text-white/80">Subtle Style</p>
                    <SubtleMagneticButton>
                      Get Tickets
                    </SubtleMagneticButton>
                  </div>
                  
                  <div className="text-center space-y-3">
                    <p className="text-sm text-white/80">Intense Style</p>
                    <IntenseMagneticButton>
                      <Zap className="h-4 w-4 mr-2" />
                      Book Now
                    </IntenseMagneticButton>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Wavy Text Demo */}
          <TabsContent value="wavy-text" className="space-y-6">
            <Card className="bg-black/40 border-white/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Type className="h-5 w-5 text-purple-400" />
                  Wavy Text Animations
                </CardTitle>
                <CardDescription>
                  Character-by-character wave motion with GSAP precision
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Configuration Controls */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Wave Amplitude</label>
                    <Slider
                      value={[config.wavyText.waveAmplitude]}
                      onValueChange={([waveAmplitude]) => updateConfig({ wavyText: { ...config.wavyText, waveAmplitude } })}
                      max={50}
                      min={1}
                      step={1}
                      className="w-full"
                    />
                    <div className="text-xs text-white/60">{config.wavyText.waveAmplitude}px</div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Animation Speed</label>
                    <Slider
                      value={[config.wavyText.animationSpeed]}
                      onValueChange={([animationSpeed]) => updateConfig({ wavyText: { ...config.wavyText, animationSpeed } })}
                      max={5}
                      min={0.1}
                      step={0.1}
                      className="w-full"
                    />
                    <div className="text-xs text-white/60">{config.wavyText.animationSpeed}s</div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Stagger Delay</label>
                    <Slider
                      value={[config.wavyText.staggerDelay]}
                      onValueChange={([staggerDelay]) => updateConfig({ wavyText: { ...config.wavyText, staggerDelay } })}
                      max={0.5}
                      min={0.01}
                      step={0.01}
                      className="w-full"
                    />
                    <div className="text-xs text-white/60">{config.wavyText.staggerDelay}s</div>
                  </div>
                </div>

                {/* Wavy Text Variants */}
                <div className="space-y-8 text-center">
                  <div className="space-y-4">
                    <h4 className="text-sm text-white/80">Band Name Style</h4>
                    <BandNameWavyText text="Neon Voltage" className="text-4xl md:text-6xl" />
                  </div>
                  
                  <div className="space-y-4">
                    <h4 className="text-sm text-white/80">Neon Style</h4>
                    <NeonWavyText text="Electrifying the Future" className="text-2xl md:text-3xl" />
                  </div>
                  
                  <div className="space-y-4">
                    <h4 className="text-sm text-white/80">Subtle Wave</h4>
                    <SubtleWavyText text="Smooth and elegant motion" className="text-xl" />
                  </div>
                  
                  <div className="space-y-4">
                    <h4 className="text-sm text-white/80">Intense Motion</h4>
                    <IntenseWavyText text="High energy vibration" className="text-xl" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Floating Particles Demo */}
          <TabsContent value="particles" className="space-y-6">
            <Card className="bg-black/40 border-white/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-yellow-400" />
                  Floating Particles System
                </CardTitle>
                <CardDescription>
                  Background particle effects with geometric shapes and animations
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Configuration Controls */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Particle Count</label>
                    <Slider
                      value={[config.particles.particleCount]}
                      onValueChange={([particleCount]) => updateConfig({ particles: { ...config.particles, particleCount } })}
                      max={150}
                      min={10}
                      step={5}
                      className="w-full"
                    />
                    <div className="text-xs text-white/60">{config.particles.particleCount} particles</div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Float Range</label>
                    <Slider
                      value={[config.particles.floatRange]}
                      onValueChange={([floatRange]) => updateConfig({ particles: { ...config.particles, floatRange } })}
                      max={150}
                      min={10}
                      step={5}
                      className="w-full"
                    />
                    <div className="text-xs text-white/60">{config.particles.floatRange}px</div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Rotation Speed</label>
                    <Slider
                      value={[config.particles.rotationSpeed]}
                      onValueChange={([rotationSpeed]) => updateConfig({ particles: { ...config.particles, rotationSpeed } })}
                      max={5}
                      min={0.1}
                      step={0.1}
                      className="w-full"
                    />
                    <div className="text-xs text-white/60">{config.particles.rotationSpeed}x</div>
                  </div>
                </div>

                {/* Particle Variants Demo */}
                <div className="relative">
                  <div className="text-center py-16">
                    <h3 className="text-2xl font-bold mb-4">Particle Systems Active</h3>
                    <p className="text-white/60">Background particles are currently animating across the entire page</p>
                    <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <Badge variant="outline" className="border-cyan-400/50 text-cyan-400">
                        Neon Particles: Active
                      </Badge>
                      <Badge variant="outline" className="border-white/30 text-white/70">
                        Shape Types: Circle, Diamond
                      </Badge>
                      <Badge variant="outline" className="border-purple-400/50 text-purple-400">
                        Performance: Optimized
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Cursor Effects Demo */}
          <TabsContent value="cursor" className="space-y-6">
            <Card className="bg-black/40 border-white/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MousePointer className="h-5 w-5 text-green-400" />
                  Glow Cursor Effects
                </CardTitle>
                <CardDescription>
                  Custom cursor with neon glow and interactive color changes
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Configuration Controls */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Glow Size</label>
                    <Slider
                      value={[config.glowCursor.glowSize]}
                      onValueChange={([glowSize]) => updateConfig({ glowCursor: { ...config.glowCursor, glowSize } })}
                      max={60}
                      min={10}
                      step={2}
                      className="w-full"
                    />
                    <div className="text-xs text-white/60">{config.glowCursor.glowSize}px</div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Trail Length</label>
                    <Slider
                      value={[config.glowCursor.trailLength]}
                      onValueChange={([trailLength]) => updateConfig({ glowCursor: { ...config.glowCursor, trailLength } })}
                      max={20}
                      min={0}
                      step={1}
                      className="w-full"
                    />
                    <div className="text-xs text-white/60">{config.glowCursor.trailLength} trails</div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Blur Radius</label>
                    <Slider
                      value={[config.glowCursor.blurRadius]}
                      onValueChange={([blurRadius]) => updateConfig({ glowCursor: { ...config.glowCursor, blurRadius } })}
                      max={40}
                      min={5}
                      step={1}
                      className="w-full"
                    />
                    <div className="text-xs text-white/60">{config.glowCursor.blurRadius}px</div>
                  </div>
                </div>

                {/* Interactive Demo Area */}
                <div className="relative">
                  <div className="bg-gradient-to-br from-gray-800/50 to-black/50 rounded-lg p-8 text-center">
                    <h3 className="text-xl font-bold mb-4">Interactive Cursor Area</h3>
                    <p className="text-white/60 mb-6">Move your cursor around this area to see the glow effect</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Button className="bg-gradient-to-r from-pink-500 to-red-500 hover:from-pink-600 hover:to-red-600">
                        Hover for Pink Glow
                      </Button>
                      <Button className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600">
                        Hover for Cyan Glow
                      </Button>
                      <Button className="bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600">
                        Hover for Purple Glow
                      </Button>
                    </div>
                    
                    <div className="mt-6 text-sm text-white/50">
                      <p>• Cursor changes color based on hovered elements</p>
                      <p>• Click for enhanced click effects</p>
                      <p>• Smooth trail animation follows movement</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Global Particles */}
      <NeonParticles />

      {/* Footer */}
      <footer className="border-t border-white/10 py-8 mt-16">
        <div className="container mx-auto px-4 text-center">
          <p className="text-white/60">
            ReactBits-inspired Effects Demo • Built with Next.js 15 + GSAP + TypeScript
          </p>
          <p className="text-white/40 text-sm mt-2">
            Optimized for 60fps performance with accessibility support
          </p>
        </div>
      </footer>
    </div>
  );
}