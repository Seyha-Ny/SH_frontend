<script setup>
import { ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import api from '../services/api'
import { formatPrice, getCdnImageUrl } from '../utils/helpers'
import { useCartStore } from '../stores/cart'
import { useAuthStore } from '../stores/auth'
import { useWishlistStore } from '../stores/wishlist'
import ProductCard from '../components/ProductCard.vue'
import HeroCarousel from '../components/HeroCarousel.vue'
import heroImg from '../assets/hero.png'

const authStore = useAuthStore()
const cartStore = useCartStore()
const wishlistStore = useWishlistStore()

const heroImgRef = ref(heroImg)
const heroImages = ref([heroImgRef.value])

const categories = ref([])
const featuredProducts = ref([])
const loading = ref(true)
const loadError = ref(false)
const demoMode = ref(false)

async function attemptFetch() {
  const [catRes, prodRes] = await Promise.all([
    api.get('/categories'),
    api.get('/products', { params: { per_page: 24 } }),
  ])
  categories.value = catRes.data
  featuredProducts.value = prodRes.data.data

  const imageList = featuredProducts.value
    .map(p => getCdnImageUrl(p.image))
    .filter(Boolean)

  heroImages.value = imageList.length ? imageList : [heroImgRef.value]
}

async function fetchHome() {
  loading.value = true
  loadError.value = false
  demoMode.value = false
  try {
    await attemptFetch()
  } catch (e) {
    const status = e?.response?.status
    if (status === 502 || status === 503 || status === 0) {
      await new Promise(resolve => setTimeout(resolve, 1000))
      try {
        await attemptFetch()
        return
      } catch (e2) {
        // fall through fallback
      }
    }
    console.error('Failed to load home data', e)
    loadDemoFallback()
    loadError.value = true
  } finally {
    loading.value = false
  }
}

function loadDemoFallback() {
  demoMode.value = true
  categories.value = [
    { id: 1, name: 'Electronics' },
    { id: 2, name: 'Fashion' },
    { id: 3, name: 'Home & Living' },
    { id: 4, name: 'Sports' },
  ]
  featuredProducts.value = [
    {
      id: 101,
      name: 'Demo Wireless Headphones',
      price: 129,
      stock: 8,
      image: '',
      category: { name: 'Electronics' },
    },
    {
      id: 102,
      name: 'Everyday Sneakers',
      price: 89,
      stock: 14,
      image: '',
      category: { name: 'Fashion' },
    },
    {
      id: 103,
      name: 'Smart Desk Lamp',
      price: 64,
      stock: 20,
      image: '',
      category: { name: 'Home & Living' },
    },
    {
      id: 104,
      name: 'Carbon Bottle',
      price: 35,
      stock: 34,
      image: '',
      category: { name: 'Sports' },
    },
  ]
  heroImages.value = [heroImgRef.value]
}

onMounted(() => {
  fetchHome()
  if (cartStore.items.length === 0) cartStore.load()
  if (authStore.isAuthenticated && wishlistStore.items.length === 0) wishlistStore.load()
})

function retry() {
  fetchHome()
}
</script>

<template>
  <div class="page-container">
    <div class="rounded-3xl overflow-hidden mb-14 shadow-xl shadow-orange-200/30">
      <HeroCarousel :images="heroImages" :interval="5000">
        <section>
          <div class="px-8 py-20 md:py-32 md:px-16 text-white max-w-3xl">
            <span class="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-white ring-1 ring-white/25 backdrop-blur-sm animate-fade-in-up">
              <span class="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              {{ $t('home.newSeason') }}
            </span>
            <h1 class="mt-6 text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.05] animate-fade-in-up" style="animation-delay: 0.1s">{{ $t('home.heroTitle') }}</h1>
            <p class="mt-5 text-lg md:text-xl text-orange-100/90 max-w-2xl leading-relaxed animate-fade-in-up" style="animation-delay: 0.2s">
              {{ $t('home.heroSubtitle') }}
            </p>
            <div class="mt-8 flex flex-wrap items-center gap-3 animate-fade-in-up" style="animation-delay: 0.3s">
              <RouterLink to="/products" class="inline-flex items-center gap-2 bg-white text-orange-700 px-7 py-3.5 rounded-xl font-bold shadow-lg hover:bg-orange-50 hover:-translate-y-0.5 transition-all duration-200">
                {{ $t('home.shopNow') }}
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </RouterLink>
              <RouterLink to="/about" class="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-semibold text-white ring-1 ring-white/40 hover:bg-white/10 hover:ring-white/60 transition-all duration-200">
                {{ $t('home.learnMore') }}
              </RouterLink>
            </div>
          </div>
        </section>
      </HeroCarousel>
    </div>

    <section v-if="categories.length" class="mb-14">
      <div class="mb-8">
        <h2 class="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight mb-2">{{ $t('home.shopByCategory') }}</h2>
        <p class="text-base text-slate-500">{{ $t('home.categorySubtitle') }}</p>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <RouterLink
          v-for="(cat, idx) in categories"
          :key="cat.id"
          :to="{ name: 'products', query: { category_id: cat.id } }"
          class="group card-surface p-6 text-center card-hover hover:shadow-lg hover:shadow-orange-100/40 hover:border-orange-200 animate-slide-up"
          :class="'stagger-' + (idx + 1)"
        >
          <div class="w-14 h-14 mx-auto mb-3.5 rounded-2xl bg-gradient-to-br from-orange-50 to-red-50 text-orange-600 flex items-center justify-center group-hover:from-orange-600 group-hover:to-red-600 group-hover:text-white transition-all duration-300 shadow-sm group-hover:shadow-md">
            <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a4 4 0 014-4z" />
            </svg>
          </div>
          <span class="text-sm font-semibold text-slate-700 group-hover:text-orange-700 transition-colors">{{ cat.name }}</span>
        </RouterLink>
      </div>
    </section>

    <section>
      <div v-if="demoMode" class="mb-6 p-3 rounded-xl border border-amber-200 bg-amber-50 text-amber-800 text-sm font-medium">
        Limited preview mode — backend is temporarily unavailable. Showing sample products.
      </div>
      <div class="flex items-end justify-between mb-8">
        <div>
          <h2 class="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight mb-2">{{ $t('home.featuredProducts') }}</h2>
          <p class="text-base text-slate-500">{{ $t('home.featuredSubtitle') }}</p>
        </div>
        <RouterLink to="/products" class="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-600 hover:text-orange-700 whitespace-nowrap transition-colors group">
          {{ $t('home.viewAll') }}
          <svg class="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7" />
          </svg>
        </RouterLink>
      </div>

      <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        <div v-for="n in 8" :key="n" class="card-surface overflow-hidden rounded-2xl">
          <div class="skeleton h-56 w-full !rounded-none"></div>
          <div class="p-5 space-y-3"><div class="skeleton h-4 w-3/4"></div><div class="skeleton h-4 w-1/2"></div></div>
        </div>
      </div>
      <div v-else-if="loadError" class="empty-state">
        <svg class="w-16 h-16 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
        <p class="text-lg font-medium text-slate-900">{{ $t('home.loadingProducts') }}</p>
        <p class="text-sm text-slate-500 mt-1">{{ $t('home.loadingError') }}</p>
        <button type="button" class="btn-primary mt-6 px-6 py-2.5" @click="retry">{{ $t('home.retry') }}</button>
      </div>
      <div v-else-if="featuredProducts.length || demoMode" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        <div v-for="(product, idx) in featuredProducts" :key="product.id" class="animate-slide-up" :class="'stagger-' + ((idx % 12) + 1)">
          <ProductCard :product="product" />
        </div>
      </div>
      <div v-else class="empty-state">
        <svg class="w-16 h-16 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>
        <p class="text-lg font-medium text-slate-900">{{ $t('home.noFeatured') }}</p>
        <p class="text-sm text-slate-500 mt-1">{{ $t('home.noFeaturedSubtitle') }}</p>
        <RouterLink to="/products" class="btn-primary mt-6 px-6 py-2.5">{{ $t('home.browseAll') }}</RouterLink>
      </div>
    </section>
  </div>
</template>
