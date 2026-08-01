import { test, expect } from '@playwright/test'
import { setupMockApi, populateCart, setAuth, MOCK_PRODUCTS } from './fixtures.js'

test.describe('Checkout flow', () => {
  const cartItems = [
    { id: 1, product_id: 1, quantity: 2, product: MOCK_PRODUCTS[0] },
    { id: 2, product_id: 2, quantity: 1, product: MOCK_PRODUCTS[1] },
  ]

  test.beforeEach(async ({ page }) => {
    await setupMockApi(page, { authenticated: true, cartItems })

    // Start at home page so the SPA is initialized
    await page.goto('/')
    await expect(page.locator('h1')).toContainText('Discover Something New')

    // Populate auth store (writes to localStorage + Pinia patch)
    await setAuth(page)

    // Navigate to checkout (full page reload — auth persists via localStorage,
    // but cart store resets. We re-populate cart after navigation.)
    await page.goto('/checkout')
    await page.waitForLoadState('networkidle')

    // Populate cart store AFTER navigation (bypasses API layer)
    await populateCart(page, cartItems)
  })

  test('checkout page shows order items and summary', async ({ page }) => {
    // Order items are displayed via the Pinia store
    await expect(page.getByText('Wireless Headphones').first()).toBeVisible({ timeout: 5000 })
    await expect(page.getByText('Running Sneakers').first()).toBeVisible()

    // Order summary shows subtotal
    await expect(page.getByText('Subtotal').first()).toBeVisible()

    // Shipping method selector is present
    await expect(page.locator('select').first()).toBeVisible()
  })

  test('checkout requires shipping details before payment', async ({ page }) => {
    await expect(page.getByText('Wireless Headphones').first()).toBeVisible({ timeout: 5000 })

    // Click the "Proceed to Payment" button without filling details
    const payButton = page.locator('button:has-text("Proceed to Payment")')
    await payButton.click()

    // Should show validation error (app shows a global error message listing the invalid fields)
    await expect(page.getByText('Please fix the highlighted fields below.').first()).toBeVisible({ timeout: 5000 })
  })

  test('submits order with valid shipping details and redirects to Stripe', async ({ page }) => {
    await expect(page.getByText('Wireless Headphones').first()).toBeVisible({ timeout: 5000 })

    // Fill shipping details
    await page.fill('input[placeholder="123 Main Street"]', '456 Oak Avenue')
    await page.fill('input[placeholder="City"]', 'San Francisco')
    await page.fill('input[placeholder="12345"]', '94105')
    await page.fill('input[placeholder="+1 234 567 890"]', '+1 415 555 0000')

    // Apply a coupon
    await page.fill('input[placeholder="WELCOME10"]', 'SAVE10')
    await page.click('button:has-text("Apply")')

    // Should show coupon applied message
    await expect(page.getByText('Coupon applied').first()).toBeVisible({ timeout: 5000 })

    // Submit the order — mock intercepts /api/payment/stripe-session
    // Set up waitForResponse BEFORE clicking to avoid race condition with instant mock
    const payButton = page.locator('button:has-text("Proceed to Payment")')
    const stripeResponse = page.waitForResponse(
      (resp) => resp.url().includes('/stripe-session') && resp.status() === 200,
      { timeout: 5000 }
    )
    await payButton.click()
    await stripeResponse
  })
})
