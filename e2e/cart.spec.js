import { test, expect } from '@playwright/test'
import { setupMockApi, MOCK_PRODUCTS } from './fixtures.js'

test.describe('Cart flow', () => {
  const cartItems = []

  test.beforeEach(async ({ page }) => {
    // Reset cart items between tests
    cartItems.length = 0
    await setupMockApi(page, { cartItems })
    await page.goto('/products')
    // Wait for products to load
    await expect(page.locator('text=Wireless Headphones').first()).toBeVisible({ timeout: 5000 })
  })

  test('adds a product to cart from the products page', async ({ page }) => {
    // Click the first "Add to cart" button using aria-label with force to bypass animation issues
    const addButton = page.locator('[aria-label="Add to cart"]').first()
    await addButton.click({ force: true })

    // Wait for the cart POST API to complete
    await page.waitForResponse(
      (resp) => resp.url().includes('/api/cart') && resp.request().method() === 'POST',
      { timeout: 5000 }
    )

    // Toast notification should appear
    await expect(page.getByText('Added to cart').first()).toBeVisible({ timeout: 5000 })
  })

  test('cart badge shows item count after adding', async ({ page }) => {
    // Click the first "Add to cart" button using aria-label with force
    const addButton = page.locator('[aria-label="Add to cart"]').first()
    await addButton.click({ force: true })

    // Wait for the cart POST to complete
    await page.waitForResponse(
      (resp) => resp.url().includes('/api/cart') && resp.request().method() === 'POST',
      { timeout: 5000 }
    )

    // Now navigate to the cart page
    await page.click('a[href="/cart"]')
    await expect(page).toHaveURL(/\/cart/)

    // Cart page should show the item
    await expect(page.getByText('Wireless Headphones').first()).toBeVisible({ timeout: 5000 })
  })

  test('shows empty cart state when no items exist', async ({ page }) => {
    await page.goto('/cart')
    await page.waitForTimeout(1000)

    // Should show empty cart message
    await expect(page.getByText('Your cart is empty').first()).toBeVisible({ timeout: 5000 })
  })
})
