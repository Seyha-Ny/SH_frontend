<script setup>
import { computed, ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useWishlistStore } from '../stores/wishlist'
import { useAuthStore } from '../stores/auth'
import { setPageHead } from '../utils/seo'
import ProductCard from '../components/ProductCard.vue'
import BaseSkeleton from '../components/BaseSkeleton.vue'
import ErrorDisplay from '../components/ErrorDisplay.vue'

const { t, locale } = useI18n()
const router = useRouter()
const wishlistStore = useWishlistStore()
const authStore = useAuthStore()

const loading = ref(true)
const errorMessage = ref('')

const wishlistProducts = computed(() =>
  wishlistStore.items
    .map((item) => item.product || item)
    .filter((product) => product?.id)
)

// SEO
onMounted(() => {
  setPageHead({
    title: t('seo.wishlist'),
    description: t('seo.wishlistDesc'),
  })
})

watch(locale, () => {
  setPageHead({
    title: t('seo.wishlist'),
    description: t('seo.wishlistDesc'),
  })
})

async function loadWishlist() {
  loading.value = true
  errorMessage.value = ''
  try {
    await wishlistStore.load()
  } catch (e) {
    errorMessage.value = 'Failed to load wishlist. Please try again.'
  } finally {
    loading.value = false
  }
}

function retry() {
  loadWishlist()
}

onMounted(async () => {
  if (!authStore.isAuthenticated) {
    router.replace({ name: 'auth', query: { redirect: router.currentRoute.value.fullPath } })
    return
  }
  await loadWishlist()
})
</script>

<template>
  <div class="page-container">
    <div class="flex items-center justify-between gap-4 mb-8">
      <div>
        <h1 class="text-3xl font-bold text-slate-900 tracking-tight">{{ $t('wishlist.title') }}</h1>
        <p v-if="!loading && wishlistProducts.length" class="text-sm text-slate-500 mt-1">
          {{ wishlistProducts.length }} {{ wishlistProducts.length === 1 ? 'item' : 'items' }} saved
        </p>
      </div>
    </div>

    <!-- Loading skeleton -->
    <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      <BaseSkeleton v-for="n in 8" :key="n" variant="card" />
    </div>

    <!-- Error state -->
    <div v-else-if="errorMessage">
      <ErrorDisplay
        :title="errorMessage"
        message="Check your connection and try again."
        :retryable="true"
        @retry="retry"
      />
    </div>

    <!-- Empty state -->
    <div v-else-if="wishlistProducts.length === 0" class="animate-fade-in-up">
      <div class="max-w-md mx-auto text-center py-16">
        <div class="w-24 h-24 mx-auto mb-6 rounded-3xl bg-gradient-to-br from-rose-50 to-pink-50 flex items-center justify-center">
          <svg class="w-12 h-12 text-rose-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
          </svg>
        </div>
        <h2 class="text-xl font-bold text-slate-700 mb-2">Your wishlist is empty</h2>
        <p class="text-sm text-slate-400 mb-8 max-w-xs mx-auto">
          Save your favorite items while shopping. Tap the heart icon on any product to add it here.
        </p>
        <button class="btn-primary px-6 py-2.5" @click="router.push('/products')">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
          Browse Products
        </button>
      </div>
    </div>

    <!-- Products grid -->
    <div v-else class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      <div
        v-for="(product, idx) in wishlistProducts"
        :key="product.id"
        class="animate-slide-up"
        :class="'stagger-' + ((idx % 12) + 1)"
      >
        <ProductCard :product="product" />
      </div>
    </div>
  </div>
</template>
