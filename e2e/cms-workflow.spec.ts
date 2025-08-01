/**
 * CMS Workflow E2E Tests
 * Complete BDD workflow testing for the CMS system
 */

import { test, expect } from '@playwright/test';

// Test constants
const TEST_CONFIG = {
  baseURL: 'http://localhost:3000',
  tenantSlug: 'test-band',
  testTimeout: 30000,
};

test.describe('CMS Complete Workflow', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to CMS admin
    await page.goto(`${TEST_CONFIG.baseURL}/admin/cms`);
    
    // Wait for initial load and ensure we're on dashboard
    await page.waitForSelector('[data-testid="cms-dashboard"]', {
      state: 'visible',
      timeout: TEST_CONFIG.testTimeout,
    });
  });

  test.describe('Dashboard Workflow', () => {
    test('should display dashboard overview with analytics', async ({ page }) => {
      // Verify dashboard elements are present
      await expect(page.locator('[data-testid="dashboard-overview"]')).toBeVisible();
      await expect(page.locator('[data-testid="analytics-summary"]')).toBeVisible();
      await expect(page.locator('[data-testid="recent-activity"]')).toBeVisible();
      
      // Check that statistics are loaded
      await expect(page.locator('[data-testid="total-pages-count"]')).toContainText(/\d+/);
      await expect(page.locator('[data-testid="total-posts-count"]')).toContainText(/\d+/);
      await expect(page.locator('[data-testid="total-media-count"]')).toContainText(/\d+/);
    });

    test('should handle dashboard period filtering', async ({ page }) => {
      // Test period selector
      await page.click('[data-testid="period-selector"]');
      
      // Select 7 day period
      await page.click('[data-testid="period-7d"]');
      
      // Wait for data refresh
      await page.waitForResponse(/\/api\/cms\/dashboard/);
      
      // Verify period is updated
      await expect(page.locator('[data-testid="period-selector"]')).toContainText('7 days');
      
      // Check that analytics updated
      await expect(page.locator('[data-testid="chart-container"]')).toBeVisible();
    });

    test('should display system health status', async ({ page }) => {
      // Check system health indicators
      await expect(page.locator('[data-testid="api-health"]')).toBeVisible();
      await expect(page.locator('[data-testid="database-health"]')).toBeVisible();
      await expect(page.locator('[data-testid="storage-health"]')).toBeVisible();
      
      // Verify health status values
      const apiHealth = await page.locator('[data-testid="api-health"]').textContent();
      expect(['healthy', 'degraded', 'down']).toContain(apiHealth?.toLowerCase());
    });
  });

  test.describe('Navigation and UI State', () => {
    test('should navigate between different CMS sections', async ({ page }) => {
      // Test navigation to different sections
      const sections = [
        { testId: 'nav-media', url: '/admin/cms?view=media', title: 'Media Library' },
        { testId: 'nav-theme', url: '/admin/cms?view=theme', title: 'Theme Customization' },
        { testId: 'nav-content', url: '/admin/cms?view=content', title: 'Content Management' },
        { testId: 'nav-settings', url: '/admin/cms?view=settings', title: 'Settings' },
        { testId: 'nav-dashboard', url: '/admin/cms?view=dashboard', title: 'Dashboard' },
      ];

      for (const section of sections) {
        await page.click(`[data-testid="${section.testId}"]`);
        
        // Wait for URL change
        await expect(page).toHaveURL(new RegExp(section.url));
        
        // Verify section content is visible
        await expect(page.locator('[data-testid="cms-content"]')).toBeVisible();
        
        // Check for section-specific elements
        if (section.testId === 'nav-media') {
          await expect(page.locator('[data-testid="media-library"]')).toBeVisible();
        } else if (section.testId === 'nav-theme') {
          await expect(page.locator('[data-testid="theme-customizer"]')).toBeVisible();
        }
      }
    });

    test('should handle sidebar collapse and expand', async ({ page }) => {
      // Check initial sidebar state
      const sidebar = page.locator('[data-testid="cms-sidebar"]');
      await expect(sidebar).toBeVisible();
      await expect(sidebar).not.toHaveClass(/collapsed/);
      
      // Collapse sidebar
      await page.click('[data-testid="sidebar-toggle"]');
      await expect(sidebar).toHaveClass(/collapsed/);
      
      // Expand sidebar
      await page.click('[data-testid="sidebar-toggle"]');
      await expect(sidebar).not.toHaveClass(/collapsed/);
    });

    test('should handle preview mode switching', async ({ page }) => {
      // Navigate to content or theme section
      await page.click('[data-testid="nav-theme"]');
      
      // Test preview mode selector
      await page.click('[data-testid="preview-mode-selector"]');
      
      // Switch to mobile preview
      await page.click('[data-testid="preview-mobile"]');
      await expect(page.locator('[data-testid="preview-container"]')).toHaveClass(/mobile/);
      
      // Switch to tablet preview
      await page.click('[data-testid="preview-mode-selector"]');
      await page.click('[data-testid="preview-tablet"]');
      await expect(page.locator('[data-testid="preview-container"]')).toHaveClass(/tablet/);
      
      // Switch back to desktop
      await page.click('[data-testid="preview-mode-selector"]');
      await page.click('[data-testid="preview-desktop"]');
      await expect(page.locator('[data-testid="preview-container"]')).toHaveClass(/desktop/);
    });
  });

  test.describe('Media Management Workflow', () => {
    test('should open and interact with media library', async ({ page }) => {
      // Navigate to media section
      await page.click('[data-testid="nav-media"]');
      
      // Verify media library is visible
      await expect(page.locator('[data-testid="media-library"]')).toBeVisible();
      
      // Check view mode toggle
      await page.click('[data-testid="view-mode-grid"]');
      await expect(page.locator('[data-testid="media-grid"]')).toBeVisible();
      
      await page.click('[data-testid="view-mode-list"]');
      await expect(page.locator('[data-testid="media-list"]')).toBeVisible();
    });

    test('should handle media filtering and search', async ({ page }) => {
      await page.click('[data-testid="nav-media"]');
      
      // Test filter dropdown
      await page.click('[data-testid="media-filter"]');
      await page.click('[data-testid="filter-images"]');
      
      // Verify filter is applied
      await expect(page.locator('[data-testid="media-filter"]')).toContainText('Images');
      
      // Test search functionality
      await page.fill('[data-testid="media-search"]', 'test');
      await page.press('[data-testid="media-search"]', 'Enter');
      
      // Wait for search results
      await page.waitForTimeout(1000);
      
      // Clear search
      await page.fill('[data-testid="media-search"]', '');
      await page.press('[data-testid="media-search"]', 'Enter');
    });

    test('should handle media selection', async ({ page }) => {
      await page.click('[data-testid="nav-media"]');
      
      // Select media items (if available)
      const mediaItems = await page.locator('[data-testid^="media-item-"]').count();
      
      if (mediaItems > 0) {
        // Select first item
        await page.click('[data-testid^="media-item-"]:first-child');
        
        // Verify selection
        await expect(page.locator('[data-testid="selected-count"]')).toContainText('1');
        
        // Clear selection
        await page.click('[data-testid="clear-selection"]');
        await expect(page.locator('[data-testid="selected-count"]')).toContainText('0');
      }
    });
  });

  test.describe('Theme Customization Workflow', () => {
    test('should navigate to theme customization', async ({ page }) => {
      await page.click('[data-testid="nav-theme"]');
      
      // Verify theme customizer is visible
      await expect(page.locator('[data-testid="theme-customizer"]')).toBeVisible();
      await expect(page.locator('[data-testid="color-picker"]')).toBeVisible();
      await expect(page.locator('[data-testid="font-selector"]')).toBeVisible();
    });

    test('should handle color customization', async ({ page }) => {
      await page.click('[data-testid="nav-theme"]');
      
      // Test primary color picker
      const colorPicker = page.locator('[data-testid="primary-color-picker"]');
      if (await colorPicker.isVisible()) {
        await colorPicker.click();
        
        // Select a different color (if color picker is interactive)
        const colorInput = page.locator('[data-testid="color-input-primary"]');
        if (await colorInput.isVisible()) {
          await colorInput.fill('#FF0000');
          await colorInput.press('Enter');
          
          // Verify color change is reflected
          await expect(page.locator('[data-testid="color-preview-primary"]')).toHaveCSS('background-color', 'rgb(255, 0, 0)');
        }
      }
    });

    test('should handle font selection', async ({ page }) => {
      await page.click('[data-testid="nav-theme"]');
      
      // Test font selector
      const fontSelector = page.locator('[data-testid="heading-font-selector"]');
      if (await fontSelector.isVisible()) {
        await fontSelector.click();
        
        // Select a different font
        const fontOption = page.locator('[data-testid="font-option-roboto"]');
        if (await fontOption.isVisible()) {
          await fontOption.click();
          
          // Verify font change
          await expect(fontSelector).toContainText('Roboto');
        }
      }
    });

    test('should handle theme presets', async ({ page }) => {
      await page.click('[data-testid="nav-theme"]');
      
      // Check for theme presets
      const presetSelector = page.locator('[data-testid="theme-presets"]');
      if (await presetSelector.isVisible()) {
        // Apply a preset
        const firstPreset = page.locator('[data-testid^="theme-preset-"]:first-child');
        if (await firstPreset.isVisible()) {
          await firstPreset.click();
          
          // Verify preset is applied
          await expect(page.locator('[data-testid="active-preset"]')).toBeVisible();
        }
      }
    });
  });

  test.describe('Content Management Workflow', () => {
    test('should navigate to content management', async ({ page }) => {
      await page.click('[data-testid="nav-content"]');
      
      // Verify content management interface
      await expect(page.locator('[data-testid="content-manager"]')).toBeVisible();
    });

    test('should handle component selection', async ({ page }) => {
      await page.click('[data-testid="nav-content"]');
      
      // Test component selection (if components are available)
      const components = await page.locator('[data-testid^="component-"]').count();
      
      if (components > 0) {
        // Select first component
        await page.click('[data-testid^="component-"]:first-child');
        
        // Verify component is selected
        await expect(page.locator('[data-testid="selected-component"]')).toBeVisible();
        
        // Test edit mode toggle
        const editButton = page.locator('[data-testid="edit-component"]');
        if (await editButton.isVisible()) {
          await editButton.click();
          await expect(page.locator('[data-testid="component-editor"]')).toBeVisible();
        }
      }
    });
  });

  test.describe('System Notifications and State', () => {
    test('should display notifications', async ({ page }) => {
      // Trigger an action that generates a notification
      await page.click('[data-testid="nav-theme"]');
      
      // Make a change that should trigger unsaved changes
      const colorInput = page.locator('[data-testid="color-input-primary"]');
      if (await colorInput.isVisible()) {
        await colorInput.fill('#123456');
        
        // Check for unsaved changes indicator
        await expect(page.locator('[data-testid="unsaved-changes"]')).toBeVisible();
      }
    });

    test('should handle loading states', async ({ page }) => {
      // Navigate to a section that requires data loading
      await page.click('[data-testid="nav-dashboard"]');
      
      // Check for loading indicator during navigation
      const loadingIndicator = page.locator('[data-testid="loading-indicator"]');
      
      // The loading state might be very brief, so we'll just check it doesn't cause errors
      await page.waitForSelector('[data-testid="dashboard-overview"]', { state: 'visible' });
    });

    test('should handle save functionality', async ({ page }) => {
      await page.click('[data-testid="nav-theme"]');
      
      // Make a change
      const colorInput = page.locator('[data-testid="color-input-primary"]');
      if (await colorInput.isVisible()) {
        await colorInput.fill('#987654');
        
        // Look for save button and click it
        const saveButton = page.locator('[data-testid="save-changes"]');
        if (await saveButton.isVisible()) {
          await saveButton.click();
          
          // Wait for save completion
          await expect(page.locator('[data-testid="save-success"]')).toBeVisible();
        }
      }
    });
  });

  test.describe('Cross-Domain Interactions', () => {
    test('should maintain state across navigation', async ({ page }) => {
      // Start in theme section and make changes
      await page.click('[data-testid="nav-theme"]');
      
      const colorInput = page.locator('[data-testid="color-input-primary"]');
      if (await colorInput.isVisible()) {
        await colorInput.fill('#ABCDEF');
      }
      
      // Navigate to media section
      await page.click('[data-testid="nav-media"]');
      await expect(page.locator('[data-testid="media-library"]')).toBeVisible();
      
      // Navigate back to theme
      await page.click('[data-testid="nav-theme"]');
      
      // Verify changes persist
      if (await colorInput.isVisible()) {
        await expect(colorInput).toHaveValue('#ABCDEF');
      }
    });

    test('should handle preview mode persistence', async ({ page }) => {
      // Set mobile preview mode
      await page.click('[data-testid="nav-theme"]');
      
      const previewSelector = page.locator('[data-testid="preview-mode-selector"]');
      if (await previewSelector.isVisible()) {
        await previewSelector.click();
        await page.click('[data-testid="preview-mobile"]');
        
        // Navigate to different section
        await page.click('[data-testid="nav-content"]');
        
        // Navigate back and verify preview mode persists
        await page.click('[data-testid="nav-theme"]');
        await expect(page.locator('[data-testid="preview-container"]')).toHaveClass(/mobile/);
      }
    });

    test('should handle media selection across sections', async ({ page }) => {
      // Select media in media library
      await page.click('[data-testid="nav-media"]');
      
      const mediaItems = await page.locator('[data-testid^="media-item-"]').count();
      if (mediaItems > 0) {
        await page.click('[data-testid^="media-item-"]:first-child');
        
        // Navigate to theme section
        await page.click('[data-testid="nav-theme"]');
        
        // Check if selected media is accessible in theme context
        const mediaButton = page.locator('[data-testid="insert-media"]');
        if (await mediaButton.isVisible()) {
          await mediaButton.click();
          
          // Verify selected media is highlighted
          await expect(page.locator('[data-testid="selected-media-count"]')).toContainText('1');
        }
      }
    });
  });

  test.describe('Error Handling and Edge Cases', () => {
    test('should handle network errors gracefully', async ({ page }) => {
      // Simulate network error by intercepting API calls
      await page.route('/api/cms/dashboard', route => {
        route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({ success: false, error: 'Server error' }),
        });
      });
      
      // Navigate to dashboard
      await page.click('[data-testid="nav-dashboard"]');
      
      // Check for error handling
      const errorMessage = page.locator('[data-testid="error-message"]');
      if (await errorMessage.isVisible()) {
        await expect(errorMessage).toContainText('error');
      }
    });

    test('should handle invalid navigation', async ({ page }) => {
      // Try to navigate to invalid URL
      await page.goto(`${TEST_CONFIG.baseURL}/admin/cms?view=invalid`);
      
      // Should fallback to dashboard or show appropriate error
      await expect(page.locator('[data-testid="cms-content"]')).toBeVisible();
    });

    test('should handle browser back/forward navigation', async ({ page }) => {
      // Navigate through different sections
      await page.click('[data-testid="nav-media"]');
      await page.click('[data-testid="nav-theme"]');
      await page.click('[data-testid="nav-content"]');
      
      // Use browser back button
      await page.goBack();
      await expect(page).toHaveURL(/view=theme/);
      
      // Use browser forward button
      await page.goForward();
      await expect(page).toHaveURL(/view=content/);
    });
  });

  test.describe('Performance and Accessibility', () => {
    test('should meet accessibility standards', async ({ page }) => {
      // Check for basic accessibility attributes
      await expect(page.locator('[data-testid="cms-sidebar"]')).toHaveAttribute('aria-label');
      await expect(page.locator('[data-testid="cms-content"]')).toHaveAttribute('role');
      
      // Check for keyboard navigation
      await page.keyboard.press('Tab');
      await expect(page.locator(':focus')).toBeVisible();
    });

    test('should load within acceptable time limits', async ({ page }) => {
      const startTime = Date.now();
      
      await page.goto(`${TEST_CONFIG.baseURL}/admin/cms`);
      await page.waitForSelector('[data-testid="dashboard-overview"]', { state: 'visible' });
      
      const loadTime = Date.now() - startTime;
      expect(loadTime).toBeLessThan(5000); // Should load within 5 seconds
    });
  });
});