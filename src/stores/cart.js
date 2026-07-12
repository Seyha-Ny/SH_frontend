import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../services/api'
import { useAuthStore } from './auth'

export const useCartStore = defineStore('cart', () => {
  const localCartKey = 'guest_cart'
  const items = ref([])

  function readLocalCart() {
    try {
      return JSON.parse(localStorage.getItem(localCartKey) || '[]')
    } catch {
      return []
    }
  }

  function writeLocalCart(nextItems) {
    localStorage.setItem(localCartKey, JSON.stringify(nextItems))
  }

  function looksLikeCartItem(value) {
    return Boolean(value && typeof value === 'object' && ('product_id' in value || 'product' in value))
  }

  function normalize(resData) {
    if (Array.isArray(resData)) return resData
    if (resData && Array.isArray(resData.data)) return resData.data
    if (resData && Array.isArray(resData.items)) return resData.items
    if (resData && Array.isArray(resData.cart)) return resData.cart
    if (resData?.data && Array.isArray(resData.data.items)) return resData.data.items
    if (looksLikeCartItem(resData)) return [resData]
    if (looksLikeCartItem(resData?.data)) return [resData.data]
    if (looksLikeCartItem(resData?.item)) return [resData.item]
    if (looksLikeCartItem(resData?.cart_item)) return [resData.cart_item]
    return []
  }

  function mergeItem(nextItem) {
    const productId = nextItem?.product_id ?? nextItem?.product?.id
    const existingIndex = items.value.findIndex((item) => {
      const itemProductId = item?.product_id ?? item?.product?.id
      return itemProductId === productId
    })

    if (existingIndex >= 0) {
      items.value.splice(existingIndex, 1, {
        ...items.value[existingIndex],
        ...nextItem,
        quantity: Number(nextItem.quantity || items.value[existingIndex].quantity || 1),
      })
    } else {
      items.value.push(nextItem)
    }
  }

  function addLocalItem(productId, quantity, product) {
    items.value = readLocalCart()
    const nextItem = {
      id: `local-${productId}`,
      product_id: productId,
      product,
      quantity: Number(quantity || 1),
    }

    const existing = items.value.find((item) => {
      const itemProductId = item?.product_id ?? item?.product?.id
      return itemProductId === productId
    })

    if (existing) {
      existing.quantity = Number(existing.quantity || 0) + Number(quantity || 1)
      if (!existing.product && product) existing.product = product
    } else {
      items.value.push(nextItem)
    }

    writeLocalCart(items.value)
    return nextItem
  }

  async function load(options = {}) {
    try {
      const res = await api.get('/cart')
      items.value = normalize(res.data)
    } catch {
      if (!useAuthStore().isAuthenticated) {
        items.value = readLocalCart()
      } else if (!options.preserveOnFailure) {
        items.value = []
      }
    }
  }

  async function addItem(productId, quantity = 1, product = null) {
    try {
      const res = await api.post('/cart', { product_id: productId, quantity })
      const nextItems = normalize(res.data)
      if (nextItems.length > 1) {
        items.value = nextItems
      } else if (nextItems.length === 1) {
        mergeItem(nextItems[0])
      }
      await load({ preserveOnFailure: nextItems.length > 0 })
      return res.data
    } catch (e) {
      const status = e.response?.status
      if (!useAuthStore().isAuthenticated && (status === 401 || status === 403 || !e.response)) {
        return addLocalItem(productId, quantity, product)
      }
      throw e
    }
  }

  async function updateItem(cartItemId, quantity) {
    if (String(cartItemId).startsWith('local-')) {
      items.value = items.value.map((item) =>
        item.id === cartItemId ? { ...item, quantity: Number(quantity || 1) } : item
      )
      writeLocalCart(items.value)
      return items.value.find((item) => item.id === cartItemId)
    }

    const res = await api.put(`/cart/${encodeURIComponent(String(cartItemId))}`, { quantity })
    await load()
    return res.data
  }

  async function removeItem(cartItemId) {
    if (String(cartItemId).startsWith('local-')) {
      items.value = items.value.filter((item) => item.id !== cartItemId)
      writeLocalCart(items.value)
      return
    }

    await api.delete(`/cart/${encodeURIComponent(String(cartItemId))}`)
    await load()
  }

  function clear() {
    items.value = []
    writeLocalCart([])
  }

  const totalItems = computed(() =>
    items.value.reduce((sum, item) => sum + Number(item?.quantity || 0), 0)
  )

  const totalPrice = computed(() =>
    items.value.reduce(
      (sum, item) =>
        sum + Number(item?.product?.price || item?.price || 0) * Number(item?.quantity || 0),
      0
    )
  )

  return { items, load, addItem, updateItem, removeItem, clear, totalItems, totalPrice }
})
