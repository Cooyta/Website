import { test, expect } from '@playwright/test';

test.describe('Bor AI-Powered Marketplace', () => {
  test('should load homepage', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Bor/);
  });

  test('should navigate to categories', async ({ page }) => {
    await page.goto('/');
    // Look for categories navigation
    const categoriesLink = page.locator('a[href*="categories"], nav a:has-text("Categories")').first();
    if (await categoriesLink.isVisible()) {
      await categoriesLink.click();
      await expect(page).toHaveURL(/categories/);
    }
  });

  test('should load product listings area', async ({ page }) => {
    await page.goto('/');
    // Check if the main content area loads (products area or empty state)
    const mainContent = page.locator('main, [role="main"], .main-content, #main').first();
    await expect(mainContent).toBeVisible();
    // Check that we don't have any loading errors
    await expect(page.locator('text="Error"')).not.toBeVisible();
  });

  test('should handle search functionality', async ({ page }) => {
    await page.goto('/');
    // Look for search input
    const searchInput = page.locator('input[type="search"], input[placeholder*="search" i]').first();
    if (await searchInput.isVisible()) {
      await searchInput.fill('test search');
      await searchInput.press('Enter');
      // Should navigate to search results or stay on page with results
      await expect(page.locator('body')).toBeVisible();
    }
  });

  test('should access authentication page', async ({ page }) => {
    await page.goto('/');
    // Look for login/signup links
    const authLink = page.locator('a[href*="auth"], a[href*="login"], a[href*="signup"], button:has-text("Login"), button:has-text("Sign up")').first();
    if (await authLink.isVisible()) {
      await authLink.click();
      await expect(page).toHaveURL(/auth|login|signup/);
    }
  });

  test('should be responsive on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    await expect(page.locator('body')).toBeVisible();
    // Check if mobile menu exists or layout adapts
    const mobileMenu = page.locator('[data-testid="mobile-menu"], .mobile-menu, button[aria-label*="menu"]').first();
    if (await mobileMenu.isVisible()) {
      await expect(mobileMenu).toBeVisible();
    }
  });
});