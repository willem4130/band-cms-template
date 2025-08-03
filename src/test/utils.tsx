/**
 * Test Utilities
 * Reusable utilities for testing React components and CMS functionality
 */

import React from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { vi } from 'vitest';
import { CMSProvider } from '@/contexts/cms-provider';

// Mock data generators
export const createMockUser = (overrides = {}) => ({
  id: 'test-user-1',
  email: 'test@example.com',
  name: 'Test User',
  isActive: true,
  createdAt: new Date(),
  ...overrides,
});

export const createMockTenant = (overrides = {}) => ({
  id: 'test-tenant-1',
  name: 'Test Band',
  slug: 'test-band',
  status: 'ACTIVE',
  subscription: 'BASIC',
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

export const createMockPage = (overrides = {}) => ({
  id: 'test-page-1',
  title: 'Test Page',
  slug: 'test-page',
  content: 'Test content',
  isPublished: true,
  tenantId: 'test-tenant-1',
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

export const createMockMedia = (overrides = {}) => ({
  id: 'test-media-1',
  filename: 'test-image.jpg',
  originalName: 'test-image.jpg',
  mimeType: 'image/jpeg',
  size: 1024,
  url: 'https://example.com/test-image.jpg',
  thumbnailUrl: 'https://example.com/test-image-thumb.jpg',
  tenantId: 'test-tenant-1',
  createdAt: new Date(),
  ...overrides,
});

// Custom render function with CMS Provider  
type ExtendedRenderOptions = Omit<RenderOptions, 'wrapper'>

export const renderWithCMS = (
  ui: React.ReactElement,
  renderOptions: ExtendedRenderOptions = {}
) => {
  const Wrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <CMSProvider>{children}</CMSProvider>
  );

  return render(ui, { wrapper: Wrapper, ...renderOptions });
};

// Mock API responses
export const mockApiResponse = <T,>(data: T, options = {}) => ({
  ok: true,
  status: 200,
  json: vi.fn().mockResolvedValue({ success: true, data }),
  ...options,
});

export const mockApiError = (message: string, status = 500) => ({
  ok: false,
  status,
  json: vi.fn().mockResolvedValue({ success: false, error: message }),
});

// Database mock helpers
export const createMockPrismaClient = () => ({
  tenant: {
    findFirst: vi.fn(),
    findMany: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    count: vi.fn(),
    aggregate: vi.fn(),
  },
  user: {
    findFirst: vi.fn(),
    findMany: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    count: vi.fn(),
  },
  page: {
    findFirst: vi.fn(),
    findMany: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    count: vi.fn(),
    aggregate: vi.fn(),
  },
  post: {
    findFirst: vi.fn(),
    findMany: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    count: vi.fn(),
    aggregate: vi.fn(),
  },
  media: {
    findFirst: vi.fn(),
    findMany: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    count: vi.fn(),
    aggregate: vi.fn(),
  },
  analytics: {
    findFirst: vi.fn(),
    findMany: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    count: vi.fn(),
    aggregate: vi.fn(),
    groupBy: vi.fn(),
  },
  $connect: vi.fn(),
  $disconnect: vi.fn(),
  $transaction: vi.fn(),
  $queryRaw: vi.fn(),
});

// Animation testing utilities
export const waitForAnimation = (duration = 500) => 
  new Promise(resolve => setTimeout(resolve, duration));

// Form testing utilities
export const fillForm = async (user: { clear: (element: HTMLElement) => Promise<void>; type: (element: HTMLElement, value: string) => Promise<void> }, formData: Record<string, string>) => {
  for (const [field, value] of Object.entries(formData)) {
    const input = document.querySelector(`[name="${field}"]`) as HTMLInputElement;
    if (input) {
      await user.clear(input);
      await user.type(input, value);
    }
  }
};

// Local storage mock
export const mockLocalStorage = () => {
  const storage: Record<string, string> = {};
  
  return {
    getItem: vi.fn((key: string) => storage[key] || null),
    setItem: vi.fn((key: string, value: string) => {
      storage[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete storage[key];
    }),
    clear: vi.fn(() => {
      Object.keys(storage).forEach(key => delete storage[key]);
    }),
  };
};

// Console mock utilities
export const mockConsole = () => ({
  log: vi.fn(),
  error: vi.fn(),
  warn: vi.fn(),
  info: vi.fn(),
  debug: vi.fn(),
});

// Date mock utilities
export const mockDate = (date: string | Date) => {
  const mockDate = new Date(date);
  vi.spyOn(global, 'Date').mockImplementation(() => mockDate);
  return mockDate;
};

// Clean up function for tests
export const cleanup = () => {
  vi.clearAllMocks();
  vi.restoreAllMocks();
};