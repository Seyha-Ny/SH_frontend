import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

const { mockGet, mockPost, mockPut, mockDelete } = vi.hoisted(() => ({
  mockGet: vi.fn(),
  mockPost: vi.fn(),
  mockPut: vi.fn(),
  mockDelete: vi.fn(),
}))

vi.mock('../../services/api', () => ({
  default: {
    get: mockGet,
    post: mockPost,
    put: mockPut,
    delete: mockDelete,
    defaults: { headers: { common: {} } },
  },
}))

// Mock auth store — default to authenticated so existing tests pass
const mockIsAuthenticated = vi.hoisted(() => ({ value: true }))
vi.mock('../../stores/auth', () => ({
  useAuthStore: () => ({
    get isAuthenticated() {
      return mockIsAuthenticated.value
    },
  }),
}))

import { useCartStore } from '../cart'

const sampleItems = [
  { id: 1, product: { id: 10, name: 'Widget', price: 29.99, stock: 5 }, quantity: 2 },
  { id: 2, product: { id: 20, name: 'Gadget', price: 49.50, stock: 3 }, quantity: 1 },
]

describe('useCartStore', () => {
  let store

  beforeEach(() => {
    setActivePinia(createPinia())
    store = useCartStore()
    mockGet.mockReset()
    mockPost.mockReset()
    mockPut.mockReset()
    mockDelete.mockReset()
    mockIsAuthenticated.value = true
  })

  it('loads items from API and sets them via normalize (array response)', async () => {
    mockGet.mockResolvedValue({ data: sampleItems })
    await store.load()
    expect(mockGet).toHaveBeenCalledWith('/cart')
    expect(store.items).toEqual(sampleItems)
  })

  it('normalizes response wrapped in { data }', async () => {
    mockGet.mockResolvedValue({ data: { data: sampleItems } })
    await store.load()
    expect(store.items).toEqual(sampleItems)
  })

  it('normalizes response wrapped in { items }', async () => {
    mockGet.mockResolvedValue({ data: { items: sampleItems } })
    await store.load()
    expect(store.items).toEqual(sampleItems)
  })

  it('sets empty items on load failure', async () => {
    store.$patch({ items: sampleItems })
    mockGet.mockRejectedValue(new Error('Network error'))
    await store.load()
    expect(store.items).toEqual([])
  })

  it('adds an item and reloads', async () => {
    mockPost.mockResolvedValue({ data: { id: 99 } })
    mockGet.mockResolvedValue({ data: sampleItems })

    const result = await store.addItem(10, 1)

    expect(mockPost).toHaveBeenCalledWith('/cart', { product_id: 10, quantity: 1 })
    expect(mockGet).toHaveBeenCalled()
    expect(result).toEqual({ id: 99 })
    expect(store.items).toEqual(sampleItems)
  })

  it('updates an item quantity and reloads', async () => {
    mockPut.mockResolvedValue({ data: { id: 1, quantity: 3 } })
    mockGet.mockResolvedValue({ data: sampleItems })

    const result = await store.updateItem(1, 3)

    expect(mockPut).toHaveBeenCalledWith('/cart/1', { quantity: 3 })
    expect(mockGet).toHaveBeenCalled()
    expect(result).toEqual({ id: 1, quantity: 3 })
  })

  it('removes an item and reloads', async () => {
    mockDelete.mockResolvedValue({})
    mockGet.mockResolvedValue({ data: sampleItems })

    await store.removeItem(1)

    expect(mockDelete).toHaveBeenCalledWith('/cart/1')
    expect(mockGet).toHaveBeenCalled()
  })

  it('clears all items', () => {
    store.$patch({ items: sampleItems })
    store.clear()
    expect(store.items).toEqual([])
  })

  it('computes totalItems as sum of quantities', () => {
    store.$patch({ items: sampleItems })
    expect(store.totalItems).toBe(3)
  })

  it('computes totalItems as 0 for empty cart', () => {
    expect(store.totalItems).toBe(0)
  })

  it('computes totalPrice as sum of price * quantity', () => {
    store.$patch({ items: sampleItems })
    expect(store.totalPrice).toBeCloseTo(109.48)
  })

  it('computes totalPrice as 0 for empty cart', () => {
    expect(store.totalPrice).toBe(0)
  })

  it('encodes cart item ID in update URL', async () => {
    mockPut.mockResolvedValue({ data: {} })
    mockGet.mockResolvedValue({ data: [] })
    await store.updateItem('abc/123', 1)
    expect(mockPut).toHaveBeenCalledWith('/cart/abc%2F123', { quantity: 1 })
  })

  describe('auth guard', () => {
    it('loads guest/session cart items when not authenticated', async () => {
      mockIsAuthenticated.value = false
      store.$patch({ items: sampleItems })
      mockGet.mockResolvedValue({ data: [] })

      await store.load()

      expect(mockGet).toHaveBeenCalledWith('/cart')
      expect(store.items).toEqual([])
    })

    it('calls API when authenticated', async () => {
      mockIsAuthenticated.value = true
      mockGet.mockResolvedValue({ data: sampleItems })

      await store.load()

      expect(mockGet).toHaveBeenCalledWith('/cart')
      expect(store.items).toEqual(sampleItems)
    })

    it('continues loading after auth state changes', async () => {
      // Start unauthenticated
      mockIsAuthenticated.value = false
      mockGet.mockResolvedValue({ data: [] })
      await store.load()
      expect(mockGet).toHaveBeenCalledWith('/cart')

      // Now authenticated
      mockGet.mockReset()
      mockIsAuthenticated.value = true
      mockGet.mockResolvedValue({ data: sampleItems })

      await store.load()

      expect(mockGet).toHaveBeenCalledWith('/cart')
      expect(store.items).toEqual(sampleItems)
    })
  })
})
