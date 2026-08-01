<script setup>
import { onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { setPageHead } from '../utils/seo'

const { t, locale } = useI18n()
const router = useRouter()

let redirectTimer = null

onMounted(() => {
  setPageHead({
    title: 'Payment Successful — SH_store',
    description: 'Thank you for your purchase! Your order is being processed.',
  })

  redirectTimer = setTimeout(() => {
    router.push('/orders')
  }, 5000)
})

onUnmounted(() => {
  if (redirectTimer) clearTimeout(redirectTimer)
})

watch(locale, () => {
  setPageHead({
    title: 'Payment Successful — SH_store',
    description: 'Thank you for your purchase! Your order is being processed.',
  })
})
</script>

<template>
  <div class="page-container min-h-[calc(100vh-12rem)] flex items-center justify-center">
    <div class="max-w-md mx-auto text-center animate-fade-in-up">
      <div class="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-emerald-100 to-green-100 flex items-center justify-center">
        <svg class="w-12 h-12 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
        </svg>
      </div>
      <h1 class="text-3xl font-bold text-slate-900 mb-3">Payment Successful!</h1>
      <p class="text-slate-500 mb-2">Thank you for your purchase. Your order has been placed and is being processed.</p>
      <div class="mt-6 p-4 bg-indigo-50 rounded-xl border border-indigo-100 inline-block">
        <p class="text-sm text-indigo-700">
          <span class="font-semibold">Order confirmed</span> — You'll receive a confirmation shortly.
        </p>
      </div>
      <p class="text-xs text-slate-400 mt-8">
        Redirecting to your orders in 5 seconds...
      </p>
      <div class="mt-4 flex gap-3 justify-center">
        <RouterLink to="/orders" class="btn-primary px-6 py-2.5">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
          </svg>
          View My Orders
        </RouterLink>
        <RouterLink to="/" class="btn-secondary px-6 py-2.5">Continue Shopping</RouterLink>
      </div>
    </div>
  </div>
</template>
