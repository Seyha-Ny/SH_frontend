<template>
  <div class="page-container">
    <div class="mb-6">
      <h1 class="text-3xl font-bold text-slate-900 tracking-tight">{{ $t('cart.title') }}</h1>
      <p class="text-sm text-slate-500 mt-1">{{ $t('cart.subtitle') }}</p>
    </div>
    <div v-if="!cartStore.items.length" class="empty-state">
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
          d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
      </svg>
      <p class="text-lg font-medium text-slate-900">{{ $t('cart.empty') }}</p>
      <p class="text-sm text-slate-500 mt-1">{{ $t('cart.emptySubtitle') }}</p>
      <RouterLink to="/products" class="btn-primary mt-6 px-6 py-2.5">{{ $t('cart.startShopping') }}</RouterLink>
    </div>
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div v-if="hasOutOfStock"
        class="lg:col-span-3 p-4 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-sm font-medium">
        {{ $t('cart.outOfStockWarning') }}
      </div>
      <div v-if="!cartStore.items.length" class="lg:col-span-3"></div>
      <div v-else class="lg:col-span-2 space-y-4">
        <CartItem v-for="item in cartStore.items" :key="item.id" :item="item"
          @update:quantity="(_, qty) => changeQty(item, qty)" @remove="remove(item)" />
      </div>
      <div v-if="cartStore.items.length" class="lg:col-span-1">
        <div class="card-surface p-6 sticky top-24 shadow-sm hover:shadow-md transition-shadow duration-200">
          <h3 class="text-lg font-bold text-slate-900 mb-5">{{ $t('cart.orderSummary') }}</h3>
          <div class="flex justify-between mb-3 text-sm text-slate-600">
            <span>{{ $t('cart.items') }} ({{ cartStore.totalItems() }})</span>
            <span class="font-medium">{{ formatPrice(cartStore.totalPrice()) }}</span>
          </div>
          <div class="flex justify-between mb-3 text-sm text-slate-600">
            <span>{{ $t('cart.shipping') }}</span>
            <span class="font-medium">{{ $t('cart.calculatedAtCheckout') }}</span>
          </div>
          <div class="border-t border-slate-100 my-4"></div>
          <div class="flex justify-between mb-6 text-xl font-bold text-slate-900">
            <span>{{ $t('cart.total') }}</span>
            <span class="text-orange-600">{{ formatPrice(cartStore.totalPrice()) }}</span>
          </div>
          <div v-if="error" class="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm mb-4">
            {{ error }}
          </div>
          <RouterLink to="/checkout" class="btn-primary w-full justify-center py-3">
            {{ $t('cart.proceedToCheckout') }}
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </RouterLink>
        </div>
      </div>
    </div>

    <div v-if="cartStore.items.length"
      class="lg:hidden fixed inset-x-0 bottom-0 bg-white/95 backdrop-blur-lg border-t border-slate-200 px-4 py-3 flex items-center justify-between z-40 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
      <div>
        <p class="text-xs text-slate-500">Total ({{ cartStore.totalItems() }} items)</p>
        <p class="text-xl font-bold text-orange-600">{{ formatPrice(cartStore.totalPrice()) }}</p>
      </div>
      <RouterLink to="/checkout" class="btn-primary">{{ $t('cart.checkout') }}</RouterLink>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useCartStore } from '../stores/cart'
import CartItem from '../components/CartItem.vue'

const cartStore = useCartStore()
const updating = ref({})
const error = ref('')

const hasOutOfStock = computed(() => cartStore.items.some((item) => (item.product?.stock || 0) <= 0))

onMounted(() => {
  if (cartStore.items.length === 0) cartStore.load()
})

async function changeQty(item, newQty) {
  const maxStock = item.product?.stock || 1
  const qty = Math.max(1, Math.min(maxStock, newQty))
  updating.value[item.id] = true
  try {
    await cartStore.updateItem(item.id, qty)
  } catch (e) {
    error.value = e.response?.data?.message || 'Failed to update cart.'
  } finally {
    updating.value[item.id] = false
  }
}

async function remove(item) {
  updating.value[item.id] = true
  try {
    await cartStore.removeItem(item.id)
  } catch (e) {
    error.value = e.response?.data?.message || 'Failed to remove item.'
  } finally {
    updating.value[item.id] = false
  }
}
</script>
