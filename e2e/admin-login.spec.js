import { test, expect } from '@playwright/test'

/**
 * Live-backend admin login spec.
 *
 * Unlike the other specs in this directory (which mock the API via
 * fixtures.js), this one talks to the REAL Laravel backend through the Vite
 * proxy: the same storefront form must sign in the admin, establish the web
 * session, and redirect to the /admin dashboard. This is the end-to-end
 * guarantee that "admins sign in with the same form as customers".
 *
 * Requirements:
 *   - Laravel backend running (default http://localhost:8000, see VITE_API_BASE
 *     in .env). The suite self-skips with a clear message when it's unreachable.
 *   - An admin user with a known password (defaults below, overridable via
 *     ADMIN_EMAIL / ADMIN_PASSWORD env vars).
 *
 * Note: the backend login route is throttled (5 requests/minute), so re-running
 * this spec repeatedly within a minute (e.g. with --retries or --repeat-each)
 * can hit a 429. A single run stays well under the limit.
 */
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@ecommerce.com'
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123'
const BACKEND_BASE = process.env.BACKEND_BASE || 'http://localhost:8000'

test.describe('Admin login (live backend)', () => {
  test.beforeAll(async () => {
    // Any HTTP response (200 dashboard, 302 → /admin/login, 401…) proves the
    // backend is alive; a network failure means we skip rather than fail on an
    // environment issue.
    let up = false
    try {
      const res = await fetch(`${BACKEND_BASE}/admin/dashboard`, { redirect: 'manual' })
      up = res.status >= 200 && res.status < 500
    } catch {
      up = false
    }
    test.skip(!up, `Laravel backend not reachable at ${BACKEND_BASE} (the Vite preview proxy must also point there via VITE_API_BASE) — skipping live admin login test`)
  })

  test('admin signs in through the storefront form and lands on the admin dashboard', async ({ page }) => {
    await page.goto('/auth', { waitUntil: 'domcontentloaded' })

    // The sign-in form renders (the router only bounces /auth → home when a
    // stale token exists; fresh test contexts never have one).
    await expect(page.locator('h1').first()).toContainText('Welcome back', { timeout: 15000 })

    await page.locator('input[type="email"]').fill(ADMIN_EMAIL)
    await page.locator('input[type="password"]').fill(ADMIN_PASSWORD)
    await page.locator('button[type="submit"]').click()

    // Unified authentication: admins are sent to the Laravel admin panel
    // (cross-origin full page load, authenticated via the session cookie).
    await page.waitForURL(/\/admin\/dashboard/, { timeout: 20000 })
    await expect(page).toHaveTitle(/Dashboard/i)
  })

  test('rejects invalid credentials with an error banner and stays on the form', async ({ page }) => {
    await page.goto('/auth', { waitUntil: 'domcontentloaded' })
    await expect(page.locator('h1').first()).toContainText('Welcome back', { timeout: 15000 })

    await page.locator('input[type="email"]').fill(ADMIN_EMAIL)
    await page.locator('input[type="password"]').fill('definitely-wrong-password')
    await page.locator('button[type="submit"]').click()

    // The backend responds 422 with "The provided credentials are incorrect."
    // and the form shows the field error under the email input.
    await expect(page.getByText('The provided credentials are incorrect.').first()).toBeVisible({ timeout: 15000 })
    await expect(page).toHaveURL(/\/auth/)
  })
})
