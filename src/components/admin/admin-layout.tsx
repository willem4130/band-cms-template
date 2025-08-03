/**
 * Admin Layout Component
 * Main layout container for the animation admin interface
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { 
  Settings, 
  Play, 
  Pause, 
  Save, 
  Download, 
  Upload, 
  RotateCcw, 
  Eye, 
  EyeOff,
  Activity,
  Zap,
  Palette,
  Layers,
  AlertTriangle,
  CheckCircle,
  X,
  Minimize2,
  Maximize2
} from 'lucide-react';

import { useAdminConfig } from '@/hooks/admin/use-admin-config';
import { usePreviewMode } from '@/hooks/admin/use-preview-mode';
import { usePerformanceMetrics } from '@/hooks/admin/use-performance-metrics';

import AnimationPanel from './animation-panel/animation-panel';
import EffectsPanel from './effects-panel/effects-panel';
import PerformanceDashboard from './performance-dashboard/performance-dashboard';
import PresetManager from './preset-manager/preset-manager';

/**
 * Main admin interface layout
 */
export default function AdminLayout() {
  const {
    isAdminPanelOpen,
    activeTab,
    previewMode,
    isLoading,
    unsavedChanges,
    lastSaved,
    config,
    setAdminPanelOpen,
    setActiveTab,
    setPreviewMode,
    saveConfiguration,
    exportConfiguration,
    resetToDefaults
  } = useAdminConfig();

  const { performanceScore, isHealthy, alerts } = usePerformanceMetrics();
  const { isPreviewEnabled, stopPreview } = usePreviewMode();
  
  const [isCompact, setIsCompact] = useState(config.ui.compactMode);
  const [showAdvanced, setShowAdvanced] = useState(config.ui.showAdvanced);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyboard = (event: KeyboardEvent) => {
      if (!isAdminPanelOpen) return;

      // Escape to close
      if (event.key === 'Escape') {
        setAdminPanelOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyboard);
    return () => document.removeEventListener('keydown', handleKeyboard);
  }, [isAdminPanelOpen, setAdminPanelOpen]);

  // Auto-save indicator
  const getSaveStatus = () => {
    if (isLoading) return { text: 'Saving...', color: 'text-yellow-500' };
    if (unsavedChanges) return { text: 'Unsaved changes', color: 'text-orange-500' };
    if (lastSaved) {
      const timeSince = Date.now() - lastSaved;
      const minutes = Math.floor(timeSince / 60000);
      if (minutes < 1) return { text: 'Saved just now', color: 'text-green-500' };
      return { text: `Saved ${minutes}m ago`, color: 'text-green-500' };
    }
    return { text: 'Not saved', color: 'text-gray-500' };
  };

  const saveStatus = getSaveStatus();

  if (!isAdminPanelOpen) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <Button
          onClick={() => setAdminPanelOpen(true)}
          className="bg-neon-pink hover:bg-neon-pink/80 text-white shadow-lg shadow-neon-pink/25"
          size="lg"
        >
          <Settings className="w-5 h-5 mr-2" />
          Admin Panel
        </Button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm">
      <div 
        className={`absolute right-0 top-0 h-full bg-gray-950 border-l border-gray-800 shadow-2xl transition-all duration-300 ${
          isCompact ? 'w-80' : 'w-96'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-800">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-neon-cyan rounded-full animate-pulse" />
            <h2 className="text-lg font-semibold text-white">Animation Admin</h2>
            <Badge variant="outline" className="text-xs">
              v1.0
            </Badge>
          </div>
          
          <div className="flex items-center space-x-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsCompact(!isCompact)}
              className="text-gray-400 hover:text-white"
            >
              {isCompact ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setAdminPanelOpen(false)}
              className="text-gray-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Status Bar */}
        <div className="px-4 py-2 bg-gray-900 border-b border-gray-800">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-4">
              {/* Save Status */}
              <div className="flex items-center space-x-1">
                <div className={`w-2 h-2 rounded-full ${
                  isLoading ? 'bg-yellow-500 animate-pulse' : 
                  unsavedChanges ? 'bg-orange-500' : 'bg-green-500'
                }`} />
                <span className={saveStatus.color}>{saveStatus.text}</span>
              </div>
              
              {/* Performance Indicator */}
              <div className="flex items-center space-x-1">
                <Activity className="w-3 h-3 text-gray-500" />
                <span className={isHealthy ? 'text-green-500' : 'text-red-500'}>
                  {performanceScore.score.toFixed(0)}%
                </span>
              </div>
              
              {/* Alert Count */}
              {alerts.length > 0 && (
                <Badge variant="destructive" className="px-1 py-0 text-xs">
                  {alerts.length}
                </Badge>
              )}
            </div>

            {/* Preview Mode Toggle */}
            <div className="flex items-center space-x-2">
              <Label htmlFor="preview-mode" className="text-xs text-gray-400">
                Preview
              </Label>
              <Switch
                id="preview-mode"
                checked={previewMode && isPreviewEnabled}
                onCheckedChange={setPreviewMode}
              />
              {previewMode && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={stopPreview}
                  className="text-gray-400 hover:text-white p-1"
                >
                  <EyeOff className="w-3 h-3" />
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Action Bar */}
        <div className="flex items-center justify-between p-3 border-b border-gray-800 bg-gray-900">
          <div className="flex items-center space-x-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={saveConfiguration}
              disabled={isLoading || !unsavedChanges}
              className="text-green-400 hover:text-green-300"
            >
              <Save className="w-4 h-4" />
              {!isCompact && <span className="ml-1">Save</span>}
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={exportConfiguration}
              className="text-blue-400 hover:text-blue-300"
            >
              <Download className="w-4 h-4" />
              {!isCompact && <span className="ml-1">Export</span>}
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={resetToDefaults}
              className="text-orange-400 hover:text-orange-300"
            >
              <RotateCcw className="w-4 h-4" />
              {!isCompact && <span className="ml-1">Reset</span>}
            </Button>
          </div>

          <div className="flex items-center space-x-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="text-gray-400 hover:text-white"
            >
              <Settings className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-hidden">
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)} className="h-full flex flex-col">
            <TabsList className="grid w-full grid-cols-4 bg-gray-900 border-b border-gray-800 rounded-none">
              <TabsTrigger 
                value="animations" 
                className="data-[state=active]:bg-neon-pink data-[state=active]:text-white flex items-center space-x-1"
              >
                <Zap className="w-4 h-4" />
                {!isCompact && <span>Animations</span>}
              </TabsTrigger>
              <TabsTrigger 
                value="effects"
                className="data-[state=active]:bg-neon-cyan data-[state=active]:text-white flex items-center space-x-1"
              >
                <Palette className="w-4 h-4" />
                {!isCompact && <span>Effects</span>}
              </TabsTrigger>
              <TabsTrigger 
                value="performance"
                className="data-[state=active]:bg-neon-green data-[state=active]:text-white flex items-center space-x-1"
              >
                <Activity className="w-4 h-4" />
                {!isCompact && <span>Performance</span>}
              </TabsTrigger>
              <TabsTrigger 
                value="presets"
                className="data-[state=active]:bg-volt-purple data-[state=active]:text-white flex items-center space-x-1"
              >
                <Layers className="w-4 h-4" />
                {!isCompact && <span>Presets</span>}
              </TabsTrigger>
            </TabsList>

            <div className="flex-1 overflow-y-auto">
              <TabsContent value="animations" className="mt-0 h-full">
                <AnimationPanel compact={isCompact} showAdvanced={showAdvanced} />
              </TabsContent>

              <TabsContent value="effects" className="mt-0 h-full">
                <EffectsPanel compact={isCompact} showAdvanced={showAdvanced} />
              </TabsContent>

              <TabsContent value="performance" className="mt-0 h-full">
                <PerformanceDashboard compact={isCompact} />
              </TabsContent>

              <TabsContent value="presets" className="mt-0 h-full">
                <PresetManager compact={isCompact} />
              </TabsContent>
            </div>
          </Tabs>
        </div>

        {/* Footer */}
        <div className="p-2 border-t border-gray-800 bg-gray-900">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <div>
              Shortcuts: Ctrl+Shift+A (Toggle), Ctrl+S (Save), 1-4 (Tabs)
            </div>
            <div className="flex items-center space-x-2">
              {isHealthy ? (
                <CheckCircle className="w-3 h-3 text-green-500" />
              ) : (
                <AlertTriangle className="w-3 h-3 text-red-500" />
              )}
              <span>System OK</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}