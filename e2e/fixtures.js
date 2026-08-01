/**
 * Shared mock API fixtures and route-mocking helper for E2E tests.
 */

export const MOCK_USER = {
  id: 1,
  name: 'Test User',
  email: 'test@example.com',
}

export const MOCK_CATEGORIES = [
  { id: 1, name: 'Electronics' },
  { id: 2, name: 'Fashion' },
  { id: 3, name: 'Home & Living' },
  { id: 4, name: 'Sports' },
]

export const MOCK_PRODUCTS = [
  { id: 1, name: 'Wireless Headphones', price: 129.99, stock: 10, image: '', category_id: 1, category: { id: 1, name: 'Electronics' }, description: 'Premium wireless headphones with noise cancellation.' },
  { id: 2, name: 'Running Sneakers', price: 89.50, stock: 15, image: '', category_id: 2, category: { id: 2, name: 'Fashion' }, description: 'Comfortable running shoes for daily use.' },
  { id: 3, name: 'Smart Desk Lamp', price: 64.00, stock: 8, image: '', category_id: 3, category: { id: 3, name: 'Home & Living' }, description: 'LED desk lamp with adjustable brightness.' },
  { id: 4, name: 'Yoga Mat', price: 35.00, stock: 20, image: '', category_id: 4, category: { id: 4, name: 'Sports' }, description: 'Non-slip yoga mat for home workouts.' },
  { id: 5, name: 'Bluetooth Speaker', price: 49.99, stock: 12, image: '', category_id: 1, category: { id: 1, name: 'Electronics' }, description: 'Portable waterproof speaker.' },
  { id: 6, name: 'Denim Jacket', price: 79.00, stock: 6, image: '', category_id: 2, category: { id: 2, name: 'Fashion' }, description: 'Classic denim jacket.' },
]

export const MOCK_SHIPPING_METHODS = [
  { id: 1, name: 'Standard', courier: 'Post', fee: 5.00 },
  { id: 2, name: 'Express', courier: 'DHL', fee: 15.00 },
]

export const MOCK_ORDERS = [
  {
    id: 1,
    user_id: 1,
    status: 'completed',
    total: 349.47,
    subtotal: 349.47,
    tax_amount: 0,
    shipping_amount: 5.00,
    shipping_method: { id: 1, name: 'Standard', courier: 'Post', fee: 5.00 },
    tracking_number: 'TRACK-001',
    created_at: '2025-06-15T10:30:00Z',
    updated_at: '2025-06-15T12:00:00Z',
    items: [
      { id: 1, product_id: 1, quantity: 2, price: 129.99, product: MOCK_PRODUCTS[0] },
      { id: 2, product_id: 2, quantity: 1, price: 89.50, product: MOCK_PRODUCTS[1] },
    ],
  },
  {
    id: 2,
    user_id: 1,
    status: 'pending',
    total: 99.99,
    subtotal: 99.99,
    tax_amount: 0,
    shipping_amount: 0,
    shipping_method: null,
    tracking_number: null,
    created_at: '2025-06-20T14:00:00Z',
    updated_at: '2025-06-20T14:00:00Z',
    items: [
      { id: 3, product_id: 5, quantity: 2, price: 49.99, product: MOCK_PRODUCTS[4] },
    ],
  },
  {
    id: 3,
    user_id: 1,
    status: 'cancelled',
    total: 64.00,
    subtotal: 64.00,
    tax_amount: 0,
    shipping_amount: 0,
    shipping_method: null,
    tracking_number: null,
    created_at: '2025-06-10T09:00:00Z',
    updated_at: '2025-06-11T11:00:00Z',
    items: [
      { id: 4, product_id: 3, quantity: 1, price: 64.00, product: MOCK_PRODUCTS[2] },
    ],
  },
]

/**
 * Set up Playwright route interception for all API calls used in the app.
 * Uses a single catch-all handler to intercept ALL requests before service workers.
 * Call this in each test file's `test.beforeEach`.
 */
export async function setupMockApi(page, { authenticated = false, cartItems = [], wishlistItems = [], orders: ordersOverride } = {}) {
  await page.unrouteAll()

  // Single catch-all route handler for all API + Stripe redirects
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url())
    const method = route.request().method()
    const path = url.pathname

    // Intercept Stripe checkout redirect to prevent real navigation
    if (url.hostname === 'checkout.stripe.com') {
      await route.fulfill({ status: 200, body: 'Mock Stripe checkout' })
      return
    }

    // Only intercept our API
    if (!path.startsWith('/api/')) {
      await route.continue()
      return
    }

    // Auth
    if (path === '/api/me') {
      if (authenticated) {
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(MOCK_USER) })
      } else {
        await route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ message: 'Unauthenticated' }) })
      }
      return
    }

    if (path === '/api/logout') {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({}) })
      return
    }

    // Categories
    if (path === '/api/categories') {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(MOCK_CATEGORIES) })
      return
    }

    // Products list
    if (path === '/api/products') {
      const pageParam = parseInt(url.searchParams.get('page') || '1', 10)
      const perPage = parseInt(url.searchParams.get('per_page') || '24', 10)
      const start = (pageParam - 1) * perPage
      const sliced = MOCK_PRODUCTS.slice(start, start + perPage)
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          data: sliced,
          current_page: pageParam,
          last_page: Math.ceil(MOCK_PRODUCTS.length / perPage),
          total: MOCK_PRODUCTS.length,
        }),
      })
      return
    }

    // Product price range (must be checked BEFORE the /api/products/:id detail
    // matcher below, otherwise "price-range" is parsed as a numeric id → 404)
    if (path === '/api/products/price-range') {
      const prices = MOCK_PRODUCTS.map((p) => Number(p.price)).filter((n) => Number.isFinite(n))
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          min: prices.length ? Math.min(...prices) : 0,
          max: prices.length ? Math.max(...prices) : 0,
        }),
      })
      return
    }

    // Product reviews (must be checked BEFORE the /api/products/:id detail matcher,
    // otherwise "1/reviews" is parsed as a numeric id → 404 and ProductDetail.vue's
    // Promise.all rejects → page stuck on its loading skeleton)
    const reviewsMatch = path.match(/^\/api\/products\/(\d+)\/reviews$/)
    if (reviewsMatch) {
      const id = parseInt(reviewsMatch[1], 10)
      const product = MOCK_PRODUCTS.find((p) => p.id === id)
      const reviews = product
        ? [{ id: 1, product_id: id, rating: 5, comment: 'Great product, highly recommended!', approved: true, user: { id: 1, name: 'Test User' }, created_at: '2025-06-10T09:00:00Z' }]
        : []
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(reviews) })
      return
    }

    // Product detail
    if (path.startsWith('/api/products/')) {
      const id = parseInt(path.split('/').pop(), 10)
      const product = MOCK_PRODUCTS.find((p) => p.id === id)
      if (product) {
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(product) })
      } else {
        await route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ message: 'Not found' }) })
      }
      return
    }

    // Cart
    if (path === '/api/cart') {
      if (method === 'POST') {
        const body = route.request().postDataJSON?.() || {}
        const productId = body.product_id || 1
        const product = MOCK_PRODUCTS.find((p) => p.id === productId)
        cartItems.push({ id: Date.now(), product_id: productId, quantity: body.quantity || 1, product: product || MOCK_PRODUCTS[0] })
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(cartItems) })
      } else {
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ data: cartItems }) })
      }
      return
    }

    if (path.startsWith('/api/cart/') && method === 'DELETE') {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({}) })
      return
    }

    if (path.startsWith('/api/cart/') && method === 'PUT') {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({}) })
      return
    }

    // Shipping methods
    if (path === '/api/shipping-methods') {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(MOCK_SHIPPING_METHODS) })
      return
    }

    // Stripe session (checkout)
    if (path === '/api/payment/stripe-session') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ url: 'https://checkout.stripe.com/mock-session' }),
      })
      return
    }

    // Coupon validation
    if (path === '/api/coupons/validate') {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ type: 'percentage', value: 10, message: 'Coupon applied! 10% off' }) })
      return
    }

    // Wishlists
    if (path === '/api/wishlists') {
      if (method === 'POST') {
        const body = route.request().postDataJSON?.() || {}
        const productId = body.product_id
        const product = MOCK_PRODUCTS.find((p) => p.id === productId)
        if (product && !wishlistItems.some((w) => w.product_id === productId)) {
          wishlistItems.push({ id: Date.now(), product_id: productId, product })
        }
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(wishlistItems) })
      } else {
        // GET wishlists
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(wishlistItems) })
      }
      return
    }

    if (path.startsWith('/api/wishlists/') && method === 'DELETE') {
      const id = parseInt(path.split('/').pop(), 10)
      const idx = wishlistItems.findIndex((w) => w.id === id)
      if (idx !== -1) wishlistItems.splice(idx, 1)
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({}) })
      return
    }

    // Notifications
    if (path.startsWith('/api/notifications')) {
      if (path.includes('/unread-count')) {
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ count: 0 }) })
      } else {
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) })
      }
      return
    }

    // Orders list
    if (path === '/api/orders') {
      const ordersData = ordersOverride || MOCK_ORDERS
      const pageParam = parseInt(url.searchParams.get('page') || '1', 10)
      const statusParam = url.searchParams.get('status') || ''
      const perPage = parseInt(url.searchParams.get('per_page') || '10', 10)
      let filtered = ordersData
      if (statusParam) {
        filtered = ordersData.filter((o) => o.status === statusParam)
      }
      const start = (pageParam - 1) * perPage
      const sliced = filtered.slice(start, start + perPage)
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          data: sliced,
          current_page: pageParam,
          last_page: Math.ceil(filtered.length / perPage),
          total: filtered.length,
        }),
      })
      return
    }

    // Order detail
    const orderDetailMatch = path.match(/^\/api\/orders\/(\d+)$/)
    if (orderDetailMatch) {
      const ordersData = ordersOverride || MOCK_ORDERS
      const id = parseInt(orderDetailMatch[1], 10)
      const order = ordersData.find((o) => o.id === id)
      if (order) {
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(order) })
      } else {
        await route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ message: 'Not found' }) })
      }
      return
    }

    // Order actions (cancel / return)
    const orderActionMatch = path.match(/^\/api\/orders\/(\d+)\/(cancel|return)$/)
    if (orderActionMatch) {
      const ordersData = ordersOverride || MOCK_ORDERS
      const id = parseInt(orderActionMatch[1], 10)
      const action = orderActionMatch[2]
      const order = ordersData.find((o) => o.id === id)
      if (order && method === 'PUT') {
        order.status = action === 'cancel' ? 'cancellation_requested' : 'return_requested'
        order.updated_at = new Date().toISOString()
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(order) })
      } else {
        await route.fulfill({ status: 404, contentType: 'application/json', body: JSON.stringify({ message: 'Not found' }) })
      }
      return
    }

    // Order invoice
    if (path.match(/^\/api\/orders\/(\d+)\/invoice$/)) {
      const ordersData = ordersOverride || MOCK_ORDERS
      await route.fulfill({ status: 200, contentType: 'text/html', body: '<html><body>Mock Invoice</body></html>' })
      return
    }

    // Fallback: let unhandled API requests continue
    await route.continue()
  })
}

/**
 * Helper: populate the Pinia cart store directly via page.evaluate.
 */
export async function populateCart(page, cartItems) {
  await page.evaluate((items) => {
    const app = document.querySelector('#app').__vue_app__
    const pinia = app.config.globalProperties.$pinia
    const store = pinia._s.get('cart')
    if (store) {
      store.$patch({ items })
    }
  }, cartItems)
}

/**
 * Helper: populate the auth store directly via page.evaluate.
 */
export async function setAuth(page, user = MOCK_USER) {
  await page.evaluate((u) => {
    const token = 'mock-test-token-123'
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(u))
    const app = document.querySelector('#app').__vue_app__
    const pinia = app.config.globalProperties.$pinia
    const store = pinia._s.get('auth')
    if (store) {
      store.$patch({ token, user: u })
    }
  }, user)
}
