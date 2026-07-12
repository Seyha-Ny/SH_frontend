<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useCartStore } from '../stores/cart'
import { useWishlistStore } from '../stores/wishlist'
import api from '../services/api'
import { formatPrice } from '../utils/helpers'
import ProductCard from '../components/ProductCard.vue'
import SkeletonProductCard from '../components/SkeletonProductCard.vue'

const route = useRoute()
const cartStore = useCartStore()
const wishlistStore = useWishlistStore()

const loading = ref(true)
const products = ref([])
const categories = ref([])
const filters = ref({
  search: '',
  category_id: '',
  min_price: '',
  max_price: '',
})
const priceRange = ref({ min: '', max: '' })
const allProducts = ref([])
const mobileFiltersOpen = ref(false)

async function applyRouteQuery() {
  const q = route.query
  filters.value.search = q.search || ''
  filters.value.category_id = q.category_id || ''
  if (q.min_price && !isNaN(Number(q.min_price))) filters.value.min_price = Number(q.min_price)
  if (q.max_price && !isNaN(Number(q.max_price))) filters.value.max_price = Number(q.max_price)
}

onMounted(async () => {
  try {
    // Three parallel fetches:
    // 1. Categories for the filter dropdown
    // 2. Products for display (paginated, with URL filters applied)
    // 3. All products for price range calculation
    const [catRes, prodRes, allRes] = await Promise.all([
      api.get('/categories'),
      api.get('/products', { params: { per_page: 9, ...route.query } }),
      api.get('/products', { params: { per_page: 100 } }),
    ])
    categories.value = catRes.data
    products.value = prodRes.data.data
    allProducts.value = allRes.data.data
    // Calculate price range from ALL products (unfiltered) so the slider
    // reflects the true catalog range regardless of current filters
    const prices = allProducts.value.map((p) => Number(p.price)).filter((n) => Number.isFinite(n))
    if (prices.length) {
      priceRange.value.min = Math.floor(Math.min(...prices))
      priceRange.value.max = Math.ceil(Math.max(...prices))
      // Only set default price range if no URL params override them
      if (!route.query.min_price && !route.query.max_price) {
        filters.value.min_price = priceRange.value.min
        filters.value.max_price = priceRange.value.max
      }
    }
    // Apply URL query params so search/filter from navigation is respected
    await applyRouteQuery()
    if (cartStore.items.length === 0) cartStore.load()
    if (wishlistStore.items.length === 0) wishlistStore.load()
  } catch (e) {
    console.error('Failed to load products', e)
    // Error toast already shown by the store
  } finally {
    loading.value = false
  }
})

// Guard: skip the first evaluation of the watcher (which happens during
// component setup before onMounted runs) to avoid a redundant re-fetch.
let firstRun = true

watch(
  () => route.query,
  async (query) => {
    if (firstRun) { firstRun = false; return }
    filters.value.search = query.search || ''
    filters.value.category_id = query.category_id || ''
    if (query.min_price && !isNaN(Number(query.min_price))) filters.value.min_price = Number(query.min_price)
    if (query.max_price && !isNaN(Number(query.max_price))) filters.value.max_price = Number(query.max_price)
    await loadProducts()
  },
  { immediate: true }
)

async function loadProducts() {
  loading.value = true
  try {
    const params = { ...filters.value, per_page: 9 }
    if (params.min_price !== '' && params.max_price !== '' && Number(params.min_price) > Number(params.max_price)) {
      const temp = params.min_price
      params.min_price = params.max_price
      params.max_price = temp
    }
    Object.keys(params).forEach((k) => {
      if (params[k] === '' || params[k] === null || params[k] === undefined || (typeof params[k] === 'number' && isNaN(params[k]))) delete params[k]
    })
    const res = await api.get('/products', { params })
    products.value = res.data.data
  } catch (e) {
    console.error('Failed to load products', e)
    // Error toast already shown by the store
  } finally {
    loading.value = false
  }
}

const applyTimer = ref(null)
function scheduleApply() {
  if (applyTimer.value) clearTimeout(applyTimer.value)
  applyTimer.value = setTimeout(applyFilters, 350)
}

function applyFilters() {
  if (applyTimer.value) clearTimeout(applyTimer.value)
  loadProducts()
}

function resetFilters() {
  filters.value = { search: '', category_id: '', min_price: '', max_price: '' }
  if (priceRange.value.min !== '') filters.value.min_price = priceRange.value.min
  if (priceRange.value.max !== '') filters.value.max_price = priceRange.value.max
  loadProducts()
}

function toggleMobileFilters() {
  mobileFiltersOpen.value = !mobileFiltersOpen.value
}

function closeMobileFilters() {
  mobileFiltersOpen.value = false
}
</script>

<template>
  <div class="page-container relative">
      <div class="flex items-center justify-between gap-4 mb-8">
        <div>
          <h1 class="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight mb-1">{{ $t('products.title') }}</h1>
          <p class="text-base text-slate-500">
            {{ loading ? $t('products.loading') : `${products.length} ${products.length === 1 ? $t('products.productAvailable') : $t('products.productsAvailable')}` }}
          </p>
        </div>
      <button
        type="button"
        class="btn-secondary lg:hidden shrink-0"
        @click="toggleMobileFilters"
        aria-expanded="mobileFiltersOpen"
      >
        {{ mobileFiltersOpen ? $t('products.hideFilters') : $t('products.showFilters') }}
      </button>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-4 gap-8">
      <!-- Mobile filter drawer -->
      <div v-if="mobileFiltersOpen" class="fixed inset-0 z-50 lg:hidden">
        <transition
          enter-active-class="transition-opacity duration-300 ease-out"
          enter-from-class="opacity-0"
          enter-to-class="opacity-100"
          leave-active-class="transition-opacity duration-200 ease-in"
          leave-from-class="opacity-100"
          leave-to-class="opacity-0"
        >
          <div class="absolute inset-0 bg-black/40 backdrop-blur-sm" @click="closeMobileFilters" />
        </transition>
        <transition
          enter-active-class="transition-all duration-300 ease-out"
          enter-from-class="translate-x-full"
          enter-to-class="translate-x-0"
          leave-active-class="transition-all duration-200 ease-in"
          leave-from-class="translate-x-0"
          leave-to-class="translate-x-full"
        >
          <aside class="absolute right-0 top-0 h-full w-80 max-w-[85vw] bg-white shadow-2xl p-6 overflow-y-auto">
          <div class="flex items-center justify-between mb-6">
            <h3 class="font-bold text-slate-900 text-lg">{{ $t('products.filters') }}</h3>
            <button type="button" class="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all" @click="closeMobileFilters">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
          <div class="space-y-4">
            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">{{ $t('products.search') }}</label>
              <div class="relative">
                <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
                <input v-model="filters.search" type="text" :placeholder="$t('products.search')" class="input-field pl-9 py-2.5 text-sm" @keyup.enter="applyFilters" />
              </div>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">{{ $t('products.category') }}</label>
              <select v-model="filters.category_id" class="input-field py-2.5 text-sm" @change="applyFilters">
                <option value="">{{ $t('products.allCategories') }}</option>
                <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
              </select>
            </div>
            <div v-if="priceRange.min !== '' && priceRange.max !== ''" class="space-y-3">
              <div class="flex items-center justify-between text-xs text-slate-500 font-medium">
                <span>{{ $t('products.priceRange') }}</span>
                <span class="text-indigo-600 font-bold">{{ formatPrice(filters.min_price || priceRange.min) }} – {{ formatPrice(filters.max_price || priceRange.max) }}</span>
              </div>
              <div class="space-y-3">
                <input type="range" :min="priceRange.min" :max="priceRange.max" v-model.number="filters.min_price" class="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600" @input="scheduleApply" />
                <input type="range" :min="priceRange.min" :max="priceRange.max" v-model.number="filters.max_price" class="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600" @input="scheduleApply" />
              </div>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">{{ $t('products.min') }}</label>
                <input v-model="filters.min_price" type="number" class="input-field py-2.5 text-sm text-center font-mono" @change="applyFilters" placeholder="0" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">{{ $t('products.max') }}</label>
                <input v-model="filters.max_price" type="number" class="input-field py-2.5 text-sm text-center font-mono" @change="applyFilters" placeholder="999" />
              </div>
            </div>
            <div class="grid grid-cols-2 gap-3 pt-1">
              <button type="button" @click="applyFilters" class="btn-primary w-full justify-center">{{ $t('products.apply') }}</button>
              <button type="button" @click="resetFilters" class="btn-secondary w-full justify-center">{{ $t('products.reset') }}</button>
            </div>
          </div>
        </aside>
      </transition>
    </div>

      <!-- Desktop filter sidebar -->
      <aside class="hidden lg:block lg:col-span-1">
          <div class="sticky top-24 bg-white rounded-2xl border border-slate-200/80 p-6 space-y-5 shadow-sm transition-all duration-200 hover:shadow-md">
            <div class="flex items-center justify-between">
              <h3 class="font-bold text-slate-900">{{ $t('products.filters') }}</h3>
              <span class="text-[10px] font-semibold text-orange-600 uppercase tracking-widest">{{ $t('products.refine') }}</span>
            </div>
          <div class="space-y-4">
            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">{{ $t('products.search') }}</label>
              <div class="relative">
                <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
                <input v-model="filters.search" type="text" :placeholder="$t('products.search')" class="input-field pl-9 py-2.5 text-sm" @keyup.enter="applyFilters" />
              </div>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">{{ $t('products.category') }}</label>
              <select v-model="filters.category_id" class="input-field py-2.5 text-sm" @change="applyFilters">
                <option value="">{{ $t('products.allCategories') }}</option>
                <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
              </select>
            </div>
            <div v-if="priceRange.min !== '' && priceRange.max !== ''" class="space-y-3">
              <div class="flex items-center justify-between text-xs text-slate-500 font-medium">
                <span>{{ $t('products.priceRange') }}</span>
                <span class="text-indigo-600 font-bold">{{ formatPrice(filters.min_price || priceRange.min) }} – {{ formatPrice(filters.max_price || priceRange.max) }}</span>
              </div>
              <div class="space-y-3">
                <input type="range" :min="priceRange.min" :max="priceRange.max" v-model.number="filters.min_price" class="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600" @input="scheduleApply" />
                <input type="range" :min="priceRange.min" :max="priceRange.max" v-model.number="filters.max_price" class="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600" @input="scheduleApply" />
              </div>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">{{ $t('products.min') }}</label>
                <input v-model="filters.min_price" type="number" class="input-field py-2.5 text-sm text-center font-mono" @change="applyFilters" placeholder="0" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">{{ $t('products.max') }}</label>
                <input v-model="filters.max_price" type="number" class="input-field py-2.5 text-sm text-center font-mono" @change="applyFilters" placeholder="999" />
              </div>
            </div>
            <div class="grid grid-cols-2 gap-3 pt-1">
              <button type="button" @click="applyFilters" class="btn-primary w-full justify-center">{{ $t('products.apply') }}</button>
              <button type="button" @click="resetFilters" class="btn-secondary w-full justify-center">{{ $t('products.reset') }}</button>
            </div>
          </div>
        </div>
      </aside>

      <div class="lg:col-span-3">
        <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          <SkeletonProductCard v-for="n in 9" :key="n" />
        </div>
        <div v-else-if="products.length" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          <div v-for="(product, idx) in products" :key="product.id" class="animate-slide-up" :class="'stagger-' + ((idx % 12) + 1)">
            <ProductCard :product="product" />
          </div>
        </div>
        <div v-else class="empty-state">
          <svg class="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"/></svg>
          <p class="text-lg font-medium text-slate-900">{{ $t('products.noProducts') }}</p>
          <p class="text-sm text-slate-500">{{ $t('products.noProductsSubtitle') }}</p>
          <button type="button" class="btn-secondary mt-4" @click="resetFilters">{{ $t('products.clearFilters') }}</button>
        </div>
      </div>
    </div>
  </div>
</template>
