import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '../services/api'
import { useUiStore } from './ui'

export const useProductsStore = defineStore('products', () => {
  const items = ref([])
  const loading = ref(false)
  const currentCategory = ref(null)

  function getUi() {
    try {
      return useUiStore()
    } catch {
      return null
    }
  }

  async function fetchProducts(params = {}) {
    loading.value = true
    try {
      const res = await api.get('/products', { params })
      items.value = res.data.data
      currentCategory.value = params.category_id || null
    } catch (e) {
      console.error('Failed to load products', e)
      getUi()?.error('Products', 'Failed to load products. Please try again.')
    } finally {
      loading.value = false
    }
  }

  async function fetchProduct(id) {
    loading.value = true
    try {
      const res = await api.get(`/products/${id}`)
      return res.data
    } catch (e) {
      console.error('Failed to load product', e)
      getUi()?.error('Product', 'Failed to load product details.')
      return null
    } finally {
      loading.value = false
    }
  }

  return { items, loading, currentCategory, fetchProducts, fetchProduct }
})
