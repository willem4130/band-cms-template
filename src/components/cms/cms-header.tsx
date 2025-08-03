/**
 * CMS Header - Professional Top Navigation
 * World-class header with breadcrumbs, actions, and live preview controls
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useCMS } from '@/contexts/cms-provider';
import { useConfigManager } from '@/hooks/use-config-manager';
import { 
  Save,
  Eye,
  EyeOff,
  Monitor,
  Tablet,
  Smartphone,
  Undo2,
  Redo2,
  Search,
  Bell,
  User,
  ChevronRight,
  Zap,
  Globe,
  Clock,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const viewTitles = {
  dashboard: 'Dashboard',
  'page-builder': 'Page Builder',
  media: 'Media Library',
  theme: 'Theme Studio',
  content: 'Content Manager',
  settings: 'Settings'
};

const viewDescriptions = {
  dashboard: 'Analytics and system overview',
  'page-builder': 'Visual page editing and layout design',
  media: 'Photos, videos, and file management',
  theme: 'Colors, fonts, and visual customization',
  content: 'Band information and text content',
  settings: 'System configuration and preferences'
};

export function CMSHeader() {
  const { 
    isLoading, 
    hasUnsavedChanges, 
    lastSaved, 
    activeView,
    showPreview,
    previewMode,
    notifications,
    setActiveView,
    toggleSidebar,
    togglePreview,
    toggleMediaLibrary,
    markSaved,
    setPreviewMode 
  } = useCMS();
  const configManager = useConfigManager('neon-voltage');

  const getSaveStatus = () => {
    if (isLoading) return { text: 'Saving...', color: 'text-orange-500', icon: Clock };
    if (hasUnsavedChanges) return { text: 'Unsaved changes', color: 'text-yellow-500', icon: AlertCircle };
    if (lastSaved) {
      const timeSince = Date.now() - lastSaved.getTime();
      const minutes = Math.floor(timeSince / 60000);
      if (minutes < 1) return { text: 'Saved just now', color: 'text-green-500', icon: CheckCircle };
      return { text: `Saved ${minutes}m ago`, color: 'text-green-500', icon: CheckCircle };
    }
    return { text: 'Not saved', color: 'text-gray-500', icon: AlertCircle };
  };

  const saveStatus = getSaveStatus();
  const SaveIcon = saveStatus.icon;

  return (
    <div className="h-full flex items-center justify-between px-6 bg-gray-900/95 backdrop-blur-xl">
      {/* Left Section - Breadcrumbs & Title */}
      <div className="flex items-center space-x-4">
        {/* Breadcrumbs */}
        <motion.nav 
          className="flex items-center space-x-2 text-sm"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <span className="text-gray-400">CMS</span>
          <ChevronRight className="w-4 h-4 text-gray-600" />
          <span className="text-white font-medium">
            {viewTitles[activeView]}
          </span>
        </motion.nav>

        {/* Live Status */}
        <motion.div 
          className="flex items-center space-x-2"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="text-xs text-gray-400">Live</span>
        </motion.div>
      </div>

      {/* Center Section - Page Description & Save Status */}
      <div className="flex-1 flex items-center justify-center space-x-6">
        {/* Page Description */}
        <motion.p 
          className="text-sm text-gray-300 hidden md:block"
          key={activeView}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {viewDescriptions[activeView]}
        </motion.p>

        {/* Save Status */}
        <motion.div 
          className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-gray-800/50 border border-gray-700/50"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <SaveIcon className={cn("w-4 h-4", saveStatus.color)} />
          <span className={cn("text-sm font-medium", saveStatus.color)}>
            {saveStatus.text}
          </span>
        </motion.div>
      </div>

      {/* Right Section - Actions & Controls */}
      <div className="flex items-center space-x-2">
        {/* Quick Actions */}
        <motion.div 
          className="flex items-center space-x-1"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          {/* Undo/Redo */}
          <Button
            variant="ghost"
            size="sm"
            className="text-gray-400 hover:text-white hover:bg-gray-800/50"
            disabled
          >
            <Undo2 className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-gray-400 hover:text-white hover:bg-gray-800/50"
            disabled
          >
            <Redo2 className="w-4 h-4" />
          </Button>

          {/* Divider */}
          <div className="w-px h-6 bg-gray-700 mx-2" />

          {/* Save Button */}
          <Button
            variant="ghost"
            size="sm"
            className={cn(
              "text-green-400 hover:text-green-300 hover:bg-green-500/10",
              hasUnsavedChanges ? "animate-pulse" : ""
            )}
            disabled={isLoading || !hasUnsavedChanges}
            onClick={markSaved}
          >
            <Save className="w-4 h-4" />
            <span className="ml-1 hidden sm:inline">Save</span>
          </Button>

          {/* Preview Toggle */}
          <Button
            variant="ghost"
            size="sm"
            className={cn(
              "text-blue-400 hover:text-blue-300 hover:bg-blue-500/10",
              showPreview && "bg-blue-500/20"
            )}
            onClick={togglePreview}
          >
            {showPreview ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
            <span className="ml-1 hidden sm:inline">Preview</span>
          </Button>
        </motion.div>

        {/* Divider */}
        <div className="w-px h-6 bg-gray-700" />

        {/* Preview Controls */}
        {showPreview && (
          <motion.div 
            className="flex items-center space-x-1 bg-gray-800/50 rounded-lg p-1"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                "text-gray-400 hover:text-white hover:bg-gray-700/50 px-2 py-1",
                previewMode === 'desktop' && "bg-gray-700 text-white"
              )}
              onClick={() => setPreviewMode('desktop')}
            >
              <Monitor className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                "text-gray-400 hover:text-white hover:bg-gray-700/50 px-2 py-1",
                previewMode === 'tablet' && "bg-gray-700 text-white"
              )}
              onClick={() => setPreviewMode('tablet')}
            >
              <Tablet className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                "text-gray-400 hover:text-white hover:bg-gray-700/50 px-2 py-1",
                previewMode === 'mobile' && "bg-gray-700 text-white"
              )}
              onClick={() => setPreviewMode('mobile')}
            >
              <Smartphone className="w-4 h-4" />
            </Button>
          </motion.div>
        )}

        {/* Divider */}
        <div className="w-px h-6 bg-gray-700" />

        {/* User Controls */}
        <motion.div 
          className="flex items-center space-x-2"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          {/* Search */}
          <Button
            variant="ghost"
            size="sm"
            className="text-gray-400 hover:text-white hover:bg-gray-800/50"
          >
            <Search className="w-4 h-4" />
          </Button>

          {/* Notifications */}
          <Button
            variant="ghost"
            size="sm"
            className="relative text-gray-400 hover:text-white hover:bg-gray-800/50"
          >
            <Bell className="w-4 h-4" />
            {notifications.length > 0 && (
              <Badge 
                variant="destructive" 
                className="absolute -top-1 -right-1 w-5 h-5 text-xs p-0 flex items-center justify-center"
              >
                {notifications.length}
              </Badge>
            )}
          </Button>

          {/* Go Live */}
          <Button
            variant="outline"
            size="sm"
            className="border-orange-500/50 text-orange-400 hover:text-orange-300 hover:bg-orange-500/10 hover:border-orange-500"
          >
            <Globe className="w-4 h-4 mr-1" />
            <span className="hidden sm:inline">Go Live</span>
          </Button>

          {/* User Menu */}
          <Button
            variant="ghost"
            size="sm"
            className="text-gray-400 hover:text-white hover:bg-gray-800/50 rounded-full"
          >
            <div className="w-7 h-7 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
          </Button>
        </motion.div>
      </div>

      {/* Loading Bar */}
      {isLoading && (
        <motion.div
          className="absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-orange-500 to-orange-600"
          initial={{ width: 0 }}
          animate={{ width: '100%' }}
          transition={{ duration: 2, ease: 'easeInOut' }}
        />
      )}
    </div>
  );
}