import { test, expect } from '@playwright/test'
import { setupMockApi, populateCart, setAuth, MOCK_PRODUCTS } from './fixtures.js'

const MOBILE_VIEWPORT = { width: 375, height: 667 }

test.describe('Mobile responsive layout', () => {
  test.use({ viewport: MOBILE_VIEWPORT })

  test.beforeEach(async ({ page }) => {
    await setupMockApi(page)
    await page.goto('/')
    await expect(page.locator('h1')).toContainText('Discover Something New')
  })

  test('sidebar opens and closes on mobile, shows navigation links', async ({ page }) => {
    const menuButton = page.locator('[aria-label="Open menu"]')
    await expect(menuButton).toBeVisible()

    const sidebar = page.locator('aside.lg\\:hidden')
    await expect(sidebar).toHaveClass(/-translate-x-full/)

    // Open sidebar
    await menuButton.click()
    await expect(sidebar).toHaveClass(/translate-x-0/)

    // Verify nav items within the sidebar
    await expect(sidebar.getByText('Home')).toBeVisible()
    await expect(sidebar.getByText('Shop')).toBeVisible()
    await expect(sidebar.getByText('Wishlist')).toBeVisible()
    await expect(sidebar.getByText('Cart')).toBeVisible()

    // Close using the close button
    await sidebar.locator('[aria-label="Close sidebar"]').click()
    await expect(sidebar).toHaveClass(/-translate-x-full/)
  })

  test('sidebar closes when navigating via router link', async ({ page }) => {
    await page.locator('[aria-label="Open menu"]').click()
    const sidebar = page.locator('aside.lg\\:hidden')
    await expect(sidebar).toHaveClass(/translate-x-0/)

    // Use evaluate to navigate (returns the router.push promise to await navigation)
    await page.evaluate(() => {
      const app = document.querySelector('#app').__vue_app__
      const router = app.config.globalProperties.$router
      if (router) return router.push('/products')
    })
    await expect(page).toHaveURL(/\/products/)

    // Sidebar should close after navigation
    await expect(sidebar).toHaveClass(/-translate-x-full/)
  })

  test('mobile filter drawer opens and closes on products page', async ({ page }) => {
    await page.evaluate(() => {
      const app = document.querySelector('#app').__vue_app__
      const router = app.config.globalProperties.$router
      if (router) return router.push('/products')
    })
    await expect(page).toHaveURL(/\/products/)
    await expect(page.locator('text=Wireless Headphones').first()).toBeVisible({ timeout: 5000 })

    // "Show Filters" button should be visible on mobile
    const filterButton = page.locator('button:has-text("Show Filters")')
    await expect(filterButton).toBeVisible()

    // Open the filter drawer
    await filterButton.click()

    // Verify filter panel content — use .first() to avoid strict mode with duplicate "Category" labels
    await expect(page.getByText('Category').first()).toBeVisible()
    await expect(page.getByText('Price range').first()).toBeVisible()

    // Close using the X button
    // Scope to the filter drawer (has lg:hidden) — the bare .fixed.inset-0.z-50
    // selector also matches the Toast container.
    const closeBtn = page.locator('.fixed.inset-0.z-50.lg\\:hidden button').first()
    await closeBtn.click()

    // Filter drawer should close (v-if removes container from DOM)
    await expect(page.locator('.fixed.inset-0.z-50.lg\\:hidden')).not.toBeVisible()
  })

  test('mobile filter drawer closes when clicking backdrop', async ({ page }) => {
    await page.goto('/products')
    await expect(page.locator('text=Wireless Headphones').first()).toBeVisible({ timeout: 5000 })

    // Open filter drawer
    await page.locator('button:has-text("Show Filters")').click()
    await expect(page.getByText('Category').first()).toBeVisible()

    // Click the backdrop overlay at the far left (away from the drawer which slides from right)
    const overlayContainer = page.locator('.fixed.inset-0.z-50.lg\\:hidden').first()
    await overlayContainer.click({ position: { x: 10, y: 10 } })

    // Filter drawer should close (scoped to drawer; .fixed.inset-0.z-50 also matches the Toast container)
    await expect(page.locator('.fixed.inset-0.z-50.lg\\:hidden')).not.toBeVisible()
  })

  test('bottom cart bar visible on mobile when cart has items', async ({ page }) => {
    await page.goto('/products')
    await expect(page.locator('text=Wireless Headphones').first()).toBeVisible({ timeout: 5000 })

    // Add item to cart
    await page.locator('[aria-label="Add to cart"]').first().click({ force: true })
    await page.waitForResponse(
      (resp) => resp.url().includes('/api/cart') && resp.request().method() === 'POST',
      { timeout: 5000 }
    )

    // Navigate to cart via navbar cart icon
    await page.locator('[aria-label="Shopping Cart"]').click()
    await expect(page).toHaveURL(/\/cart/)

    // Wait for cart items to render
    await expect(page.getByText('Wireless Headphones').first()).toBeVisible({ timeout: 5000 })

    // Verify mobile bottom bar — total text and checkout link
    await expect(page.getByText(/Total.*items/)).toBeVisible()
    await expect(page.getByRole('link', { name: 'Checkout', exact: true })).toBeVisible()
  })

  test('bottom checkout bar visible on mobile with items', async ({ page }) => {
    // Re-configure mock to return authenticated user (prevents /api/me from logging out
    // after auth store initialization on page reload)
    await page.unrouteAll()
    await setupMockApi(page, { authenticated: true })
    await setAuth(page)

    await page.goto('/checkout')
    await page.waitForLoadState('networkidle')

    // Populate cart store directly
    await populateCart(page, [
      { id: 1, product_id: 1, quantity: 2, product: MOCK_PRODUCTS[0] },
      { id: 2, product_id: 2, quantity: 1, product: MOCK_PRODUCTS[1] },
    ])

    // Checkout page should show items
    await expect(page.getByText('Wireless Headphones').first()).toBeVisible({ timeout: 5000 })

    // Verify mobile bottom bar — total and "Pay Now" button
    await expect(page.getByText('Pay Now').first()).toBeVisible()
  })
})
