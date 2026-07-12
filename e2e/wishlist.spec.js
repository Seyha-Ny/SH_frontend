import { test, expect } from '@playwright/test'
import { setupMockApi, setAuth, MOCK_PRODUCTS } from './fixtures.js'

test.describe('Wishlist flow', () => {
  const wishlistItems = []

  test.beforeEach(async ({ page }) => {
    wishlistItems.length = 0
  })

  test('redirects unauthenticated users to auth page', async ({ page }) => {
    await setupMockApi(page, { authenticated: false, wishlistItems })
    await page.goto('/wishlist')
    // Should redirect to /auth?redirect=%2Fwishlist
    await expect(page).toHaveURL(/\/auth/)
    // Auth page shows "Welcome back" as the h1 heading when in login tab
    await expect(page.locator('h1').first()).toContainText('Welcome back', { timeout: 5000 })
  })

  test('shows empty wishlist state when no items saved', async ({ page }) => {
    await setupMockApi(page, { authenticated: true, wishlistItems })
    // Navigate to home first to initialize the app, then set auth
    await page.goto('/')
    await expect(page.locator('h1')).toContainText('Discover Something New')
    await setAuth(page)

    // Now navigate to wishlist (full page reload — auth persists from localStorage)
    await page.goto('/wishlist')
    await expect(page).toHaveURL(/\/wishlist/)

    // Wait for page to finish loading (skeleton disappears)
    await expect(page.getByText('Your wishlist is empty').first()).toBeVisible({ timeout: 8000 })
    await expect(page.getByText('Save your favorite items while shopping.').first()).toBeVisible()
    await expect(page.getByText('Browse Products')).toBeVisible()
  })

  test('adds an item to wishlist from products page and shows it on wishlist page', async ({ page }) => {
    await setupMockApi(page, { authenticated: true, wishlistItems })
    await page.goto('/products')
    await expect(page.locator('text=Wireless Headphones').first()).toBeVisible({ timeout: 5000 })

    // Set auth so wishlist toggle doesn't show "Sign in required" toast
    await setAuth(page)

    // Click the heart wishlist button (aria-label="Add to wishlist")
    const wishlistBtn = page.locator('[aria-label="Add to wishlist"]').first()
    await wishlistBtn.click({ force: true })

    // Wait for the wishlist API call to complete
    await page.waitForResponse(
      (resp) => resp.url().includes('/api/wishlists') && resp.request().method() === 'POST',
      { timeout: 5000 }
    )

    // Toast notification should appear
    await expect(page.getByText('Saved to wishlist').first()).toBeVisible({ timeout: 5000 })

    // Navigate to wishlist page (full reload — mock still intercepts)
    await page.goto('/wishlist')
    await expect(page).toHaveURL(/\/wishlist/)
    // The product should appear in the wishlist
    await expect(page.getByText('Wireless Headphones').first()).toBeVisible({ timeout: 8000 })
  })

  test('removes an item from wishlist', async ({ page }) => {
    // Pre-populate the wishlist with one item
    wishlistItems.push({
      id: 1,
      product_id: 1,
      product: MOCK_PRODUCTS[0],
    })

    await setupMockApi(page, { authenticated: true, wishlistItems })
    // Navigate to home first to initialize, set auth, then navigate to wishlist
    await page.goto('/')
    await expect(page.locator('h1')).toContainText('Discover Something New')
    await setAuth(page)

    await page.goto('/wishlist')
    await expect(page).toHaveURL(/\/wishlist/)
    await expect(page.getByText('Wireless Headphones').first()).toBeVisible({ timeout: 8000 })

    // Click the heart wishlist button (now shows "Remove from wishlist" since item exists)
    const removeBtn = page.locator('[aria-label="Remove from wishlist"]').first()
    await removeBtn.click({ force: true })

    // Wait for the wishlist DELETE API to complete
    await page.waitForResponse(
      (resp) => resp.url().includes('/api/wishlists') && resp.request().method() === 'DELETE',
      { timeout: 5000 }
    )

    // Should show removed toast
    await expect(page.getByText('Removed from wishlist').first()).toBeVisible({ timeout: 5000 })

    // Reload the page to get fresh data from mock (wishlistItems is now empty)
    await page.goto('/wishlist')
    await expect(page.getByText('Your wishlist is empty').first()).toBeVisible({ timeout: 8000 })
  })
})
