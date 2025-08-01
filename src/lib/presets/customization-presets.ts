import type { CustomizationPreset } from '@/lib/store/customization-store';

/**
 * Predefined Customization Presets
 * 
 * Ready-to-use combinations of variant settings for quick customization.
 * Each preset represents a complete, cohesive design direction within a genre.
 */

// Rock Genre Presets
const rockClassicPreset: CustomizationPreset = {
  id: 'rock-classic',
  name: 'Classic Rock',
  description: 'Bold, powerful design with red and black color scheme',
  genre: 'rock',
  hero: {
    id: 'main-hero',
    name: 'Main Hero',
    genre: 'rock',
    layout: 'center',
    intensity: 'high',
    colorVariation: 'primary',
    backgroundType: 'image',
    contentDensity: 'balanced'
  },
  buttons: {
    primary: {
      id: 'primary-button',
      name: 'Primary Button',
      genre: 'rock',
      style: 'rockGrunge',
      size: 'lg',
      shape: 'default',
      effects: 'lift',
      intensity: 'high',
      text: 'Rock Out'
    },
    secondary: {
      id: 'secondary-button',
      name: 'Secondary Button',
      genre: 'rock',
      style: 'rockMetal',
      size: 'default',
      shape: 'default',
      effects: 'glow',
      intensity: 'medium',
      text: 'Tour Dates'
    }
  },
  typography: {
    heading: {
      id: 'main-heading',
      name: 'Main Heading',
      genre: 'rock',
      element: 'h1',
      weight: 'black',
      spacing: 'wider',
      leading: 'tight',
      effect: 'shadow',
      color: 'inherit',
      responsive: 'default'
    },
    subheading: {
      id: 'sub-heading',
      name: 'Sub Heading',
      genre: 'rock',
      element: 'h3',
      weight: 'bold',
      spacing: 'wide',
      leading: 'snug',
      effect: 'none',
      color: 'inherit',
      responsive: 'default'
    },
    body: {
      id: 'body-text',
      name: 'Body Text',
      genre: 'rock',
      element: 'body',
      weight: 'medium',
      spacing: 'normal',
      leading: 'relaxed',
      effect: 'none',
      color: 'inherit',
      responsive: 'default'
    }
  },
  colors: {
    id: 'main-colors',
    name: 'Main Colors',
    genre: 'rock',
    palette: 'primary',
    accent: 'default',
    background: 'default'
  },
  animations: {
    entrance: {
      id: 'entrance-animation',
      name: 'Entrance Animation',
      genre: 'rock',
      type: 'slideUp',
      intensity: 'high',
      trigger: 'scroll',
      performance: 'gsap',
      stagger: 'fast'
    },
    hover: {
      id: 'hover-animation',
      name: 'Hover Animation',
      genre: 'rock',
      type: 'lift',
      intensity: 'high',
      trigger: 'hover',
      performance: 'css',
      stagger: 'none'
    }
  },
  createdAt: new Date('2025-01-01'),
  updatedAt: new Date('2025-01-01')
};

const rockIndustrialPreset: CustomizationPreset = {
  id: 'rock-industrial',
  name: 'Industrial Rock',
  description: 'Dark, monochrome design with metal textures and aggressive typography',
  genre: 'rock',
  hero: {
    id: 'main-hero',
    name: 'Main Hero',
    genre: 'rock',
    layout: 'asymmetric',
    intensity: 'extreme',
    colorVariation: 'monochrome',
    backgroundType: 'video',
    contentDensity: 'minimal'
  },
  buttons: {
    primary: {
      id: 'primary-button',
      name: 'Primary Button',
      genre: 'rock',
      style: 'rockMetal',
      size: 'xl',
      shape: 'square',
      effects: 'glow',
      intensity: 'extreme',
      text: 'Enter The Machine'
    },
    secondary: {
      id: 'secondary-button',
      name: 'Secondary Button',
      genre: 'rock',
      style: 'rockDistressed',
      size: 'lg',
      shape: 'custom',
      effects: 'shadow',
      intensity: 'high',
      text: 'Discography'
    }
  },
  typography: {
    heading: {
      id: 'main-heading',
      name: 'Main Heading',
      genre: 'rock',
      element: 'h1',
      weight: 'black',
      spacing: 'widest',
      leading: 'tight',
      effect: 'outline',
      color: 'contrast',
      responsive: 'scale'
    },
    subheading: {
      id: 'sub-heading',
      name: 'Sub Heading',
      genre: 'rock',
      element: 'h3',
      weight: 'bold',
      spacing: 'wider',
      leading: 'tight',
      effect: 'shadow',
      color: 'muted',
      responsive: 'default'
    },
    body: {
      id: 'body-text',
      name: 'Body Text',
      genre: 'rock',
      element: 'body',
      weight: 'medium',
      spacing: 'wide',
      leading: 'normal',
      effect: 'none',
      color: 'muted',
      responsive: 'default'
    }
  },
  colors: {
    id: 'main-colors',
    name: 'Main Colors',
    genre: 'rock',
    palette: 'monochrome',
    accent: 'complementary',
    background: 'textured'
  },
  animations: {
    entrance: {
      id: 'entrance-animation',
      name: 'Entrance Animation',
      genre: 'rock',
      type: 'rotateIn',
      intensity: 'extreme',
      trigger: 'scroll',
      performance: 'full',
      stagger: 'dramatic'
    },
    hover: {
      id: 'hover-animation',
      name: 'Hover Animation',
      genre: 'rock',
      type: 'tilt',
      intensity: 'high',
      trigger: 'hover',
      performance: 'gsap',
      stagger: 'none'
    }
  },
  createdAt: new Date('2025-01-01'),
  updatedAt: new Date('2025-01-01')
};

// Electronic Genre Presets
const electronicNeonPreset: CustomizationPreset = {
  id: 'electronic-neon',
  name: 'Neon Synthwave',
  description: 'Vibrant neon colors with futuristic glitch effects',
  genre: 'electronic',
  hero: {
    id: 'main-hero',
    name: 'Main Hero',
    genre: 'electronic',
    layout: 'fullscreen',
    intensity: 'high',
    colorVariation: 'cool',
    backgroundType: 'video',
    contentDensity: 'minimal'
  },
  buttons: {
    primary: {
      id: 'primary-button',
      name: 'Primary Button',
      genre: 'electronic',
      style: 'electroNeon',
      size: 'lg',
      shape: 'pill',
      effects: 'glow',
      intensity: 'high',
      text: 'Enter The Grid'
    },
    secondary: {
      id: 'secondary-button',
      name: 'Secondary Button',
      genre: 'electronic',
      style: 'electroGlitch',
      size: 'default',
      shape: 'default',
      effects: 'shimmer',
      intensity: 'extreme',
      text: 'Download'
    }
  },
  typography: {
    heading: {
      id: 'main-heading',
      name: 'Main Heading',
      genre: 'electronic',
      element: 'h1',
      weight: 'bold',
      spacing: 'widest',
      leading: 'tight',
      effect: 'glow',
      color: 'accent',
      responsive: 'fluid'
    },
    subheading: {
      id: 'sub-heading',
      name: 'Sub Heading',
      genre: 'electronic',
      element: 'h3',
      weight: 'semibold',
      spacing: 'wider',
      leading: 'snug',
      effect: 'neon',
      color: 'primary',
      responsive: 'scale'
    },
    body: {
      id: 'body-text',
      name: 'Body Text',
      genre: 'electronic',
      element: 'body',
      weight: 'normal',
      spacing: 'wide',
      leading: 'normal',
      effect: 'none',
      color: 'inherit',
      responsive: 'default'
    }
  },
  colors: {
    id: 'main-colors',
    name: 'Main Colors',
    genre: 'electronic',
    palette: 'neon',
    accent: 'triadic',
    background: 'gradient'
  },
  animations: {
    entrance: {
      id: 'entrance-animation',
      name: 'Entrance Animation',
      genre: 'electronic',
      type: 'scaleIn',
      intensity: 'high',
      trigger: 'scroll',
      performance: 'full',
      stagger: 'medium'
    },
    hover: {
      id: 'hover-animation',
      name: 'Hover Animation',
      genre: 'electronic',
      type: 'glow',
      intensity: 'extreme',
      trigger: 'hover',
      performance: 'gsap',
      stagger: 'none'
    }
  },
  createdAt: new Date('2025-01-01'),
  updatedAt: new Date('2025-01-01')
};

const electronicMinimalPreset: CustomizationPreset = {
  id: 'electronic-minimal',
  name: 'Minimal Techno',
  description: 'Clean, minimal design with subtle electronic elements',
  genre: 'electronic',
  hero: {
    id: 'main-hero',
    name: 'Main Hero',
    genre: 'electronic',
    layout: 'center',
    intensity: 'medium',
    colorVariation: 'monochrome',
    backgroundType: 'gradient',
    contentDensity: 'balanced'
  },
  buttons: {
    primary: {
      id: 'primary-button',
      name: 'Primary Button',
      genre: 'electronic',
      style: 'electroMinimal',
      size: 'default',
      shape: 'rounded',
      effects: 'none',
      intensity: 'subtle',
      text: 'Play'
    },
    secondary: {
      id: 'secondary-button',
      name: 'Secondary Button',
      genre: 'electronic',
      style: 'ghost',
      size: 'default',
      shape: 'rounded',
      effects: 'lift',
      intensity: 'subtle',
      text: 'About'
    }
  },
  typography: {
    heading: {
      id: 'main-heading',
      name: 'Main Heading',
      genre: 'electronic',
      element: 'h1',
      weight: 'light',
      spacing: 'widest',
      leading: 'tight',
      effect: 'none',
      color: 'inherit',
      responsive: 'fluid'
    },
    subheading: {
      id: 'sub-heading',
      name: 'Sub Heading',
      genre: 'electronic',
      element: 'h3',
      weight: 'normal',
      spacing: 'wider',
      leading: 'snug',
      effect: 'none',
      color: 'muted',
      responsive: 'default'
    },
    body: {
      id: 'body-text',
      name: 'Body Text',
      genre: 'electronic',
      element: 'body',
      weight: 'light',
      spacing: 'normal',
      leading: 'relaxed',
      effect: 'none',
      color: 'muted',
      responsive: 'default'
    }
  },
  colors: {
    id: 'main-colors',
    name: 'Main Colors',
    genre: 'electronic',
    palette: 'monochrome',
    accent: 'default',
    background: 'minimal'
  },
  animations: {
    entrance: {
      id: 'entrance-animation',
      name: 'Entrance Animation',
      genre: 'electronic',
      type: 'fadeIn',
      intensity: 'subtle',
      trigger: 'scroll',
      performance: 'css',
      stagger: 'slow'
    },
    hover: {
      id: 'hover-animation',
      name: 'Hover Animation',
      genre: 'electronic',
      type: 'lift',
      intensity: 'minimal',
      trigger: 'hover',
      performance: 'css',
      stagger: 'none'
    }
  },
  createdAt: new Date('2025-01-01'),
  updatedAt: new Date('2025-01-01')
};

// Jazz Genre Presets
const jazzElegantPreset: CustomizationPreset = {
  id: 'jazz-elegant',
  name: 'Elegant Jazz',
  description: 'Sophisticated design with warm golds and smooth animations',
  genre: 'jazz',
  hero: {
    id: 'main-hero',
    name: 'Main Hero',
    genre: 'jazz',
    layout: 'asymmetric',
    intensity: 'subtle',
    colorVariation: 'warm',
    backgroundType: 'image',
    contentDensity: 'rich'
  },
  buttons: {
    primary: {
      id: 'primary-button',
      name: 'Primary Button',
      genre: 'jazz',
      style: 'jazzSmooth',
      size: 'lg',
      shape: 'rounded',
      effects: 'shadow',
      intensity: 'subtle',
      text: 'Listen Now'
    },
    secondary: {
      id: 'secondary-button',
      name: 'Secondary Button',
      genre: 'jazz',
      style: 'jazzElegant',
      size: 'default',
      shape: 'rounded',
      effects: 'lift',
      intensity: 'subtle',
      text: 'Biography'
    }
  },
  typography: {
    heading: {
      id: 'main-heading',
      name: 'Main Heading',
      genre: 'jazz',
      element: 'h1',
      weight: 'normal',
      spacing: 'normal',
      leading: 'relaxed',
      effect: 'vintage',
      color: 'inherit',
      responsive: 'scale'
    },
    subheading: {
      id: 'sub-heading',
      name: 'Sub Heading',
      genre: 'jazz',
      element: 'h3',
      weight: 'medium',
      spacing: 'wide',
      leading: 'relaxed',
      effect: 'none',
      color: 'inherit',
      responsive: 'default'
    },
    body: {
      id: 'body-text',
      name: 'Body Text',
      genre: 'jazz',
      element: 'body',
      weight: 'normal',
      spacing: 'normal',
      leading: 'loose',
      effect: 'none',
      color: 'inherit',
      responsive: 'default'
    }
  },
  colors: {
    id: 'main-colors',
    name: 'Main Colors',
    genre: 'jazz',
    palette: 'warm',
    accent: 'analogous',
    background: 'default'
  },
  animations: {
    entrance: {
      id: 'entrance-animation',
      name: 'Entrance Animation',
      genre: 'jazz',
      type: 'slideUp',
      intensity: 'subtle',
      trigger: 'scroll',
      performance: 'gsap',
      stagger: 'slow'
    },
    hover: {
      id: 'hover-animation',
      name: 'Hover Animation',
      genre: 'jazz',
      type: 'lift',
      intensity: 'minimal',
      trigger: 'hover',
      performance: 'css',
      stagger: 'none'
    }
  },
  createdAt: new Date('2025-01-01'),
  updatedAt: new Date('2025-01-01')
};

// Classical Genre Presets
const classicalRefinedPreset: CustomizationPreset = {
  id: 'classical-refined',
  name: 'Refined Classical',
  description: 'Timeless elegance with sophisticated typography and subtle animations',
  genre: 'classical',
  hero: {
    id: 'main-hero',
    name: 'Main Hero',
    genre: 'classical',
    layout: 'center',
    intensity: 'subtle',
    colorVariation: 'monochrome',
    backgroundType: 'image',
    contentDensity: 'rich'
  },
  buttons: {
    primary: {
      id: 'primary-button',
      name: 'Primary Button',
      genre: 'classical',
      style: 'classicalRefined',
      size: 'lg',
      shape: 'default',
      effects: 'shadow',
      intensity: 'subtle',
      text: 'Performances'
    },
    secondary: {
      id: 'secondary-button',
      name: 'Secondary Button',
      genre: 'classical',
      style: 'classicalMinimal',
      size: 'default',
      shape: 'default',
      effects: 'none',
      intensity: 'minimal',
      text: 'Repertoire'
    }
  },
  typography: {
    heading: {
      id: 'main-heading',
      name: 'Main Heading',
      genre: 'classical',
      element: 'h1',
      weight: 'light',
      spacing: 'widest',
      leading: 'tight',
      effect: 'shadow',
      color: 'inherit',
      responsive: 'fluid'
    },
    subheading: {
      id: 'sub-heading',
      name: 'Sub Heading',
      genre: 'classical',
      element: 'h3',
      weight: 'normal',
      spacing: 'wider',
      leading: 'snug',
      effect: 'none',
      color: 'inherit',
      responsive: 'default'
    },
    body: {
      id: 'body-text',
      name: 'Body Text',
      genre: 'classical',
      element: 'body',
      weight: 'normal',
      spacing: 'normal',
      leading: 'loose',
      effect: 'none',
      color: 'inherit',
      responsive: 'default'
    }
  },
  colors: {
    id: 'main-colors',
    name: 'Main Colors',
    genre: 'classical',
    palette: 'monochrome',
    accent: 'default',
    background: 'default'
  },
  animations: {
    entrance: {
      id: 'entrance-animation',
      name: 'Entrance Animation',
      genre: 'classical',
      type: 'fadeIn',
      intensity: 'minimal',
      trigger: 'scroll',
      performance: 'css',
      stagger: 'dramatic'
    },
    hover: {
      id: 'hover-animation',
      name: 'Hover Animation',
      genre: 'classical',
      type: 'lift',
      intensity: 'minimal',
      trigger: 'hover',
      performance: 'css',
      stagger: 'none'
    }
  },
  createdAt: new Date('2025-01-01'),
  updatedAt: new Date('2025-01-01')
};

// Pop Genre Presets
const popVibrantPreset: CustomizationPreset = {
  id: 'pop-vibrant',
  name: 'Vibrant Pop',
  description: 'Energetic design with bright colors and bouncy animations',
  genre: 'pop',
  hero: {
    id: 'main-hero',
    name: 'Main Hero',
    genre: 'pop',
    layout: 'center',
    intensity: 'high',
    colorVariation: 'vibrant',
    backgroundType: 'gradient',
    contentDensity: 'balanced'
  },
  buttons: {
    primary: {
      id: 'primary-button',
      name: 'Primary Button',
      genre: 'pop',
      style: 'popVibrant',
      size: 'xl',
      shape: 'pill',
      effects: 'lift',
      intensity: 'high',
      text: 'Stream Now'
    },
    secondary: {
      id: 'secondary-button',
      name: 'Secondary Button',
      genre: 'pop',
      style: 'popBubble',
      size: 'lg',
      shape: 'pill',
      effects: 'bounce',
      intensity: 'extreme',
      text: 'Follow'
    }
  },
  typography: {
    heading: {
      id: 'main-heading',
      name: 'Main Heading',
      genre: 'pop',
      element: 'h1',
      weight: 'black',
      spacing: 'tight',
      leading: 'tight',
      effect: 'gradient',
      color: 'accent',
      responsive: 'fluid'
    },
    subheading: {
      id: 'sub-heading',
      name: 'Sub Heading',
      genre: 'pop',
      element: 'h3',
      weight: 'semibold',
      spacing: 'normal',
      leading: 'snug',
      effect: 'none',
      color: 'primary',
      responsive: 'scale'
    },
    body: {
      id: 'body-text',
      name: 'Body Text',
      genre: 'pop',
      element: 'body',
      weight: 'normal',
      spacing: 'normal',
      leading: 'relaxed',
      effect: 'none',
      color: 'inherit',
      responsive: 'default'
    }
  },
  colors: {
    id: 'main-colors',
    name: 'Main Colors',
    genre: 'pop',
    palette: 'vibrant',
    accent: 'triadic',
    background: 'gradient'
  },
  animations: {
    entrance: {
      id: 'entrance-animation',
      name: 'Entrance Animation',
      genre: 'pop',
      type: 'scaleIn',
      intensity: 'extreme',
      trigger: 'scroll',
      performance: 'gsap',
      stagger: 'fast'
    },
    hover: {
      id: 'hover-animation',
      name: 'Hover Animation',
      genre: 'pop',
      type: 'bounce',
      intensity: 'high',
      trigger: 'hover',
      performance: 'gsap',
      stagger: 'none'
    }
  },
  createdAt: new Date('2025-01-01'),
  updatedAt: new Date('2025-01-01')
};

// Export all presets
export const predefinedPresets: Record<string, CustomizationPreset> = {
  [rockClassicPreset.id]: rockClassicPreset,
  [rockIndustrialPreset.id]: rockIndustrialPreset,
  [electronicNeonPreset.id]: electronicNeonPreset,
  [electronicMinimalPreset.id]: electronicMinimalPreset,
  [jazzElegantPreset.id]: jazzElegantPreset,
  [classicalRefinedPreset.id]: classicalRefinedPreset,
  [popVibrantPreset.id]: popVibrantPreset
};

// Preset categories for organization
export const presetCategories = {
  rock: [rockClassicPreset.id, rockIndustrialPreset.id],
  electronic: [electronicNeonPreset.id, electronicMinimalPreset.id],
  jazz: [jazzElegantPreset.id],
  classical: [classicalRefinedPreset.id],
  pop: [popVibrantPreset.id]
} as const;

// Utility functions
export function getPresetsByGenre(genre: keyof typeof presetCategories | 'neutral') {
  if (genre === 'neutral') {
    return []; // Return empty array for neutral genre
  }
  return presetCategories[genre].map(id => predefinedPresets[id]);
}

export function getAllPresets() {
  return Object.values(predefinedPresets);
}

export function getPresetById(id: string) {
  return predefinedPresets[id];
}

// Preset search and filtering
export function searchPresets(query: string) {
  const lowercaseQuery = query.toLowerCase();
  return Object.values(predefinedPresets).filter(preset =>
    preset.name.toLowerCase().includes(lowercaseQuery) ||
    preset.description.toLowerCase().includes(lowercaseQuery) ||
    preset.genre.toLowerCase().includes(lowercaseQuery)
  );
}

export function getPresetPreview(preset: CustomizationPreset) {
  return {
    name: preset.name,
    description: preset.description,
    genre: preset.genre,
    heroLayout: preset.hero.layout,
    colorPalette: preset.colors.palette,
    primaryButtonStyle: preset.buttons.primary?.style,
    typographyEffect: preset.typography.heading?.effect,
    animationIntensity: preset.animations.entrance?.intensity
  };
}