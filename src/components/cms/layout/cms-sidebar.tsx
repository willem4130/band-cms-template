'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  FileText, 
  Image, 
  Palette, 
  Settings, 
  Music, 
  Calendar,
  Users,
  BarChart3,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  Globe,
  Layers,
  Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavigationItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
  badge?: string | number;
  children?: NavigationItem[];
  isNew?: boolean;
}

interface CmsSidebarProps {
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
  currentPath?: string;
}

const navigationItems: NavigationItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    href: '/cms/dashboard',
  },
  {
    id: 'content',
    label: 'Content',
    icon: FileText,
    children: [
      { id: 'pages', label: 'Pages', icon: FileText, href: '/cms/content/pages' },
      { id: 'blog', label: 'Blog Posts', icon: FileText, href: '/cms/content/blog', badge: '12' },
      { id: 'music', label: 'Music', icon: Music, href: '/cms/content/music' },
      { id: 'events', label: 'Events', icon: Calendar, href: '/cms/content/events', badge: '3' },
    ],
  },
  {
    id: 'media',
    label: 'Media Library',
    icon: Image,
    href: '/cms/media',
    badge: '247',
  },
  {
    id: 'design',
    label: 'Design System',
    icon: Palette,
    children: [
      { id: 'themes', label: 'Themes', icon: Palette, href: '/cms/design/themes' },
      { id: 'components', label: 'Components', icon: Layers, href: '/cms/design/components' },
      { id: 'customizer', label: 'Customizer', icon: Zap, href: '/cms/design/customizer', isNew: true },
    ],
  },
  {
    id: 'analytics',
    label: 'Analytics',
    icon: BarChart3,
    href: '/cms/analytics',
  },
  {
    id: 'audience',
    label: 'Audience',
    icon: Users,
    children: [
      { id: 'fans', label: 'Fans', icon: Users, href: '/cms/audience/fans', badge: '1.2k' },
      { id: 'mailing', label: 'Mailing List', icon: Users, href: '/cms/audience/mailing' },
    ],
  },
  {
    id: 'live-site',
    label: 'Live Site',
    icon: Globe,
    href: '/',
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: Settings,
    href: '/cms/settings',
  },
];

export function CmsSidebar({ 
  isCollapsed = false, 
  onToggleCollapse,
  isMobileOpen = false,
  onCloseMobile,
  currentPath = '/cms/dashboard'
}: CmsSidebarProps) {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set(['content', 'design']));

  const toggleExpanded = (itemId: string) => {
    if (isCollapsed) return;
    
    setExpandedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(itemId)) {
        newSet.delete(itemId);
      } else {
        newSet.add(itemId);
      }
      return newSet;
    });
  };

  const isItemActive = (href: string) => {
    return currentPath === href || currentPath.startsWith(href + '/');
  };

  const renderNavigationItem = (item: NavigationItem, level: number = 0) => {
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedItems.has(item.id);
    const isActive = item.href ? isItemActive(item.href) : false;
    const hasActiveChild = hasChildren && item.children?.some(child => 
      child.href ? isItemActive(child.href) : false
    );

    return (
      <div key={item.id} className="relative">
        <motion.button
          className={cn(
            'nav-item w-full relative group',
            level > 0 && 'ml-6 pl-6',
            (isActive || hasActiveChild) && 'active',
            isCollapsed && 'justify-center'
          )}
          onClick={() => {
            if (hasChildren) {
              toggleExpanded(item.id);
            } else if (item.href) {
              // Handle navigation
              console.log('Navigate to:', item.href);
            }
          }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <div className="flex items-center min-w-0 flex-1">
            <item.icon className={cn(
              "flex-shrink-0 transition-colors duration-150",
              isCollapsed ? "w-6 h-6" : "w-5 h-5 mr-3",
              (isActive || hasActiveChild) && "text-[var(--neon-primary)]"
            )} />
            
            <AnimatePresence>
              {!isCollapsed && (
                <motion.div
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex items-center justify-between flex-1 min-w-0"
                >
                  <span className="truncate font-medium">
                    {item.label}
                  </span>
                  
                  <div className="flex items-center space-x-2">
                    {item.isNew && (
                      <span className="neon-glow text-xs px-1.5 py-0.5 bg-[var(--neon-primary)] text-black rounded-full font-bold">
                        NEW
                      </span>
                    )}
                    
                    {item.badge && (
                      <span className="text-xs px-1.5 py-0.5 bg-white/10 rounded-full">
                        {item.badge}
                      </span>
                    )}
                    
                    {hasChildren && (
                      <motion.div
                        animate={{ rotate: isExpanded ? 90 : 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <ChevronRight className="w-4 h-4" />
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.button>

        {/* Tooltip for collapsed state */}
        <AnimatePresence>
          {isCollapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="cms-tooltip left-full ml-2 top-1/2 transform -translate-y-1/2 whitespace-nowrap"
            >
              {item.label}
              {item.badge && (
                <span className="ml-2 text-[var(--neon-primary)]">({item.badge})</span>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Children */}
        <AnimatePresence>
          {hasChildren && isExpanded && !isCollapsed && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <div className="py-1 space-y-1">
                {item.children?.map(child => renderNavigationItem(child, level + 1))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
            onClick={onCloseMobile}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        animate={{ 
          width: isCollapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)',
          x: isMobileOpen ? 0 : '-100%'  // Mobile transform
        }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className={cn(
          "cms-sidebar fixed left-0 top-0 z-50",
          "md:relative md:translate-x-0", // Always visible on desktop
          "flex flex-col"
        )}
      >
        {/* Header */}
        <div className={cn(
          "flex items-center justify-between p-4 border-b border-white/10",
          isCollapsed && "justify-center"
        )}>
          <AnimatePresence>
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center space-x-3"
              >
                <div className="w-8 h-8 bg-gradient-to-br from-[var(--neon-primary)] to-[var(--neon-blue)] rounded-lg flex items-center justify-center neon-glow">
                  <Zap className="w-5 h-5 text-black" />
                </div>
                <div>
                  <h2 className="font-bold text-[var(--text-primary)]">Band CMS</h2>
                  <p className="text-xs text-[var(--text-tertiary)]">Professional Edition</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Desktop Toggle */}
          <button
            onClick={onToggleCollapse}
            className="hidden md:flex glass-button p-2 hover:bg-white/15"
          >
            <Menu className="w-4 h-4" />
          </button>

          {/* Mobile Close */}
          <button
            onClick={onCloseMobile}
            className="md:hidden glass-button p-2"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto cms-scrollbar p-4 space-y-2">
          {navigationItems.map(item => renderNavigationItem(item))}
        </nav>

        {/* Footer */}
        <div className={cn(
          "p-4 border-t border-white/10",
          isCollapsed && "text-center"
        )}>
          <AnimatePresence>
            {!isCollapsed ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-2"
              >
                <div className="text-xs text-[var(--text-tertiary)]">
                  Version 2.1.0
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-[var(--neon-green)] rounded-full neon-glow"></div>
                  <span className="text-xs text-[var(--text-secondary)]">All systems operational</span>
                </div>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-2 h-2 bg-[var(--neon-green)] rounded-full neon-glow mx-auto"
              />
            )}
          </AnimatePresence>
        </div>
      </motion.aside>
    </>
  );
}