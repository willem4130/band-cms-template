/**
 * CMS Sidebar - Professional Navigation
 * World-class navigation with neon orange accents and smooth animations
 */

'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useCMS } from '@/contexts/cms-provider';
import { 
  LayoutDashboard,
  Layers,
  Image,
  Palette,
  FileText,
  Settings,
  BarChart3,
  Users,
  Music,
  Calendar,
  Camera,
  Headphones,
  Sparkles,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navigationItems = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    view: 'dashboard' as const,
    color: 'text-orange-500',
    description: 'Analytics & Overview'
  },
  {
    id: 'page-builder',
    label: 'Page Builder',
    icon: Layers,
    view: 'page-builder' as const,
    color: 'text-blue-400',
    description: 'Visual Page Editor'
  },
  {
    id: 'content',
    label: 'Content',
    icon: FileText,
    view: 'content' as const,
    color: 'text-green-400',
    description: 'Band Info & Text'
  },
  {
    id: 'media',
    label: 'Media Library',
    icon: Image,
    view: 'media' as const,
    color: 'text-purple-400',
    description: 'Photos & Videos'
  },
  {
    id: 'theme',
    label: 'Theme Studio',
    icon: Palette,
    view: 'theme' as const,
    color: 'text-pink-400',
    description: 'Colors & Fonts'
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: Settings,
    view: 'settings' as const,
    color: 'text-gray-400',
    description: 'Configuration'
  }
];

const quickActions = [
  { icon: Music, label: 'Add Song', color: 'text-orange-400' },
  { icon: Calendar, label: 'New Event', color: 'text-blue-400' },
  { icon: Camera, label: 'Upload Photo', color: 'text-green-400' },
  { icon: Users, label: 'Band Member', color: 'text-purple-400' }
];

export function CMSSidebar() {
  const { state, actions } = useCMS();

  return (
    <div className="h-full flex flex-col bg-gray-950/95 backdrop-blur-xl">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-800/50">
        <motion.div 
          className="flex items-center space-x-3"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          {!state.sidebarCollapsed && (
            <>
              <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center shadow-lg">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div>
                <h1 className="text-sm font-semibold text-white">Band CMS</h1>
                <p className="text-xs text-gray-400">Professional Studio</p>
              </div>
            </>
          )}
        </motion.div>
        
        <motion.button
          onClick={actions.toggleSidebar}
          className={cn(
            "p-2 rounded-lg hover:bg-gray-800/50 transition-colors",
            "text-gray-400 hover:text-white"
          )}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {state.sidebarCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </motion.button>
      </div>

      {/* Navigation */}
      <div className="flex-1 p-4 space-y-2">
        <div className="space-y-1">
          {navigationItems.map((item, index) => (
            <motion.button
              key={item.id}
              onClick={() => actions.setActiveView(item.view)}
              className={cn(
                "w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl transition-all duration-200",
                "hover:bg-gray-800/50 group relative overflow-hidden",
                state.activeView === item.view
                  ? "bg-gradient-to-r from-orange-500/20 to-orange-600/10 border border-orange-500/30 shadow-lg shadow-orange-500/10"
                  : "hover:shadow-md"
              )}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              whileHover={{ x: 2 }}
            >
              {/* Active Indicator */}
              {state.activeView === item.view && (
                <motion.div
                  className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-orange-400 to-orange-600 rounded-r"
                  layoutId="activeIndicator"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
              
              <div className={cn(
                "flex-shrink-0 transition-colors",
                state.activeView === item.view ? item.color : "text-gray-400 group-hover:text-white"
              )}>
                <item.icon className="w-5 h-5" />
              </div>
              
              {!state.sidebarCollapsed && (
                <div className="flex-1 text-left">
                  <div className={cn(
                    "text-sm font-medium transition-colors",
                    state.activeView === item.view ? "text-white" : "text-gray-300 group-hover:text-white"
                  )}>
                    {item.label}
                  </div>
                  <div className="text-xs text-gray-500 group-hover:text-gray-400">
                    {item.description}
                  </div>
                </div>
              )}
              
              {/* Hover Glow Effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 -translate-x-full group-hover:translate-x-full transform-gpu" 
                   style={{ transition: 'transform 0.6s ease-in-out, opacity 0.3s ease-in-out' }} />
            </motion.button>
          ))}
        </div>

        {/* Divider */}
        {!state.sidebarCollapsed && (
          <div className="my-6">
            <div className="h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent" />
          </div>
        )}

        {/* Quick Actions */}
        {!state.sidebarCollapsed && (
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
              Quick Actions
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {quickActions.map((action, index) => (
                <motion.button
                  key={action.label}
                  className="flex flex-col items-center justify-center p-3 rounded-lg bg-gray-800/30 hover:bg-gray-800/50 transition-all duration-200 group border border-gray-800/50 hover:border-gray-700/50"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: 0.3 + index * 0.05 }}
                  whileHover={{ scale: 1.02, y: -1 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className={cn("mb-1 transition-colors", action.color, "group-hover:scale-110 transform duration-200")}>
                    <action.icon className="w-4 h-4" />
                  </div>
                  <span className="text-xs text-gray-400 group-hover:text-gray-300 font-medium">
                    {action.label}
                  </span>
                </motion.button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-800/50">
        {!state.sidebarCollapsed && (
          <motion.div 
            className="flex items-center justify-between text-xs text-gray-500"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span>System Online</span>
            </div>
            <div className="flex items-center space-x-1">
              <Headphones className="w-3 h-3" />
              <span>v2.0</span>
            </div>
          </motion.div>
        )}
        
        {state.sidebarCollapsed && (
          <div className="flex justify-center">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          </div>
        )}
      </div>
    </div>
  );
}