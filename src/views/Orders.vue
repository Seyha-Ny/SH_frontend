<script setup>
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
import { RouterLink } from 'vue-router'
import api from '../services/api'
import { formatPrice } from '../utils/helpers'

const orders = ref([])
const loading = ref(true)
const statusFilter = ref('')
const page = ref(1)
const perPage = ref(10)
const lastPage = ref(1)
const total = ref(0)
let refreshTimer = null

const totalPages = computed(() => Math.max(lastPage.value, 1))

const localStatusFilter = computed({
  get: () => statusFilter.value,
  set: (val) => {
    statusFilter.value = val
    page.value = 1
  },
})

watch(statusFilter, () => {
  loadOrders()
})

async function loadOrders() {
  loading.value = true
  try {
    const params = {
      page: page.value,
      per_page: perPage.value,
    }
    if (statusFilter.value) {
      params.status = statusFilter.value
    }
    const res = await api.get('/orders', { params })
    orders.value = res.data.data ?? res.data
    lastPage.value = res.data.last_page ?? 1
    total.value = res.data.total ?? (res.data.data?.length ?? orders.value.length)
  } catch (e) {
    console.error('Failed to load orders', e)
  } finally {
    loading.value = false
  }
}

function nextPage() {
  if (page.value < totalPages.value) {
    page.value += 1
    loadOrders()
  }
}

function prevPage() {
  if (page.value > 1) {
    page.value -= 1
    loadOrders()
  }
}

onMounted(() => {
  loadOrders()
  refreshTimer = setInterval(loadOrders, 15000)
})

onUnmounted(() => {
  if (refreshTimer) clearInterval(refreshTimer)
})

function statusLabel(status) {
  if (status === 'completed') return 'Completed'
  if (status === 'pending') return 'Pending'
  if (status === 'cancelled') return 'Cancelled'
  if (status === 'cancellation_requested') return 'Cancellation Requested'
  if (status === 'return_requested') return 'Return Requested'
  return status
}

function statusClass(status) {
  if (status === 'completed') return 'badge-success'
  if (status === 'pending') return 'badge-pending'
  if (status === 'cancelled') return 'badge-danger'
  if (status === 'cancellation_requested') return 'badge-amber'
  if (status === 'return_requested') return 'bg-blue-50 text-blue-700'
  return 'bg-slate-100 text-slate-700'
}

function printInvoice(order) {
  window.open(`/api/orders/${order.id}/invoice`, '_blank')
}
</script>

<template>
  <div class="page-container">
    <h1 class="text-3xl font-bold text-slate-900 mb-6">My Dashboard</h1>

    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
      <div class="card-surface p-5 card-hover hover:border-indigo-100">
        <p class="text-sm text-slate-500">Total Orders</p>
        <p class="text-2xl font-bold text-slate-900">{{ total }}</p>
        <div class="mt-2 w-full h-1 bg-slate-100 rounded-full overflow-hidden"><div class="h-full bg-indigo-500 rounded-full" style="width: 60%"></div></div>
      </div>
      <div class="card-surface p-5 card-hover hover:border-indigo-100">
        <p class="text-sm text-slate-500">Total Spent</p>
        <p class="text-2xl font-bold text-indigo-600">
          {{ formatPrice(orders.reduce((sum, order) => sum + Number(order.total || 0), 0)) }}
        </p>
      </div>
      <div class="card-surface p-5 card-hover hover:border-indigo-100">
        <p class="text-sm text-slate-500">Account</p>
        <p class="text-lg font-semibold text-slate-900">Customer</p>
      </div>
    </div>

    <h2 class="text-2xl font-bold text-slate-900 mb-4">Recent Orders</h2>

    <div class="flex flex-col sm:flex-row gap-3 mb-6">
      <select v-model="localStatusFilter" class="input-field">
        <option value="">All Statuses</option>
        <option value="pending">Pending</option>
        <option value="completed">Completed</option>
        <option value="cancelled">Cancelled</option>
        <option value="cancellation_requested">Cancellation Requested</option>
        <option value="return_requested">Return Requested</option>
      </select>
    </div>

    <div v-if="loading" class="space-y-4">
      <div v-for="n in 3" :key="n" class="card-surface p-5"><div class="skeleton h-20 w-full"></div></div>
    </div>
    <div v-else-if="orders.length" class="space-y-4">
      <div v-for="order in orders" :key="order.id" class="card-surface p-5 card-hover">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div class="flex items-center gap-3 mb-1">
              <span class="font-bold text-slate-900">Order #{{ order.id }}</span>
              <span class="badge" :class="statusClass(order.status)">{{ statusLabel(order.status) }}</span>
            </div>
            <p class="text-sm text-slate-500">{{ new Date(order.created_at).toLocaleDateString() }} · {{ order.items?.length || 0 }} items</p>
            <p v-if="order.tracking_number" class="text-sm text-slate-500">Tracking: {{ order.tracking_number }}</p>
            <p class="font-bold text-lg text-indigo-600 mt-1">{{ formatPrice(order.total) }}</p>
          </div>
          <div class="flex gap-2">
            <RouterLink :to="`/orders/${order.id}`" class="btn-secondary" style="width: auto;">View Details</RouterLink>
            <button type="button" class="btn-secondary" style="width: auto;" @click="printInvoice(order)">Print Invoice</button>
            <RouterLink :to="`/orders/${order.id}/actions`" class="btn-secondary" style="width: auto;">Request Action</RouterLink>
          </div>
        </div>
      </div>
    </div>
    <div v-else class="empty-state">
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"/></svg>
      <p class="text-lg font-medium">No orders yet</p>
      <p class="text-sm">Start shopping to see your orders here.</p>
      <RouterLink to="/products" class="btn-primary mt-4">Start Shopping</RouterLink>
    </div>

    <div v-if="!loading && totalPages > 1" class="flex items-center justify-between mt-6">
      <button type="button" class="btn-secondary" :disabled="page <= 1" @click="prevPage">Previous</button>
      <p class="text-sm text-slate-600">Page {{ page }} of {{ totalPages }}</p>
      <button type="button" class="btn-secondary" :disabled="page >= totalPages" @click="nextPage">Next</button>
    </div>
  </div>
</template>
