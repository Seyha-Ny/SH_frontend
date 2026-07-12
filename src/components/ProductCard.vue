<template>
  <div class="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden hover:shadow-xl hover:shadow-indigo-100/40 hover:border-indigo-200 transition-all duration-300 hover:-translate-y-0.5">
    <RouterLink :to="`/products/${product.id}`" class="block">
      <div class="aspect-square bg-slate-50 relative overflow-hidden">
        <img
          v-if="product.image"
          :src="currentSrc"
          :alt="product.name"
          class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          :class="loaded ? 'opacity-100' : 'opacity-0'"
          @load="loaded = true"
          @error="onError"
          loading="lazy"
        />
        <div v-if="!product.image || !loaded" class="w-full h-full flex items-center justify-center text-slate-300 bg-slate-50">
          <svg class="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 002 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <div class="absolute top-3 right-3 transition-all duration-300 translate-x-2 group-hover:translate-x-0 flex flex-col gap-2">
          <button
            class="w-9 h-9 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-md hover:shadow-lg transition-all"
            :class="wishlistStore.has(product.id) ? 'text-rose-500 bg-rose-50' : 'text-slate-600 hover:text-rose-500 hover:bg-white'"
            @click.prevent.stop="toggleWishlist"
            :aria-label="wishlistStore.has(product.id) ? 'Remove from wishlist' : 'Add to wishlist'"
          >
            <svg class="w-[18px] h-[18px]" :fill="wishlistStore.has(product.id) ? 'currentColor' : 'none'" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
        </div>
        <div v-if="product.stock > 0" class="absolute top-3 left-3">
          <span class="px-2.5 py-1 bg-emerald-500/90 text-white text-[10px] font-bold uppercase tracking-wider rounded-full shadow-sm backdrop-blur-sm">
            In Stock
          </span>
        </div>
        <div v-else-if="product.stock === 0" class="absolute top-3 left-3">
          <span class="px-2.5 py-1 bg-slate-600/90 text-white text-[10px] font-bold uppercase tracking-wider rounded-full shadow-sm backdrop-blur-sm">
            Sold Out
          </span>
        </div>
      </div>
      <div class="p-5">
        <p class="text-[11px] text-slate-400 font-semibold uppercase tracking-wider mb-1.5">{{ product.category?.name }}</p>
        <h3 class="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1 text-[15px]">{{ product.name }}</h3>
        <div class="flex items-center justify-between mt-4">
          <p class="text-xl font-bold text-indigo-600 tracking-tight">{{ formatPrice(product.price) }}</p>
          <button
            class="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-600 hover:text-white transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
            :disabled="product.stock <= 0 || addingToCart"
            @click.prevent.stop="handleAddToCart"
            :aria-label="addingToCart ? 'Adding to cart' : (product.stock <= 0 ? 'Out of stock' : 'Add to cart')"
          >
            <svg v-if="!addingToCart" class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            <svg v-else class="w-3.5 h-3.5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            {{ addingToCart ? 'Adding' : 'Add' }}
          </button>
        </div>
      </div>
    </RouterLink>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useCartStore } from '../stores/cart'
import { useWishlistStore } from '../stores/wishlist'
import { useUiStore } from '../stores/ui'
import { useAuthStore } from '../stores/auth'
import { formatPrice, getCdnImageUrl } from '../utils/helpers'

const props = defineProps({
  product: {
    type: Object,
    required: true,
  },
})

const cartStore = useCartStore()
const wishlistStore = useWishlistStore()
const uiStore = useUiStore()
const authStore = useAuthStore()
const addingToCart = ref(false)
const loaded = ref(false)

const currentSrc = computed(() => getCdnImageUrl(props.product.image))

function onError() {
  loaded.value = true
}

async function handleAddToCart() {
  if (props.product.stock <= 0) return
  addingToCart.value = true
  try {
    await cartStore.addItem(props.product.id, 1, props.product)
    uiStore.success('Added to cart', `${props.product.name} has been added to your cart.`)
  } catch (e) {
    console.error('Add to cart failed', e)
    const message = e.response?.data?.message || e.message || 'Could not add item to cart.'
    uiStore.error('Add to cart failed', message)
  } finally {
    addingToCart.value = false
  }
}

async function toggleWishlist() {
  try {
    if (!authStore.isAuthenticated) {
      uiStore.info('Sign in required', 'Please sign in to use wishlist.')
      return
    }
    const productId = props.product?.id
    if (!productId) {
      console.warn('Wishlist toggle skipped: missing product id', props.product)
      return
    }
    const already = wishlistStore.has(productId)
    if (already) {
      await wishlistStore.remove(productId)
      uiStore.success('Removed from wishlist', `${props.product?.name || 'Item'} has been removed.`)
    } else {
      await wishlistStore.add(productId)
      uiStore.success('Saved to wishlist', `${props.product?.name || 'Item'} has been saved.`)
    }
  } catch (e) {
    console.error('Wishlist toggle failed', e)
  }
}
</script>
