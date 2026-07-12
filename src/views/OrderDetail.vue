<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import api from '../services/api'
import { useUiStore } from '../stores/ui'
import { formatPrice, getImageUrl, getCdnImageUrl } from '../utils/helpers'

const route = useRoute()
const uiStore = useUiStore()
const order = ref(null)
const loading = ref(true)
let refreshTimer = null
let initialLoadDone = false

async function loadOrder() {
  try {
    const res = await api.get(`/orders/${route.params.id}`)
    order.value = res.data
  } catch (e) {
    console.error('Failed to load order', e)
    if (!initialLoadDone) {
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

function printInvoice() {
  if (!order.value) return
  const url = `/api/orders/${order.value.id}/invoice`
  window.open(url, '_blank')
}
</script>

<template>
  <div class="page-container">
    <div class="flex items-center gap-3 mb-6">
      <RouterLink to="/orders" class="btn-ghost">← Back</RouterLink>
      <h1 class="text-3xl font-bold text-slate-900">Order #{{ order?.id }}</h1>
    </div>

    <div v-if="loading" class="space-y-4">
      <div v-for="n in 3" :key="n" class="card-surface p-5"><div class="skeleton h-20 w-full"></div></div>
    </div>

    <div v-else-if="order" class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div class="lg:col-span-2 space-y-6">
        <div class="card-surface p-6 card-hover hover:border-indigo-100">
          <h2 class="font-semibold text-slate-900 mb-4 text-lg">Items</h2>
          <div class="divide-y divide-slate-100">
            <div v-for="item in order.items" :key="item.id" class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
              <div>
                <p class="font-medium text-slate-900">{{ item.product?.name || 'Product #' + item.product_id }}</p>
                <p class="text-slate-500 text-sm">Qty: {{ item.quantity }}</p>
              </div>
              <p class="text-slate-700 font-semibold">{{ formatPrice(item.price * item.quantity) }}</p>
            </div>
          </div>
        </div>

        <div class="card-surface p-6 card-hover hover:border-indigo-100">
          <h2 class="font-semibold text-slate-900 mb-6 text-lg">Status Timeline</h2>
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
                <div class="mt-1 w-4 h-4 rounded-full flex-shrink-0 ring-4 relative z-10" :class="order.status === 'completed' ? 'bg-emerald-500 ring-emerald-100' : 'bg-slate-300 ring-slate-100'"></div>
                <div>
                  <p class="text-sm font-semibold text-slate-900">Payment confirmed</p>
                  <p class="text-xs text-slate-500 mt-0.5">
                    {{ order.status === 'completed' ? new Date(order.updated_at).toLocaleString() : 'Pending' }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="lg:col-span-1">
        <div class="card-surface p-6 h-fit sticky top-24 space-y-4 shadow-sm card-hover">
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
            <span class="badge mt-1.5" :class="order.status === 'completed' ? 'badge-success' : 'badge-pending'">{{ order.status }}</span>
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
              <span class="font-mono font-medium">{{ order.tracking_number }}</span>
            </div>
          </div>
          <div class="border-t border-slate-100 my-2"></div>
          <div class="flex justify-between text-lg font-bold text-slate-900">
            <span>Total</span>
            <span class="text-indigo-600">{{ formatPrice(order.total) }}</span>
          </div>
          <button type="button" class="btn-secondary w-full justify-center mt-2" @click="printInvoice">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/></svg>
            Print Invoice
          </button>
          <RouterLink :to="`/orders/${order.id}/actions`" class="btn-secondary w-full justify-center">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
            Request Action
          </RouterLink>
        </div>
      </div>
    </div>

    <div v-else class="empty-state">
      <p>Order not found.</p>
      <RouterLink to="/orders" class="btn-primary mt-4">Back to Orders</RouterLink>
    </div>
  </div>
</template>
