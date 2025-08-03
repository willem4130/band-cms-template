'use client';

import { useState } from 'react';
import { useTheme } from './theme-provider';
import { ChevronDown, Eye, Check } from 'lucide-react';

interface ThemeSwitcherProps {
  className?: string;
  showPreview?: boolean;
  compact?: boolean;
}

export function ThemeSwitcher({ 
  className = '', 
  showPreview = true, 
  compact = false 
}: ThemeSwitcherProps) {
  const { 
    currentTheme, 
    availableThemes, 
    setTheme, 
    previewTheme, 
    clearPreview, 
    isPreviewMode 
  } = useTheme();
  
  const [isOpen, setIsOpen] = useState(false);

  const handleThemeSelect = (themeId: string) => {
    setTheme(themeId);
    setIsOpen(false);
    clearPreview();
  };

  const handlePreview = (themeId: string) => {
    if (showPreview && themeId !== currentTheme) {
      previewTheme(themeId);
    }
  };

  const handleClearPreview = () => {
    clearPreview();
  };

  const currentThemeObj = availableThemes.find(t => t.id === currentTheme);

  return (
    <div className={`relative ${className}`}>
      {/* Current Theme Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full px-4 py-2 text-sm font-medium bg-bg-secondary border border-text-secondary/20 rounded-lg hover:bg-bg-tertiary transition-colors"
      >
        <div className="flex items-center space-x-3">
          <div 
            className="w-4 h-4 rounded-full border-2"
            style={{ backgroundColor: currentThemeObj?.colors.primary }}
          />
          <span className="text-text-primary">
            {compact ? currentThemeObj?.name.split(' ')[0] : currentThemeObj?.name}
          </span>
          {isPreviewMode && (
            <span className="text-xs bg-accent/20 text-accent px-2 py-0.5 rounded">
              Preview
            </span>
          )}
        </div>
        <ChevronDown 
          className={`w-4 h-4 text-text-secondary transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`} 
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-bg-secondary border border-text-secondary/20 rounded-lg shadow-lg z-50 max-h-80 overflow-y-auto">
          {/* Preview Mode Header */}
          {isPreviewMode && (
            <div className="px-3 py-2 border-b border-text-secondary/20 bg-accent/10">
              <div className="flex items-center justify-between">
                <span className="text-sm text-accent font-medium">Preview Mode</span>
                <button
                  onClick={handleClearPreview}
                  className="text-xs text-text-secondary hover:text-accent transition-colors"
                >
                  Clear
                </button>
              </div>
            </div>
          )}
          
          {/* Theme Options */}
          <div className="py-1">
            {availableThemes.map((theme) => (
              <div
                key={theme.id}
                className="group relative flex items-center px-3 py-2 hover:bg-bg-tertiary transition-colors"
                onMouseEnter={() => handlePreview(theme.id)}
                onMouseLeave={handleClearPreview}
              >
                <button
                  onClick={() => handleThemeSelect(theme.id)}
                  className="flex items-center space-x-3 w-full text-left"
                >
                  {/* Theme Color Indicator */}
                  <div 
                    className="w-4 h-4 rounded-full border-2 border-text-secondary/20"
                    style={{ backgroundColor: theme.colors.primary }}
                  />
                  
                  {/* Theme Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium text-text-primary">
                        {theme.name}
                      </span>
                      {theme.id === currentTheme && (
                        <Check className="w-4 h-4 text-accent" />
                      )}
                    </div>
                    {!compact && (
                      <div className="text-xs text-text-secondary">
                        {theme.description}
                      </div>
                    )}
                    <div className="flex items-center space-x-2 mt-1">
                      <span className="text-xs bg-bg-tertiary text-text-secondary px-2 py-0.5 rounded capitalize">
                        {theme.genre}
                      </span>
                      <span className="text-xs text-text-secondary/70">
                        {theme.marketSegment}
                      </span>
                    </div>
                  </div>
                  
                  {/* Preview Icon */}
                  {showPreview && theme.id !== currentTheme && (
                    <Eye className="w-4 h-4 text-text-secondary/50 group-hover:text-accent transition-colors" />
                  )}
                </button>
              </div>
            ))}
          </div>
          
          {/* Theme Statistics */}
          <div className="px-3 py-2 border-t border-text-secondary/20 bg-bg-tertiary/50">
            <div className="text-xs text-text-secondary">
              {availableThemes.length} themes available • 
              {availableThemes.filter(t => t.wcagCompliant).length} WCAG compliant
            </div>
          </div>
        </div>
      )}
      
      {/* Click Outside Handler */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}

// Compact version for mobile/small spaces
export function CompactThemeSwitcher({ className = '' }: { className?: string }) {
  return (
    <ThemeSwitcher 
      className={className}
      compact={true}
      showPreview={false}
    />
  );
}

// Admin version with additional controls
export function AdminThemeSwitcher({ className = '' }: { className?: string }) {
  const { availableThemes, currentTheme } = useTheme();
  const currentThemeObj = availableThemes.find(t => t.id === currentTheme);
  
  return (
    <div className={`space-y-4 ${className}`}>
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-text-primary">Theme Settings</h3>
        <span className="text-sm text-text-secondary">
          {availableThemes.length} themes
        </span>
      </div>
      
      <ThemeSwitcher showPreview={true} />
      
      {currentThemeObj && (
        <div className="p-4 bg-bg-tertiary rounded-lg">
          <h4 className="font-medium text-text-primary mb-2">Current Theme Details</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-text-secondary">Genre:</span>
              <span className="text-text-primary capitalize">{currentThemeObj.genre}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-secondary">Market:</span>
              <span className="text-text-primary capitalize">{currentThemeObj.marketSegment}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-secondary">WCAG:</span>
              <span className={currentThemeObj.wcagCompliant ? 'text-green-500' : 'text-red-500'}>
                {currentThemeObj.wcagCompliant ? 'Compliant' : 'Non-compliant'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-secondary">Target:</span>
              <span className="text-text-primary">{currentThemeObj.targetAudience.join(', ')}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}