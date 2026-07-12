<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../stores/cart'
import { useAuthStore } from '../stores/auth'
import { useUiStore } from '../stores/ui'
import { formatPrice } from '../utils/helpers'
import api from '../services/api'

const router = useRouter()
const cartStore = useCartStore()
const authStore = useAuthStore()
const uiStore = useUiStore()

const taxRate = parseFloat(import.meta.env.VITE_TAX_RATE || '0')
const shippingMethods = ref([])
const selectedShippingMethod = ref(null)

const form = ref({
  address: '',
  city: '',
  postal_code: '',
  phone: '',
  shipping_method_id: null,
})
const submitting = ref(false)
const error = ref('')
const couponCode = ref('')
const couponMessage = ref('')
const couponType = ref('percentage')
const couponValue = ref(0)
const couponApplied = ref(false)

const subtotal = computed(() => cartStore.items.reduce((sum, item) => sum + (item.product?.price || 0) * item.quantity, 0))
const taxAmount = computed(() => round2(subtotal.value * taxRate))
const shippingAmount = computed(() => (selectedShippingMethod.value ? round2(selectedShippingMethod.value.fee) : 0))
const discountAmount = computed(() => {
  if (!couponApplied.value) return 0
  if (couponType.value === 'percentage') return round2((subtotal.value + taxAmount.value) * (couponValue.value / 100))
  return round2(Math.min(couponValue.value, subtotal.value + taxAmount.value))
})
const total = computed(() => round2(subtotal.value + taxAmount.value + shippingAmount.value - discountAmount.value))
const checkoutItems = computed(() =>
  cartStore.items
    .map((item) => {
      const productId = item.product_id ?? item.product?.id
      if (!productId) return null
      return {
        product_id: productId,
        quantity: Number(item.quantity || 1),
        price: Number(item.product?.price ?? item.price ?? 0),
        name: item.product?.name,
      }
    })
    .filter(Boolean)
)

function round2(value) {
  return Math.round(value * 100) / 100
}

async function applyCoupon() {
  couponMessage.value = ''
  couponApplied.value = false
  const code = couponCode.value.trim()
  if (!code) {
    couponMessage.value = 'Please enter a coupon code'
    return
  }
  try {
    const res = await api.post('/coupons/validate', { code })
    couponType.value = res.data.type || 'percentage'
    couponValue.value = parseFloat(res.data.value || 0)
    couponApplied.value = true
    couponMessage.value = res.data.message || 'Coupon applied'
  } catch (e) {
    couponApplied.value = false
    const msg = e.response?.data?.message || 'Invalid coupon code'
    couponMessage.value = msg
    uiStore.error('Coupon error', msg)
  }
}

async function loadShippingMethods() {
  try {
    const res = await api.get('/shipping-methods')
    shippingMethods.value = res.data
    if (shippingMethods.value.length) {
      selectedShippingMethod.value = shippingMethods.value[0]
      form.value.shipping_method_id = selectedShippingMethod.value.id
    }
  } catch (e) {
    console.error('Failed to load shipping methods', e)
    uiStore.error('Checkout', 'Failed to load shipping methods.')
  }
}

onMounted(async () => {
  if (cartStore.items.length === 0) {
    await cartStore.load()
  }
  loadShippingMethods()
})

function buildCheckoutPayload() {
  return {
    ...form.value,
    ...(couponApplied.value && couponCode.value ? { coupon_code: couponCode.value } : {}),
    shipping_method_id: selectedShippingMethod.value ? selectedShippingMethod.value.id : null,
  }
}

async function startPayment() {
  const res = await api.post('/payment/stripe-session', buildCheckoutPayload())
  const checkoutUrl = res.data?.url || res.data?.checkout_url || res.data?.session_url
  const orderId = res.data?.order?.id || res.data?.order_id || res.data?.id

  if (checkoutUrl) {
    window.location.href = checkoutUrl
    return
  }

  await cartStore.load({ preserveOnFailure: true })
  uiStore.success('Order placed', 'Your order has been placed successfully.')
  if (orderId) {
    router.push(`/orders/${orderId}`)
  } else {
    router.push('/orders')
  }
}

async function placeOrder() {
  if (!form.value.address || !form.value.city || !form.value.postal_code || !form.value.phone) {
    error.value = 'Please fill in all shipping details.'
    return
  }
  if (!checkoutItems.value.length) {
    error.value = 'Your cart is empty. Please add a product before checkout.'
    return
  }
  submitting.value = true
  error.value = ''
  try {
    await startPayment()
  } catch (e) {
    error.value = e.response?.data?.message || 'Checkout failed. Please try again.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="page-container">
    <div class="mb-6">
      <h1 class="text-3xl font-bold text-slate-900 tracking-tight">{{ $t('checkout.title') }}</h1>
      <p class="text-sm text-slate-500 mt-1">{{ $t('checkout.subtitle') }}</p>
    </div>
    <div v-if="!cartStore.items.length" class="empty-state">
      <p class="text-lg font-medium">{{ $t('checkout.empty') }}</p>
      <RouterLink to="/products" class="btn-primary mt-4">{{ $t('checkout.browseProducts') }}</RouterLink>
    </div>
    <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div class="lg:col-span-2 pb-24 lg:pb-0 space-y-6">
        <div class="card-surface p-6 card-hover hover:border-indigo-100">
          <h2 class="text-xl font-bold text-slate-900 mb-5">{{ $t('checkout.shippingDetails') }}</h2>
          <div v-if="error" class="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm font-medium">
            {{ error }}
          </div>
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1.5">Address</label>
              <input v-model="form.address" type="text" class="input-field" placeholder="123 Main Street" />
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5">City</label>
                <input v-model="form.city" type="text" class="input-field" placeholder="City" />
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5">Postal Code</label>
                <input v-model="form.postal_code" type="text" class="input-field" placeholder="12345" />
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5">Phone</label>
                <input v-model="form.phone" type="tel" class="input-field" placeholder="+1 234 567 890" />
              </div>
            </div>
          </div>
          <div class="mt-6">
            <label class="block text-sm font-medium text-slate-700 mb-1.5">Shipping Method</label>
            <select v-model="selectedShippingMethod" class="input-field" @change="form.shipping_method_id = selectedShippingMethod?.id">
              <option v-for="method in shippingMethods" :key="method.id" :value="method">
                {{ method.name }} ({{ method.courier || 'Standard' }}) — {{ formatPrice(method.fee) }}
              </option>
            </select>
          </div>
          <div class="mt-8">
            <button @click="placeOrder" :disabled="submitting" class="btn-primary w-full py-3">
              <svg v-if="submitting" class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
              {{ submitting ? 'Redirecting to Stripe...' : 'Proceed to Payment' }}
            </button>
          </div>
        </div>

        <div class="card-surface p-6">
          <h2 class="text-xl font-bold text-slate-900 mb-4">Order Items</h2>
          <div class="divide-y divide-slate-100">
            <div v-for="item in cartStore.items" :key="item.id" class="flex items-center justify-between py-3 first:pt-0 last:pb-0">
              <div class="flex items-center gap-3 min-w-0">
                <div class="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400 flex-shrink-0">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z"/></svg>
                </div>
                <div class="min-w-0">
                  <p class="text-sm font-medium text-slate-900 truncate">{{ item.product?.name }}</p>
                  <p class="text-xs text-slate-500">Qty: {{ item.quantity }}</p>
                </div>
              </div>
              <p class="text-sm text-slate-900">{{ item.product ? formatPrice(item.product.price * item.quantity) : '—' }}</p>
            </div>
          </div>
        </div>
      </div>

      <div class="lg:col-span-1">
        <div class="card-surface p-5 h-fit sticky top-24 shadow-sm hover:shadow-md transition-shadow">
          <h3 class="font-semibold text-slate-900 mb-4">Order Summary</h3>
          <div class="space-y-2.5 text-sm">
            <div class="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>{{ formatPrice(subtotal) }}</span>
            </div>
            <div class="flex justify-between text-slate-600">
              <span>Tax ({{ (taxRate * 100).toFixed(0) }}%)</span>
              <span>{{ formatPrice(taxAmount) }}</span>
            </div>
            <div class="flex justify-between text-slate-600">
              <span>Shipping</span>
              <span>{{ shippingAmount ? formatPrice(shippingAmount) : 'Free' }}</span>
            </div>
            <div v-if="discountAmount" class="flex justify-between text-emerald-600">
              <span>Discount</span>
              <span>-{{ formatPrice(discountAmount) }}</span>
            </div>
          </div>
          <div class="border-t border-slate-100 my-4"></div>
          <div class="flex justify-between text-lg font-bold text-slate-900">
            <span>Total</span>
            <span class="text-indigo-600">{{ formatPrice(total) }}</span>
          </div>
          <div class="mt-4 p-3 bg-indigo-50 rounded-lg">
            <p class="text-xs text-indigo-700">
              <span class="font-semibold">Secure payment</span> — You will be redirected to Stripe to complete your purchase.
            </p>
          </div>

          <div class="border-t border-slate-100 my-4"></div>
          <p class="text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wide">Coupon code</p>
          <div class="flex gap-2">
            <input v-model="couponCode" type="text" class="input-field" placeholder="WELCOME10" />
            <button type="button" @click="applyCoupon" class="btn-secondary">Apply</button>
          </div>
          <p v-if="couponMessage" class="text-xs mt-2 font-medium" :class="couponApplied ? 'text-emerald-600' : 'text-red-600'">{{ couponMessage }}</p>
        </div>
      </div>
    </div>

    <div class="lg:hidden fixed inset-x-0 bottom-0 bg-white/95 backdrop-blur-lg border-t border-slate-200 px-4 py-3 flex items-center justify-between z-40 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
      <div>
        <p class="text-xs text-slate-500">Total</p>
        <p class="text-lg font-bold text-indigo-600">{{ formatPrice(total) }}</p>
      </div>
      <button @click="placeOrder" :disabled="submitting" class="btn-primary">
        <svg v-if="submitting" class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
        {{ submitting ? 'Redirecting...' : 'Pay Now' }}
      </button>
    </div>
  </div>
</template>
