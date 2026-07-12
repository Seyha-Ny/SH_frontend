<script setup>
import { computed, ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useWishlistStore } from '../stores/wishlist'
import ProductCard from '../components/ProductCard.vue'

const router = useRouter()
const wishlistStore = useWishlistStore()

const loading = ref(true)
const errorMessage = ref('')
const wishlistProducts = computed(() =>
  wishlistStore.items
    .map((item) => item.product || item)
    .filter((product) => product?.id)
)

async function loadWishlist() {
  loading.value = true
  errorMessage.value = ''
  try {
    await wishlistStore.load()
  } catch {
    errorMessage.value = 'Failed to load wishlist.'
  } finally {
    loading.value = false
  }
}

function retry() {
  loadWishlist()
}

onMounted(loadWishlist)
</script>

<template>
  <div class="page-container">
    <div class="flex items-center justify-between gap-4 mb-6">
      <h1 class="text-3xl font-bold text-slate-900">Wishlist</h1>
    </div>

    <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      <div v-for="n in 8" :key="n" class="rounded-2xl border border-slate-200/80 overflow-hidden">
        <div class="aspect-square bg-slate-50 animate-pulse" />
        <div class="p-5 space-y-3">
          <div class="h-4 bg-slate-100 rounded animate-pulse w-2/3" />
          <div class="h-5 bg-slate-100 rounded animate-pulse w-1/3" />
          <div class="h-10 bg-slate-100 rounded-xl animate-pulse w-full" />
        </div>
      </div>
    </div>

    <div v-else-if="errorMessage" class="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
      <p class="text-red-800 font-semibold">{{ errorMessage }}</p>
      <button class="btn-primary mt-4" @click="retry">Try Again</button>
    </div>

    <div v-else-if="wishlistProducts.length === 0" class="rounded-2xl border border-slate-200/80 bg-white p-10 text-center">
      <p class="text-slate-600 mb-4">Your wishlist is empty.</p>
      <button class="btn-primary" @click="router.push('/products')">Browse Products</button>
    </div>

    <div v-else class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      <ProductCard
        v-for="product in wishlistProducts"
        :key="product.id"
        :product="product"
      />
    </div>
  </div>
</template>
