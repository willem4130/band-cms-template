import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { HeroVariantProps } from '@/lib/variants/hero-variants';
import type { ButtonVariantProps } from '@/lib/variants/button-variants';
import type { ColorVariantProps } from '@/lib/variants/color-variants';
import type { TypographyVariantProps } from '@/lib/variants/typography-variants';
import type { AnimationVariantProps } from '@/lib/variants/animation-variants';

/**
 * Customization Store
 * 
 * Zustand store for managing component-level customization state.
 * Provides granular control over each component's variant properties
 * with persistence and live preview capabilities.
 */

// Component-specific customization interfaces
export interface HeroCustomization extends HeroVariantProps {
  id: string;
  name: string;
  backgroundImage?: string;
  backgroundVideo?: string;
}

export interface ButtonCustomization extends ButtonVariantProps {
  id: string;
  name: string;
  text?: string;
}

export interface TypographyCustomization extends TypographyVariantProps {
  id: string;
  name: string;
  content?: string;
}

export interface ColorCustomization extends ColorVariantProps {
  id: string;
  name: string;
}

export interface AnimationCustomization extends AnimationVariantProps {
  id: string;
  name: string;
}

// Main customization state interface
export interface CustomizationState {
  // Current active genre (base theme)
  activeGenre: 'rock' | 'electronic' | 'jazz' | 'classical' | 'pop' | 'neutral';
  
  // Component customizations
  hero: HeroCustomization;
  buttons: Record<string, ButtonCustomization>;
  typography: Record<string, TypographyCustomization>;
  colors: ColorCustomization;
  animations: Record<string, AnimationCustomization>;
  
  // Preview state
  isPreviewMode: boolean;
  isLivePreview: boolean;
  
  // Preset management
  activePreset?: string;
  customPresets: Record<string, CustomizationPreset>;
  
  // UI state
  isCustomizationPanelOpen: boolean;
  activeTab: 'hero' | 'buttons' | 'typography' | 'colors' | 'animations' | 'presets';
  activeComponent?: string;
}

// Preset interface for saving/loading configurations
export interface CustomizationPreset {
  id: string;
  name: string;
  description: string;
  genre: CustomizationState['activeGenre'];
  hero: HeroCustomization;
  buttons: Record<string, ButtonCustomization>;
  typography: Record<string, TypographyCustomization>;
  colors: ColorCustomization;
  animations: Record<string, AnimationCustomization>;
  createdAt: Date;
  updatedAt: Date;
}

// Store actions interface
export interface CustomizationActions {
  // Genre management
  setActiveGenre: (genre: CustomizationState['activeGenre']) => void;
  
  // Component updates
  updateHero: (updates: Partial<HeroCustomization>) => void;
  updateButton: (buttonId: string, updates: Partial<ButtonCustomization>) => void;
  updateTypography: (elementId: string, updates: Partial<TypographyCustomization>) => void;
  updateColors: (updates: Partial<ColorCustomization>) => void;
  updateAnimation: (animationId: string, updates: Partial<AnimationCustomization>) => void;
  
  // Bulk updates
  updateMultipleButtons: (updates: Record<string, Partial<ButtonCustomization>>) => void;
  updateMultipleTypography: (updates: Record<string, Partial<TypographyCustomization>>) => void;
  
  // Preview controls
  togglePreviewMode: () => void;
  toggleLivePreview: () => void;
  setPreviewMode: (enabled: boolean) => void;
  
  // Preset management
  savePreset: (name: string, description: string) => void;
  loadPreset: (presetId: string) => void;
  deletePreset: (presetId: string) => void;
  duplicatePreset: (presetId: string, newName: string) => void;
  
  // UI state management
  toggleCustomizationPanel: () => void;
  setActiveTab: (tab: CustomizationState['activeTab']) => void;
  setActiveComponent: (componentId?: string) => void;
  
  // Reset and utility functions
  resetToDefaults: () => void;
  resetComponent: (component: keyof Pick<CustomizationState, 'hero' | 'buttons' | 'typography' | 'colors' | 'animations'>) => void;
  exportConfiguration: () => string;
  importConfiguration: (config: string) => void;
}

// Default state values
const defaultHero: HeroCustomization = {
  id: 'main-hero',
  name: 'Main Hero',
  genre: 'neutral',
  layout: 'center',
  intensity: 'medium',
  colorVariation: 'primary',
  backgroundType: 'image',
  contentDensity: 'balanced'
};

const defaultColors: ColorCustomization = {
  id: 'main-colors',
  name: 'Main Colors',
  genre: 'neutral',
  palette: 'primary',
  accent: 'default',
  background: 'default'
};

const defaultButtons: Record<string, ButtonCustomization> = {
  primary: {
    id: 'primary-button',
    name: 'Primary Button',
    genre: 'neutral',
    style: 'solid',
    size: 'default',
    shape: 'default',
    effects: 'none',
    intensity: 'medium',
    text: 'Get Started'
  },
  secondary: {
    id: 'secondary-button', 
    name: 'Secondary Button',
    genre: 'neutral',
    style: 'outline',
    size: 'default',
    shape: 'default',
    effects: 'none',
    intensity: 'medium',
    text: 'Learn More'
  }
};

const defaultTypography: Record<string, TypographyCustomization> = {
  heading: {
    id: 'main-heading',
    name: 'Main Heading',
    genre: 'neutral',
    element: 'h1',
    weight: 'bold',
    spacing: 'normal',
    leading: 'tight',
    effect: 'none',
    color: 'inherit',
    responsive: 'default'
  },
  subheading: {
    id: 'sub-heading',
    name: 'Sub Heading',
    genre: 'neutral',
    element: 'h3',
    weight: 'semibold',
    spacing: 'normal',
    leading: 'snug',
    effect: 'none',
    color: 'inherit',
    responsive: 'default'
  },
  body: {
    id: 'body-text',
    name: 'Body Text',
    genre: 'neutral',
    element: 'body',
    weight: 'normal',
    spacing: 'normal',
    leading: 'relaxed',
    effect: 'none',
    color: 'inherit',
    responsive: 'default'
  }
};

const defaultAnimations: Record<string, AnimationCustomization> = {
  entrance: {
    id: 'entrance-animation',
    name: 'Entrance Animation',
    genre: 'neutral',
    type: 'fadeIn',
    intensity: 'medium',
    trigger: 'scroll',
    performance: 'gsap',
    stagger: 'medium'
  },
  hover: {
    id: 'hover-animation',
    name: 'Hover Animation', 
    genre: 'neutral',
    type: 'lift',
    intensity: 'subtle',
    trigger: 'hover',
    performance: 'css',
    stagger: 'none'
  }
};

// Create the store
export const useCustomizationStore = create<CustomizationState & CustomizationActions>()(
  persist(
    (set, get) => ({
      // Initial state
      activeGenre: 'neutral',
      hero: defaultHero,
      buttons: defaultButtons,
      typography: defaultTypography,
      colors: defaultColors,
      animations: defaultAnimations,
      isPreviewMode: false,
      isLivePreview: true,
      customPresets: {},
      isCustomizationPanelOpen: false,
      activeTab: 'hero',
      
      // Actions
      setActiveGenre: (genre) => {
        set((state) => {
          // Update all components to use the new genre
          const updatedHero = { ...state.hero, genre };
          const updatedButtons = Object.fromEntries(
            Object.entries(state.buttons).map(([id, button]) => [id, { ...button, genre }])
          );
          const updatedTypography = Object.fromEntries(
            Object.entries(state.typography).map(([id, typo]) => [id, { ...typo, genre }])
          );
          const updatedColors = { ...state.colors, genre };
          const updatedAnimations = Object.fromEntries(
            Object.entries(state.animations).map(([id, anim]) => [id, { ...anim, genre }])
          );
          
          return {
            activeGenre: genre,
            hero: updatedHero,
            buttons: updatedButtons,
            typography: updatedTypography,
            colors: updatedColors,
            animations: updatedAnimations
          };
        });
      },
      
      updateHero: (updates) => {
        set((state) => ({
          hero: { ...state.hero, ...updates }
        }));
      },
      
      updateButton: (buttonId, updates) => {
        set((state) => ({
          buttons: {
            ...state.buttons,
            [buttonId]: { ...state.buttons[buttonId], ...updates }
          }
        }));
      },
      
      updateTypography: (elementId, updates) => {
        set((state) => ({
          typography: {
            ...state.typography,
            [elementId]: { ...state.typography[elementId], ...updates }
          }
        }));
      },
      
      updateColors: (updates) => {
        set((state) => ({
          colors: { ...state.colors, ...updates }
        }));
      },
      
      updateAnimation: (animationId, updates) => {
        set((state) => ({
          animations: {
            ...state.animations,
            [animationId]: { ...state.animations[animationId], ...updates }
          }
        }));
      },
      
      updateMultipleButtons: (updates) => {
        set((state) => {
          const updatedButtons = { ...state.buttons };
          Object.entries(updates).forEach(([id, update]) => {
            if (updatedButtons[id]) {
              updatedButtons[id] = { ...updatedButtons[id], ...update };
            }
          });
          return { buttons: updatedButtons };
        });
      },
      
      updateMultipleTypography: (updates) => {
        set((state) => {
          const updatedTypography = { ...state.typography };
          Object.entries(updates).forEach(([id, update]) => {
            if (updatedTypography[id]) {
              updatedTypography[id] = { ...updatedTypography[id], ...update };
            }
          });
          return { typography: updatedTypography };
        });
      },
      
      togglePreviewMode: () => {
        set((state) => ({ isPreviewMode: !state.isPreviewMode }));
      },
      
      toggleLivePreview: () => {
        set((state) => ({ isLivePreview: !state.isLivePreview }));
      },
      
      setPreviewMode: (enabled) => {
        set({ isPreviewMode: enabled });
      },
      
      savePreset: (name, description) => {
        const state = get();
        const preset: CustomizationPreset = {
          id: `preset-${Date.now()}`,
          name,
          description,
          genre: state.activeGenre,
          hero: state.hero,
          buttons: state.buttons,
          typography: state.typography,
          colors: state.colors,
          animations: state.animations,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        
        set((state) => ({
          customPresets: {
            ...state.customPresets,
            [preset.id]: preset
          },
          activePreset: preset.id
        }));
      },
      
      loadPreset: (presetId) => {
        const state = get();
        const preset = state.customPresets[presetId];
        if (preset) {
          set({
            activeGenre: preset.genre,
            hero: preset.hero,
            buttons: preset.buttons,
            typography: preset.typography,
            colors: preset.colors,
            animations: preset.animations,
            activePreset: presetId
          });
        }
      },
      
      deletePreset: (presetId) => {
        set((state) => {
          const { [presetId]: deleted, ...remainingPresets } = state.customPresets;
          return {
            customPresets: remainingPresets,
            activePreset: state.activePreset === presetId ? undefined : state.activePreset
          };
        });
      },
      
      duplicatePreset: (presetId, newName) => {
        const state = get();
        const originalPreset = state.customPresets[presetId];
        if (originalPreset) {
          const duplicatedPreset: CustomizationPreset = {
            ...originalPreset,
            id: `preset-${Date.now()}`,
            name: newName,
            createdAt: new Date(),
            updatedAt: new Date()
          };
          
          set((state) => ({
            customPresets: {
              ...state.customPresets,
              [duplicatedPreset.id]: duplicatedPreset
            }
          }));
        }
      },
      
      toggleCustomizationPanel: () => {
        set((state) => ({ isCustomizationPanelOpen: !state.isCustomizationPanelOpen }));
      },
      
      setActiveTab: (tab) => {
        set({ activeTab: tab });
      },
      
      setActiveComponent: (componentId) => {
        set({ activeComponent: componentId });
      },
      
      resetToDefaults: () => {
        set({
          activeGenre: 'neutral',
          hero: defaultHero,
          buttons: defaultButtons,
          typography: defaultTypography,
          colors: defaultColors,
          animations: defaultAnimations,
          activePreset: undefined
        });
      },
      
      resetComponent: (component) => {
        const defaults = {
          hero: defaultHero,
          buttons: defaultButtons,
          typography: defaultTypography,
          colors: defaultColors,
          animations: defaultAnimations
        };
        
        set((state) => ({
          [component]: defaults[component]
        }));
      },
      
      exportConfiguration: () => {
        const state = get();
        const config = {
          activeGenre: state.activeGenre,
          hero: state.hero,
          buttons: state.buttons,
          typography: state.typography,
          colors: state.colors,
          animations: state.animations,
          customPresets: state.customPresets,
          exportedAt: new Date()
        };
        return JSON.stringify(config, null, 2);
      },
      
      importConfiguration: (configString) => {
        try {
          const config = JSON.parse(configString);
          set({
            activeGenre: config.activeGenre || 'neutral',
            hero: config.hero || defaultHero,
            buttons: config.buttons || defaultButtons,
            typography: config.typography || defaultTypography,
            colors: config.colors || defaultColors,
            animations: config.animations || defaultAnimations,
            customPresets: config.customPresets || {}
          });
        } catch (error) {
          console.error('Failed to import configuration:', error);
        }
      }
    }),
    {
      name: 'music-website-customization',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        // Only persist customization data, not UI state
        activeGenre: state.activeGenre,
        hero: state.hero,
        buttons: state.buttons, 
        typography: state.typography,
        colors: state.colors,
        animations: state.animations,
        customPresets: state.customPresets,
        activePreset: state.activePreset,
        isLivePreview: state.isLivePreview
      })
    }
  )
);

// Selectors for optimized re-renders
export const useHeroCustomization = () => useCustomizationStore((state) => state.hero);
export const useButtonCustomization = (buttonId: string) => 
  useCustomizationStore((state) => state.buttons[buttonId]);
export const useTypographyCustomization = (elementId: string) => 
  useCustomizationStore((state) => state.typography[elementId]);
export const useColorCustomization = () => useCustomizationStore((state) => state.colors);
export const useAnimationCustomization = (animationId: string) => 
  useCustomizationStore((state) => state.animations[animationId]);

// UI state selectors
export const useCustomizationUI = () => useCustomizationStore((state) => ({
  isCustomizationPanelOpen: state.isCustomizationPanelOpen,
  activeTab: state.activeTab,
  activeComponent: state.activeComponent,
  isPreviewMode: state.isPreviewMode,
  isLivePreview: state.isLivePreview
}));

// Genre and preset selectors
export const useActiveGenre = () => useCustomizationStore((state) => state.activeGenre) as 'rock' | 'electronic' | 'jazz' | 'classical' | 'pop';
export const useCustomPresets = () => useCustomizationStore((state) => state.customPresets);
export const useActivePreset = () => useCustomizationStore((state) => state.activePreset);