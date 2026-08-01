import { test, expect } from '@playwright/test'
import { setupMockApi, setAuth } from './fixtures.js'

test.describe('Orders flow', () => {
  test.beforeEach(async ({ page }) => {
    await setupMockApi(page, { authenticated: true })
    await page.goto('/')
    await expect(page.locator('h1')).toContainText('Discover Something New')
    await setAuth(page)
  })

  test('orders list shows all orders with correct details', async ({ page }) => {
    await page.goto('/orders')
    await expect(page).toHaveURL(/\/orders/)

    // Dashboard stats are visible
    await expect(page.getByText('Total Orders').first()).toBeVisible({ timeout: 5000 })
    await expect(page.getByText('Total Spent').first()).toBeVisible()
    await expect(page.getByText('Account').first()).toBeVisible()

    // Order entries are displayed
    await expect(page.getByText('Order #1').first()).toBeVisible({ timeout: 5000 })
    await expect(page.getByText('Order #2').first()).toBeVisible()
    await expect(page.getByText('Order #3').first()).toBeVisible()

    // Status badges — use .badge class to avoid matching <option> elements in the select dropdown
    const completedBadge = page.locator('.badge:has-text("Completed")').first()
    await expect(completedBadge).toBeVisible()
    const pendingBadge = page.locator('.badge:has-text("Pending")').first()
    await expect(pendingBadge).toBeVisible()
    const cancelledBadge = page.locator('.badge:has-text("Cancelled")').first()
    await expect(cancelledBadge).toBeVisible()

    // Action buttons are present
    await expect(page.getByText('View Details').first()).toBeVisible()
    await expect(page.getByText('Print Invoice').first()).toBeVisible()
    await expect(page.getByText('Request Action').first()).toBeVisible()
  })

  test('filters orders by status', async ({ page }) => {
    await page.goto('/orders')
    await expect(page).toHaveURL(/\/orders/)

    // Wait for orders to load
    await expect(page.locator('.badge:has-text("Completed")').first()).toBeVisible({ timeout: 5000 })

    // Select "Completed" from the status filter dropdown
    await page.selectOption('select', 'completed')

    // Wait for the filter to take effect — the pending badge should disappear
    await expect(page.locator('.badge:has-text("Pending")')).not.toBeVisible({ timeout: 5000 })
  })

  test('navigates to order detail page and shows order info', async ({ page }) => {
    await page.goto('/orders')
    await expect(page).toHaveURL(/\/orders/)
    await expect(page.locator('.badge:has-text("Completed")').first()).toBeVisible({ timeout: 5000 })

    // Click on "View Details" for the first order
    await page.getByText('View Details').first().click()
    // Should navigate to /orders/1
    await expect(page).toHaveURL(/\/orders\/1/)

    // Order detail page should show items and status
    await expect(page.getByText('Order #1').first()).toBeVisible({ timeout: 5000 })
    await expect(page.getByText('Items').first()).toBeVisible()
    await expect(page.getByText('Status Timeline').first()).toBeVisible()

    // Order items are listed
    await expect(page.getByText('Wireless Headphones').first()).toBeVisible()
    await expect(page.getByText('Running Sneakers').first()).toBeVisible()

    // Summary sidebar is visible
    await expect(page.getByText('Print Invoice').first()).toBeVisible()
    await expect(page.getByText('Request Action').first()).toBeVisible()
  })

  test('orders pagination controls not shown when all orders fit on one page', async ({ page }) => {
    await page.goto('/orders')
    await expect(page).toHaveURL(/\/orders/)
    await expect(page.locator('.badge:has-text("Completed")').first()).toBeVisible({ timeout: 5000 })

    // With 3 orders and per_page=10, there should be no pagination controls (page 1 of 1)
    const nextButton = page.locator('button:has-text("Next")')
    const prevButton = page.locator('button:has-text("Previous")')
    await expect(nextButton).toHaveCount(0)
    await expect(prevButton).toHaveCount(0)
  })

  test('shows empty state when user has no orders', async ({ page }) => {
    // Use the orders parameter to override MOCK_ORDERS with an empty array
    await page.unrouteAll()
    await setupMockApi(page, { authenticated: true, orders: [] })

    await page.goto('/orders')
    await expect(page).toHaveURL(/\/orders/)

    // Wait for orders to finish loading — empty state should appear
    await expect(page.getByText('No orders yet').first()).toBeVisible({ timeout: 8000 })
    await expect(page.getByText('Start shopping to see your orders here.').first()).toBeVisible()
    // Use getByRole to target just the link (avoids matching the <p> that contains 'Start shopping')
    await expect(page.getByRole('link', { name: 'Start Shopping' })).toBeVisible()
  })
})

test.describe('Order Actions flow', () => {
  test.beforeEach(async ({ page }) => {
    await setupMockApi(page, { authenticated: true })
    await page.goto('/')
    await expect(page.locator('h1')).toContainText('Discover Something New')
    await setAuth(page)
  })

  test('order actions page loads with order info and action buttons', async ({ page }) => {
    await page.goto('/orders/1/actions')
    await expect(page).toHaveURL(/\/orders\/1\/actions/)

    // Items should be displayed
    await expect(page.getByText('Wireless Headphones').first()).toBeVisible({ timeout: 5000 })
    await expect(page.getByText('Running Sneakers').first()).toBeVisible()

    // Action buttons should be visible in the sidebar
    await expect(page.getByText('Request Cancellation').first()).toBeVisible()
    await expect(page.getByText('Request Return').first()).toBeVisible()
  })

  test('cancellation form shows validation error for empty reason', async ({ page }) => {
    await page.goto('/orders/1/actions')
    await expect(page).toHaveURL(/\/orders\/1\/actions/)
    await expect(page.getByText('Wireless Headphones').first()).toBeVisible({ timeout: 5000 })

    // Click "Request Cancellation"
    await page.getByText('Request Cancellation').first().click()

    // Form should appear with textarea and submit button
    await expect(page.getByText('Request Cancellation').first()).toBeVisible()
    await expect(page.getByText('Please provide a reason for cancellation:')).toBeVisible()

    // Click Submit without filling in reason
    await page.getByText('Submit').click()

    // Should show validation error
    await expect(page.getByText('Please provide a reason for your request.')).toBeVisible()
  })

  test('submits cancellation request successfully', async ({ page }) => {
    await page.goto('/orders/1/actions')
    await expect(page).toHaveURL(/\/orders\/1\/actions/)
    await expect(page.getByText('Wireless Headphones').first()).toBeVisible({ timeout: 5000 })

    // Click "Request Cancellation"
    await page.getByText('Request Cancellation').first().click()

    // Fill in reason in the textarea
    await page.locator('textarea').fill('Changed my mind about this order.')

    // Submit
    await page.getByText('Submit').click()

    // Should show success message
    await expect(page.getByText('Cancellation requested').first()).toBeVisible({ timeout: 5000 })
  })

  test('submits return request successfully', async ({ page }) => {
    await page.goto('/orders/1/actions')
    await expect(page).toHaveURL(/\/orders\/1\/actions/)
    await expect(page.getByText('Wireless Headphones').first()).toBeVisible({ timeout: 5000 })

    // Click "Request Return"
    await page.getByText('Request Return').first().click()

    // Fill in reason
    await page.locator('textarea').fill('Item arrived damaged.')

    // Submit
    await page.getByText('Submit').click()

    // Should show success message
    await expect(page.getByText('Return requested').first()).toBeVisible({ timeout: 5000 })
  })

  test('cancel form button hides the form', async ({ page }) => {
    await page.goto('/orders/1/actions')
    await expect(page).toHaveURL(/\/orders\/1\/actions/)
    await expect(page.getByText('Wireless Headphones').first()).toBeVisible({ timeout: 5000 })

    // Open cancellation form
    await page.getByText('Request Cancellation').first().click()
    await expect(page.getByText('Please provide a reason for cancellation:')).toBeVisible()

    // Click the "Cancel" button that closes the form
    // Use getByRole with exact name to avoid matching "Request Cancellation" (which contains "Cancel" as substring)
    await page.getByRole('button', { name: 'Cancel', exact: true }).click()

    // The form should be hidden (actionType cleared)
    await expect(page.getByText('Please provide a reason for cancellation:')).not.toBeVisible()
  })
})
