/* global sessionStorage */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { setActivePinia, createPinia } from 'pinia'

// --- Shared mutable state for mocks (vi.hoisted runs before vi.mock factories) ---
const { mockGet, queryState } = vi.hoisted(() => {
  return {
    mockGet: vi.fn(),
    /** Plain object used as the return value for useRoute().query.
     *  Mutate .value before mounting to set initial URL query params. */
    queryState: { value: {} },
  }
})

// Mock the API service
vi.mock('../../services/api', () => ({
  default: { get: mockGet },
}))

// Mock vue-router so useRoute() reads from our controllable queryState
vi.mock('vue-router', () => ({
  useRoute: () => ({
    get query() {
      return queryState.value
    },
  }),
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
  }),
}))

// Mock vue-i18n
vi.mock('vue-i18n', () => ({
  useI18n: () => ({ t: (key) => key, locale: { value: 'en' } }),
}))

// Mock store modules
vi.mock('../../stores/cart', () => ({
  useCartStore: () => ({ items: [], load: vi.fn() }),
}))

vi.mock('../../stores/wishlist', () => ({
  useWishlistStore: () => ({ items: [], load: vi.fn() }),
}))

vi.mock('../../stores/ui', () => ({
  useUiStore: () => ({ error: vi.fn(), success: vi.fn(), info: vi.fn() }),
}))

vi.mock('../../stores/auth', () => ({
  useAuthStore: () => ({ isAuthenticated: false }),
}))

// Import after mocks are set up
import Products from '../Products.vue'

// --- Test data ---
const MOCK_CATEGORIES = [
  { id: 1, name: 'Electronics' },
  { id: 2, name: 'Fashion' },
  { id: 3, name: 'Home & Living' },
]

const MOCK_ALL_PRODUCTS = [
  { id: 1, name: 'Wireless Headphones', price: 129.99, stock: 10, image: '', category_id: 1, category: { id: 1, name: 'Electronics' } },
  { id: 2, name: 'Running Sneakers', price: 89.50, stock: 15, image: '', category_id: 2, category: { id: 2, name: 'Fashion' } },
  { id: 3, name: 'Smart Desk Lamp', price: 64.00, stock: 8, image: '', category_id: 3, category: { id: 3, name: 'Home & Living' } },
  { id: 4, name: 'Yoga Mat', price: 35.00, stock: 20, image: '', category_id: 2, category: { id: 2, name: 'Fashion' } },
  { id: 5, name: 'Bluetooth Speaker', price: 49.99, stock: 12, image: '', category_id: 1, category: { id: 1, name: 'Electronics' } },
  { id: 6, name: 'Denim Jacket', price: 79.00, stock: 6, image: '', category_id: 2, category: { id: 2, name: 'Fashion' } },
]

/**
 * Configure mockGet to respond to expected API call patterns.
 * - /categories → returns MOCK_CATEGORIES
 * - /products → returns paginated products
 * - /products/price-range → returns min/max prices
 */
function setupApiMocks() {
  mockGet.mockImplementation((url) => {
    if (url === '/categories') {
      return Promise.resolve({ data: MOCK_CATEGORIES })
    }
    if (url === '/products/price-range') {
      const prices = MOCK_ALL_PRODUCTS.map((p) => p.price)
      return Promise.resolve({
        data: {
          min: Math.min(...prices),
          max: Math.max(...prices),
        },
      })
    }
    if (url === '/products') {
      return Promise.resolve({
        data: {
          data: MOCK_ALL_PRODUCTS,
          current_page: 1,
          last_page: 1,
          total: MOCK_ALL_PRODUCTS.length,
        },
      })
    }
    return Promise.reject(new Error(`Unexpected API call: ${url}`))
  })
}

/**
 * Helper: get params of the first per_page=9 /products call (the display fetch in onMounted).
 */
function getDisplayProductCallParams() {
  const calls = mockGet.mock.calls.filter(
    ([url, config]) => url === '/products' && config?.params?.per_page === 9
  )
  expect(calls.length).toBeGreaterThanOrEqual(1)
  return calls[0][1]?.params || {}
}

/** Helper: get params of the most recent per_page=9 /products call (from loadProducts) */
function getFilteredProductCallParams() {
  const calls = mockGet.mock.calls.filter(
    ([url, config]) => url === '/products' && config?.params?.per_page === 9
  )
  expect(calls.length).toBeGreaterThanOrEqual(1)
  return calls[calls.length - 1][1]?.params || {}
}

function createWrapper() {
  return mount(Products, {
    global: {
      stubs: {
        RouterLink: true,
        ProductCard: true,
        SkeletonProductCard: true,
        Transition: true,
        'transition': true,
      },
      mocks: {
        $t: (key) => key,
      },
    },
  })
}

/** Flush all pending Vue async work after mount or state changes */
async function flush() {
  await flushPromises()
}

describe('Products view — optimized performance', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    mockGet.mockReset()
    queryState.value = {} // Reset URL query params
    // Clear sessionStorage cache to ensure categories are fetched
    sessionStorage.removeItem('sh_store_categories')
  })

  describe('initial load', () => {
    it('fetches categories + display products + price range in parallel (3 calls)', async () => {
      setupApiMocks()
      createWrapper()
      await flush()

      // Should call: /categories, /products (per_page:9), /products/price-range
      expect(mockGet).toHaveBeenCalledWith('/categories')
      expect(mockGet).toHaveBeenCalledWith('/products/price-range')

      const productCalls = mockGet.mock.calls.filter(([url]) => url === '/products')
      expect(productCalls.length).toBe(1) // Only 1 products call now (no more per_page:100)
      expect(productCalls[0][1]?.params?.per_page).toBe(9)
    })

    it('uses cached categories when available (only 2 calls)', async () => {
      // Pre-populate session cache
      sessionStorage.setItem('sh_store_categories', JSON.stringify(MOCK_CATEGORIES))

      setupApiMocks()
      createWrapper()
      await flush()

      // Should NOT call /categories since it's cached
      expect(mockGet).not.toHaveBeenCalledWith('/categories')

      // Only 2 calls: /products + /products/price-range
      expect(mockGet).toHaveBeenCalledWith('/products/price-range')
      expect(mockGet).toHaveBeenCalledTimes(2)
    })

    it('applies search param from URL query to the display call', async () => {
      queryState.value = { search: 'wireless' }
      setupApiMocks()
      createWrapper()
      await flush()

      const params = getDisplayProductCallParams()
      expect(params.search).toBe('wireless')
    })

    it('applies category_id param from URL query to the display call', async () => {
      queryState.value = { category_id: '2' }
      setupApiMocks()
      createWrapper()
      await flush()

      const params = getDisplayProductCallParams()
      expect(params.category_id).toBe('2')
    })

    it('applies price range params from URL query to the display call', async () => {
      queryState.value = { min_price: '50', max_price: '100' }
      setupApiMocks()
      createWrapper()
      await flush()

      const params = getDisplayProductCallParams()
      expect(params.min_price).toBe('50')
      expect(params.max_price).toBe('100')
    })

    it('applies all URL query params simultaneously to the display call', async () => {
      queryState.value = {
        search: 'headphones',
        category_id: '1',
        min_price: '50',
        max_price: '200',
      }
      setupApiMocks()
      createWrapper()
      await flush()

      const params = getDisplayProductCallParams()
      expect(params.search).toBe('headphones')
      expect(params.category_id).toBe('1')
      expect(params.min_price).toBe('50')
      expect(params.max_price).toBe('200')
    })
  })

  describe('loadProducts (via filter interactions)', () => {
    it('Apply button triggers loadProducts with per_page: 9 and current filters', async () => {
      setupApiMocks()
      const wrapper = createWrapper()
      await flush()

      // Click the first Apply button (two exist: mobile + desktop)
      const applyButtons = wrapper.findAll('button').filter((b) => b.text().includes('products.apply'))
      expect(applyButtons.length).toBeGreaterThanOrEqual(1)
      await applyButtons[0].trigger('click')
      await flush()

      const params = getFilteredProductCallParams()
      expect(params.per_page).toBe(9)
    })

    it('Reset button reloads without search/category filters', async () => {
      setupApiMocks()
      const wrapper = createWrapper()
      await flush()

      // Click the first Reset button
      const resetButtons = wrapper.findAll('button').filter((b) => b.text().includes('products.reset'))
      expect(resetButtons.length).toBeGreaterThanOrEqual(1)
      await resetButtons[0].trigger('click')
      await flush()

      const params = getFilteredProductCallParams()
      expect(params.search).toBeUndefined()
      expect(params.category_id).toBeUndefined()
      expect(params.min_price).toBeDefined()
      expect(params.max_price).toBeDefined()
    })
  })

  describe('price range', () => {
    it('uses the dedicated /products/price-range endpoint instead of fetching all products', async () => {
      setupApiMocks()
      createWrapper()
      await flush()

      // Should call the dedicated lightweight endpoint, NOT per_page=100
      expect(mockGet).toHaveBeenCalledWith('/products/price-range')

      // Should NOT have called /products with per_page=100 (the wasteful old behavior)
      const perPage100Calls = mockGet.mock.calls.filter(
        ([url, c]) => url === '/products' && c?.params?.per_page === 100
      )
      expect(perPage100Calls.length).toBe(0)
    })
  })

  describe('error state', () => {
    it('shows error state when API calls fail', async () => {
      mockGet.mockRejectedValue(new Error('Network error'))
      const wrapper = createWrapper()
      await flush()

      // Should show error UI (not skeleton, not empty state)
      expect(wrapper.html()).toContain('Network error')
      expect(wrapper.findAllComponents({ name: 'SkeletonProductCard' }).length).toBe(0)
    })
  })

  describe('ui states', () => {
    it('shows skeleton cards while loading, then hides them after load', async () => {
      setupApiMocks()
      const wrapper = createWrapper()

      // Before async onMounted resolves, loading should be true → skeleton visible
      expect(wrapper.findAllComponents({ name: 'SkeletonProductCard' }).length).toBeGreaterThan(0)

      await flush()

      // After load completes, skeletons should be gone
      expect(wrapper.findAllComponents({ name: 'SkeletonProductCard' }).length).toBe(0)
    })
  })
})
