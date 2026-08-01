<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import api from '../services/api'
import { useUiStore } from '../stores/ui'
import { formatPrice, getCdnImageUrl } from '../utils/helpers'
import { setPageHead } from '../utils/seo'
import BaseSkeleton from '../components/BaseSkeleton.vue'
import ErrorDisplay from '../components/ErrorDisplay.vue'

const { t, locale } = useI18n()
const route = useRoute()
const uiStore = useUiStore()
const order = ref(null)
const loading = ref(true)
const loadError = ref(false)
let refreshTimer = null
let initialLoadDone = false

// SEO
function updateSEO() {
  if (order.value) {
    setPageHead({
      title: `Order #${order.value.id}`,
      description: `View details for order #${order.value.id}.`,
    })
  } else {
    setPageHead({
      title: t('orderDetail.orderHash').replace('#', '') + route.params.id,
      description: t('seo.ordersDesc'),
    })
  }
}

watch(locale, () => {
  if (order.value) updateSEO()
})

async function loadOrder() {
  if (loadError.value && initialLoadDone) return // Don't retry silently in background
  try {
    const res = await api.get(`/orders/${route.params.id}`)
    order.value = res.data
    loadError.value = false
    if (!initialLoadDone) updateSEO()
  } catch (e) {
    console.error('Failed to load order', e)
    if (!initialLoadDone) {
      loadError.value = true
      uiStore.error('Order', 'Failed to load order details.')
    }
  } finally {
    loading.value = false
    initialLoadDone = true
  }
}

onMounted(() => {
  loadOrder()
  refreshTimer = setInterval(loadOrder, 15000)
})

onUnmounted(() => {
  if (refreshTimer) clearInterval(refreshTimer)
})

function retry() {
  loading.value = true
  loadError.value = false
  initialLoadDone = false
  loadOrder()
}

function printInvoice() {
  if (!order.value) return
  const url = `/api/orders/${order.value.id}/invoice`
  window.open(url, '_blank')
}

function statusColor(status) {
  const map = {
    completed: 'bg-emerald-100 text-emerald-700 ring-emerald-200',
    pending: 'bg-slate-100 text-slate-700 ring-slate-200',
    cancelled: 'bg-red-100 text-red-700 ring-red-200',
    cancellation_requested: 'bg-amber-100 text-amber-700 ring-amber-200',
    return_requested: 'bg-blue-100 text-blue-700 ring-blue-200',
  }
  return map[status] || 'bg-slate-100 text-slate-700 ring-slate-200'
}
</script>

<template>
  <div class="page-container">
    <div class="flex items-center gap-3 mb-6">
      <RouterLink to="/orders" class="btn-ghost">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18"/>
        </svg>
        Back
      </RouterLink>
      <h1 class="text-3xl font-bold text-slate-900" v-if="!loading">
        Order #{{ order?.id }}
      </h1>
      <h1 v-else class="skeleton h-9 w-48 rounded"></h1>
    </div>

    <!-- Loading skeleton -->
    <div v-if="loading" class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div class="lg:col-span-2 space-y-6">
        <BaseSkeleton variant="list-item" />
        <BaseSkeleton variant="list-item" />
      </div>
      <div class="lg:col-span-1">
        <BaseSkeleton variant="order-summary" />
      </div>
    </div>

    <!-- Error state -->
    <div v-else-if="loadError">
      <ErrorDisplay
        title="Order not found"
        message="We couldn't load this order. It may have been removed or there was a connection issue."
        :retryable="true"
        :show-back="true"
        @retry="retry"
        @back="$router.push('/orders')"
      />
    </div>

    <div v-else-if="order" class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div class="lg:col-span-2 space-y-6">
        <!-- Items -->
        <div class="card-surface p-6 card-hover hover:border-indigo-100">
          <h2 class="font-semibold text-slate-900 mb-4 text-lg flex items-center gap-2.5">
            <svg class="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z"/>
            </svg>
            Items
          </h2>
          <div class="divide-y divide-slate-100">
            <div v-for="item in order.items" :key="item.id" class="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
              <div class="flex items-center gap-3 min-w-0">
                <div class="w-12 h-12 rounded-xl bg-slate-50 overflow-hidden flex-shrink-0 border border-slate-100">
                  <img v-if="item.product?.image" :src="getCdnImageUrl(item.product.image)" :alt="item.product.name" class="w-full h-full object-cover" />
                  <div v-else class="w-full h-full flex items-center justify-center text-slate-300">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z"/>
                    </svg>
                  </div>
                </div>
                <div class="min-w-0">
                  <p class="font-medium text-slate-900 truncate">{{ item.product?.name || 'Product #' + item.product_id }}</p>
                  <p class="text-slate-500 text-sm">Qty: {{ item.quantity }} × {{ formatPrice(item.price) }}</p>
                </div>
              </div>
              <p class="text-slate-900 font-semibold whitespace-nowrap">{{ formatPrice(item.price * item.quantity) }}</p>
            </div>
          </div>
        </div>

        <!-- Status Timeline -->
        <div class="card-surface p-6 card-hover hover:border-indigo-100">
          <h2 class="font-semibold text-slate-900 mb-6 text-lg flex items-center gap-2.5">
            <svg class="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
            </svg>
            Status Timeline
          </h2>
          <div class="relative">
            <div class="absolute left-[7px] top-2 bottom-2 w-0.5 bg-slate-200"></div>
            <div class="space-y-8">
              <div class="flex items-start gap-4 relative">
                <div class="mt-1 w-4 h-4 rounded-full bg-indigo-600 ring-4 ring-indigo-100 flex-shrink-0 relative z-10"></div>
                <div>
                  <p class="text-sm font-semibold text-slate-900">Order placed</p>
                  <p class="text-xs text-slate-500 mt-0.5">{{ new Date(order.created_at).toLocaleString() }}</p>
                </div>
              </div>
              <div class="flex items-start gap-4 relative">
                <div class="mt-1 w-4 h-4 rounded-full flex-shrink-0 ring-4 relative z-10"
                  :class="order.status === 'completed' ? 'bg-emerald-500 ring-emerald-100' : order.status === 'cancellation_requested' || order.status === 'return_requested' ? 'bg-amber-500 ring-amber-100' : 'bg-slate-300 ring-slate-100'">
                </div>
                <div>
                  <p class="text-sm font-semibold" :class="order.status === 'completed' ? 'text-slate-900' : order.status === 'cancellation_requested' || order.status === 'return_requested' ? 'text-amber-700' : 'text-slate-400'">
                    {{ order.status === 'completed' ? 'Payment confirmed' : order.status === 'cancellation_requested' ? 'Cancellation requested' : order.status === 'return_requested' ? 'Return requested' : 'Payment pending' }}
                  </p>
                  <p class="text-xs text-slate-500 mt-0.5">
                    {{ order.status === 'completed' || order.status === 'cancellation_requested' || order.status === 'return_requested' ? new Date(order.updated_at).toLocaleString() : 'Pending' }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Order Summary Sidebar -->
      <div class="lg:col-span-1">
        <div class="card-surface p-6 h-fit sticky top-24 space-y-4 shadow-sm card-hover hover:border-indigo-100">
          <div>
            <p class="text-xs text-slate-500 uppercase tracking-wider font-semibold">Order ID</p>
            <p class="font-bold text-slate-900 text-lg">#{{ order.id }}</p>
          </div>
          <div>
            <p class="text-xs text-slate-500 uppercase tracking-wider font-semibold">Date</p>
            <p class="font-medium text-slate-900">{{ new Date(order.created_at).toLocaleDateString() }}</p>
          </div>
          <div>
            <p class="text-xs text-slate-500 uppercase tracking-wider font-semibold">Status</p>
            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ring-1 mt-1.5" :class="statusColor(order.status)">{{ order.status }}</span>
          </div>
          <div class="border-t border-slate-100 my-2"></div>
          <div class="space-y-2.5">
            <div class="flex justify-between text-sm text-slate-600">
              <span>Subtotal</span>
              <span class="font-medium">{{ formatPrice(order.subtotal ?? order.total) }}</span>
            </div>
            <div class="flex justify-between text-sm text-slate-600">
              <span>Tax</span>
              <span class="font-medium">{{ formatPrice(order.tax_amount ?? 0) }}</span>
            </div>
            <div class="flex justify-between text-sm text-slate-600">
              <span>Shipping</span>
              <span class="font-medium">
                <span v-if="order.shipping_method">{{ order.shipping_method.name }} — </span>
                <span>{{ (order.shipping_amount ?? 0) ? formatPrice(order.shipping_amount) : 'Free' }}</span>
              </span>
            </div>
            <div v-if="order.discount_type && order.discount_amount" class="flex justify-between text-sm text-emerald-600">
              <span>Discount</span>
              <span>-{{ formatPrice(order.discount_amount) }}</span>
            </div>
            <div v-if="order.tracking_number" class="flex justify-between text-sm text-slate-600">
              <span>Tracking</span>
              <span class="font-mono font-medium text-xs">{{ order.tracking_number }}</span>
            </div>
          </div>
          <div class="border-t border-slate-100 my-2"></div>
          <div class="flex justify-between text-lg font-bold text-slate-900">
            <span>Total</span>
            <span class="text-indigo-600">{{ formatPrice(order.total) }}</span>
          </div>
          <div class="space-y-2 mt-2">
            <button type="button" class="btn-secondary w-full justify-center" @click="printInvoice">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/>
              </svg>
              Print Invoice
            </button>
            <RouterLink :to="`/orders/${order.id}/actions`" class="btn-secondary w-full justify-center">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
              </svg>
              Request Action
            </RouterLink>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="empty-state">
      <div class="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center mb-4">
        <svg class="w-8 h-8 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
        </svg>
      </div>
      <p class="text-lg font-medium text-slate-700">Order not found</p>
      <RouterLink to="/orders" class="btn-primary mt-4 px-6">Back to Orders</RouterLink>
    </div>
  </div>
</template>
