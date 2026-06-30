import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '../services/api'

export const useCartStore = defineStore('cart', () => {
  const items = ref([])

  async function load() {
    try {
      const res = await api.get('/cart')
      items.value = res.data
    } catch {
      items.value = []
    }
  }

  async function addItem(productId, quantity = 1) {
    const res = await api.post('/cart', { product_id: productId, quantity })
    await load()
    return res.data
  }

  async function updateItem(cartItemId, quantity) {
    const res = await api.put(`/cart/${cartItemId}`, { quantity })
    await load()
    return res.data
  }

  async function removeItem(cartItemId) {
    await api.delete(`/cart/${cartItemId}`)
    await load()
  }

  function clear() {
    items.value = []
  }

  const totalItems = () => items.value.reduce((sum, item) => sum + item.quantity, 0)
  const totalPrice = () => items.value.reduce((sum, item) => sum + (item.product.price * item.quantity), 0)

  return { items, load, addItem, updateItem, removeItem, clear, totalItems, totalPrice }
})
