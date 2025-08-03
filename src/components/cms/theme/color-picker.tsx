/**
 * Advanced Color Picker - Professional Color System with Presets
 * Complete color management with palettes, gradients, and accessibility
 */

"use client";

import React, { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Palette, Copy, Check, Grid, List, Accessibility } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useCMS } from "@/contexts/cms-provider";

// Color palette presets optimized for music industry
const musicColorPalettes = [
  {
    id: "neon-voltage",
    name: "Neon Voltage",
    description: "Electric blues and oranges for electronic music",
    category: "electronic",
    colors: ["#FF6B35", "#F7931E", "#FFD23F", "#06FFA5", "#118AB2", "#073B4C"],
    gradient: "linear-gradient(135deg, #FF6B35 0%, #118AB2 100%)",
    textColors: { light: "#FFFFFF", dark: "#073B4C" },
  },
  {
    id: "rock-rebellion",
    name: "Rock Rebellion",
    description: "Bold reds and blacks for rock bands",
    category: "rock",
    colors: ["#DC2626", "#991B1B", "#7F1D1D", "#1F2937", "#111827", "#FFFFFF"],
    gradient: "linear-gradient(135deg, #DC2626 0%, #111827 100%)",
    textColors: { light: "#FFFFFF", dark: "#111827" },
  },
  {
    id: "indie-dreams",
    name: "Indie Dreams",
    description: "Soft pastels and earth tones for indie artists",
    category: "indie",
    colors: ["#F59E0B", "#D97706", "#92400E", "#065F46", "#047857", "#10B981"],
    gradient: "linear-gradient(135deg, #F59E0B 0%, #10B981 100%)",
    textColors: { light: "#FFFFFF", dark: "#065F46" },
  },
  {
    id: "classical-elegance",
    name: "Classical Elegance",
    description: "Sophisticated golds and deep blues",
    category: "classical",
    colors: ["#FBBF24", "#F59E0B", "#D97706", "#1E40AF", "#1D4ED8", "#2563EB"],
    gradient: "linear-gradient(135deg, #FBBF24 0%, #1E40AF 100%)",
    textColors: { light: "#FFFFFF", dark: "#1E40AF" },
  },
  {
    id: "jazz-noir",
    name: "Jazz Noir",
    description: "Moody purples and gold accents",
    category: "jazz",
    colors: ["#7C2D12", "#A21CAF", "#6B21A8", "#581C87", "#FCD34D", "#F59E0B"],
    gradient: "linear-gradient(135deg, #A21CAF 0%, #FCD34D 100%)",
    textColors: { light: "#FFFFFF", dark: "#581C87" },
  },
  {
    id: "hip-hop-gold",
    name: "Hip Hop Gold",
    description: "Bold golds and deep blacks",
    category: "hiphop",
    colors: ["#FBBF24", "#F59E0B", "#D97706", "#000000", "#1F2937", "#374151"],
    gradient: "linear-gradient(135deg, #FBBF24 0%, #000000 100%)",
    textColors: { light: "#FFFFFF", dark: "#000000" },
  },
];

// Color harmony rules
const colorHarmonies = [
  {
    id: "complementary",
    name: "Complementary",
    description: "Colors opposite on the color wheel",
  },
  {
    id: "analogous",
    name: "Analogous",
    description: "Colors next to each other on the color wheel",
  },
  {
    id: "triadic",
    name: "Triadic",
    description: "Three colors evenly spaced on the color wheel",
  },
  {
    id: "split-complementary",
    name: "Split Complementary",
    description: "Base color plus two adjacent to its complement",
  },
  {
    id: "tetradic",
    name: "Tetradic",
    description: "Four colors arranged in two complementary pairs",
  },
  {
    id: "monochromatic",
    name: "Monochromatic",
    description: "Different shades of a single color",
  },
];

interface ColorPickerProps {
  onColorSelect?: (
    color: string,
    type: "primary" | "secondary" | "accent",
  ) => void;
  className?: string;
}

interface ColorPalette {
  id: string;
  name: string;
  description: string;
  category: string;
  colors: string[];
  gradient: string;
  textColors: { light: string; dark: string };
}

export function ColorPicker({
  onColorSelect,
  className = "",
}: ColorPickerProps) {
  const { actions } = useCMS();

  const [palettes] = useState<ColorPalette[]>(musicColorPalettes);
  const [selectedPalette, setSelectedPalette] = useState<ColorPalette | null>(
    null,
  );
  const [customColor, setCustomColor] = useState("#FF6B35");
  const [colorFormat, setColorFormat] = useState<"hex" | "rgb" | "hsl">("hex");
  const [showAccessibility, setShowAccessibility] = useState(false);
  const [copiedColor, setCopiedColor] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("presets");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Color manipulation functions
  const hexToRgb = useCallback((hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16),
        }
      : null;
  }, []);

  const rgbToHsl = useCallback((r: number, g: number, b: number) => {
    r /= 255;
    g /= 255;
    b /= 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h, s;
    const l = (max + min) / 2;

    if (max === min) {
      h = s = 0;
    } else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

      switch (max) {
        case r:
          h = (g - b) / d + (g < b ? 6 : 0);
          break;
        case g:
          h = (b - r) / d + 2;
          break;
        case b:
          h = (r - g) / d + 4;
          break;
        default:
          h = 0;
      }
      h /= 6;
    }

    return {
      h: Math.round(h * 360),
      s: Math.round(s * 100),
      l: Math.round(l * 100),
    };
  }, []);

  const formatColor = useCallback(
    (hex: string) => {
      switch (colorFormat) {
        case "rgb":
          const rgb = hexToRgb(hex);
          return rgb ? `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` : hex;
        case "hsl":
          const rgbColor = hexToRgb(hex);
          if (rgbColor) {
            const hsl = rgbToHsl(rgbColor.r, rgbColor.g, rgbColor.b);
            return `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
          }
          return hex;
        default:
          return hex;
      }
    },
    [colorFormat, hexToRgb, rgbToHsl],
  );

  // Calculate color contrast ratio
  const getContrastRatio = useCallback(
    (color1: string, color2: string) => {
      const getLuminance = (hex: string) => {
        const rgb = hexToRgb(hex);
        if (!rgb) return 0;

        const [r, g, b] = [rgb.r, rgb.g, rgb.b].map((c) => {
          const normalized = c / 255;
          return normalized <= 0.03928
            ? normalized / 12.92
            : Math.pow((normalized + 0.055) / 1.055, 2.4);
        });

        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };

      const lum1 = getLuminance(color1);
      const lum2 = getLuminance(color2);
      const brightest = Math.max(lum1, lum2);
      const darkest = Math.min(lum1, lum2);

      return (brightest + 0.05) / (darkest + 0.05);
    },
    [hexToRgb],
  );

  // Copy color to clipboard
  const copyColor = useCallback(
    async (color: string) => {
      try {
        await navigator.clipboard.writeText(formatColor(color));
        setCopiedColor(color);
        setTimeout(() => setCopiedColor(null), 2000);

        actions.addNotification({
          type: "success",
          title: "Color Copied",
          message: `${formatColor(color)} copied to clipboard.`,
        });
      } catch {
        actions.addNotification({
          type: "error",
          title: "Copy Failed",
          message: "Failed to copy color to clipboard.",
        });
      }
    },
    [formatColor, actions],
  );

  // Handle palette selection
  const handlePaletteSelect = (palette: ColorPalette) => {
    setSelectedPalette(palette);

    // Auto-assign colors to primary, secondary, accent
    if (onColorSelect) {
      onColorSelect(palette.colors[0], "primary");
      onColorSelect(palette.colors[2], "secondary");
      onColorSelect(palette.colors[4], "accent");
    }

    actions.addNotification({
      type: "success",
      title: "Palette Applied",
      message: `${palette.name} palette has been applied to your design.`,
    });
  };

  // Generate color harmonies
  const generateHarmony = useCallback(
    (baseColor: string, harmonyType: string) => {
      // This would implement actual color harmony algorithms
      // For demo purposes, we'll return some sample colors
      const baseRgb = hexToRgb(baseColor);
      if (!baseRgb) return [baseColor];

      const baseHsl = rgbToHsl(baseRgb.r, baseRgb.g, baseRgb.b);

      switch (harmonyType) {
        case "complementary":
          return [
            baseColor,
            `hsl(${(baseHsl.h + 180) % 360}, ${baseHsl.s}%, ${baseHsl.l}%)`,
          ];
        case "analogous":
          return [
            baseColor,
            `hsl(${(baseHsl.h + 30) % 360}, ${baseHsl.s}%, ${baseHsl.l}%)`,
            `hsl(${(baseHsl.h - 30 + 360) % 360}, ${baseHsl.s}%, ${baseHsl.l}%)`,
          ];
        case "triadic":
          return [
            baseColor,
            `hsl(${(baseHsl.h + 120) % 360}, ${baseHsl.s}%, ${baseHsl.l}%)`,
            `hsl(${(baseHsl.h + 240) % 360}, ${baseHsl.s}%, ${baseHsl.l}%)`,
          ];
        default:
          return [baseColor];
      }
    },
    [hexToRgb, rgbToHsl],
  );

  return (
    <div
      className={`h-full flex flex-col bg-gray-950 ${className}`}
      data-testid="color-picker"
    >
      {/* Header */}
      <div className="flex-shrink-0 p-6 border-b border-gray-800">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-white flex items-center">
            <Palette className="w-6 h-6 mr-3 text-orange-400" />
            Color Studio
          </h2>
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="text-gray-400">
              {palettes.length} palettes
            </Badge>
            <Button
              onClick={() => setShowAccessibility(!showAccessibility)}
              variant={showAccessibility ? "default" : "ghost"}
              size="sm"
            >
              <Accessibility className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Format Selection */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-400">Format:</span>
            <select
              value={colorFormat}
              onChange={(e) =>
                setColorFormat(e.target.value as "hex" | "rgb" | "hsl")
              }
              className="px-3 py-1 bg-gray-900 border border-gray-700 rounded-md text-white text-sm"
            >
              <option value="hex">HEX</option>
              <option value="rgb">RGB</option>
              <option value="hsl">HSL</option>
            </select>
          </div>

          <div className="flex rounded-md overflow-hidden border border-gray-700">
            <Button
              onClick={() => setViewMode("grid")}
              variant={viewMode === "grid" ? "default" : "ghost"}
              size="sm"
              className="rounded-none"
            >
              <Grid className="w-4 h-4" />
            </Button>
            <Button
              onClick={() => setViewMode("list")}
              variant={viewMode === "list" ? "default" : "ghost"}
              size="sm"
              className="rounded-none"
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Color Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="flex-1 flex flex-col"
      >
        <TabsList className="grid w-full grid-cols-4 bg-gray-800 m-6 mb-0">
          <TabsTrigger value="presets">Presets</TabsTrigger>
          <TabsTrigger value="custom">Custom</TabsTrigger>
          <TabsTrigger value="harmony">Harmony</TabsTrigger>
          <TabsTrigger value="gradients">Gradients</TabsTrigger>
        </TabsList>

        {/* Presets Tab */}
        <TabsContent value="presets" className="flex-1 overflow-auto p-6">
          {viewMode === "grid" ? (
            <div className="grid grid-cols-1 gap-6">
              {palettes.map((palette) => (
                <PaletteCard
                  key={palette.id}
                  palette={palette}
                  isSelected={selectedPalette?.id === palette.id}
                  onSelect={() => handlePaletteSelect(palette)}
                  onCopyColor={copyColor}
                  copiedColor={copiedColor}
                  showAccessibility={showAccessibility}
                  getContrastRatio={getContrastRatio}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {palettes.map((palette) => (
                <PaletteListItem
                  key={palette.id}
                  palette={palette}
                  isSelected={selectedPalette?.id === palette.id}
                  onSelect={() => handlePaletteSelect(palette)}
                  onCopyColor={copyColor}
                  copiedColor={copiedColor}
                  formatColor={formatColor}
                />
              ))}
            </div>
          )}
        </TabsContent>

        {/* Custom Tab */}
        <TabsContent value="custom" className="flex-1 overflow-auto p-6">
          <div className="space-y-6">
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader>
                <CardTitle className="text-white">Custom Color</CardTitle>
                <CardDescription className="text-gray-400">
                  Create your own color with precision controls
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-4">
                  <div
                    className="w-16 h-16 rounded-lg border-2 border-gray-700 cursor-pointer"
                    style={{ backgroundColor: customColor }}
                    onClick={() => {
                      // In a real implementation, this would open a color picker
                      actions.addNotification({
                        type: "info",
                        title: "Color Picker",
                        message:
                          "Advanced color picker interface would open here.",
                      });
                    }}
                  />
                  <div className="flex-1 space-y-2">
                    <Input
                      value={customColor}
                      onChange={(e) => setCustomColor(e.target.value)}
                      className="bg-gray-800 border-gray-700 text-white"
                      placeholder="#FF6B35"
                    />
                    <div className="text-sm text-gray-400">
                      {formatColor(customColor)}
                    </div>
                  </div>
                  <Button
                    onClick={() => copyColor(customColor)}
                    variant="ghost"
                    size="sm"
                  >
                    {copiedColor === customColor ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                </div>

                {/* HSL Sliders */}
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-white mb-2 block">
                      Hue
                    </label>
                    <Slider
                      value={[0]}
                      onValueChange={() => {
                        // Update hue
                      }}
                      min={0}
                      max={360}
                      step={1}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-white mb-2 block">
                      Saturation
                    </label>
                    <Slider
                      value={[100]}
                      onValueChange={() => {
                        // Update saturation
                      }}
                      min={0}
                      max={100}
                      step={1}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-white mb-2 block">
                      Lightness
                    </label>
                    <Slider
                      value={[50]}
                      onValueChange={() => {
                        // Update lightness
                      }}
                      min={0}
                      max={100}
                      step={1}
                      className="w-full"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Harmony Tab */}
        <TabsContent value="harmony" className="flex-1 overflow-auto p-6">
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              {colorHarmonies.map((harmony) => (
                <Card
                  key={harmony.id}
                  className="bg-gray-900 border-gray-800 cursor-pointer hover:border-gray-700"
                >
                  <CardContent className="p-4">
                    <h3 className="text-white font-medium mb-2">
                      {harmony.name}
                    </h3>
                    <p className="text-gray-400 text-sm mb-3">
                      {harmony.description}
                    </p>
                    <div className="flex space-x-2">
                      {generateHarmony(customColor, harmony.id).map(
                        (color, index) => (
                          <div
                            key={index}
                            className="w-8 h-8 rounded border border-gray-600"
                            style={{ backgroundColor: color }}
                            onClick={() => copyColor(color)}
                          />
                        ),
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* Gradients Tab */}
        <TabsContent value="gradients" className="flex-1 overflow-auto p-6">
          <div className="grid grid-cols-1 gap-4">
            {palettes.map((palette) => (
              <Card
                key={`gradient-${palette.id}`}
                className="bg-gray-900 border-gray-800"
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-white font-medium">
                      {palette.name} Gradient
                    </h3>
                    <Button
                      onClick={() => copyColor(palette.gradient)}
                      variant="ghost"
                      size="sm"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                  <div
                    className="w-full h-16 rounded-lg border border-gray-700"
                    style={{ background: palette.gradient }}
                  />
                  <div className="text-xs text-gray-400 mt-2 font-mono">
                    {palette.gradient}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Palette Card Component
function PaletteCard({
  palette,
  isSelected,
  onSelect,
  onCopyColor,
  copiedColor,
  showAccessibility,
  getContrastRatio,
}: {
  palette: ColorPalette;
  isSelected: boolean;
  onSelect: () => void;
  onCopyColor: (color: string) => void;
  copiedColor: string | null;
  showAccessibility: boolean;
  getContrastRatio: (color1: string, color2: string) => number;
}) {
  return (
    <motion.div
      className={`p-6 bg-gray-900 rounded-lg border cursor-pointer transition-all ${
        isSelected
          ? "border-orange-500 ring-2 ring-orange-500/20"
          : "border-gray-800 hover:border-gray-700"
      }`}
      onClick={onSelect}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.2 }}
      data-testid={`palette-${palette.id}`}
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-white font-semibold text-lg">{palette.name}</h3>
          <p className="text-gray-400 text-sm mt-1">{palette.description}</p>
          <Badge
            variant="outline"
            className="text-xs px-2 py-1 mt-2 text-gray-400 border-gray-600"
          >
            {palette.category}
          </Badge>
        </div>
        {isSelected && <Check className="w-5 h-5 text-orange-400" />}
      </div>

      {/* Color Swatches */}
      <div className="grid grid-cols-6 gap-2 mb-4">
        {palette.colors.map((color, index) => (
          <motion.div
            key={index}
            className="aspect-square rounded-lg border-2 border-gray-700 cursor-pointer relative group"
            style={{ backgroundColor: color }}
            onClick={(e) => {
              e.stopPropagation();
              onCopyColor(color);
            }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
              <Copy className="w-3 h-3 text-white" />
            </div>
            {copiedColor === color && (
              <div className="absolute inset-0 bg-green-500/50 rounded-lg flex items-center justify-center">
                <Check className="w-3 h-3 text-white" />
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Gradient Preview */}
      <div
        className="w-full h-8 rounded-lg border border-gray-700 mb-4"
        style={{ background: palette.gradient }}
      />

      {/* Accessibility Info */}
      {showAccessibility && (
        <div className="space-y-2">
          <div className="text-xs text-gray-400">Accessibility</div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-gray-800 p-2 rounded">
              <div className="text-gray-300">AA Normal</div>
              <div className="text-green-400">
                {getContrastRatio(
                  palette.colors[0],
                  palette.textColors.light,
                ) >= 4.5
                  ? "✓"
                  : "✗"}
              </div>
            </div>
            <div className="bg-gray-800 p-2 rounded">
              <div className="text-gray-300">AAA Normal</div>
              <div className="text-green-400">
                {getContrastRatio(
                  palette.colors[0],
                  palette.textColors.light,
                ) >= 7
                  ? "✓"
                  : "✗"}
              </div>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}

// Palette List Item Component
function PaletteListItem({
  palette,
  isSelected,
  onSelect,
  onCopyColor,
}: {
  palette: ColorPalette;
  isSelected: boolean;
  onSelect: () => void;
  onCopyColor: (color: string) => void;
  copiedColor: string | null;
  formatColor: (color: string) => string;
}) {
  return (
    <motion.div
      className={`flex items-center p-4 bg-gray-900 rounded-lg border cursor-pointer transition-all ${
        isSelected
          ? "border-orange-500 ring-2 ring-orange-500/20"
          : "border-gray-800 hover:border-gray-700"
      }`}
      onClick={onSelect}
      whileHover={{ scale: 1.01 }}
      transition={{ duration: 0.2 }}
      data-testid={`palette-list-${palette.id}`}
    >
      <div className="flex items-center space-x-4 flex-1">
        <div className="flex space-x-1">
          {palette.colors.map((color, index) => (
            <div
              key={index}
              className="w-8 h-8 rounded border border-gray-600 cursor-pointer"
              style={{ backgroundColor: color }}
              onClick={(e) => {
                e.stopPropagation();
                onCopyColor(color);
              }}
            />
          ))}
        </div>

        <div className="flex-1">
          <h3 className="text-white font-medium">{palette.name}</h3>
          <p className="text-gray-400 text-sm">{palette.description}</p>
        </div>

        <Badge
          variant="outline"
          className="text-xs text-gray-400 border-gray-600"
        >
          {palette.category}
        </Badge>

        {isSelected && <Check className="w-5 h-5 text-orange-400" />}
      </div>
    </motion.div>
  );
}
