'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CmsLayout } from '@/components/cms/layout/cms-layout';
import { CmsDashboard } from '@/components/cms/dashboard/cms-dashboard';
import { MediaManager } from '@/components/cms/media/media-manager';
import { ThemeCustomizer } from '@/components/cms/design/theme-customizer';
import { PageBuilder } from '@/components/cms/editor/page-builder';
import { 
  LayoutDashboard, 
  Image, 
  Palette, 
  FileText,
  Zap,
  Play,
  ArrowRight,
  Star,
  Sparkles,
  Crown,
  Check
} from 'lucide-react';
import { cn } from '@/lib/utils';

type DemoView = 'overview' | 'dashboard' | 'media' | 'customizer' | 'page-builder';

export default function CmsDemoPage() {
  const [currentView, setCurrentView] = useState<DemoView>('overview');
  const [isPreviewMode, setIsPreviewMode] = useState(false);

  const demoSections = [
    {
      id: 'dashboard',
      title: 'Dashboard',
      description: 'Professional analytics and quick actions overview',
      icon: LayoutDashboard,
      features: ['Real-time analytics', 'Activity feed', 'Quick actions', 'Performance metrics'],
      component: CmsDashboard
    },
    {
      id: 'media',
      title: 'Media Manager',
      description: 'Professional file browser with drag & drop',
      icon: Image,
      features: ['Drag & drop upload', 'File previews', 'Batch operations', 'Advanced search'],
      component: MediaManager
    },
    {
      id: 'customizer',
      title: 'Theme Customizer',
      description: 'Real-time visual theme editor',
      icon: Palette,
      features: ['Live preview', 'Color palettes', 'Typography', 'Glass morphism effects'],
      component: ThemeCustomizer,
      isNew: true
    },
    {
      id: 'page-builder',
      title: 'Page Builder',
      description: 'Drag & drop visual page editor',
      icon: FileText,
      features: ['Visual editing', 'Component library', 'Responsive preview', 'Undo/redo'],
      component: PageBuilder,
      isPro: true
    }
  ];

  const renderContent = () => {
    if (currentView === 'overview') {
      return (
        <div className="space-y-8">
          {/* Hero Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <motion.div
              className="inline-flex items-center space-x-2 px-4 py-2 glass-card mb-6"
              whileHover={{ scale: 1.05 }}
            >
              <Crown className="w-5 h-5 text-[var(--neon-primary)] neon-glow" />
              <span className="text-sm font-semibold text-[var(--neon-primary)]">
                PREMIUM COMMERCIAL CMS
              </span>
            </motion.div>
            
            <h1 className="text-4xl md:text-6xl font-bold text-[var(--text-primary)] mb-4">
              Professional Band Website
              <span className="block text-transparent bg-gradient-to-r from-[var(--neon-primary)] to-[var(--neon-blue)] bg-clip-text">
                Content Management System
              </span>
            </h1>
            
            <p className="text-xl text-[var(--text-secondary)] max-w-3xl mx-auto mb-8">
              Experience the future of music website management with our glassmorphism-powered, 
              production-ready CMS that justifies premium pricing through professional-grade features.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
              <motion.button
                onClick={() => setCurrentView('dashboard')}
                className="btn-primary flex items-center space-x-2 px-8 py-3 text-lg"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Play className="w-5 h-5" />
                <span>Start Demo</span>
              </motion.button>
              
              <motion.button
                onClick={() => setIsPreviewMode(!isPreviewMode)}
                className="btn-secondary flex items-center space-x-2 px-8 py-3 text-lg"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Sparkles className="w-5 h-5" />
                <span>Toggle Effects</span>
              </motion.button>
            </div>
          </motion.div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {demoSections.map((section, index) => (
              <motion.div
                key={section.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="glass-card p-6 group cursor-pointer hover:scale-105 transition-all duration-200 relative overflow-hidden"
                onClick={() => setCurrentView(section.id as DemoView)}
              >
                {/* Background Gradient */}
                <div className="absolute inset-0 bg-gradient-to-br from-[var(--neon-primary)]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                
                {/* Content */}
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 rounded-xl bg-[var(--neon-primary)]/10 border border-[var(--neon-primary)]/20">
                      <section.icon className="w-6 h-6 text-[var(--neon-primary)]" />
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {section.isNew && (
                        <span className="text-xs px-2 py-1 bg-[var(--neon-green)] text-black rounded-full font-bold">
                          NEW
                        </span>
                      )}
                      {section.isPro && (
                        <span className="text-xs px-2 py-1 bg-gradient-to-r from-[var(--neon-primary)] to-[var(--neon-blue)] text-black rounded-full font-bold">
                          PRO
                        </span>
                      )}
                      <ArrowRight className="w-4 h-4 text-[var(--text-tertiary)] group-hover:text-[var(--neon-primary)] transition-colors" />
                    </div>
                  </div>
                  
                  <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2 group-hover:text-[var(--neon-primary)] transition-colors">
                    {section.title}
                  </h3>
                  
                  <p className="text-[var(--text-secondary)] mb-4">
                    {section.description}
                  </p>
                  
                  <div className="space-y-2">
                    {section.features.map((feature, featureIndex) => (
                      <motion.div
                        key={featureIndex}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 + featureIndex * 0.05 }}
                        className="flex items-center space-x-2 text-sm text-[var(--text-secondary)]"
                      >
                        <Check className="w-4 h-4 text-[var(--neon-green)]" />
                        <span>{feature}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Technical Specifications */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="glass-card p-8"
          >
            <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-6 flex items-center space-x-2">
              <Zap className="w-6 h-6 text-[var(--neon-primary)]" />
              <span>Technical Specifications</span>
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-4">
                <h3 className="font-semibold text-[var(--text-primary)]">Frontend Stack</h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--text-secondary)]">Next.js</span>
                    <span className="text-[var(--neon-primary)]">15.x</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--text-secondary)]">React</span>
                    <span className="text-[var(--neon-primary)]">19.x</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--text-secondary)]">TypeScript</span>
                    <span className="text-[var(--neon-primary)]">5.x</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--text-secondary)]">Tailwind CSS</span>
                    <span className="text-[var(--neon-primary)]">3.4</span>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <h3 className="font-semibold text-[var(--text-primary)]">Animation & UI</h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--text-secondary)]">Framer Motion</span>
                    <span className="text-[var(--neon-primary)]">12.x</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--text-secondary)]">GSAP</span>
                    <span className="text-[var(--neon-primary)]">3.13</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--text-secondary)]">Radix UI</span>
                    <span className="text-[var(--neon-primary)]">Latest</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--text-secondary)]">Lucide Icons</span>
                    <span className="text-[var(--neon-primary)]">Latest</span>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <h3 className="font-semibold text-[var(--text-primary)]">Performance</h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--text-secondary)]">Bundle Size</span>
                    <span className="text-[var(--neon-green)]">Optimized</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--text-secondary)]">Tree Shaking</span>
                    <span className="text-[var(--neon-green)]">Enabled</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--text-secondary)]">SSR Ready</span>
                    <span className="text-[var(--neon-green)]">Yes</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--text-secondary)]">Vercel Deploy</span>
                    <span className="text-[var(--neon-green)]">Ready</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Pricing Justification */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="glass-card p-8 bg-gradient-to-r from-[var(--neon-primary)]/10 to-[var(--neon-blue)]/10 border-[var(--neon-primary)]/20"
          >
            <div className="text-center">
              <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-4">
                Premium Value Proposition
              </h2>
              <p className="text-[var(--text-secondary)] mb-6 max-w-2xl mx-auto">
                This CMS justifies 30% markup over standard frontends through professional-grade 
                features that compete with WordPress, Shopify, and Wix in functionality while 
                providing superior performance and user experience.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
                <div className="glass-card p-4">
                  <Star className="w-8 h-8 text-[var(--neon-primary)] mx-auto mb-2 neon-glow" />
                  <h3 className="font-semibold text-[var(--text-primary)] mb-2">Professional UI</h3>
                  <p className="text-sm text-[var(--text-secondary)]">
                    Glassmorphism effects and neon accents create a premium feel
                  </p>
                </div>
                
                <div className="glass-card p-4">
                  <Zap className="w-8 h-8 text-[var(--neon-primary)] mx-auto mb-2 neon-glow" />
                  <h3 className="font-semibold text-[var(--text-primary)] mb-2">Production Ready</h3>
                  <p className="text-sm text-[var(--text-secondary)]">
                    Optimized for Vercel deployment with enterprise features
                  </p>
                </div>
                
                <div className="glass-card p-4">
                  <Crown className="w-8 h-8 text-[var(--neon-primary)] mx-auto mb-2 neon-glow" />
                  <h3 className="font-semibold text-[var(--text-primary)] mb-2">Commercial Grade</h3>
                  <p className="text-sm text-[var(--text-secondary)]">
                    Real-time editing and professional workflow tools
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      );
    }

    const section = demoSections.find(s => s.id === currentView);
    if (section?.component) {
      return React.createElement(section.component);
    }

    return null;
  };

  const getBreadcrumbs = () => {
    if (currentView === 'overview') {
      return [{ label: 'CMS Demo' }];
    }
    
    const section = demoSections.find(s => s.id === currentView);
    return [
      { label: 'CMS Demo', href: '#' },
      { label: section?.title || 'Demo' }
    ];
  };

  return (
    <div className="min-h-screen bg-[var(--surface-base)]">
      {currentView === 'overview' ? (
        <div className="container mx-auto px-6 py-12">
          {renderContent()}
        </div>
      ) : (
        <CmsLayout
          title={demoSections.find(s => s.id === currentView)?.title || 'Demo'}
          breadcrumbs={getBreadcrumbs()}
          showSaveStatus={currentView !== 'overview'}
          lastSaved={new Date()}
          isPreviewMode={isPreviewMode}
          onTogglePreview={() => setIsPreviewMode(!isPreviewMode)}
        >
          {renderContent()}
        </CmsLayout>
      )}

      {/* Navigation Overlay */}
      <AnimatePresence>
        {currentView !== 'overview' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50"
          >
            <div className="glass-card p-4 flex items-center space-x-4">
              <button
                onClick={() => setCurrentView('overview')}
                className="btn-secondary text-sm px-3 py-2"
              >
                ← Back to Overview
              </button>
              
              <div className="flex items-center space-x-2">
                {demoSections.map((section) => (
                  <button
                    key={section.id}
                    onClick={() => setCurrentView(section.id as DemoView)}
                    className={cn(
                      "p-2 rounded-lg transition-colors",
                      currentView === section.id
                        ? "bg-[var(--neon-primary)] text-black"
                        : "hover:bg-white/10 text-[var(--text-secondary)]"
                    )}
                    title={section.title}
                  >
                    <section.icon className="w-4 h-4" />
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}