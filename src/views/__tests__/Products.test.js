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
 * - /products → returns all products (with/without URL query params passed through)
 */
function setupApiMocks() {
  mockGet.mockImplementation((url) => {
    if (url === '/categories') {
      return Promise.resolve({ data: MOCK_CATEGORIES })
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
 * The onMounted makes two product calls in parallel:
 *   - per_page: 9, ...route.query  → for display
 *   - per_page: 100                → for price range
 */
function getDisplayProductCallParams() {
  const calls = mockGet.mock.calls.filter(
    ([url, config]) => url === '/products' && config?.params?.per_page === 9
  )
  expect(calls.length).toBeGreaterThanOrEqual(1)
  // Return the FIRST per_page=9 call (the one from onMounted)
  return calls[0][1]?.params || {}
}

/** Helper: get params of the most recent per_page=9 /products call (from loadProducts after filter change) */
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

describe('Products view — filter/query behavior', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    mockGet.mockReset()
    queryState.value = {} // Reset URL query params
  })

  describe('initial load', () => {
    it('fetches categories + display products + all products for price range in parallel', async () => {
      setupApiMocks()
      createWrapper()
      await flush()

      expect(mockGet).toHaveBeenCalledWith('/categories')
      // Two /products calls on init:
      //   1. per_page:9 + route.query → display
      //   2. per_page:100             → price range
      const productCalls = mockGet.mock.calls.filter(([url]) => url === '/products')
      expect(productCalls.length).toBe(2)
      const perPage9 = productCalls.find(([, c]) => c?.params?.per_page === 9)
      const perPage100 = productCalls.find(([, c]) => c?.params?.per_page === 100)
      expect(perPage9).toBeDefined()
      expect(perPage100).toBeDefined()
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

      // Click the Apply button (desktop sidebar)
      const applyButton = wrapper.findAll('button').filter((b) => b.text().includes('products.apply'))
      expect(applyButton.length).toBeGreaterThanOrEqual(1)
      await applyButton[0].trigger('click')
      await flush()

      // Should have called /products with per_page=9
      const params = getFilteredProductCallParams()
      expect(params.per_page).toBe(9)
    })

    it('Reset button reloads without search/category filters', async () => {
      setupApiMocks()
      const wrapper = createWrapper()
      await flush()

      // Click the Reset button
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
    it('sets defaults from product data when no URL params, uses per_page:100 call for range', async () => {
      setupApiMocks()
      createWrapper()
      await flush()

      // The display call (per_page:9) should NOT include min_price/max_price
      // because there are no URL price params
      const displayParams = getDisplayProductCallParams()
      expect(displayParams.min_price).toBeUndefined()
      expect(displayParams.max_price).toBeUndefined()

      // The price-range call (per_page:100) should also not have price params
      // It fetches ALL products to calculate the slider range
      const priceRangeCall = mockGet.mock.calls.find(
        ([url, c]) => url === '/products' && c?.params?.per_page === 100
      )
      expect(priceRangeCall).toBeDefined()
      expect(priceRangeCall[1].params.min_price).toBeUndefined()
      expect(priceRangeCall[1].params.max_price).toBeUndefined()
    })

    it('applies min_price and max_price from URL query to the display call', async () => {
      queryState.value = { min_price: '200', max_price: '50' }
      setupApiMocks()
      createWrapper()
      await flush()

      const displayParams = getDisplayProductCallParams()
      expect(displayParams.min_price).toBe('200')
      expect(displayParams.max_price).toBe('50')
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
