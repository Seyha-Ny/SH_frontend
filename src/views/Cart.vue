<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useCartStore } from '../stores/cart'
import { useUiStore } from '../stores/ui'
import { formatPrice } from '../utils/helpers'
import { setPageHead } from '../utils/seo'
import CartItem from '../components/CartItem.vue'
import BaseSkeleton from '../components/BaseSkeleton.vue'

const { t, locale } = useI18n()
const router = useRouter()
const cartStore = useCartStore()
const uiStore = useUiStore()
const loading = ref(false)
const updating = ref({})
const error = ref('')

const hasOutOfStock = computed(() => cartStore.items.some((item) => (item.product?.stock || 0) <= 0))

// SEO
onMounted(() => {
  setPageHead({
    title: t('seo.cart'),
    description: t('seo.cartDesc'),
  })
})

watch(locale, () => {
  setPageHead({
    title: t('seo.cart'),
    description: t('seo.cartDesc'),
  })
})

onMounted(async () => {
  if (cartStore.items.length === 0) {
    loading.value = true
    try {
      await cartStore.load()
    } finally {
      loading.value = false
    }
  }
})

async function changeQty(item, newQty) {
  const maxStock = item.product?.stock || 1
  const qty = Math.max(1, Math.min(maxStock, newQty))
  updating.value[item.id] = true
  try {
    await cartStore.updateItem(item.id, qty)
    uiStore.success('Cart updated', `Quantity updated for ${item.product?.name || 'item'}.`)
  } catch (e) {
    error.value = e.response?.data?.message || 'Failed to update cart.'
    uiStore.error('Update failed', error.value)
  } finally {
    updating.value[item.id] = false
  }
}

async function remove(item) {
  updating.value[item.id] = true
  try {
    await cartStore.removeItem(item.id)
    uiStore.success('Removed', `${item.product?.name || 'Item'} removed from cart.`)
  } catch (e) {
    error.value = e.response?.data?.message || 'Failed to remove item.'
    uiStore.error('Removal failed', error.value)
  } finally {
    updating.value[item.id] = false
  }
}
</script>

<template>
  <div class="page-container">
    <div class="mb-6">
      <h1 class="text-3xl font-bold text-slate-900 tracking-tight">{{ $t('cart.title') }}</h1>
      <p class="text-sm text-slate-500 mt-1">{{ $t('cart.subtitle') }}</p>
    </div>

    <!-- Loading skeleton -->
    <div v-if="loading" class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div class="lg:col-span-2 space-y-4">
        <BaseSkeleton v-for="n in 3" :key="n" variant="cart-item" />
      </div>
      <div class="lg:col-span-1">
        <BaseSkeleton variant="order-summary" />
      </div>
    </div>

    <!-- Empty state -->
    <div v-else-if="!cartStore.items.length" class="animate-fade-in-up">
      <div class="max-w-md mx-auto text-center py-16">
        <div class="w-24 h-24 mx-auto mb-6 rounded-3xl bg-gradient-to-br from-indigo-50 to-violet-50 flex items-center justify-center">
          <svg class="w-12 h-12 text-indigo-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
        </div>
        <h2 class="text-xl font-bold text-slate-700 mb-2">{{ $t('cart.empty') }}</h2>
        <p class="text-sm text-slate-400 mb-8 max-w-xs mx-auto">{{ $t('cart.emptySubtitle') }}</p>
        <button class="btn-primary px-6 py-2.5" @click="router.push('/products')">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
          {{ $t('cart.startShopping') }}
        </button>
      </div>
    </div>

    <!-- Cart with items -->
    <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div v-if="hasOutOfStock"
        class="lg:col-span-3 p-4 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-sm font-medium flex items-center gap-2 animate-slide-down">
        <svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
        </svg>
        {{ $t('cart.outOfStockWarning') }}
      </div>
      <div class="lg:col-span-2 space-y-4">
        <CartItem v-for="item in cartStore.items" :key="item.id" :item="item"
          @update:quantity="(_, qty) => changeQty(item, qty)" @remove="remove(item)" />
      </div>
      <div class="lg:col-span-1">
        <div class="card-surface p-6 sticky top-24 shadow-sm hover:shadow-md transition-shadow duration-200">
          <h3 class="text-lg font-bold text-slate-900 mb-5 flex items-center gap-2">
            <svg class="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
            </svg>
            {{ $t('cart.orderSummary') }}
          </h3>
          <div class="flex justify-between mb-3 text-sm text-slate-600">
            <span>{{ $t('cart.items') }} ({{ cartStore.totalItems }})</span>
            <span class="font-medium">{{ formatPrice(cartStore.totalPrice) }}</span>
          </div>
          <div class="flex justify-between mb-3 text-sm text-slate-600">
            <span>{{ $t('cart.shipping') }}</span>
            <span class="font-medium">{{ $t('cart.calculatedAtCheckout') }}</span>
          </div>
          <div class="border-t border-slate-100 my-4"></div>
          <div class="flex justify-between mb-6 text-xl font-bold text-slate-900">
            <span>{{ $t('cart.total') }}</span>
            <span class="text-orange-600">{{ formatPrice(cartStore.totalPrice) }}</span>
          </div>
          <transition enter-active-class="transition-all duration-200" enter-from-class="opacity-0" enter-to-class="opacity-100">
            <div v-if="error" class="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm mb-4 flex items-center gap-2">
              <svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              {{ error }}
            </div>
          </transition>
          <RouterLink to="/checkout" class="btn-primary w-full justify-center py-3">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            {{ $t('cart.proceedToCheckout') }}
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </RouterLink>
        </div>
      </div>
    </div>

    <!-- Mobile bottom bar -->
    <div v-if="!loading && cartStore.items.length"
      class="lg:hidden fixed inset-x-0 bottom-0 bg-white/95 backdrop-blur-lg border-t border-slate-200 px-4 py-3 flex items-center justify-between z-40 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
      <div>
        <p class="text-xs text-slate-500">Total ({{ cartStore.totalItems }} items)</p>
        <p class="text-xl font-bold text-orange-600">{{ formatPrice(cartStore.totalPrice) }}</p>
      </div>
      <RouterLink to="/checkout" class="btn-primary">{{ $t('cart.checkout') }}</RouterLink>
    </div>
  </div>
</template>
