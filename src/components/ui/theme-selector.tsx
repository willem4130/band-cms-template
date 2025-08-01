'use client';

import React, { useEffect, useState } from 'react';
import { Check, Moon, Sun, Palette } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useTheme } from '@/components/layout/theme-provider';
import { MusicGenre, getAllThemes } from '@/lib/themes/theme-config';

interface ThemeSelectorProps {
  className?: string;
  showTitle?: boolean;
  compact?: boolean;
}

export function ThemeSelector({ 
  className = '', 
  showTitle = true, 
  compact = false 
}: ThemeSelectorProps) {
  const [mounted, setMounted] = useState(false);
  const { genre, isDark, setGenre, toggleDarkMode, themeConfig } = useTheme();
  const themes = getAllThemes();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className={`${compact ? 'flex items-center gap-2' : ''} ${className}`} suppressHydrationWarning>
        <div className={compact ? 'h-8 w-24 bg-muted animate-pulse rounded' : 'h-64 bg-muted animate-pulse rounded-lg'} />
      </div>
    );
  }

  if (compact) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <Button
          variant="outline"
          size="sm"
          onClick={toggleDarkMode}
          className="px-2"
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          <span className="sr-only">Toggle dark mode</span>
        </Button>
        
        <select
          value={genre}
          onChange={(e) => setGenre(e.target.value as MusicGenre)}
          className="px-3 py-1 text-sm border rounded-md bg-background text-foreground border-border"
        >
          {themes.map((theme) => (
            <option key={theme.id} value={theme.id}>
              {theme.name}
            </option>
          ))}
        </select>
      </div>
    );
  }

  return (
    <Card className={className}>
      {showTitle && (
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5" />
            Theme Customization
          </CardTitle>
          <CardDescription>
            Choose a music genre theme that matches your style
          </CardDescription>
        </CardHeader>
      )}
      
      <CardContent className="space-y-6">
        {/* Dark Mode Toggle */}
        <div className="flex items-center justify-between">
          <Label htmlFor="dark-mode" className="text-sm font-medium">
            Dark Mode
          </Label>
          <Button
            id="dark-mode"
            variant="outline"
            size="sm"
            onClick={toggleDarkMode}
          >
            {isDark ? (
              <>
                <Sun className="h-4 w-4 mr-2" />
                Light
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 mr-2" />
                Dark
              </>
            )}
          </Button>
        </div>

        {/* Genre Selection */}
        <div className="space-y-3">
          <Label className="text-sm font-medium">Music Genre Theme</Label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {themes.map((theme) => (
              <button
                key={theme.id}
                onClick={() => setGenre(theme.id)}
                className={`
                  relative p-4 text-left rounded-lg border-2 transition-all duration-200 hover:shadow-md
                  ${genre === theme.id 
                    ? 'border-primary bg-primary/5 shadow-sm' 
                    : 'border-border hover:border-primary/50'
                  }
                `}
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="font-medium text-sm">{theme.name}</div>
                    <div className="text-xs text-muted-foreground line-clamp-2">
                      {theme.description}
                    </div>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {theme.characteristics.slice(0, 2).map((char) => (
                        <span
                          key={char}
                          className="inline-flex px-2 py-0.5 text-xs rounded-full bg-secondary text-secondary-foreground"
                        >
                          {char}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  {genre === theme.id && (
                    <Check className="h-4 w-4 text-primary flex-shrink-0" />
                  )}
                </div>

                {/* Color Preview */}
                <div className="flex gap-1 mt-3">
                  <div 
                    className="w-4 h-4 rounded-full border border-border/50"
                    style={{ backgroundColor: theme.primaryColor }}
                    title="Primary Color"
                  />
                  <div 
                    className="w-4 h-4 rounded-full border border-border/50"
                    style={{ backgroundColor: theme.accentColor }}
                    title="Accent Color"
                  />
                  <div 
                    className="w-4 h-4 rounded-full border border-border/50"
                    style={{ backgroundColor: theme.backgroundColor }}
                    title="Background Color"
                  />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Current Theme Info */}
        <div className="p-3 rounded-lg bg-muted/50 border">
          <div className="text-sm font-medium mb-1">
            Current Theme: {themeConfig.name}
          </div>
          <div className="text-xs text-muted-foreground">
            {themeConfig.description}
          </div>
          <div className="flex flex-wrap gap-1 mt-2">
            {themeConfig.characteristics.map((char) => (
              <span
                key={char}
                className="inline-flex px-2 py-0.5 text-xs rounded-full bg-primary/10 text-primary"
              >
                {char}
              </span>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}