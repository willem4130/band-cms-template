/**
 * Google Fonts Integration - Professional Font Selection System
 * Advanced font picker with Google Fonts API integration and live preview
 */

'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Type,
  Search,
  Filter,
  Download,
  Eye,
  EyeOff,
  Star,
  Zap,
  Grid,
  List,
  RefreshCw,
  Check,
  X,
  Plus,
  Minus,
  Settings,
  Palette,
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Slider } from '@/components/ui/slider';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useCMS } from '@/contexts/cms-provider';

// Font categories and popular fonts for quick access
const fontCategories = [
  { id: 'all', name: 'All Fonts', count: 1400 },
  { id: 'serif', name: 'Serif', count: 284 },
  { id: 'sans-serif', name: 'Sans Serif', count: 883 },
  { id: 'display', name: 'Display', count: 158 },
  { id: 'handwriting', name: 'Handwriting', count: 138 },
  { id: 'monospace', name: 'Monospace', count: 56 },
];

// Curated font collections for music industry
const musicFontCollections = [
  {
    id: 'rock',
    name: 'Rock & Metal',
    description: 'Bold, edgy fonts perfect for rock bands',
    fonts: ['Oswald', 'Bebas Neue', 'Russo One', 'Black Ops One', 'Creepster']
  },
  {
    id: 'electronic',
    name: 'Electronic & DJ',
    description: 'Modern, futuristic fonts for electronic music',
    fonts: ['Orbitron', 'Exo 2', 'Audiowide', 'Electrolize', 'Play']
  },
  {
    id: 'indie',
    name: 'Indie & Alternative',
    description: 'Creative, artistic fonts for indie artists',
    fonts: ['Montserrat', 'Open Sans', 'Lato', 'Nunito', 'Source Sans Pro']
  },
  {
    id: 'classical',
    name: 'Classical & Jazz',
    description: 'Elegant, sophisticated fonts for classical music',
    fonts: ['Playfair Display', 'Cormorant Garamond', 'Crimson Text', 'Libre Baskerville', 'Lora']
  },
];

// Popular Google Fonts with metadata
const popularFonts = [
  { family: 'Inter', category: 'sans-serif', variants: ['100', '200', '300', '400', '500', '600', '700', '800', '900'], popularity: 95 },
  { family: 'Roboto', category: 'sans-serif', variants: ['100', '300', '400', '500', '700', '900'], popularity: 98 },
  { family: 'Open Sans', category: 'sans-serif', variants: ['300', '400', '500', '600', '700', '800'], popularity: 92 },
  { family: 'Montserrat', category: 'sans-serif', variants: ['100', '200', '300', '400', '500', '600', '700', '800', '900'], popularity: 89 },
  { family: 'Lato', category: 'sans-serif', variants: ['100', '300', '400', '700', '900'], popularity: 87 },
  { family: 'Poppins', category: 'sans-serif', variants: ['100', '200', '300', '400', '500', '600', '700', '800', '900'], popularity: 85 },
  { family: 'Source Sans Pro', category: 'sans-serif', variants: ['200', '300', '400', '600', '700', '900'], popularity: 82 },
  { family: 'Oswald', category: 'sans-serif', variants: ['200', '300', '400', '500', '600', '700'], popularity: 78 },
  { family: 'Nunito', category: 'sans-serif', variants: ['200', '300', '400', '500', '600', '700', '800', '900'], popularity: 75 },
  { family: 'Playfair Display', category: 'serif', variants: ['400', '500', '600', '700', '800', '900'], popularity: 73 },
  { family: 'Merriweather', category: 'serif', variants: ['300', '400', '700', '900'], popularity: 70 },
  { family: 'Lora', category: 'serif', variants: ['400', '500', '600', '700'], popularity: 68 },
  { family: 'Bebas Neue', category: 'display', variants: ['400'], popularity: 65 },
  { family: 'Russo One', category: 'display', variants: ['400'], popularity: 62 },
  { family: 'Orbitron', category: 'display', variants: ['400', '500', '600', '700', '800', '900'], popularity: 58 },
];

interface FontSelectorProps {
  onFontSelect?: (fontFamily: string, category: string) => void;
  selectedFont?: string;
  className?: string;
}

interface GoogleFont {
  family: string;
  category: string;
  variants: string[];
  popularity: number;
  loaded?: boolean;
}

export function FontSelector({ onFontSelect, selectedFont, className = "" }: FontSelectorProps) {
  const { actions } = useCMS();
  
  const [fonts, setFonts] = useState<GoogleFont[]>(popularFonts);
  const [filteredFonts, setFilteredFonts] = useState<GoogleFont[]>(popularFonts);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedCollection, setSelectedCollection] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [previewText, setPreviewText] = useState('The quick brown fox jumps over the lazy dog');
  const [previewSize, setPreviewSize] = useState(16);
  const [loadedFonts, setLoadedFonts] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(false);
  const [favoriteFonts, setFavoriteFonts] = useState<Set<string>>(new Set());

  // Load Google Fonts API
  const loadGoogleFont = useCallback(async (fontFamily: string) => {
    if (loadedFonts.has(fontFamily)) return;

    try {
      // Create link element for Google Fonts
      const link = document.createElement('link');
      link.href = `https://fonts.googleapis.com/css2?family=${fontFamily.replace(' ', '+')}:wght@100;200;300;400;500;600;700;800;900&display=swap`;
      link.rel = 'stylesheet';
      document.head.appendChild(link);

      // Wait for font to load
      await new Promise((resolve) => {
        link.onload = resolve;
        setTimeout(resolve, 2000); // Fallback timeout
      });

      setLoadedFonts(prev => new Set([...prev, fontFamily]));
      
      // Update font as loaded
      setFonts(prev => prev.map(font => 
        font.family === fontFamily ? { ...font, loaded: true } : font
      ));

    } catch (error) {
      console.error(`Failed to load font: ${fontFamily}`, error);
    }
  }, [loadedFonts]);

  // Filter fonts based on search and category
  useEffect(() => {
    let filtered = fonts;

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(font =>
        font.family.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(font => font.category === selectedCategory);
    }

    // Filter by collection
    if (selectedCollection) {
      const collection = musicFontCollections.find(c => c.id === selectedCollection);
      if (collection) {
        filtered = filtered.filter(font => collection.fonts.includes(font.family));
      }
    }

    // Sort by popularity
    filtered.sort((a, b) => b.popularity - a.popularity);

    setFilteredFonts(filtered);
  }, [fonts, searchQuery, selectedCategory, selectedCollection]);

  // Handle font selection
  const handleFontSelect = (font: GoogleFont) => {
    loadGoogleFont(font.family);
    onFontSelect?.(font.family, font.category);
    
    actions.addNotification({
      type: 'success',
      title: 'Font Selected',
      message: `${font.family} has been applied to your design.`,
    });
  };

  // Toggle favorite font
  const toggleFavorite = (fontFamily: string) => {
    setFavoriteFonts(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(fontFamily)) {
        newFavorites.delete(fontFamily);
      } else {
        newFavorites.add(fontFamily);
      }
      return newFavorites;
    });
  };

  // Load more fonts from Google Fonts API
  const loadMoreFonts = async () => {
    setIsLoading(true);
    
    try {
      // In a real implementation, you would fetch from Google Fonts API
      // For demo, we'll simulate loading additional fonts
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      actions.addNotification({
        type: 'info',
        title: 'More Fonts',
        message: 'Google Fonts API integration would load additional fonts here.',
      });
      
    } catch (error) {
      actions.addNotification({
        type: 'error',
        title: 'Loading Failed',
        message: 'Failed to load additional fonts. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`h-full flex flex-col bg-gray-950 ${className}`} data-testid="font-selector">
      {/* Header */}
      <div className="flex-shrink-0 p-6 border-b border-gray-800">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-white flex items-center">
            <Type className="w-6 h-6 mr-3 text-orange-400" />
            Font Selector
          </h2>
          <Badge variant="outline" className="text-gray-400">
            {filteredFonts.length} fonts
          </Badge>
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search fonts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-gray-900 border-gray-700 text-white"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 bg-gray-900 border border-gray-700 rounded-md text-white text-sm"
            >
              {fontCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name} ({category.count})
                </option>
              ))}
            </select>

            <Button
              onClick={() => setSelectedCollection(null)}
              variant={selectedCollection === null ? 'default' : 'ghost'}
              size="sm"
            >
              All
            </Button>
          </div>

          <div className="flex rounded-md overflow-hidden border border-gray-700">
            <Button
              onClick={() => setViewMode('grid')}
              variant={viewMode === 'grid' ? 'default' : 'ghost'}
              size="sm"
              className="rounded-none"
            >
              <Grid className="w-4 h-4" />
            </Button>
            <Button
              onClick={() => setViewMode('list')}
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              size="sm"
              className="rounded-none"
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Music Font Collections */}
      <div className="flex-shrink-0 p-6 border-b border-gray-800">
        <h3 className="text-sm font-medium text-white mb-3">Music Collections</h3>
        <div className="flex flex-wrap gap-2">
          {musicFontCollections.map((collection) => (
            <Button
              key={collection.id}
              onClick={() => setSelectedCollection(
                selectedCollection === collection.id ? null : collection.id
              )}
              variant={selectedCollection === collection.id ? 'default' : 'ghost'}
              size="sm"
              className="text-xs"
            >
              <Zap className="w-3 h-3 mr-2" />
              {collection.name}
            </Button>
          ))}
        </div>
      </div>

      {/* Preview Controls */}
      <div className="flex-shrink-0 p-6 border-b border-gray-800">
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-white mb-2 block">Preview Text</label>
            <Input
              value={previewText}
              onChange={(e) => setPreviewText(e.target.value)}
              className="bg-gray-900 border-gray-700 text-white"
              placeholder="Enter text to preview..."
            />
          </div>
          
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-medium text-white">Font Size</label>
              <span className="text-xs text-gray-400">{previewSize}px</span>
            </div>
            <Slider
              value={[previewSize]}
              onValueChange={([value]) => setPreviewSize(value)}
              min={12}
              max={48}
              step={2}
              className="w-full"
            />
          </div>
        </div>
      </div>

      {/* Font List */}
      <div className="flex-1 overflow-auto p-6">
        {filteredFonts.length === 0 ? (
          <div className="text-center py-12">
            <Type className="w-16 h-16 mx-auto mb-4 text-gray-600" />
            <h3 className="text-lg font-medium text-gray-400 mb-2">No fonts found</h3>
            <p className="text-gray-500">Try adjusting your search or filters</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 gap-4">
            {filteredFonts.map((font) => (
              <FontCard
                key={font.family}
                font={font}
                previewText={previewText}
                previewSize={previewSize}
                isSelected={selectedFont === font.family}
                isFavorite={favoriteFonts.has(font.family)}
                onSelect={() => handleFontSelect(font)}
                onToggleFavorite={() => toggleFavorite(font.family)}
                onLoadFont={() => loadGoogleFont(font.family)}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredFonts.map((font) => (
              <FontListItem
                key={font.family}
                font={font}
                previewText={previewText}
                previewSize={previewSize}
                isSelected={selectedFont === font.family}
                isFavorite={favoriteFonts.has(font.family)}
                onSelect={() => handleFontSelect(font)}
                onToggleFavorite={() => toggleFavorite(font.family)}
                onLoadFont={() => loadGoogleFont(font.family)}
              />
            ))}
          </div>
        )}

        {/* Load More */}
        <div className="text-center mt-8">
          <Button
            onClick={loadMoreFonts}
            disabled={isLoading}
            variant="outline"
            className="border-orange-500 text-orange-400 hover:bg-orange-500/10"
          >
            {isLoading ? (
              <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Plus className="w-4 h-4 mr-2" />
            )}
            Load More Fonts
          </Button>
        </div>
      </div>
    </div>
  );
}

// Font Card Component for grid view
function FontCard({
  font,
  previewText,
  previewSize,
  isSelected,
  isFavorite,
  onSelect,
  onToggleFavorite,
  onLoadFont
}: {
  font: GoogleFont;
  previewText: string;
  previewSize: number;
  isSelected: boolean;
  isFavorite: boolean;
  onSelect: () => void;
  onToggleFavorite: () => void;
  onLoadFont: () => void;
}) {
  return (
    <motion.div
      className={`p-4 bg-gray-900 rounded-lg border transition-all cursor-pointer ${
        isSelected ? 'border-orange-500 ring-2 ring-orange-500/20' : 'border-gray-800 hover:border-gray-700'
      }`}
      onClick={onSelect}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.2 }}
      data-testid={`font-card-${font.family}`}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="text-white font-medium">{font.family}</h3>
          <div className="flex items-center space-x-2 mt-1">
            <Badge variant="outline" className="text-xs px-1 py-0 text-gray-400 border-gray-600">
              {font.category}
            </Badge>
            <span className="text-xs text-gray-500">{font.variants.length} variants</span>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite();
            }}
            variant="ghost"
            size="sm"
            className={`h-8 w-8 p-0 ${isFavorite ? 'text-orange-400' : 'text-gray-500'}`}
          >
            <Star className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
          </Button>
          
          <Button
            onClick={(e) => {
              e.stopPropagation();
              onLoadFont();
            }}
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 text-gray-500 hover:text-white"
          >
            {font.loaded ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {/* Font Preview */}
      <div 
        className="text-white bg-gray-800 p-3 rounded border-l-4 border-orange-500/50"
        style={{
          fontFamily: font.loaded ? font.family : 'inherit',
          fontSize: `${previewSize}px`,
          lineHeight: 1.4,
        }}
      >
        {previewText}
      </div>

      {/* Popularity Indicator */}
      <div className="flex items-center justify-between mt-3">
        <div className="flex items-center space-x-2">
          <div className="w-16 bg-gray-700 rounded-full h-1">
            <div 
              className="bg-orange-400 h-1 rounded-full" 
              style={{ width: `${font.popularity}%` }}
            />
          </div>
          <span className="text-xs text-gray-500">{font.popularity}% popular</span>
        </div>
        
        {isSelected && <Check className="w-4 h-4 text-orange-400" />}
      </div>
    </motion.div>
  );
}

// Font List Item Component for list view
function FontListItem({
  font,
  previewText,
  previewSize,
  isSelected,
  isFavorite,
  onSelect,
  onToggleFavorite,
  onLoadFont
}: {
  font: GoogleFont;
  previewText: string;
  previewSize: number;
  isSelected: boolean;
  isFavorite: boolean;
  onSelect: () => void;
  onToggleFavorite: () => void;
  onLoadFont: () => void;
}) {
  return (
    <motion.div
      className={`flex items-center p-3 bg-gray-900 rounded-lg border cursor-pointer transition-all ${
        isSelected ? 'border-orange-500 ring-2 ring-orange-500/20' : 'border-gray-800 hover:border-gray-700'
      }`}
      onClick={onSelect}
      whileHover={{ scale: 1.01 }}
      transition={{ duration: 0.2 }}
      data-testid={`font-list-${font.family}`}
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div>
              <h3 className="text-white font-medium">{font.family}</h3>
              <div className="flex items-center space-x-2 mt-1">
                <Badge variant="outline" className="text-xs px-1 py-0 text-gray-400 border-gray-600">
                  {font.category}
                </Badge>
                <span className="text-xs text-gray-500">{font.variants.length} variants</span>
              </div>
            </div>
            
            <div 
              className="text-white min-w-0 flex-1"
              style={{
                fontFamily: font.loaded ? font.family : 'inherit',
                fontSize: `${Math.min(previewSize, 18)}px`,
              }}
            >
              <span className="truncate block">{previewText}</span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <div className="w-12 bg-gray-700 rounded-full h-1">
              <div 
                className="bg-orange-400 h-1 rounded-full" 
                style={{ width: `${font.popularity}%` }}
              />
            </div>
            
            <Button
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite();
              }}
              variant="ghost"
              size="sm"
              className={`h-8 w-8 p-0 ${isFavorite ? 'text-orange-400' : 'text-gray-500'}`}
            >
              <Star className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
            </Button>
            
            <Button
              onClick={(e) => {
                e.stopPropagation();
                onLoadFont();
              }}
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 text-gray-500 hover:text-white"
            >
              {font.loaded ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
            </Button>

            {isSelected && <Check className="w-4 h-4 text-orange-400" />}
          </div>
        </div>
      </div>
    </motion.div>
  );
}