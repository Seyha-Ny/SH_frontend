<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import api from '../services/api'

const route = useRoute()
const order = ref(null)
const loading = ref(true)
const submitting = ref(false)
const actionError = ref('')
const actionSuccess = ref('')

onMounted(async () => {
  try {
    const res = await api.get(`/orders/${route.params.id}`)
    order.value = res.data
  } catch (e) {
    console.error('Failed to load order', e)
  } finally {
    loading.value = false
  }
})

async function requestCancel() {
  if (!order.value) return
  const reason = prompt('Please provide a reason for cancellation:')
  if (reason === null) return

  submitting.value = true
  actionError.value = ''
  actionSuccess.value = ''
  try {
    await api.put(`/orders/${order.value.id}/cancel`, { reason })
    actionSuccess.value = 'Cancellation requested. We will review it shortly.'
    order.value.status = 'cancellation_requested'
  } catch (e) {
    actionError.value = e.response?.data?.message || 'Failed to request cancellation.'
  } finally {
    submitting.value = false
  }
}

async function requestReturn() {
  if (!order.value) return
  const reason = prompt('Please provide a reason for return:')
  if (reason === null) return
  submitting.value = true
  actionError.value = ''
  actionSuccess.value = ''
  try {
    await api.put(`/orders/${order.value.id}/return`, { reason })
    actionSuccess.value = 'Return requested. Support will contact you.'
    order.value.status = 'return_requested'
  } catch (e) {
    actionError.value = e.response?.data?.message || 'Failed to request return.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="page-container">
    <div class="flex items-center gap-3 mb-6">
      <RouterLink :to="`/orders/${order?.id}`" class="btn-ghost">← Back</RouterLink>
      <h1 class="text-3xl font-bold text-slate-900">Order #{{ order?.id }}</h1>
    </div>

    <div v-if="loading" class="space-y-4">
      <div v-for="n in 3" :key="n" class="card-surface p-5"><div class="skeleton h-20 w-full"></div></div>
    </div>

    <div v-else-if="order" class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div class="lg:col-span-2 space-y-4">
        <div class="card-surface p-5">
          <h2 class="font-semibold text-slate-900 mb-4">Items</h2>
          <div class="space-y-4">
            <div v-for="item in order.items" :key="item.id" class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p class="font-medium text-slate-900">{{ item.product?.name || 'Product #' + item.product_id }}</p>
                <p class="text-slate-500 text-sm">Qty: {{ item.quantity }}</p>
              </div>
              <p class="text-slate-700 font-medium">{{ formatPrice(item.price * item.quantity) }}</p>
            </div>
          </div>
        </div>

        <div v-if="actionError" class="p-4 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm">
          {{ actionError }}
        </div>
        <div v-if="actionSuccess" class="p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-md text-sm">
          {{ actionSuccess }}
        </div>
      </div>

      <div class="lg:col-span-1">
        <div class="card-surface p-5 h-fit sticky top-24 space-y-4">
          <div>
            <p class="text-sm text-slate-500">Status</p>
            <span class="badge mt-1" :class="order.status === 'completed' ? 'badge-completed' : 'badge-pending'">{{ order.status }}</span>
          </div>

          <div class="border-t border-slate-200 my-2"></div>

          <div class="space-y-3">
            <p class="text-sm font-semibold text-slate-900">Request action</p>
            <p class="text-xs text-slate-500">Use this section to request a cancellation or return.</p>
            <button type="button" class="btn-secondary w-full" :disabled="submitting" @click="requestCancel">
              {{ submitting ? 'Submitting...' : 'Request Cancellation' }}
            </button>
            <button type="button" class="btn-secondary w-full" :disabled="submitting" @click="requestReturn">
              {{ submitting ? 'Submitting...' : 'Request Return' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="empty-state">
      <p>Order not found.</p>
      <RouterLink to="/orders" class="btn-primary mt-4">Back to Orders</RouterLink>
    </div>
  </div>
</template>
