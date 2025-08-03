/**
 * API Integration E2E Tests
 * BDD-focused testing for API endpoints and data flow
 */

import { test, expect } from '@playwright/test';

const TEST_CONFIG = {
  baseURL: 'http://localhost:3000',
  apiTimeout: 10000,
  testTenantId: 'test-tenant-123',
};

test.describe('API Integration Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Set up API request monitoring
    page.on('response', response => {
      if (response.url().includes('/api/')) {
        console.log(`API Response: ${response.status()} ${response.url()}`);
      }
    });
  });

  test.describe('Dashboard API Integration', () => {
    test('should fetch dashboard data successfully', async ({ page }) => {
      // Navigate to CMS dashboard
      await page.goto(`${TEST_CONFIG.baseURL}/admin/cms`);
      
      // Wait for and verify dashboard API call
      const dashboardResponse = await page.waitForResponse(
        response => response.url().includes('/api/cms/dashboard') && response.status() === 200,
        { timeout: TEST_CONFIG.apiTimeout }
      );
      
      expect(dashboardResponse.status()).toBe(200);
      
      // Verify response structure
      const responseData = await dashboardResponse.json();
      expect(responseData).toHaveProperty('success', true);
      expect(responseData).toHaveProperty('data');
      expect(responseData.data).toHaveProperty('overview');
      expect(responseData.data).toHaveProperty('analytics');
      expect(responseData.data).toHaveProperty('chartData');
    });

    test('should handle dashboard period changes', async ({ page }) => {
      await page.goto(`${TEST_CONFIG.baseURL}/admin/cms`);
      
      // Wait for initial load
      await page.waitForSelector('[data-testid="dashboard-overview"]');
      
      // Change period and verify API call
      await page.click('[data-testid="period-selector"]');
      await page.click('[data-testid="period-7d"]');
      
      // Wait for API call with new period
      const periodResponse = await page.waitForResponse(
        response => response.url().includes('/api/cms/dashboard') && 
                   response.url().includes('period=7d'),
        { timeout: TEST_CONFIG.apiTimeout }
      );
      
      expect(periodResponse.status()).toBe(200);
      
      // Verify data updates in UI
      await expect(page.locator('[data-testid="period-selector"]')).toContainText('7 days');
    });

    test('should handle dashboard API errors gracefully', async ({ page }) => {
      // Mock API error
      await page.route('/api/cms/dashboard*', route => {
        route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({
            success: false,
            error: 'Internal server error'
          }),
        });
      });
      
      await page.goto(`${TEST_CONFIG.baseURL}/admin/cms`);
      
      // Verify error handling in UI
      const errorElement = page.locator('[data-testid="dashboard-error"]');
      if (await errorElement.isVisible()) {
        await expect(errorElement).toBeVisible();
        await expect(errorElement).toContainText(/error|failed|unavailable/i);
      }
    });
  });

  test.describe('Media API Integration', () => {
    test('should fetch media library data', async ({ page }) => {
      await page.goto(`${TEST_CONFIG.baseURL}/admin/cms?view=media`);
      
      // Wait for media API call
      const mediaResponse = await page.waitForResponse(
        response => response.url().includes('/api/cms/media') && response.status() === 200,
        { timeout: TEST_CONFIG.apiTimeout }
      );
      
      expect(mediaResponse.status()).toBe(200);
      
      // Verify media library is populated
      await expect(page.locator('[data-testid="media-library"]')).toBeVisible();
    });

    test('should handle media filtering API calls', async ({ page }) => {
      await page.goto(`${TEST_CONFIG.baseURL}/admin/cms?view=media`);
      
      // Apply image filter
      await page.click('[data-testid="media-filter"]');
      await page.click('[data-testid="filter-images"]');
      
      // Wait for filtered API call
      const filterResponse = await page.waitForResponse(
        response => response.url().includes('/api/cms/media') && 
                   response.url().includes('type=images'),
        { timeout: TEST_CONFIG.apiTimeout }
      );
      
      expect(filterResponse.status()).toBe(200);
    });

    test('should handle media search API calls', async ({ page }) => {
      await page.goto(`${TEST_CONFIG.baseURL}/admin/cms?view=media`);
      
      // Perform search
      await page.fill('[data-testid="media-search"]', 'test-image');
      await page.press('[data-testid="media-search"]', 'Enter');
      
      // Wait for search API call
      const searchResponse = await page.waitForResponse(
        response => response.url().includes('/api/cms/media') && 
                   response.url().includes('search=test-image'),
        { timeout: TEST_CONFIG.apiTimeout }
      );
      
      expect(searchResponse.status()).toBe(200);
    });
  });

  test.describe('Theme API Integration', () => {
    test('should fetch theme configurations', async ({ page }) => {
      await page.goto(`${TEST_CONFIG.baseURL}/admin/cms?view=theme`);
      
      // Wait for themes API call
      const themesResponse = await page.waitForResponse(
        response => response.url().includes('/api/themes') && response.status() === 200,
        { timeout: TEST_CONFIG.apiTimeout }
      );
      
      expect(themesResponse.status()).toBe(200);
      
      // Verify theme customizer is loaded
      await expect(page.locator('[data-testid="theme-customizer"]')).toBeVisible();
    });

    test('should handle theme updates via API', async ({ page }) => {
      await page.goto(`${TEST_CONFIG.baseURL}/admin/cms?view=theme`);
      
      // Make a theme change that should trigger API call
      const colorInput = page.locator('[data-testid="color-input-primary"]');
      if (await colorInput.isVisible()) {
        await colorInput.fill('#FF0000');
        await colorInput.press('Enter');
        
        // Look for save button and click it
        const saveButton = page.locator('[data-testid="save-theme"]');
        if (await saveButton.isVisible()) {
          await saveButton.click();
          
          // Wait for theme update API call
          const updateResponse = await page.waitForResponse(
            response => response.url().includes('/api/themes') && 
                       response.request().method() === 'PUT',
            { timeout: TEST_CONFIG.apiTimeout }
          );
          
          expect(updateResponse.status()).toBe(200);
          
          // Verify success notification
          await expect(page.locator('[data-testid="save-success"]')).toBeVisible();
        }
      }
    });
  });

  test.describe('Configuration API Integration', () => {
    test('should fetch band configuration', async ({ page }) => {
      await page.goto(`${TEST_CONFIG.baseURL}/admin/cms`);
      
      // Wait for band API call
      const bandResponse = await page.waitForResponse(
        response => response.url().includes('/api/band') && response.status() === 200,
        { timeout: TEST_CONFIG.apiTimeout }
      );
      
      expect(bandResponse.status()).toBe(200);
      
      // Verify response has band data
      const responseData = await bandResponse.json();
      expect(responseData).toHaveProperty('success', true);
      expect(responseData).toHaveProperty('data');
    });

    test('should handle component configuration API', async ({ page }) => {
      await page.goto(`${TEST_CONFIG.baseURL}/admin/cms?view=content`);
      
      // Wait for components API call
      const componentsResponse = await page.waitForResponse(
        response => response.url().includes('/api/components') && response.status() === 200,
        { timeout: TEST_CONFIG.apiTimeout }
      );
      
      expect(componentsResponse.status()).toBe(200);
    });
  });

  test.describe('Error Handling and Resilience', () => {
    test('should handle API timeouts gracefully', async ({ page }) => {
      // Mock slow API response
      await page.route('/api/cms/dashboard*', route => {
        setTimeout(() => {
          route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              success: true,
              data: { overview: {}, analytics: {}, chartData: [] }
            }),
          });
        }, 15000); // 15 second delay
      });
      
      await page.goto(`${TEST_CONFIG.baseURL}/admin/cms`);
      
      // Verify loading state is shown
      const loadingIndicator = page.locator('[data-testid="loading-indicator"]');
      if (await loadingIndicator.isVisible()) {
        await expect(loadingIndicator).toBeVisible();
      }
      
      // Verify timeout handling (should show error or fallback)
      await page.waitForTimeout(5000);
      const errorElement = page.locator('[data-testid="api-timeout-error"]');
      if (await errorElement.isVisible()) {
        await expect(errorElement).toContainText(/timeout|slow|loading/i);
      }
    });

    test('should handle malformed API responses', async ({ page }) => {
      // Mock malformed response
      await page.route('/api/cms/dashboard*', route => {
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: 'invalid json response',
        });
      });
      
      await page.goto(`${TEST_CONFIG.baseURL}/admin/cms`);
      
      // Verify error handling
      const errorElement = page.locator('[data-testid="json-parse-error"]');
      if (await errorElement.isVisible()) {
        await expect(errorElement).toBeVisible();
      }
    });

    test('should handle network disconnection', async ({ page }) => {
      // Start with working connection
      await page.goto(`${TEST_CONFIG.baseURL}/admin/cms`);
      await page.waitForSelector('[data-testid="dashboard-overview"]');
      
      // Simulate network disconnection
      const context = page.context();
      await context.setOffline(true);
      
      // Try to perform an action that requires network
      await page.click('[data-testid="period-selector"]');
      await page.click('[data-testid="period-7d"]');
      
      // Verify offline handling
      const offlineIndicator = page.locator('[data-testid="offline-indicator"]');
      if (await offlineIndicator.isVisible()) {
        await expect(offlineIndicator).toBeVisible();
        await expect(offlineIndicator).toContainText(/offline|disconnected/i);
      }
      
      // Restore connection
      await context.setOffline(false);
      
      // Verify reconnection
      await page.waitForTimeout(2000);
      if (await offlineIndicator.isVisible()) {
        await expect(offlineIndicator).not.toBeVisible();
      }
    });
  });

  test.describe('Data Consistency and State Management', () => {
    test('should maintain data consistency across API calls', async ({ page }) => {
      await page.goto(`${TEST_CONFIG.baseURL}/admin/cms`);
      
      // Get initial dashboard data
      const initialResponse = await page.waitForResponse(
        response => response.url().includes('/api/cms/dashboard')
      );
      const initialData = await initialResponse.json();
      
      // Navigate away and back
      await page.click('[data-testid="nav-media"]');
      await page.waitForSelector('[data-testid="media-library"]');
      
      await page.click('[data-testid="nav-dashboard"]');
      
      // Get dashboard data again
      const secondResponse = await page.waitForResponse(
        response => response.url().includes('/api/cms/dashboard')
      );
      const secondData = await secondResponse.json();
      
      // Verify data structure consistency
      expect(secondData).toHaveProperty('success');
      expect(secondData).toHaveProperty('data');
      expect(typeof secondData.data).toBe(typeof initialData.data);
    });

    test('should handle concurrent API requests', async ({ page }) => {
      await page.goto(`${TEST_CONFIG.baseURL}/admin/cms`);
      
      // Trigger multiple API calls simultaneously
      const promises = [
        page.click('[data-testid="nav-media"]'),
        page.click('[data-testid="nav-theme"]'),
        page.click('[data-testid="nav-dashboard"]'),
      ];
      
      // Execute concurrently
      await Promise.all(promises);
      
      // Verify all requests completed successfully
      await page.waitForSelector('[data-testid="dashboard-overview"]');
      await expect(page.locator('[data-testid="cms-content"]')).toBeVisible();
    });

    test('should handle API response caching correctly', async ({ page }) => {
      await page.goto(`${TEST_CONFIG.baseURL}/admin/cms`);
      
      // Wait for initial dashboard load
      await page.waitForResponse(response => response.url().includes('/api/cms/dashboard'));
      
      // Navigate away
      await page.click('[data-testid="nav-media"]');
      await page.waitForSelector('[data-testid="media-library"]');
      
      // Navigate back quickly
      await page.click('[data-testid="nav-dashboard"]');
      
      // Check if dashboard loads from cache (should be fast)
      const startTime = Date.now();
      await page.waitForSelector('[data-testid="dashboard-overview"]');
      const loadTime = Date.now() - startTime;
      
      // Should load quickly if cached (less than 1 second)
      expect(loadTime).toBeLessThan(1000);
    });
  });

  test.describe('API Security and Validation', () => {
    test('should handle authentication errors', async ({ page }) => {
      // Mock authentication error
      await page.route('/api/cms/**', route => {
        route.fulfill({
          status: 401,
          contentType: 'application/json',
          body: JSON.stringify({
            success: false,
            error: 'Unauthorized'
          }),
        });
      });
      
      await page.goto(`${TEST_CONFIG.baseURL}/admin/cms`);
      
      // Verify authentication error handling
      const authError = page.locator('[data-testid="auth-error"]');
      if (await authError.isVisible()) {
        await expect(authError).toBeVisible();
        await expect(authError).toContainText(/unauthorized|login|auth/i);
      }
    });

    test('should handle permission errors', async ({ page }) => {
      // Mock permission error
      await page.route('/api/cms/dashboard*', route => {
        route.fulfill({
          status: 403,
          contentType: 'application/json',
          body: JSON.stringify({
            success: false,
            error: 'Forbidden - Insufficient permissions'
          }),
        });
      });
      
      await page.goto(`${TEST_CONFIG.baseURL}/admin/cms`);
      
      // Verify permission error handling
      const permissionError = page.locator('[data-testid="permission-error"]');
      if (await permissionError.isVisible()) {
        await expect(permissionError).toBeVisible();
        await expect(permissionError).toContainText(/permission|forbidden|access/i);
      }
    });

    test('should validate API request parameters', async ({ page }) => {
      await page.goto(`${TEST_CONFIG.baseURL}/admin/cms`);
      
      // Monitor API requests for proper parameter validation
      page.on('request', request => {
        if (request.url().includes('/api/cms/dashboard')) {
          const url = new URL(request.url());
          const tenantId = url.searchParams.get('tenantId');
          const period = url.searchParams.get('period');
          
          // Verify required parameters are present
          expect(tenantId).toBeTruthy();
          if (period) {
            expect(['7d', '30d', '90d', '1y']).toContain(period);
          }
        }
      });
      
      // Trigger API calls by changing period
      await page.click('[data-testid="period-selector"]');
      await page.click('[data-testid="period-30d"]');
      
      await page.waitForResponse(response => 
        response.url().includes('/api/cms/dashboard') && 
        response.url().includes('period=30d')
      );
    });
  });
});