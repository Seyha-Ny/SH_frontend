import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '../services/api'
import { useUiStore } from './ui'
import { useAuthStore } from './auth'

export const useWishlistStore = defineStore('wishlist', () => {
  const items = ref([])

  function normalize(resData) {
    if (Array.isArray(resData)) return resData
    if (Array.isArray(resData?.data)) return resData.data
    if (Array.isArray(resData?.items)) return resData.items
    if (Array.isArray(resData?.wishlists)) return resData.wishlists
    if (Array.isArray(resData?.data?.items)) return resData.data.items
    if (looksLikeWishlistItem(resData)) return [resData]
    if (looksLikeWishlistItem(resData?.data)) return [resData.data]
    if (looksLikeWishlistItem(resData?.item)) return [resData.item]
    if (looksLikeWishlistItem(resData?.wishlist)) return [resData.wishlist]
    return []
  }

  function looksLikeWishlistItem(value) {
    return Boolean(value && typeof value === 'object' && ('product_id' in value || 'product' in value))
  }

  function getProductId(item) {
    return item?.product_id ?? item?.product?.id
  }

  function sameId(a, b) {
    return String(a) === String(b)
  }

  function getUi() {
    try {
      return useUiStore()
    } catch {
      return null
    }
  }

  async function load() {
    try {
      const authStore = useAuthStore()
      if (!authStore.isAuthenticated) {
        items.value = []
        return
      }
      let res
      try {
        res = await api.get('/wishlists')
      } catch (e) {
        if (e.response?.status !== 404 && e.response?.status !== 405) throw e
        res = await api.get('/wishlist')
      }
      items.value = normalize(res.data)
    } catch {
      items.value = []
      getUi()?.error('Wishlist', 'Failed to load wishlist.')
    }
  }

  async function add(productId) {
    try {
      let res
      try {
        res = await api.post('/wishlists', { product_id: productId })
      } catch (e) {
        if (e.response?.status !== 404 && e.response?.status !== 405) throw e
        res = await api.post('/wishlist', { product_id: productId })
      }
      const nextItems = normalize(res.data)
      if (nextItems.length > 1) {
        items.value = nextItems
      } else if (nextItems.length === 1) {
        const nextItem = nextItems[0]
        const nextProductId = getProductId(nextItem)
        const existingIndex = items.value.findIndex((i) => sameId(getProductId(i), nextProductId))
        if (existingIndex >= 0) {
          items.value.splice(existingIndex, 1, nextItem)
        } else {
          items.value.push(nextItem)
        }
      }
      await load()
    } catch (e) {
      getUi()?.error('Wishlist', e.response?.data?.message || 'Failed to save to wishlist.')
      throw e
    }
  }

  async function remove(productId) {
    const item = items.value.find((i) => sameId(getProductId(i), productId))
    if (!item) return
    try {
      const deleteIds = [...new Set([item.id, productId].filter((id) => id !== undefined && id !== null).map(String))]
      let deleted = false
      let lastError = null

      for (const id of deleteIds) {
        try {
          await api.delete(`/wishlists/${encodeURIComponent(id)}`)
          deleted = true
          break
        } catch (e) {
          lastError = e
          if (e.response?.status !== 404 && e.response?.status !== 405) throw e
        }
      }

      if (!deleted) {
        for (const id of deleteIds) {
          try {
            await api.delete(`/wishlist/${encodeURIComponent(id)}`)
            deleted = true
            break
          } catch (e) {
            lastError = e
            if (e.response?.status !== 404 && e.response?.status !== 405) throw e
          }
        }
      }

      if (!deleted && lastError) throw lastError

      items.value = items.value.filter((i) => !sameId(getProductId(i), productId))
      await load()
      getUi()?.success('Wishlist', 'Removed from wishlist.')
    } catch (e) {
      getUi()?.error('Wishlist', e.response?.data?.message || 'Failed to remove from wishlist.')
      throw e
    }
  }

  const has = (productId) => items.value.some((i) => sameId(getProductId(i), productId))

  return { items, load, add, remove, has }
})
