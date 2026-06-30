<script setup>
import { ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import api from '../services/api'
import { useWishlistStore } from '../stores/wishlist'
import ProductCard from '../components/ProductCard.vue'

const wishlistStore = useWishlistStore()
const loading = ref(true)

onMounted(async () => {
  await wishlistStore.load()
  loading.value = false
})
</script>

<template>
  <div class="page-container">
    <h1 class="text-3xl font-bold text-slate-900 mb-6">{{ $t('wishlist.title') }}</h1>
    <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      <div v-for="n in 4" :key="n" class="card-surface overflow-hidden">
        <div class="skeleton h-48 w-full"></div>
        <div class="p-4"><div class="skeleton h-4 w-3/4 mb-2"></div><div class="skeleton h-4 w-1/2"></div></div>
      </div>
    </div>
    <div v-else-if="wishlistStore.items.length" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      <div v-for="(item, idx) in wishlistStore.items" :key="item.id" class="animate-slide-up" :class="'stagger-' + ((idx % 12) + 1)">
        <ProductCard :product="item.product" />
      </div>
    </div>
    <div v-else class="empty-state">
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
      <p class="text-lg font-medium">{{ $t('wishlist.empty') }}</p>
      <p class="text-sm">{{ $t('wishlist.emptySubtitle') }}</p>
      <RouterLink to="/products" class="btn-primary mt-4">{{ $t('wishlist.browseProducts') }}</RouterLink>
    </div>
  </div>
</template>
