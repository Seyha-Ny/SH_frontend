<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import api from '../services/api'
import { useUiStore } from '../stores/ui'
import { formatPrice } from '../utils/helpers'

const route = useRoute()
const uiStore = useUiStore()
const order = ref(null)
const loading = ref(true)
const submitting = ref(false)
const actionError = ref('')
const actionSuccess = ref('')
const actionType = ref('')
const reasonText = ref('')

onMounted(async () => {
  try {
    const res = await api.get(`/orders/${route.params.id}`)
    order.value = res.data
  } catch (e) {
    console.error('Failed to load order', e)
    uiStore.error('Order', 'Failed to load order details.')
  } finally {
    loading.value = false
  }
})

function openCancelForm() {
  actionType.value = 'cancel'
  reasonText.value = ''
  actionError.value = ''
  actionSuccess.value = ''
}

function openReturnForm() {
  actionType.value = 'return'
  reasonText.value = ''
  actionError.value = ''
  actionSuccess.value = ''
}

function closeForm() {
  actionType.value = ''
  reasonText.value = ''
}

async function submitAction() {
  if (!reasonText.value.trim()) {
    actionError.value = 'Please provide a reason.'
    return
  }

  submitting.value = true
  actionError.value = ''
  actionSuccess.value = ''

  try {
    if (actionType.value === 'cancel') {
      await api.put(`/orders/${order.value.id}/cancel`, { reason: reasonText.value })
      actionSuccess.value = 'Cancellation requested. We will review it shortly.'
      order.value.status = 'cancellation_requested'
      uiStore.success('Cancellation requested', 'We will review it shortly.')
    } else {
      await api.put(`/orders/${order.value.id}/return`, { reason: reasonText.value })
      actionSuccess.value = 'Return requested. Support will contact you.'
      order.value.status = 'return_requested'
      uiStore.success('Return requested', 'Support will contact you.')
    }
    actionType.value = ''
  } catch (e) {
    const msg = e.response?.data?.message || `Failed to request ${actionType.value === 'cancel' ? 'cancellation' : 'return'}.`
    actionError.value = msg
    uiStore.error(`${actionType.value === 'cancel' ? 'Cancellation' : 'Return'} failed`, msg)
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

        <!-- Reason form -->
        <div v-if="actionType" class="card-surface p-5">
          <h2 class="font-semibold text-slate-900 mb-3">
            {{ actionType === 'cancel' ? 'Request Cancellation' : 'Request Return' }}
          </h2>
          <p class="text-sm text-slate-500 mb-4">
            {{ actionType === 'cancel' ? 'Please provide a reason for cancellation:' : 'Please provide a reason for return:' }}
          </p>
          <textarea
            v-model="reasonText"
            class="input-field w-full"
            rows="3"
            placeholder="Describe your reason..."
          ></textarea>
          <div v-if="actionError" class="mt-3 p-3 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm">
            {{ actionError }}
          </div>
          <div class="flex gap-2 mt-4">
            <button type="button" class="btn-primary" :disabled="submitting" @click="submitAction">
              {{ submitting ? 'Submitting...' : 'Submit' }}
            </button>
            <button type="button" class="btn-secondary" :disabled="submitting" @click="closeForm">
              Cancel
            </button>
          </div>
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
            <button type="button" class="btn-secondary w-full" :disabled="submitting || !!actionType" @click="openCancelForm">
              Request Cancellation
            </button>
            <button type="button" class="btn-secondary w-full" :disabled="submitting || !!actionType" @click="openReturnForm">
              Request Return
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
