/**
 * Configuration Service
 * Centralized service for managing all configuration API calls
 */

import { EffectsConfig } from '@/types/effects';
import { MusicGenre } from '@/lib/themes/theme-config';

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  details?: any;
}

export interface BandData {
  id: string;
  name: string;
  slug: string;
  genre: string[];
  location?: string;
  description?: string;
  bio?: string;
  logoUrl?: string;
  bannerUrl?: string;
  heroVideoUrl?: string;
  email?: string;
  phone?: string;
  website?: string;
  isActive: boolean;
  members?: BandMember[];
  albums?: Album[];
  tours?: Tour[];
  socialMedia?: SocialMedia[];
}

export interface BandMember {
  id: string;
  name: string;
  stageName?: string;
  role: string;
  bio?: string;
  photoUrl?: string;
  isActive: boolean;
  sortOrder: number;
  socialMedia?: SocialMedia[];
}

export interface Album {
  id: string;
  title: string;
  slug: string;
  description?: string;
  releaseDate?: Date;
  genre: string[];
  coverUrl?: string;
  spotifyUrl?: string;
  appleUrl?: string;
  youtubeUrl?: string;
  isPublished: boolean;
  sortOrder: number;
  tracks?: Track[];
}

export interface Track {
  id: string;
  title: string;
  duration?: number;
  trackNumber: number;
  audioUrl?: string;
  lyricsUrl?: string;
  spotifyUrl?: string;
  youtubeUrl?: string;
}

export interface Tour {
  id: string;
  name: string;
  description?: string;
  startDate?: Date;
  endDate?: Date;
  isActive: boolean;
  shows?: Show[];
}

export interface Show {
  id: string;
  venue: string;
  city: string;
  country: string;
  address?: string;
  date: Date;
  doors?: string;
  showTime?: string;
  ticketUrl?: string;
  ticketPrice?: string;
  ticketStatus: 'AVAILABLE' | 'SOLD_OUT' | 'CANCELLED' | 'POSTPONED';
  isCancelled: boolean;
}

export interface SocialMedia {
  id: string;
  platform: string;
  handle: string;
  url: string;
  followers?: number;
  isActive: boolean;
}

export interface ThemeConfig {
  id: string;
  name: string;
  description?: string;
  colors: {
    primary?: any;
    accent?: any;
    neutral?: any;
  };
  typography?: any;
  spacing?: any;
  borders?: any;
  shadows?: any;
  logo?: any;
  favicon?: string;
  customCss?: string;
  version: number;
  isActive: boolean;
  isDefault: boolean;
}

export interface ComponentConfig {
  id: string;
  component: string;
  variant?: string;
  section?: string;
  config: Record<string, any>;
  styles?: Record<string, any>;
  responsive?: Record<string, any>;
  version: number;
  isActive: boolean;
}

export interface AnimationConfig {
  id: string;
  name: string;
  component: string;
  variant?: string;
  config: EffectsConfig;
  version: number;
  isActive: boolean;
}

export class ConfigurationService {
  private baseUrl: string;
  private tenantSlug: string;

  constructor(tenantSlug: string, baseUrl: string = '/api') {
    this.tenantSlug = tenantSlug;
    this.baseUrl = baseUrl;
  }

  private async apiCall<T = unknown>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const url = new URL(endpoint, window.location.origin);
      if (!url.searchParams.has('tenantSlug')) {
        url.searchParams.set('tenantSlug', this.tenantSlug);
      }

      const response = await fetch(url.toString(), {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error(`API call failed for ${endpoint}:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // ==================== INITIALIZATION ====================

  /**
   * Initialize tenant with static data
   */
  async initializeTenant(forceOverwrite = false): Promise<ApiResponse> {
    return this.apiCall(`${this.baseUrl}/config/initialize`, {
      method: 'POST',
      body: JSON.stringify({
        tenantSlug: this.tenantSlug,
        forceOverwrite,
      }),
    });
  }

  /**
   * Get tenant initialization status
   */
  async getTenantStatus(): Promise<ApiResponse> {
    return this.apiCall(`${this.baseUrl}/config/initialize`);
  }

  // ==================== BAND DATA ====================

  /**
   * Get band data with optional includes
   */
  async getBandData(includes: string[] = []): Promise<ApiResponse<BandData>> {
    const params = new URLSearchParams();
    if (includes.length > 0) {
      params.set('include', includes.join(','));
    }
    
    return this.apiCall(`${this.baseUrl}/band?${params.toString()}`);
  }

  /**
   * Update band data
   */
  async updateBandData(updates: Partial<BandData>): Promise<ApiResponse<BandData>> {
    return this.apiCall(`${this.baseUrl}/band`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  /**
   * Get band members
   */
  async getBandMembers(includeInactive = false): Promise<ApiResponse<BandMember[]>> {
    const params = new URLSearchParams();
    if (includeInactive) {
      params.set('includeInactive', 'true');
    }
    
    return this.apiCall(`${this.baseUrl}/band/members?${params.toString()}`);
  }

  /**
   * Create new band member
   */
  async createBandMember(member: Omit<BandMember, 'id'>): Promise<ApiResponse<BandMember>> {
    return this.apiCall(`${this.baseUrl}/band/members`, {
      method: 'POST',
      body: JSON.stringify(member),
    });
  }

  /**
   * Update band member
   */
  async updateBandMember(memberId: string, updates: Partial<BandMember>): Promise<ApiResponse<BandMember>> {
    return this.apiCall(`${this.baseUrl}/band/members/${memberId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  /**
   * Delete band member
   */
  async deleteBandMember(memberId: string, hardDelete = false): Promise<ApiResponse> {
    const params = new URLSearchParams();
    if (hardDelete) {
      params.set('hardDelete', 'true');
    }
    
    return this.apiCall(`${this.baseUrl}/band/members/${memberId}?${params.toString()}`, {
      method: 'DELETE',
    });
  }

  /**
   * Reorder band members
   */
  async reorderBandMembers(memberIds: string[]): Promise<ApiResponse<BandMember[]>> {
    return this.apiCall(`${this.baseUrl}/band/members`, {
      method: 'PUT',
      body: JSON.stringify({ memberIds }),
    });
  }

  // ==================== THEMES ====================

  /**
   * Get theme configurations
   */
  async getThemes(options: { activeOnly?: boolean; includePresets?: boolean } = {}): Promise<ApiResponse> {
    const params = new URLSearchParams();
    if (options.activeOnly) params.set('activeOnly', 'true');
    if (options.includePresets) params.set('includePresets', 'true');
    
    return this.apiCall(`${this.baseUrl}/themes?${params.toString()}`);
  }

  /**
   * Create new theme
   */
  async createTheme(theme: Omit<ThemeConfig, 'id' | 'version'>): Promise<ApiResponse<ThemeConfig>> {
    return this.apiCall(`${this.baseUrl}/themes`, {
      method: 'POST',
      body: JSON.stringify(theme),
    });
  }

  /**
   * Update theme
   */
  async updateTheme(themeId: string, updates: Partial<ThemeConfig>): Promise<ApiResponse<ThemeConfig>> {
    return this.apiCall(`${this.baseUrl}/themes/${themeId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  /**
   * Delete theme
   */
  async deleteTheme(themeId: string): Promise<ApiResponse> {
    return this.apiCall(`${this.baseUrl}/themes/${themeId}`, {
      method: 'DELETE',
    });
  }

  /**
   * Apply preset theme
   */
  async applyPresetTheme(genre: MusicGenre): Promise<ApiResponse<ThemeConfig>> {
    return this.apiCall(`${this.baseUrl}/themes?action=apply-preset`, {
      method: 'PUT',
      body: JSON.stringify({ genre }),
    });
  }

  /**
   * Set default theme
   */
  async setDefaultTheme(themeId: string): Promise<ApiResponse<ThemeConfig>> {
    return this.apiCall(`${this.baseUrl}/themes?action=set-default`, {
      method: 'PUT',
      body: JSON.stringify({ themeId }),
    });
  }

  /**
   * Duplicate theme
   */
  async duplicateTheme(themeId: string, name?: string): Promise<ApiResponse<ThemeConfig>> {
    return this.apiCall(`${this.baseUrl}/themes/${themeId}?action=duplicate`, {
      method: 'PUT',
      body: JSON.stringify({ name }),
    });
  }

  // ==================== EFFECTS ====================

  /**
   * Get effects configurations
   */
  async getEffects(options: { component?: string; includePresets?: boolean } = {}): Promise<ApiResponse> {
    const params = new URLSearchParams();
    if (options.component) params.set('component', options.component);
    if (options.includePresets) params.set('includePresets', 'true');
    
    return this.apiCall(`${this.baseUrl}/effects?${params.toString()}`);
  }

  /**
   * Create effects configuration
   */
  async createEffectsConfig(config: {
    name: string;
    component: string;
    variant?: string;
    config: EffectsConfig;
  }): Promise<ApiResponse<AnimationConfig>> {
    return this.apiCall(`${this.baseUrl}/effects`, {
      method: 'POST',
      body: JSON.stringify(config),
    });
  }

  /**
   * Apply genre-based effects
   */
  async applyGenreEffects(genre: MusicGenre): Promise<ApiResponse<AnimationConfig>> {
    return this.apiCall(`${this.baseUrl}/effects?action=apply-genre`, {
      method: 'PUT',
      body: JSON.stringify({ genre }),
    });
  }

  /**
   * Update global effects configuration
   */
  async updateGlobalEffects(config: EffectsConfig): Promise<ApiResponse<AnimationConfig>> {
    return this.apiCall(`${this.baseUrl}/effects?action=update-global`, {
      method: 'PUT',
      body: JSON.stringify({ config }),
    });
  }

  // ==================== COMPONENTS ====================

  /**
   * Get component configurations
   */
  async getComponents(options: {
    component?: string;
    section?: string;
    includeVariants?: boolean;
    activeOnly?: boolean;
  } = {}): Promise<ApiResponse> {
    const params = new URLSearchParams();
    if (options.component) params.set('component', options.component);
    if (options.section) params.set('section', options.section);
    if (options.includeVariants) params.set('includeVariants', 'true');
    if (options.activeOnly) params.set('activeOnly', 'true');
    
    return this.apiCall(`${this.baseUrl}/components?${params.toString()}`);
  }

  /**
   * Create component configuration
   */
  async createComponentConfig(config: Omit<ComponentConfig, 'id' | 'version'>): Promise<ApiResponse<ComponentConfig>> {
    return this.apiCall(`${this.baseUrl}/components`, {
      method: 'POST',
      body: JSON.stringify(config),
    });
  }

  /**
   * Update component configuration
   */
  async updateComponentConfig(componentId: string, updates: Partial<ComponentConfig>): Promise<ApiResponse<ComponentConfig>> {
    return this.apiCall(`${this.baseUrl}/components/${componentId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  /**
   * Delete component configuration
   */
  async deleteComponentConfig(componentId: string): Promise<ApiResponse> {
    return this.apiCall(`${this.baseUrl}/components/${componentId}`, {
      method: 'DELETE',
    });
  }

  /**
   * Apply component variant
   */
  async applyComponentVariant(component: string, variant: string, section?: string): Promise<ApiResponse<ComponentConfig>> {
    return this.apiCall(`${this.baseUrl}/components?action=apply-variant`, {
      method: 'PUT',
      body: JSON.stringify({ component, variant, section }),
    });
  }

  /**
   * Bulk update component configurations
   */
  async bulkUpdateComponents(configurations: Partial<ComponentConfig>[]): Promise<ApiResponse<ComponentConfig[]>> {
    return this.apiCall(`${this.baseUrl}/components?action=bulk-update`, {
      method: 'PUT',
      body: JSON.stringify({ configurations }),
    });
  }

  /**
   * Duplicate component configuration
   */
  async duplicateComponentConfig(componentId: string, variant?: string, section?: string): Promise<ApiResponse<ComponentConfig>> {
    return this.apiCall(`${this.baseUrl}/components/${componentId}?action=duplicate`, {
      method: 'PUT',
      body: JSON.stringify({ variant, section }),
    });
  }
}

export default ConfigurationService;