'use client';

import React from 'react';
import { useTheme } from '@/components/layout/theme-provider';
import { themeDefinitions } from '@/lib/themes/theme-definitions';

interface ThemeSwitcherProps {
  className?: string;
  showLabels?: boolean;
}

export function ThemeSwitcher({ className = '', showLabels = true }: ThemeSwitcherProps) {
  const { themeId, setThemeId, isDark, toggleDarkMode, themeConfig } = useTheme();

  return (
    <div className={`theme-switcher ${className}`}>
      {/* Theme Selection */}
      <div className="theme-grid">
        {showLabels && (
          <h3 className="text-lg font-semibold mb-4 text-foreground">
            Choose Your Vibe
          </h3>
        )}
        
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 mb-6">
          {Object.entries(themeDefinitions).map(([id, theme]) => (
            <button
              key={id}
              onClick={() => setThemeId(id as keyof typeof themeDefinitions)}
              className={`theme-option relative overflow-hidden rounded-lg border-2 transition-all duration-300 hover:scale-105 ${
                themeId === id 
                  ? 'border-accent ring-2 ring-accent/50' 
                  : 'border-border hover:border-accent/50'
              }`}
              style={{
                background: `linear-gradient(135deg, ${theme.colors.primary}, ${theme.colors.accent})`,
                minHeight: '80px'
              }}
            >
              <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                <div className="text-center text-white">
                  <div className="text-xs font-medium mb-1">
                    {theme.name}
                  </div>
                  <div className="text-[10px] opacity-80">
                    {theme.description.split(' ').slice(0, 2).join(' ')}...
                  </div>
                </div>
              </div>
              
              {themeId === id && (
                <div className="absolute top-1 right-1 w-4 h-4 bg-white rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Dark Mode Toggle */}
      <div className="flex items-center justify-between p-4 rounded-lg border border-border bg-card">
        <div>
          <div className="font-medium text-card-foreground">Dark Mode</div>
          <div className="text-sm text-muted-foreground">
            Toggle between light and dark themes
          </div>
        </div>
        
        <button
          onClick={toggleDarkMode}
          className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${
            isDark ? 'bg-accent' : 'bg-muted'
          }`}
        >
          <div
            className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-md transition-transform duration-300 ${
              isDark ? 'translate-x-7' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {/* Current Theme Info */}
      {showLabels && (
        <div className="mt-6 p-4 rounded-lg border border-border bg-card">
          <h4 className="font-semibold text-card-foreground mb-2">
            Current Theme: {themeConfig.name}
          </h4>
          <p className="text-sm text-muted-foreground mb-3">
            {themeConfig.description}
          </p>
          
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <div className="font-medium text-card-foreground mb-1">Market</div>
              <div className="text-muted-foreground">{themeConfig.marketSegment}</div>
            </div>
            <div>
              <div className="font-medium text-card-foreground mb-1">Genre</div>
              <div className="text-muted-foreground capitalize">{themeConfig.genre}</div>
            </div>
          </div>
          
          <div className="mt-3">
            <div className="font-medium text-card-foreground mb-1">Key Features</div>
            <div className="flex flex-wrap gap-1">
              {themeConfig.mood.slice(0, 3).map((mood, index) => (
                <span 
                  key={index}
                  className="px-2 py-1 text-xs rounded-full bg-muted text-muted-foreground"
                >
                  {mood}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Compact version for navigation bars
export function ThemeSwitcherCompact({ className = '' }: { className?: string }) {
  const { themeId, setThemeId, toggleDarkMode, isDark } = useTheme();

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      {/* Quick theme selector */}
      <select
        value={themeId}
        onChange={(e) => setThemeId(e.target.value as keyof typeof themeDefinitions)}
        className="text-sm bg-background border border-border rounded px-2 py-1 text-foreground"
      >
        {Object.entries(themeDefinitions).map(([id, theme]) => (
          <option key={id} value={id}>
            {theme.name}
          </option>
        ))}
      </select>
      
      {/* Dark mode toggle */}
      <button
        onClick={toggleDarkMode}
        className="w-8 h-4 rounded-full transition-colors duration-300 flex items-center px-1"
        style={{
          backgroundColor: isDark ? 'var(--color-accent)' : 'var(--color-muted)'
        }}
      >
        <div
          className={`w-2 h-2 bg-white rounded-full transition-transform duration-300 ${
            isDark ? 'translate-x-3' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

// Theme color palette preview
export function ThemeColorPalette({ themeId }: { themeId?: keyof typeof themeDefinitions }) {
  const { themeId: currentTheme } = useTheme();
  const id = themeId || currentTheme;
  const theme = themeDefinitions[id];

  const colorEntries = Object.entries(theme.colors).slice(0, 8); // Show first 8 colors

  return (
    <div className="theme-color-palette">
      <h4 className="text-sm font-medium mb-2 text-foreground">
        {theme.name} Palette
      </h4>
      <div className="grid grid-cols-4 gap-2">
        {colorEntries.map(([name, color]) => (
          <div key={name} className="text-center">
            <div
              className="w-8 h-8 rounded border border-border mx-auto mb-1"
              style={{ backgroundColor: color }}
              title={`${name}: ${color}`}
            />
            <div className="text-xs text-muted-foreground capitalize">
              {name.replace(/([A-Z])/g, ' $1').trim()}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}