import { test, expect } from '@playwright/test'
import { setupMockApi } from './fixtures.js'

test.describe('Browsing products', () => {
  test.beforeEach(async ({ page }) => {
    await setupMockApi(page)
    await page.goto('/')
  })

  test('homepage loads with hero section and featured products', async ({ page }) => {
    // Hero section is visible
    await expect(page.locator('h1')).toContainText('Discover Something New')
    await expect(page.getByText('Shop Now')).toBeVisible()

    // Categories are displayed
    await expect(page.getByText('Electronics').first()).toBeVisible()
    await expect(page.getByText('Fashion').first()).toBeVisible()
    await expect(page.getByText('Home & Living').first()).toBeVisible()
    await expect(page.getByText('Sports').first()).toBeVisible()

    // Featured products load (at least one product card visible)
    await expect(page.locator('text=Wireless Headphones').first()).toBeVisible({ timeout: 5000 })
    await expect(page.locator('text=Running Sneakers').first()).toBeVisible()
  })

  test('navigates to products page and shows all products', async ({ page }) => {
    // Click "View All" link
    await page.getByText('View all').first().click()

    // Should be on /products
    await expect(page).toHaveURL(/\/products/)

    // All products are listed
    await expect(page.locator('text=Wireless Headphones').first()).toBeVisible({ timeout: 5000 })
    await expect(page.locator('text=Bluetooth Speaker').first()).toBeVisible()
    await expect(page.locator('text=Denim Jacket').first()).toBeVisible()
  })

  test('can navigate to a specific product via URL', async ({ page }) => {
    // Navigate to products page via "View all" link (client-side navigation preserves mock routes)
    await page.getByText('View all').first().click()
    await expect(page).toHaveURL(/\/products/)

    // Wait for products to load
    await expect(page.locator('text=Wireless Headphones').first()).toBeVisible({ timeout: 5000 })

    // Click the first "Wireless Headphones" link (inside a product card)
    // Use force:true to bypass Vue animation stability checks (animate-slide-up / stagger)
    const productLink = page.locator('text=Wireless Headphones').first()
    await productLink.click({ force: true })

    // Should navigate to product detail page
    await expect(page).toHaveURL(/\/products\/1/)

    // Product content actually renders — this guards against the
    // /api/products/:id/reviews mock trap: if reviews 404'd, the Promise.all in
    // ProductDetail.vue would reject and the page would stay on its skeleton.
    await expect(page.locator('h1')).toContainText('Wireless Headphones', { timeout: 5000 })
    await expect(page.getByText('Add to Cart').first()).toBeVisible()
  })
})
