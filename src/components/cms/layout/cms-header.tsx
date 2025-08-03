"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Bell,
  User,
  Settings,
  LogOut,
  Menu,
  ChevronRight,
  Globe,
  Eye,
  Palette,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/layout/theme-provider";
import { getAllThemes } from "@/lib/themes/theme-definitions";

interface Breadcrumb {
  label: string;
  href?: string;
}

interface CmsHeaderProps {
  title?: string;
  breadcrumbs?: Breadcrumb[];
  onMenuClick?: () => void;
  showSaveStatus?: boolean;
  lastSaved?: Date;
  isPreviewMode?: boolean;
  onTogglePreview?: () => void;
  className?: string;
}

export function CmsHeader({
  title = "Dashboard",
  breadcrumbs = [{ label: "Dashboard" }],
  onMenuClick,
  showSaveStatus = false,
  lastSaved,
  isPreviewMode = false,
  onTogglePreview,
  className,
}: CmsHeaderProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [showThemeSelector, setShowThemeSelector] = useState(false);

  const { themeId, setThemeId } = useTheme();
  const availableThemes = getAllThemes();

  const notifications = [
    {
      id: 1,
      message: "New comment on 'Summer Tour 2024'",
      time: "2 min ago",
      unread: true,
    },
    {
      id: 2,
      message: "Media upload completed",
      time: "5 min ago",
      unread: true,
    },
    {
      id: 3,
      message: "Theme customization saved",
      time: "1 hour ago",
      unread: false,
    },
  ];

  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <header
      className={cn("cms-header fixed top-0 right-0 left-0 z-30", className)}
    >
      <div className="flex items-center justify-between h-full px-6">
        {/* Left Section */}
        <div className="flex items-center space-x-4">
          {/* Mobile Menu Button */}
          <button onClick={onMenuClick} className="md:hidden glass-button p-2">
            <Menu className="w-5 h-5" />
          </button>

          {/* Breadcrumbs */}
          <nav className="hidden sm:flex items-center space-x-2 text-sm">
            {breadcrumbs.map((crumb, index) => (
              <div key={index} className="flex items-center space-x-2">
                {index > 0 && (
                  <ChevronRight className="w-4 h-4 text-[var(--text-tertiary)]" />
                )}
                {crumb.href ? (
                  <motion.a
                    href={crumb.href}
                    className="text-[var(--text-secondary)] hover:text-[var(--neon-primary)] transition-colors"
                    whileHover={{ scale: 1.05 }}
                  >
                    {crumb.label}
                  </motion.a>
                ) : (
                  <span className="text-[var(--text-primary)] font-medium">
                    {crumb.label}
                  </span>
                )}
              </div>
            ))}
          </nav>

          {/* Page Title - Mobile Only */}
          <h1 className="sm:hidden text-lg font-semibold text-[var(--text-primary)]">
            {title}
          </h1>
        </div>

        {/* Center Section - Search */}
        <div className="hidden md:flex flex-1 max-w-md mx-8">
          <div className="relative w-full">
            <motion.div
              animate={{
                scale: isSearchFocused ? 1.02 : 1,
                borderColor: isSearchFocused
                  ? "var(--neon-primary)"
                  : "transparent",
              }}
              className="relative"
            >
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)]" />
              <input
                type="text"
                placeholder="Search pages, media, settings..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
                className="cms-input pl-10 pr-4 py-2 w-full"
              />
            </motion.div>

            {/* Search Results Dropdown */}
            <AnimatePresence>
              {searchQuery && isSearchFocused && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute top-full mt-2 w-full glass-card p-4 space-y-2 z-50"
                >
                  <div className="text-xs text-[var(--text-tertiary)] uppercase tracking-wider">
                    Quick Actions
                  </div>
                  <div className="space-y-1">
                    <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/5 text-sm transition-colors">
                      Create new page
                    </button>
                    <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/5 text-sm transition-colors">
                      Upload media
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center space-x-3">
          {/* Save Status */}
          <AnimatePresence>
            {showSaveStatus && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="hidden sm:flex items-center space-x-2 text-sm"
              >
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-[var(--neon-green)] rounded-full neon-glow"></div>
                  <span className="text-[var(--text-secondary)]">
                    Saved{" "}
                    {lastSaved
                      ? `${Math.floor((Date.now() - lastSaved.getTime()) / 60000)}m ago`
                      : "just now"}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Preview Toggle */}
          <motion.button
            onClick={onTogglePreview}
            className={cn(
              "glass-button px-3 py-2 flex items-center space-x-2 text-sm",
              isPreviewMode &&
                "bg-[var(--neon-primary)]/20 border-[var(--neon-primary)]/40",
            )}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Eye className="w-4 h-4" />
            <span className="hidden sm:inline">
              {isPreviewMode ? "Exit Preview" : "Preview"}
            </span>
          </motion.button>

          {/* Live Site */}
          <motion.a
            href="/"
            target="_blank"
            className="glass-button px-3 py-2 flex items-center space-x-2 text-sm"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Globe className="w-4 h-4" />
            <span className="hidden sm:inline">Live Site</span>
          </motion.a>

          {/* Theme Selector */}
          <div className="relative">
            <motion.button
              onClick={() => setShowThemeSelector(!showThemeSelector)}
              className="glass-button px-3 py-2 flex items-center space-x-2 text-sm"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Palette className="w-4 h-4" />
              <span className="hidden sm:inline">Theme</span>
            </motion.button>

            {/* Theme Dropdown */}
            <AnimatePresence>
              {showThemeSelector && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  className="absolute right-0 top-full mt-2 w-64 glass-card p-4 z-50"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-[var(--text-primary)]">
                      Select Theme
                    </h3>
                  </div>

                  <div className="space-y-2 max-h-64 overflow-y-auto cms-scrollbar">
                    {availableThemes.map((theme) => (
                      <motion.button
                        key={theme.id}
                        onClick={() => {
                          setThemeId(theme.id);
                          setShowThemeSelector(false);
                        }}
                        className={cn(
                          "w-full text-left p-3 rounded-lg border transition-colors",
                          themeId === theme.id
                            ? "bg-[var(--neon-primary)]/20 border-[var(--neon-primary)]/40"
                            : "bg-white/2 border-white/10 hover:bg-white/5",
                        )}
                        whileHover={{ scale: 1.02 }}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-[var(--text-primary)]">
                              {theme.name}
                            </p>
                            <p className="text-xs text-[var(--text-tertiary)]">
                              {theme.genre} • {theme.marketSegment}
                            </p>
                          </div>
                          {themeId === theme.id && (
                            <div className="w-2 h-2 bg-[var(--neon-primary)] rounded-full"></div>
                          )}
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Notifications */}
          <div className="relative">
            <motion.button
              onClick={() => setShowNotifications(!showNotifications)}
              className="glass-button p-2 relative"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 w-5 h-5 bg-[var(--neon-red)] rounded-full flex items-center justify-center text-xs font-bold text-white neon-glow"
                >
                  {unreadCount}
                </motion.div>
              )}
            </motion.button>

            {/* Notifications Dropdown */}
            <AnimatePresence>
              {showNotifications && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  className="absolute right-0 top-full mt-2 w-80 glass-card p-4 z-50"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-[var(--text-primary)]">
                      Notifications
                    </h3>
                    {unreadCount > 0 && (
                      <button className="text-xs text-[var(--neon-primary)] hover:underline">
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="space-y-3 max-h-64 overflow-y-auto cms-scrollbar">
                    {notifications.map((notification) => (
                      <motion.div
                        key={notification.id}
                        className={cn(
                          "p-3 rounded-lg border transition-colors cursor-pointer",
                          notification.unread
                            ? "bg-[var(--neon-primary)]/5 border-[var(--neon-primary)]/20"
                            : "bg-white/2 border-white/10 hover:bg-white/5",
                        )}
                        whileHover={{ scale: 1.02 }}
                      >
                        <p className="text-sm text-[var(--text-primary)] mb-1">
                          {notification.message}
                        </p>
                        <p className="text-xs text-[var(--text-tertiary)]">
                          {notification.time}
                        </p>
                      </motion.div>
                    ))}
                  </div>

                  <div className="mt-4 pt-4 border-t border-white/10">
                    <button className="w-full text-center text-sm text-[var(--neon-primary)] hover:underline">
                      View all notifications
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* User Menu */}
          <div className="relative">
            <motion.button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center space-x-2 glass-button px-3 py-2"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <div className="w-8 h-8 bg-gradient-to-br from-[var(--neon-primary)] to-[var(--neon-blue)] rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-black" />
              </div>
              <span className="hidden sm:block text-sm text-[var(--text-primary)]">
                Admin
              </span>
            </motion.button>

            {/* User Menu Dropdown */}
            <AnimatePresence>
              {showUserMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  className="absolute right-0 top-full mt-2 w-48 glass-card p-2 z-50"
                >
                  <div className="px-3 py-2 border-b border-white/10 mb-2">
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      Admin User
                    </p>
                    <p className="text-xs text-[var(--text-tertiary)]">
                      admin@bandsite.com
                    </p>
                  </div>

                  <div className="space-y-1">
                    <motion.button
                      className="w-full flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-white/5 transition-colors text-sm"
                      whileHover={{ x: 4 }}
                    >
                      <User className="w-4 h-4" />
                      <span>Profile</span>
                    </motion.button>

                    <motion.button
                      className="w-full flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-white/5 transition-colors text-sm"
                      whileHover={{ x: 4 }}
                    >
                      <Settings className="w-4 h-4" />
                      <span>Settings</span>
                    </motion.button>

                    <div className="border-t border-white/10 my-2"></div>

                    <motion.button
                      className="w-full flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-[var(--neon-red)]/10 hover:text-[var(--neon-red)] transition-colors text-sm"
                      whileHover={{ x: 4 }}
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Mobile Search */}
      <AnimatePresence>
        {isSearchFocused && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-white/10 p-4"
          >
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[var(--text-tertiary)]" />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="cms-input pl-10 pr-4 py-2 w-full"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
