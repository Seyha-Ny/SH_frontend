<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import api from '../services/api'
import { useUiStore } from '../stores/ui'
import { formatPrice } from '../utils/helpers'
import { setPageHead } from '../utils/seo'
import BaseSkeleton from '../components/BaseSkeleton.vue'

const { t, locale } = useI18n()
const route = useRoute()
const router = useRouter()
const uiStore = useUiStore()
const order = ref(null)
const loading = ref(true)
const submitting = ref(false)
const actionError = ref('')
const actionSuccess = ref('')
const actionType = ref('')
const reasonText = ref('')
const reasonTouched = ref(false)
const reasonError = ref('')

// SEO
onMounted(() => {
  setPageHead({
    title: `Order Actions - Order #${route.params.id}`,
    description: 'Request cancellation or return for your order.',
  })
})

watch(locale, () => {
  if (order.value) {
    setPageHead({
      title: `Order Actions - Order #${order.value.id}`,
      description: 'Request cancellation or return for your order.',
    })
  }
})

function validateReason() {
  if (!reasonText.value.trim()) {
    reasonError.value = 'Please provide a reason for your request.'
    reasonTouched.value = true
    return false
  }
  if (reasonText.value.trim().length < 10) {
    reasonError.value = 'Please provide more detail (at least 10 characters).'
    reasonTouched.value = true
    return false
  }
  reasonError.value = ''
  return true
}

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
  reasonTouched.value = false
  reasonError.value = ''
  actionError.value = ''
  actionSuccess.value = ''
}

function openReturnForm() {
  actionType.value = 'return'
  reasonText.value = ''
  reasonTouched.value = false
  reasonError.value = ''
  actionError.value = ''
  actionSuccess.value = ''
}

function closeForm() {
  actionType.value = ''
  reasonText.value = ''
  reasonError.value = ''
}

async function submitAction() {
  if (!validateReason()) {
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
    reasonText.value = ''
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
      <RouterLink :to="`/orders/${order?.id}`" class="btn-ghost">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18"/>
        </svg>
        Back
      </RouterLink>
      <h1 class="text-3xl font-bold text-slate-900">Order #{{ order?.id }}</h1>
    </div>

    <!-- Loading skeleton -->
    <div v-if="loading" class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div class="lg:col-span-2 space-y-4">
        <BaseSkeleton variant="list-item" />
        <BaseSkeleton variant="list-item" />
      </div>
      <div class="lg:col-span-1">
        <BaseSkeleton variant="order-summary" />
      </div>
    </div>

    <div v-else-if="order" class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div class="lg:col-span-2 space-y-4">
        <!-- Items -->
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
        <transition
          enter-active-class="transition-all duration-300 ease-out"
          enter-from-class="opacity-0 -translate-y-3"
          enter-to-class="opacity-100 translate-y-0"
          leave-active-class="transition-all duration-200 ease-in"
          leave-from-class="opacity-100 translate-y-0"
          leave-to-class="opacity-0 -translate-y-3"
        >
          <div v-if="actionType" class="card-surface p-5">
            <h2 class="font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <span class="w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center"
                :class="actionType === 'cancel' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'">
                {{ actionType === 'cancel' ? '!' : '↩' }}
              </span>
              {{ actionType === 'cancel' ? 'Request Cancellation' : 'Request Return' }}
            </h2>
            <p class="text-sm text-slate-500 mb-4">
              {{ actionType === 'cancel' ? 'Please provide a reason for cancellation:' : 'Please provide a reason for return:' }}
            </p>
            <div>
              <textarea
                v-model="reasonText"
                class="input-field w-full resize-none transition-all duration-200"
                :class="reasonError ? '!border-red-300 !bg-red-50/50 focus:!border-red-500 focus:!ring-red-200' : 'focus:!border-indigo-500 focus:!ring-indigo-200'"
                rows="3"
                placeholder="Describe your reason in detail (min. 10 characters)..."
                @blur="reasonTouched = true; validateReason()"
              ></textarea>
              <!-- Character count -->
              <div class="flex justify-between items-center mt-1.5">
                <transition
                  enter-active-class="transition-all duration-200"
                  enter-from-class="opacity-0 -translate-y-1"
                  enter-to-class="opacity-100 translate-y-0"
                >
                  <p v-if="reasonError" class="text-xs font-medium text-red-500 flex items-center gap-1">
                    <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                    {{ reasonError }}
                  </p>
                </transition>
                <p class="text-xs text-slate-400 ml-auto">{{ reasonText.length }}/500</p>
              </div>
            </div>

            <!-- Server error -->
            <transition
              enter-active-class="transition-all duration-200"
              enter-from-class="opacity-0"
              enter-to-class="opacity-100"
            >
              <div v-if="actionError" class="mt-3 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-medium flex items-center gap-2">
                <svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                {{ actionError }}
              </div>
            </transition>

            <div class="flex gap-2 mt-4">
              <button type="button" class="btn-primary" :disabled="submitting" @click="submitAction">
                <svg v-if="submitting" class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                {{ submitting ? 'Submitting...' : 'Submit Request' }}
              </button>
              <button type="button" class="btn-secondary" :disabled="submitting" @click="closeForm">Cancel</button>
            </div>
          </div>
        </transition>

        <!-- Success message -->
        <transition
          enter-active-class="transition-all duration-300 ease-out"
          enter-from-class="opacity-0 scale-95"
          enter-to-class="opacity-100 scale-100"
        >
          <div v-if="actionSuccess" class="p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-sm font-medium flex items-center gap-2.5">
            <svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            {{ actionSuccess }}
          </div>
        </transition>
      </div>

      <!-- Sidebar -->
      <div class="lg:col-span-1">
        <div class="card-surface p-5 h-fit sticky top-24 space-y-4 card-hover hover:border-indigo-100">
          <div>
            <p class="text-xs text-slate-500 uppercase tracking-wider font-semibold">Status</p>
            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ring-1 mt-1.5"
              :class="order.status === 'completed' ? 'bg-emerald-100 text-emerald-700 ring-emerald-200' : 'bg-slate-100 text-slate-700 ring-slate-200'">
              {{ order.status }}
            </span>
          </div>

          <div class="border-t border-slate-200 my-2"></div>

          <div class="space-y-3">
            <p class="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
              </svg>
              Request action
            </p>
            <p class="text-xs text-slate-500">Use this section to request a cancellation or return for this order.</p>
            <button type="button" class="btn-secondary w-full justify-center" :disabled="submitting || !!actionType" @click="openCancelForm">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
              Request Cancellation
            </button>
            <button type="button" class="btn-secondary w-full justify-center" :disabled="submitting || !!actionType" @click="openReturnForm">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
              </svg>
              Request Return
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Error/not found -->
    <div v-else class="empty-state">
      <p class="text-lg font-medium text-slate-700">Order not found.</p>
      <RouterLink to="/orders" class="btn-primary mt-4 px-6">Back to Orders</RouterLink>
    </div>
  </div>
</template>
