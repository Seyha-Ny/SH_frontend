import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

const { mockGet, mockPost, mockDelete } = vi.hoisted(() => ({
  mockGet: vi.fn(),
  mockPost: vi.fn(),
  mockDelete: vi.fn(),
}))

vi.mock('../../services/api', () => ({
  default: {
    get: mockGet,
    post: mockPost,
    put: vi.fn(),
    delete: mockDelete,
    defaults: { headers: { common: {} } },
  },
}))

const mockIsAuthenticated = vi.hoisted(() => ({ value: true }))
vi.mock('../../stores/auth', () => ({
  useAuthStore: () => ({
    get isAuthenticated() {
      return mockIsAuthenticated.value
    },
  }),
}))

import { useWishlistStore } from '../wishlist'
import { useUiStore } from '../ui'

const sampleItems = [
  { id: 1, product_id: 10, product: { id: 10, name: 'Widget', price: 29.99 } },
  { id: 2, product_id: 20, product: { id: 20, name: 'Gadget', price: 49.50 } },
]

describe('useWishlistStore', () => {
  let store
  let errorSpy

  beforeEach(() => {
    setActivePinia(createPinia())
    store = useWishlistStore()
    const uiStore = useUiStore()
    errorSpy = vi.spyOn(uiStore, 'error')
    mockGet.mockReset()
    mockPost.mockReset()
    mockDelete.mockReset()
    mockIsAuthenticated.value = true
  })

  afterEach(() => {
    if (errorSpy) errorSpy.mockRestore()
  })

  describe('load', () => {
    it('loads items from API on success', async () => {
      mockGet.mockResolvedValue({ data: sampleItems })
      await store.load()
      expect(mockGet).toHaveBeenCalledWith('/wishlists')
      expect(store.items).toEqual(sampleItems)
    })

    it('sets empty items and shows error toast on failure', async () => {
      store.$patch({ items: sampleItems })
      mockGet.mockRejectedValue(new Error('Network error'))

      await store.load()

      expect(store.items).toEqual([])
      expect(errorSpy).toHaveBeenCalledWith('Wishlist', 'Failed to load wishlist.')
    })
  })

  describe('add', () => {
    it('posts to API and reloads on success', async () => {
      mockPost.mockResolvedValue({ data: { id: 99 } })
      mockGet.mockResolvedValue({ data: sampleItems })

      await store.add(30)

      expect(mockPost).toHaveBeenCalledWith('/wishlists', { product_id: 30 })
      expect(mockGet).toHaveBeenCalled()
      expect(store.items).toEqual(sampleItems)
    })

    it('shows error toast and rethrows on failure', async () => {
      const err = new Error('API error')
      err.response = { data: { message: 'Duplicate item' } }
      mockPost.mockRejectedValue(err)

      await expect(store.add(30)).rejects.toThrow()

      expect(errorSpy).toHaveBeenCalledWith('Wishlist', 'Duplicate item')
    })

    it('uses fallback message when no response message', async () => {
      mockPost.mockRejectedValue(new Error('Network error'))

      await expect(store.add(30)).rejects.toThrow()

      expect(errorSpy).toHaveBeenCalledWith('Wishlist', 'Failed to save to wishlist.')
    })
  })

  describe('remove', () => {
    it('deletes the wishlist item by product_id and reloads', async () => {
      store.$patch({ items: sampleItems })
      mockDelete.mockResolvedValue({})
      mockGet.mockResolvedValue({ data: sampleItems.filter((i) => i.product_id !== 10) })

      await store.remove(10)

      expect(mockDelete).toHaveBeenCalledWith('/wishlists/1')
      expect(mockGet).toHaveBeenCalled()
    })

    it('does nothing if product_id not found', async () => {
      await store.remove(999)
      expect(mockDelete).not.toHaveBeenCalled()
    })

    it('shows error toast and rethrows on failure', async () => {
      store.$patch({ items: sampleItems })
      mockDelete.mockRejectedValue(new Error('Network error'))

      await expect(store.remove(10)).rejects.toThrow()

      expect(errorSpy).toHaveBeenCalledWith('Wishlist', 'Failed to remove from wishlist.')
    })
  })

  describe('has', () => {
    it('returns true when product_id exists', () => {
      store.$patch({ items: sampleItems })
      expect(store.has(10)).toBe(true)
      expect(store.has(20)).toBe(true)
    })

    it('returns false when product_id does not exist', () => {
      store.$patch({ items: sampleItems })
      expect(store.has(30)).toBe(false)
    })

    it('returns false for empty wishlist', () => {
      expect(store.has(10)).toBe(false)
    })
  })
})
