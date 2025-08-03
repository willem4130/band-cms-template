/**
 * CMS Layout - Main Layout Component
 * Professional black/white/neon-orange design with premium UX
 */

"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useCMS } from "@/contexts/cms-provider";
import { CmsSidebar } from "./layout/cms-sidebar";
import { CmsHeader } from "./layout/cms-header";
import { CMSContent } from "./cms-content";
import { CMSPreview } from "./cms-preview";
import { CMSMediaLibrary } from "./media/cms-media-library";
import { NotificationCenter } from "./notifications/notification-center";

export function CMSLayout() {
  const { sidebarCollapsed, showPreview, mediaLibraryOpen, isLoading } =
    useCMS();

  return (
    <div className="relative min-h-screen bg-black text-white overflow-hidden">
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none">
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 via-transparent to-transparent" />

        {/* Animated Grid */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255, 107, 53, 0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255, 107, 53, 0.1) 1px, transparent 1px)
            `,
            backgroundSize: "50px 50px",
          }}
        />

        {/* Floating Orbs */}
        <motion.div
          className="absolute top-1/4 left-1/4 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl"
          animate={{
            x: [0, 100, 0],
            y: [0, -50, 0],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear",
          }}
        />
        <motion.div
          className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-white/5 rounded-full blur-3xl"
          animate={{
            x: [0, -80, 0],
            y: [0, 60, 0],
            scale: [1, 0.8, 1],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      </div>

      {/* Main Layout Grid */}
      <div className="relative z-10 flex h-screen">
        {/* Sidebar */}
        <motion.aside
          initial={{ x: 0 }}
          animate={{
            x: sidebarCollapsed ? -220 : 0,
            width: sidebarCollapsed ? 60 : 280,
          }}
          transition={{
            type: "spring",
            stiffness: 300,
            damping: 30,
          }}
          className="flex-shrink-0 bg-gray-950/95 backdrop-blur-xl border-r border-gray-800/50 shadow-2xl"
        >
          <CmsSidebar 
            isCollapsed={sidebarCollapsed}
            onToggleCollapse={() => {}} // Handle via CMS context
          />
        </motion.aside>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <motion.header
            initial={{ y: 0 }}
            animate={{ y: 0 }}
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 30,
              delay: 0.1,
            }}
            className="flex-shrink-0 h-16 bg-gray-900/95 backdrop-blur-xl border-b border-gray-800/50 shadow-lg"
          >
            <CmsHeader />
          </motion.header>

          {/* Content Area */}
          <div className="flex-1 flex overflow-hidden">
            {/* Main Content */}
            <motion.main
              initial={{ opacity: 1, y: 0 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.5,
                delay: 0.2,
              }}
              className={`flex-1 overflow-auto transition-all duration-300 ${
                showPreview ? "w-1/2" : "w-full"
              }`}
            >
              <CMSContent />
            </motion.main>

            {/* Preview Panel */}
            <AnimatePresence>
              {showPreview && (
                <motion.aside
                  initial={{ x: "100%", opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: "100%", opacity: 0 }}
                  transition={{
                    type: "spring",
                    stiffness: 300,
                    damping: 30,
                  }}
                  className="w-1/2 bg-gray-950/95 backdrop-blur-xl border-l border-gray-800/50 shadow-2xl"
                >
                  <CMSPreview />
                </motion.aside>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Overlays */}
      <AnimatePresence>
        {/* Media Library Modal */}
        {mediaLibraryOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{
                type: "spring",
                stiffness: 300,
                damping: 30,
              }}
              className="w-full max-w-6xl h-[80vh] bg-gray-950 rounded-2xl border border-gray-800 shadow-2xl overflow-hidden"
            >
              <CMSMediaLibrary />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Notification Center */}
      <NotificationCenter />

      {/* Loading Overlay */}
      <AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-gray-950 rounded-2xl border border-gray-800 p-8 shadow-2xl"
            >
              <div className="flex items-center space-x-4">
                <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
                <div className="text-white font-medium">Saving changes...</div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Keyboard Shortcuts Overlay */}
      <div className="fixed bottom-4 left-4 text-xs text-gray-500 space-y-1 pointer-events-none">
        <div>⌘+S Save</div>
        <div>⌘+P Preview</div>
        <div>⌘+M Media</div>
        <div>ESC Close</div>
      </div>
    </div>
  );
}
