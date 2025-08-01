'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CmsSidebar } from './cms-sidebar';
import { CmsHeader } from './cms-header';
import { cn } from '@/lib/utils';

interface CmsLayoutProps {
  children: React.ReactNode;
  title?: string;
  breadcrumbs?: Array<{ label: string; href?: string }>;
  showSaveStatus?: boolean;
  lastSaved?: Date;
  isPreviewMode?: boolean;
  onTogglePreview?: () => void;
  className?: string;
}

export function CmsLayout({
  children,
  title = "Dashboard",
  breadcrumbs = [{ label: "Dashboard" }],
  showSaveStatus = false,
  lastSaved,
  isPreviewMode = false,
  onTogglePreview,
  className
}: CmsLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentPath, setCurrentPath] = useState('/cms/dashboard');

  // Handle responsive behavior
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setSidebarCollapsed(false);
        setMobileMenuOpen(false);
      }
    };

    handleResize(); // Check initial size
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Auto-save simulation
  useEffect(() => {
    if (!showSaveStatus) return;

    const interval = setInterval(() => {
      // Simulate auto-save every 30 seconds
      console.log('Auto-save triggered');
    }, 30000);

    return () => clearInterval(interval);
  }, [showSaveStatus]);

  return (
    <div className="cms-main min-h-screen">
      {/* Sidebar */}
      <CmsSidebar
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        isMobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        currentPath={currentPath}
      />

      {/* Header */}
      <CmsHeader
        title={title}
        breadcrumbs={breadcrumbs}
        onMenuClick={() => setMobileMenuOpen(true)}
        showSaveStatus={showSaveStatus}
        lastSaved={lastSaved}
        isPreviewMode={isPreviewMode}
        onTogglePreview={onTogglePreview}
        className={cn(
          sidebarCollapsed ? 'md:ml-[var(--sidebar-collapsed)]' : 'md:ml-[var(--sidebar-width)]'
        )}
      />

      {/* Main Content */}
      <main className={cn(
        "cms-content-area transition-all duration-300",
        sidebarCollapsed && "sidebar-collapsed",
        className
      )}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-6"
        >
          {children}
        </motion.div>
      </main>

      {/* Global Keyboard Shortcuts */}
      <div className="fixed bottom-4 right-4 z-50">
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-3 text-xs text-[var(--text-tertiary)] space-y-1"
          >
            <div className="flex items-center space-x-2">
              <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-[10px]">⌘</kbd>
              <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-[10px]">K</kbd>
              <span>Search</span>
            </div>
            <div className="flex items-center space-x-2">
              <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-[10px]">⌘</kbd>
              <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-[10px]">S</kbd>
              <span>Save</span>
            </div>
            <div className="flex items-center space-x-2">
              <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-[10px]">⌘</kbd>
              <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-[10px]">P</kbd>
              <span>Preview</span>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

// Export convenience components
export { CmsSidebar, CmsHeader };