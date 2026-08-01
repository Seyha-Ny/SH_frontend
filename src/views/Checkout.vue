<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useCartStore } from '../stores/cart'
import { useAuthStore } from '../stores/auth'
import { useUiStore } from '../stores/ui'
import { formatPrice } from '../utils/helpers'
import { setPageHead } from '../utils/seo'
import { useI18n } from 'vue-i18n'
import api from '../services/api'
import BaseSkeleton from '../components/BaseSkeleton.vue'
import FormField from '../components/FormField.vue'

const router = useRouter()
const route = useRoute()
const { t, locale } = useI18n()
const cartStore = useCartStore()
const authStore = useAuthStore()
const uiStore = useUiStore()

const taxRate = parseFloat(import.meta.env.VITE_TAX_RATE || '0')
const shippingMethods = ref([])
const selectedShippingMethod = ref(null)
const loading = ref(true)
const loadingShipping = ref(true)

const form = ref({
  address: '',
  city: '',
  postal_code: '',
  phone: '',
  shipping_method_id: null,
})
const formErrors = ref({})
const touched = ref({})
const submitting = ref(false)
const error = ref('')
const couponCode = ref('')
const couponMessage = ref('')
const couponType = ref('percentage')
const couponValue = ref(0)
const couponApplied = ref(false)

// SEO
onMounted(() => {
  setPageHead({
    title: t('checkout.title'),
    description: t('checkout.subtitle'),
  })
})

watch(locale, () => {
  setPageHead({
    title: t('checkout.title'),
    description: t('checkout.subtitle'),
  })
})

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

// Field-level validation
function getFieldErrors(fieldName) {
  if (!touched.value[fieldName]) return []
  const val = (form.value[fieldName] || '').trim()
  if (fieldName === 'address' && !val) return ['Address is required']
  if (fieldName === 'city' && !val) return ['City is required']
  if (fieldName === 'postal_code' && !val) return ['Postal code is required']
  if (fieldName === 'phone' && !val) return ['Phone number is required']
  if (fieldName === 'phone' && val && !/^[\d\s\-\+\(\)]{6,20}$/.test(val)) return ['Enter a valid phone number']
  return []
}

function markTouched(field) {
  touched.value[field] = true
}

function validateForm() {
  const fields = ['address', 'city', 'postal_code', 'phone']
  fields.forEach(f => markTouched(f))
  const fieldErrors = {}
  let valid = true
  for (const f of fields) {
    const errs = getFieldErrors(f)
    if (errs.length) {
      fieldErrors[f] = errs
      valid = false
    }
  }
  formErrors.value = fieldErrors
  return valid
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
  loadingShipping.value = true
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
  } finally {
    loadingShipping.value = false
  }
}

onMounted(async () => {
  if (cartStore.items.length === 0) {
    await cartStore.load()
  }
  await loadShippingMethods()
  loading.value = false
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
  if (!validateForm()) {
    error.value = 'Please fix the highlighted fields below.'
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

    <!-- Loading skeleton -->
    <div v-if="loading">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div class="lg:col-span-2">
          <BaseSkeleton variant="checkout" />
        </div>
        <div class="lg:col-span-1">
          <BaseSkeleton variant="order-summary" />
        </div>
      </div>
    </div>

    <!-- Empty cart -->
    <div v-else-if="!cartStore.items.length" class="empty-state animate-fade-in-up">
      <svg class="w-20 h-20 text-slate-200 mb-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z"/>
      </svg>
      <p class="text-xl font-semibold text-slate-700">{{ $t('checkout.empty') }}</p>
      <p class="text-sm text-slate-400 mt-1">Add items to your cart before checking out.</p>
      <RouterLink to="/products" class="btn-primary mt-6 px-6 py-2.5">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/>
        </svg>
        Browse Products
      </RouterLink>
    </div>

    <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div class="lg:col-span-2 pb-24 lg:pb-0 space-y-6">
        <!-- Shipping Details -->
        <div class="card-surface p-6 card-hover hover:border-indigo-100">
          <h2 class="text-xl font-bold text-slate-900 mb-5">
            <span class="flex items-center gap-2.5">
              <svg class="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
              </svg>
              {{ $t('checkout.shippingDetails') }}
            </span>
          </h2>

          <!-- Global form error -->
          <transition
            enter-active-class="transition-all duration-300 ease-out"
            enter-from-class="opacity-0 -translate-y-2"
            enter-to-class="opacity-100 translate-y-0"
            leave-active-class="transition-all duration-200 ease-in"
            leave-from-class="opacity-100 translate-y-0"
            leave-to-class="opacity-0 -translate-y-2"
          >
            <div v-if="error" class="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-medium flex items-center gap-2.5 shadow-sm">
              <svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              {{ error }}
            </div>
          </transition>

          <div class="space-y-4">
            <FormField
              v-model="form.address"
              name="address"
              :label="$t('checkout.address')"
              :errors="formErrors.address"
              :required="true"
              :placeholder="$t('checkout.addressPlaceholder')"
              @blur="markTouched('address')"
            />

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormField
                v-model="form.city"
                name="city"
                :label="$t('checkout.city')"
                :errors="formErrors.city"
                :required="true"
                placeholder="City"
                @blur="markTouched('city')"
              />
              <FormField
                v-model="form.postal_code"
                name="postal_code"
                :label="$t('checkout.postalCode')"
                :errors="formErrors.postal_code"
                :required="true"
                placeholder="12345"
                @blur="markTouched('postal_code')"
              />
              <FormField
                v-model="form.phone"
                name="phone"
                :label="$t('checkout.phone')"
                :errors="formErrors.phone"
                :required="true"
                placeholder="+1 234 567 890"
                hint="Format: +1234567890"
                @blur="markTouched('phone')"
              />
            </div>
          </div>

          <!-- Shipping Method -->
          <div class="mt-6">
            <label class="block text-sm font-medium text-slate-700 mb-1.5">Shipping Method</label>
            <div v-if="loadingShipping" class="skeleton h-12 w-full rounded-xl"></div>
            <select v-else v-model="selectedShippingMethod" class="input-field" @change="form.shipping_method_id = selectedShippingMethod?.id">
              <option v-for="method in shippingMethods" :key="method.id" :value="method">
                {{ method.name }} ({{ method.courier || 'Standard' }}) — {{ formatPrice(method.fee) }}
              </option>
            </select>
          </div>

          <!-- Submit button -->
          <div class="mt-8">
            <button @click="placeOrder" :disabled="submitting" class="btn-primary w-full py-3.5 text-base">
              <svg v-if="submitting" class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <span class="flex items-center gap-2">
                <svg v-if="!submitting" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                {{ submitting ? 'Redirecting to Stripe...' : 'Proceed to Payment' }}
              </span>
            </button>
          </div>
        </div>

        <!-- Order Items -->
        <div class="card-surface p-6">
          <h2 class="text-xl font-bold text-slate-900 mb-4">
            <span class="flex items-center gap-2.5">
              <svg class="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z"/>
              </svg>
              Order Items
            </span>
          </h2>
          <div class="divide-y divide-slate-100">
            <div v-for="item in cartStore.items" :key="item.id" class="flex items-center justify-between py-3 first:pt-0 last:pb-0">
              <div class="flex items-center gap-3 min-w-0">
                <div class="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400 flex-shrink-0">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z"/>
                  </svg>
                </div>
                <div class="min-w-0">
                  <p class="text-sm font-medium text-slate-900 truncate">{{ item.product?.name }}</p>
                  <p class="text-xs text-slate-500">Qty: {{ item.quantity }}</p>
                </div>
              </div>
              <p class="text-sm font-semibold text-slate-900">{{ item.product ? formatPrice(item.product.price * item.quantity) : '—' }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Order Summary Sidebar -->
      <div class="lg:col-span-1">
        <div class="card-surface p-5 h-fit sticky top-24 shadow-sm hover:shadow-md transition-shadow duration-200">
          <h3 class="font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <svg class="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
            </svg>
            Order Summary
          </h3>
          <div class="space-y-2.5 text-sm">
            <div class="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span class="font-medium">{{ formatPrice(subtotal) }}</span>
            </div>
            <div class="flex justify-between text-slate-600">
              <span>Tax ({{ (taxRate * 100).toFixed(0) }}%)</span>
              <span class="font-medium">{{ formatPrice(taxAmount) }}</span>
            </div>
            <div class="flex justify-between text-slate-600">
              <span>Shipping</span>
              <span class="font-medium">{{ shippingAmount ? formatPrice(shippingAmount) : 'Free' }}</span>
            </div>
            <div v-if="discountAmount" class="flex justify-between text-emerald-600 font-medium">
              <span>Discount</span>
              <span>-{{ formatPrice(discountAmount) }}</span>
            </div>
          </div>
          <div class="border-t border-slate-100 my-4"></div>
          <div class="flex justify-between text-lg font-bold text-slate-900">
            <span>Total</span>
            <span class="text-indigo-600">{{ formatPrice(total) }}</span>
          </div>
          <div class="mt-4 p-3 bg-gradient-to-r from-indigo-50 to-violet-50 rounded-xl border border-indigo-100/50">
            <p class="text-xs text-indigo-700 flex items-center gap-1.5">
              <svg class="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
              </svg>
              <span><span class="font-semibold">Secure payment</span> — You'll be redirected to Stripe.</span>
            </p>
          </div>

          <div class="border-t border-slate-100 my-4"></div>
          <p class="text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wide">Coupon code</p>
          <div class="flex gap-2">
            <input v-model="couponCode" type="text" class="input-field" placeholder="WELCOME10" @keyup.enter="applyCoupon" />
            <button type="button" @click="applyCoupon" class="btn-secondary whitespace-nowrap">Apply</button>
          </div>
          <transition
            enter-active-class="transition-all duration-200"
            enter-from-class="opacity-0 -translate-y-1"
            enter-to-class="opacity-100 translate-y-0"
          >
            <p v-if="couponMessage" class="text-xs mt-2 font-medium flex items-center gap-1" :class="couponApplied ? 'text-emerald-600' : 'text-red-500'">
              <svg v-if="couponApplied" class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              <svg v-else class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              {{ couponMessage }}
            </p>
          </transition>
        </div>
      </div>
    </div>

    <!-- Mobile bottom bar -->
    <div v-if="!loading && cartStore.items.length"
      class="lg:hidden fixed inset-x-0 bottom-0 bg-white/95 backdrop-blur-lg border-t border-slate-200 px-4 py-3 flex items-center justify-between z-40 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
      <div>
        <p class="text-xs text-slate-500">Total</p>
        <p class="text-lg font-bold text-indigo-600">{{ formatPrice(total) }}</p>
      </div>
      <button @click="placeOrder" :disabled="submitting" class="btn-primary">
        <svg v-if="submitting" class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        {{ submitting ? 'Redirecting...' : 'Pay Now' }}
      </button>
    </div>
  </div>
</template>
