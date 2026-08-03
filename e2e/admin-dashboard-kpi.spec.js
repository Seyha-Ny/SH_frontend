import { test, expect } from '@playwright/test'

/**
 * Live-backend admin dashboard KPI spec.
 *
 * Guards the dashboard redesign: the KPI band must keep its three-level
 * hierarchy (dark Revenue hero → Orders primary card → quieter secondary
 * stat cards) and all of its pieces must render — sparkline canvases,
 * quick-action links, and the hero/orders layout at xl breakpoints.
 *
 * Like admin-login.spec.js this talks to the REAL Laravel backend through the
 * Vite proxy: it signs in through the storefront form, lands on the /admin
 * dashboard, and asserts on the rendered KPI band.
 *
 * Requirements:
 *   - Laravel backend running (default http://localhost:8000, see VITE_API_BASE
 *     in .env). The suite self-skips with a clear message when it's unreachable.
 *   - An admin user with a known password (defaults below, overridable via
 *     ADMIN_EMAIL / ADMIN_PASSWORD env vars).
 *
 * Note: the backend login route is throttled per account (10 attempts/minute
 * keyed by email — see AppServiceProvider). This spec logs in once per test
 * (2 tests), so a single run with admin-login.spec.js (4 logins) stays at ~6
 * attempts — comfortably under the limit.
 */
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@ecommerce.com'
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123'
const BACKEND_BASE = process.env.BACKEND_BASE || 'http://localhost:8000'

async function signInAsAdmin(page) {
  await page.goto('/auth', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('h1').first()).toContainText('Welcome back', { timeout: 15000 })
  await page.locator('input[type="email"]').fill(ADMIN_EMAIL)
  await page.locator('input[type="password"]').fill(ADMIN_PASSWORD)
  await page.locator('button[type="submit"]').click()
  await page.waitForURL(/\/admin\/dashboard/, { timeout: 20000 })
  await expect(page).toHaveTitle(/Dashboard/i)
}

test.describe('Admin dashboard KPI band (live backend)', () => {
  test.beforeAll(async () => {
    // Any HTTP response (200 dashboard, 302 → /auth, 401…) proves the
    // backend is alive; a network failure means we skip rather than fail on an
    // environment issue.
    let up = false
    try {
      const res = await fetch(`${BACKEND_BASE}/admin/dashboard`, { redirect: 'manual' })
      up = res.status >= 200 && res.status < 500
    } catch {
      up = false
    }
    test.skip(!up, `Laravel backend not reachable at ${BACKEND_BASE} (the Vite preview proxy must also point there via VITE_API_BASE) — skipping live admin dashboard KPI test`)
  })

  test('renders the revenue hero, orders primary card, and secondary stat cards', async ({ page }) => {
    await signInAsAdmin(page)

    // ── Revenue hero (col-xl-8, dark featured card with sparkline) ──
    const hero = page.locator('.col-xl-8 .kpi-hero')
    await expect(hero).toBeVisible()
    await expect(hero.locator('.kpi-hero-label')).toHaveText('Total Revenue')
    await expect(hero.locator('.kpi-hero-value')).toContainText('$')
    await expect(hero.locator('.kpi-hero-link')).toContainText('View Orders')
    // The hero sparkline must have actually been drawn (Chart.js gives the
    // canvas a real size only after render).
    const heroSparkBox = await hero.locator('#revenueSpark').boundingBox()
    expect(heroSparkBox && heroSparkBox.width > 50).toBeTruthy()

    // ── Orders primary card (col-xl-4, sparkline + quick action) ──
    const ordersCard = page.locator('.col-xl-4 .stat-card').filter({ hasText: 'Total Orders' })
    await expect(ordersCard).toBeVisible()
    await expect(ordersCard.locator('.value')).toBeVisible()
    await expect(ordersCard.locator('#ordersSpark')).toBeVisible()
    const ordersSparkBox = await ordersCard.locator('#ordersSpark').boundingBox()
    expect(ordersSparkBox && ordersSparkBox.width > 50).toBeTruthy()
    await expect(ordersCard.locator('.quick-action a')).toContainText('View Orders')

    // ── Secondary stat cards (quieter tier) ──
    for (const label of ['Total Products', 'Total Categories', 'Total Users']) {
      const card = page.locator('.stat-card--secondary').filter({ hasText: label })
      await expect(card).toBeVisible()
    }
  })

  test('keeps the revenue hero visually dominant over the secondary cards (hierarchy)', async ({ page }) => {
    await signInAsAdmin(page)

    // The redesign's three-level hierarchy is encoded in type scale: hero
    // value (2.45rem) > orders value (1.9rem) > secondary value (1.55rem),
    // and the hero text stays light-on-dark while secondary values use the
    // dark ink. Assert the rendered numbers, not the design tokens, so a
    // regression to a flat, equal-sized card row fails this test.
    const metrics = await page.evaluate(() => {
      const fontSize = (sel) => {
        const el = document.querySelector(sel)
        return el ? parseFloat(getComputedStyle(el).fontSize) : 0
      }
      const colorLuma = (sel) => {
        const el = document.querySelector(sel)
        if (!el) return 0
        const m = getComputedStyle(el).color.match(/\d+/g)
        const [r, g, b] = m ? m.slice(0, 3).map(Number) : [0, 0, 0]
        return (r + g + b) / 3
      }
      return {
        hero: fontSize('.kpi-hero-value'),
        orders: fontSize('.col-xl-4 .stat-card .value'),
        secondary: fontSize('.stat-card--secondary .value'),
        heroLuma: colorLuma('.kpi-hero-value'),
        secondaryLuma: colorLuma('.stat-card--secondary .value'),
      }
    })

    expect(metrics.hero).toBeGreaterThan(metrics.orders)
    expect(metrics.orders).toBeGreaterThan(metrics.secondary)
    // Hero text is near-white on the dark card; secondary values are dark ink.
    expect(metrics.heroLuma).toBeGreaterThan(200)
    expect(metrics.secondaryLuma).toBeLessThan(150)
  })
})
