import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '../services/api'

export const useWishlistStore = defineStore('wishlist', () => {
  const items = ref([])

  async function load() {
    try {
      const res = await api.get('/wishlists')
      items.value = res.data
    } catch {
      items.value = []
    }
  }

  async function add(productId) {
    await api.post('/wishlists', { product_id: productId })
    await load()
  }

  async function remove(productId) {
    await api.delete(`/wishlists/${productId}`)
    await load()
  }

  const has = (productId) => items.value.some((i) => i.product_id == productId)

  return { items, load, add, remove, has }
})
