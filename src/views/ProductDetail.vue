<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import api from '../services/api'
import { useCartStore } from '../stores/cart'
import { useWishlistStore } from '../stores/wishlist'
import { useAuthStore } from '../stores/auth'
import { useUiStore } from '../stores/ui'
import { formatPrice, getCdnImageUrl } from '../utils/helpers'
import { setProductHead } from '../utils/seo'
import ReviewCard from '../components/ReviewCard.vue'

const route = useRoute()
const { locale } = useI18n()
const cartStore = useCartStore()
const wishlistStore = useWishlistStore()
const authStore = useAuthStore()
const uiStore = useUiStore()

const loading = ref(true)
const product = ref(null)
const reviews = ref([])
const activeImage = ref('')
const galleryImages = ref([])
const quantity = ref(1)
const reviewForm = ref({ rating: 5, comment: '' })
const submittingReview = ref(false)
const imageLoaded = ref(false)

watch(product, (p) => {
  if (p) {
    setProductHead(p, locale.value)
  }
})

watch(locale, () => {
  if (product.value) {
    setProductHead(product.value, locale.value)
  }
})

onMounted(async () => {
  try {
    const [prodRes, reviewRes] = await Promise.all([
      api.get(`/products/${route.params.id}`),
      api.get(`/products/${route.params.id}/reviews`),
    ])
    product.value = prodRes.data
    activeImage.value = product.value.image || (product.value.productImages?.[0]?.path || '')
    quantity.value = product.value.stock > 0 ? Math.min(1, product.value.stock) : 0
    reviews.value = reviewRes.data
    imageLoaded.value = false
    const images = []
    if (product.value.image) images.push(product.value.image)
    if (Array.isArray(product.value.productImages)) {
      product.value.productImages.forEach((img) => {
        const path = img.path || img
        if (path && !images.includes(path)) images.push(path)
      })
    }
    galleryImages.value = images
    if (cartStore.items.length === 0) cartStore.load()
    if (wishlistStore.items.length === 0) wishlistStore.load()
  } catch (e) {
    console.error('Failed to load product', e)
  } finally {
    loading.value = false
  }
})

async function addToCart() {
  try {
    await cartStore.addItem(product.value.id, quantity.value, product.value)
    uiStore.success('Added to cart', `${product.value.name} (${quantity.value}) has been added to your cart.`)
    quantity.value = 1
  } catch (e) {
    uiStore.error('Cart Error', e.response?.data?.message || e.message || 'Failed to add item to cart.')
  }
}

async function toggleWishlist() {
  try {
    if (!authStore.isAuthenticated) {
      uiStore.info('Sign in required', 'Please sign in to use wishlist.')
      return
    }
    const productId = product.value.id
    if (wishlistStore.has(productId)) {
      await wishlistStore.remove(productId)
      uiStore.success('Removed from wishlist', `${product.value.name} has been removed.`)
    } else {
      await wishlistStore.add(productId)
      uiStore.success('Saved to wishlist', `${product.value.name} has been saved.`)
    }
  } catch (e) {
    console.error('Wishlist toggle failed', e)
    // Error toast already shown by the store
  }
}

async function submitReview() {
  if (!authStore.isAuthenticated) {
    alert('Please log in to write a review.')
    return
  }
  submittingReview.value = true
  try {
    await api.post(`/products/${product.value.id}/reviews`, reviewForm.value)
    reviewForm.value = { rating: 5, comment: '' }
    const res = await api.get(`/products/${route.params.id}/reviews`)
    reviews.value = res.data
  } catch (e) {
    console.error('Failed to submit review', e)
  } finally {
    submittingReview.value = false
  }
}
</script>

<template>
  <div class="page-container" v-if="product">
    <nav class="text-sm text-slate-500 mb-6">
      <RouterLink to="/" class="hover:text-indigo-600">Home</RouterLink>
      <span class="mx-2">/</span>
      <RouterLink to="/products" class="hover:text-indigo-600">Products</RouterLink>
      <span class="mx-2">/</span>
      <span class="text-slate-900">{{ product.name }}</span>
    </nav>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-16">
      <div class="space-y-4">
        <div class="card-surface aspect-square bg-slate-100 relative overflow-hidden rounded-2xl">
          <img
            v-if="activeImage"
            :src="getCdnImageUrl(activeImage)"
            :alt="product.name"
            class="w-full h-full object-cover transition-opacity duration-300"
            :class="imageLoaded ? 'opacity-100' : 'opacity-0'"
            @load="imageLoaded = true"
            @error="$event.target.src = ''"
          />
          <div v-if="!activeImage || !imageLoaded" class="w-full h-full flex items-center justify-center text-slate-400">
            <svg class="w-20 h-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 002 2v12a2 2 0 002 2z"/>
            </svg>
          </div>
          <div v-if="product.stock > 0" class="absolute top-4 left-4">
            <span class="px-3 py-1 bg-emerald-500/90 text-white text-xs font-bold uppercase tracking-wider rounded-full shadow-sm backdrop-blur-sm">
              In Stock
            </span>
          </div>
          <div v-else class="absolute top-4 left-4">
            <span class="px-3 py-1 bg-slate-600/90 text-white text-xs font-bold uppercase tracking-wider rounded-full shadow-sm backdrop-blur-sm">
              Sold Out
            </span>
          </div>
        </div>
        <div v-if="galleryImages.length > 1" class="grid grid-cols-4 sm:grid-cols-5 gap-3">
          <button
            v-for="(img, idx) in galleryImages"
            :key="idx"
            @click="activeImage = img"
            class="card-surface aspect-square bg-slate-100 p-1 rounded-xl overflow-hidden transition-all duration-200"
            :class="{ 'ring-2 ring-indigo-500 ring-offset-1 scale-105': activeImage === img }"
            :aria-label="`View image ${idx + 1} of ${galleryImages.length}`"
          >
            <img :src="getCdnImageUrl(img)" class="w-full h-full object-cover rounded-lg" loading="lazy" @error="$event.target.src = ''" />
          </button>
        </div>
      </div>

      <div class="lg:pt-4">
        <span class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-full text-xs font-semibold mb-4">{{ product.category?.name }}</span>
        <h1 class="text-3xl lg:text-4xl font-bold text-slate-900 mb-3 tracking-tight">{{ product.name }}</h1>
        <p class="text-3xl lg:text-4xl font-bold text-indigo-600 mb-5 tracking-tight">{{ formatPrice(product.price) }}</p>
        <p class="text-slate-600 mb-8 leading-relaxed text-[15px]">{{ product.description }}</p>

        <div class="flex items-center gap-4 mb-8 p-4 bg-slate-50 rounded-xl border border-slate-100">
          <label class="text-sm font-semibold text-slate-700">Quantity</label>
          <div class="flex items-center gap-1 bg-white rounded-lg border border-slate-200 shadow-sm">
            <button
              @click="quantity = Math.max(1, quantity - 1)"
              :disabled="quantity <= 1 || product.stock <= 0"
              class="w-9 h-9 flex items-center justify-center text-slate-600 hover:text-indigo-600 hover:bg-slate-50 rounded-l-lg transition-all disabled:opacity-40"
              aria-label="Decrease quantity"
            >
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M20 12H4" /></svg>
            </button>
            <input
              v-model.number="quantity"
              type="number"
              min="1"
              :max="product.stock || 1"
              class="w-14 text-center font-bold text-slate-900 tabular-nums border-0 bg-transparent text-sm focus:outline-none"
              :disabled="product.stock <= 0"
              @change="quantity = Math.min(Math.max(1, quantity || 1), product.stock || 1)"
            />
            <button
              @click="quantity = Math.min(product.stock || 1, quantity + 1)"
              :disabled="quantity >= (product.stock || 0) || product.stock <= 0"
              class="w-9 h-9 flex items-center justify-center text-slate-600 hover:text-indigo-600 hover:bg-slate-50 rounded-r-lg transition-all disabled:opacity-40"
              aria-label="Increase quantity"
            >
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
            </button>
          </div>
          <span class="text-sm font-medium" :class="product.stock > 0 ? 'text-emerald-600' : 'text-red-600'">
            {{ product.stock > 0 ? `${product.stock} available` : 'Out of stock' }}
          </span>
        </div>

        <div class="flex flex-wrap gap-3">
          <button
            @click="addToCart"
            class="btn-primary px-8 py-3.5 text-base flex-1 sm:flex-none"
            :disabled="!product.stock"
          >
            <span class="flex items-center gap-2.5">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z"/>
              </svg>
              {{ product.stock ? 'Add to Cart' : 'Out of Stock' }}
            </span>
          </button>
          <button
            @click="toggleWishlist"
            class="btn-secondary px-5 py-3.5"
            :class="wishlistStore.has(product.id) ? 'border-rose-200 text-rose-600 bg-rose-50 hover:bg-rose-100 hover:border-rose-300' : ''"
            :aria-label="wishlistStore.has(product.id) ? 'Remove from wishlist' : 'Add to wishlist'"
          >
            <svg class="w-5 h-5" :fill="wishlistStore.has(product.id) ? 'currentColor' : 'none'" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
            </svg>
            <span class="hidden sm:inline">{{ wishlistStore.has(product.id) ? 'Saved' : 'Save' }}</span>
          </button>
        </div>
      </div>
    </div>

    <section class="border-t border-slate-100 pt-12">
      <h2 class="text-2xl font-bold text-slate-900 mb-8">Customer Reviews
        <span class="text-base font-normal text-slate-400 ml-2">({{ reviews.length }})</span>
      </h2>
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div class="lg:col-span-2 space-y-4">
          <div v-if="reviews.length === 0" class="card-surface p-10 text-center">
            <svg class="w-12 h-12 text-slate-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>
            <p class="text-sm text-slate-500">No reviews yet. Be the first to share your thoughts!</p>
          </div>
          <ReviewCard v-for="review in reviews" :key="review.id" :review="review" />
        </div>

        <div class="card-surface p-6 h-fit sticky top-24">
          <h3 class="font-semibold text-slate-900 mb-4">Write a Review</h3>
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1.5">Rating</label>
              <div class="flex gap-1">
                <button v-for="star in 5" :key="star" type="button" @click="reviewForm.rating = star" class="p-1 transition-colors" :class="star <= reviewForm.rating ? 'text-amber-400' : 'text-slate-300 hover:text-amber-300'" :aria-label="`Rate ${star} star${star > 1 ? 's' : ''} out of 5`">
                  <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                </button>
              </div>
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1.5">Comment</label>
              <textarea v-model="reviewForm.comment" rows="4" class="input-field resize-none" placeholder="Share your thoughts about this product..."></textarea>
            </div>
            <button @click="submitReview" :disabled="submittingReview" class="btn-primary w-full justify-center">
              <svg v-if="submittingReview" class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
              {{ submittingReview ? 'Submitting...' : 'Submit Review' }}
            </button>
          </div>
        </div>
      </div>
    </section>
  </div>
  <!-- Loading skeleton -->
  <div v-else class="page-container animate-pulse">
    <div class="skeleton h-4 w-48 mb-6 rounded"></div>
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-16">
      <div class="space-y-4">
        <div class="skeleton aspect-square w-full rounded-2xl"></div>
        <div class="grid grid-cols-4 gap-3">
          <div v-for="n in 4" :key="n" class="skeleton aspect-square rounded-xl"></div>
        </div>
      </div>
      <div class="lg:pt-4 space-y-5">
        <div class="skeleton h-5 w-20 rounded-full"></div>
        <div class="skeleton h-10 w-3/4"></div>
        <div class="skeleton h-9 w-32"></div>
        <div class="space-y-2">
          <div class="skeleton h-4 w-full"></div>
          <div class="skeleton h-4 w-full"></div>
          <div class="skeleton h-4 w-2/3"></div>
        </div>
        <div class="skeleton h-14 w-full rounded-xl"></div>
        <div class="flex gap-3 pt-2">
          <div class="skeleton h-12 w-40 rounded-xl flex-1 sm:flex-none"></div>
          <div class="skeleton h-12 w-28 rounded-xl"></div>
        </div>
        <div class="border-t border-slate-100 pt-8 mt-8 space-y-4">
          <div class="skeleton h-7 w-48"></div>
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div class="lg:col-span-2 space-y-4">
              <div v-for="n in 2" :key="n" class="card-surface p-6 space-y-3">
                <div class="skeleton h-4 w-32"></div>
                <div class="skeleton h-4 w-full"></div>
                <div class="skeleton h-4 w-3/4"></div>
              </div>
            </div>
            <div class="card-surface p-6 space-y-4 h-fit sticky top-24">
              <div class="skeleton h-5 w-32"></div>
              <div class="flex gap-1">
                <div v-for="n in 5" :key="n" class="skeleton h-6 w-6 rounded"></div>
              </div>
              <div class="skeleton h-24 w-full rounded-lg"></div>
              <div class="skeleton h-10 w-full rounded-xl"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
