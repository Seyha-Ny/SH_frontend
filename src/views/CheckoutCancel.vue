<script setup>
import { onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { setPageHead } from '../utils/seo'

const { t, locale } = useI18n()
const router = useRouter()

onMounted(() => {
  setPageHead({
    title: 'Payment Cancelled — SH_store',
    description: 'Your payment was cancelled. You can return to your cart and try again.',
  })
})

watch(locale, () => {
  setPageHead({
    title: 'Payment Cancelled — SH_store',
    description: 'Your payment was cancelled. You can return to your cart and try again.',
  })
})

function goToCart() {
  router.push('/cart')
}

function goToProducts() {
  router.push('/products')
}
</script>

<template>
  <div class="page-container min-h-[calc(100vh-12rem)] flex items-center justify-center">
    <div class="max-w-md mx-auto text-center animate-fade-in-up">
      <div class="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-amber-50 to-orange-50 flex items-center justify-center">
        <svg class="w-12 h-12 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
        </svg>
      </div>
      <h1 class="text-3xl font-bold text-slate-900 mb-3">Payment Cancelled</h1>
      <p class="text-slate-500 mb-6">Your order was not completed. You can return to your cart and try again, or browse more products.</p>
      <div class="flex gap-3 justify-center">
        <button @click="goToCart" class="btn-primary px-6 py-2.5">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z"/>
          </svg>
          Back to Cart
        </button>
        <button @click="goToProducts" class="btn-secondary px-6 py-2.5">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
          Browse Products
        </button>
      </div>
      <p class="text-xs text-slate-400 mt-8">No charges have been made. Your cart items are still saved.</p>
    </div>
  </div>
</template>
