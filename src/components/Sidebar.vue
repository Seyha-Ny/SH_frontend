<template>
  <aside :class="[
    'fixed inset-y-0 left-0 z-40 border-r border-slate-200/50 transition-all duration-300 ease-in-out',
    isDesktop
      ? 'hidden lg:flex'
      : (modelValue ? 'translate-x-0' : '-translate-x-full'),
    expanded ? 'w-64' : 'w-[72px]',
  ]" :style="sidebarBackgroundStyle">

    <div v-if="!expanded" class="flex flex-col items-center h-full relative z-10">
      <div class="flex flex-col items-center gap-3 pt-5">
        <RouterLink to="/"
          class="flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-200 group btn-press"
          :class="isActive('/') ? 'text-[#FF4B3E] bg-[#FFF0EE] shadow-sm' : 'text-slate-500 hover:text-[#FF4B3E] hover:bg-[#FFF0EE]/80'"
          :title="$t('sidebar.home')">
          <svg class="w-6 h-6 transition-transform duration-200 group-hover:scale-110" fill="none" stroke="currentColor"
            stroke-width="2.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round"
              d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
        </RouterLink>
        <RouterLink to="/products"
          class="flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-200 group btn-press"
          :class="isActive('/products') ? 'text-[#FF4B3E] bg-[#FFF0EE] shadow-sm' : 'text-slate-500 hover:text-[#FF4B3E] hover:bg-[#FFF0EE]/80'"
          :title="$t('sidebar.shop')">
          <svg class="w-6 h-6 transition-transform duration-200 group-hover:scale-110" fill="none" stroke="currentColor"
            stroke-width="2.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
        </RouterLink>
        <RouterLink to="/wishlist"
          class="flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-200 relative group btn-press"
          :class="isActive('/wishlist') ? 'text-[#FF4B3E] bg-[#FFF0EE] shadow-sm' : 'text-slate-500 hover:text-[#FF4B3E] hover:bg-[#FFF0EE]/80'"
          :title="$t('sidebar.wishlist')">
          <svg class="w-6 h-6 transition-transform duration-200 group-hover:scale-110" fill="none" stroke="currentColor"
            stroke-width="2.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round"
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
          <span v-if="wishlistCount"
            class="absolute top-1 right-1 text-[9px] font-bold bg-rose-500 text-white rounded-full w-4 h-4 flex items-center justify-center ring-2 ring-white">{{
              wishlistCount }}</span>
        </RouterLink>
        <RouterLink to="/cart"
          class="flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-200 relative group btn-press"
          :class="isActive('/cart') ? 'text-[#FF4B3E] bg-[#FFF0EE] shadow-sm' : 'text-slate-500 hover:text-[#FF4B3E] hover:bg-[#FFF0EE]/80'"
          :title="$t('sidebar.cart')">
          <svg class="w-6 h-6 transition-transform duration-200 group-hover:scale-110" fill="none" stroke="currentColor"
            stroke-width="2.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round"
              d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
          </svg>
          <span v-if="cartCount"
            class="absolute top-1 right-1 text-[9px] font-bold bg-orange-600 text-white rounded-full w-4 h-4 flex items-center justify-center ring-2 ring-white">{{
              cartCount }}</span>
        </RouterLink>
      </div>

      <div class="flex-1" />

      <div class="flex flex-col gap-2 pb-4">
        <button
          class="flex items-center justify-center w-12 h-12 rounded-xl text-slate-500 hover:text-red-600 hover:bg-red-50 transition-all duration-200 group btn-press"
          @click="$emit('update:modelValue', false)" :title="$t('common.close')">
          <svg class="w-6 h-6 transition-transform duration-200 group-hover:scale-110" fill="none" stroke="currentColor"
            stroke-width="2.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <button
          class="flex items-center justify-center w-12 h-12 rounded-xl text-slate-500 hover:text-[#FF4B3E] hover:bg-[#FFF0EE]/80 transition-all duration-200 group btn-press"
          @click="$emit('toggle')" :title="$t('sidebar.expand')">
          <svg class="w-6 h-6 transition-transform duration-200 group-hover:scale-110" fill="none" stroke="currentColor"
            stroke-width="2.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>

    <div v-else class="flex flex-col h-full relative z-10">
      <div class="flex items-center justify-between px-5 h-16 border-b border-slate-100 shrink-0">
        <Logo />
        <button class="p-1.5 rounded-lg text-slate-400 hover:text-[#FF4B3E] hover:bg-[#FFF0EE] transition-all btn-press"
          @click="$emit('toggle')" :title="$t('sidebar.collapse')">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5l-7 7 7 7M19 5l-7 7 7 7" />
          </svg>
        </button>
      </div>

      <nav class="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        <p class="px-3 mb-2 text-[11px] font-semibold uppercase tracking-widest text-slate-400">{{ $t('sidebar.main') }}
        </p>
        <RouterLink to="/"
          class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group btn-press relative"
          :class="isActive('/') ? 'bg-[#FFF0EE] text-[#FF4B3E]' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'">
          <div class="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full transition-all duration-200"
            :class="isActive('/') ? 'bg-[#FF4B3E]' : 'bg-transparent'" />
          <svg class="w-[18px] h-[18px] shrink-0 transition-transform duration-200 group-hover:scale-110" fill="none"
            stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          <span>{{ $t('sidebar.home') }}</span>
        </RouterLink>
        <RouterLink to="/products"
          class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group btn-press relative"
          :class="isActive('/products') ? 'bg-[#FFF0EE] text-[#FF4B3E]' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'">
          <div class="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full transition-all duration-200"
            :class="isActive('/products') ? 'bg-[#FF4B3E]' : 'bg-transparent'" />
          <svg class="w-[18px] h-[18px] shrink-0 transition-transform duration-200 group-hover:scale-110" fill="none"
            stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
          <span>{{ $t('sidebar.shop') }}</span>
        </RouterLink>
        <RouterLink to="/wishlist"
          class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group btn-press relative"
          :class="isActive('/wishlist') ? 'bg-[#FFF0EE] text-[#FF4B3E]' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'">
          <div class="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full transition-all duration-200"
            :class="isActive('/wishlist') ? 'bg-[#FF4B3E]' : 'bg-transparent'" />
          <svg class="w-[18px] h-[18px] shrink-0 transition-transform duration-200 group-hover:scale-110" fill="none"
            stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
          <span>{{ $t('sidebar.wishlist') }}</span>
          <span v-if="wishlistCount"
            class="ml-auto text-xs font-semibold bg-[#FFF0EE] text-[#FF4B3E] px-2 py-0.5 rounded-full">{{ wishlistCount
            }}</span>
        </RouterLink>
        <RouterLink to="/cart"
          class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group btn-press relative"
          :class="isActive('/cart') ? 'bg-[#FFF0EE] text-[#FF4B3E]' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'">
          <div class="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full transition-all duration-200"
            :class="isActive('/cart') ? 'bg-[#FF4B3E]' : 'bg-transparent'" />
          <svg class="w-[18px] h-[18px] shrink-0 transition-transform duration-200 group-hover:scale-110" fill="none"
            stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
          </svg>
          <span>{{ $t('sidebar.cart') }}</span>
          <span v-if="cartCount"
            class="ml-auto text-xs font-semibold bg-[#FFF0EE] text-[#FF4B3E] px-2 py-0.5 rounded-full">{{ cartCount
            }}</span>
        </RouterLink>

        <div class="my-3 border-t border-slate-100" />
        <p class="px-3 mb-2 text-[11px] font-semibold uppercase tracking-widest text-slate-400">{{ $t('sidebar.info') }}
        </p>
        <RouterLink to="/about"
          class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group btn-press relative"
          :class="isActive('/about') ? 'bg-[#FFF0EE] text-[#FF4B3E]' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'">
          <div class="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full transition-all duration-200"
            :class="isActive('/about') ? 'bg-[#FF4B3E]' : 'bg-transparent'" />
          <svg class="w-[18px] h-[18px] shrink-0 transition-transform duration-200 group-hover:scale-110" fill="none"
            stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>{{ $t('sidebar.about') }}</span>
        </RouterLink>
        <RouterLink to="/contact"
          class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group btn-press relative"
          :class="isActive('/contact') ? 'bg-[#FFF0EE] text-[#FF4B3E]' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'">
          <div class="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full transition-all duration-200"
            :class="isActive('/contact') ? 'bg-[#FF4B3E]' : 'bg-transparent'" />
          <svg class="w-[18px] h-[18px] shrink-0 transition-transform duration-200 group-hover:scale-110" fill="none"
            stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
          <span>{{ $t('sidebar.contact') }}</span>
        </RouterLink>

        <div v-if="authStore.isAuthenticated" class="my-3 border-t border-slate-100" />
        <p v-if="authStore.isAuthenticated"
          class="px-3 mb-2 text-[11px] font-semibold uppercase tracking-widest text-slate-400">{{ $t('sidebar.account')
          }}</p>

        <template v-if="authStore.isAuthenticated">
          <RouterLink to="/orders"
            class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group btn-press relative"
            :class="isActive('/orders') ? 'bg-[#FFF0EE] text-[#FF4B3E]' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'">
            <div class="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full transition-all duration-200"
              :class="isActive('/orders') ? 'bg-[#FF4B3E]' : 'bg-transparent'" />
            <svg class="w-[18px] h-[18px] shrink-0 transition-transform duration-200 group-hover:scale-110" fill="none"
              stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <span>{{ $t('sidebar.myOrders') }}</span>
          </RouterLink>
          <button @click="logout"
            class="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-all duration-200 group btn-press relative">
            <div class="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full bg-transparent" />
            <svg class="w-[18px] h-[18px] shrink-0 transition-transform duration-200 group-hover:scale-110" fill="none"
              stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span>{{ $t('sidebar.logout') }}</span>
          </button>
        </template>
      </nav>
    </div>
  </aside>
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useCartStore } from '../stores/cart'
import { useWishlistStore } from '../stores/wishlist'
import { computed } from 'vue'
import Logo from './Logo.vue'

const emit = defineEmits(['update:modelValue', 'toggle'])

const props = defineProps({
  modelValue: Boolean,
  isDesktop: Boolean,
  expanded: Boolean,
})

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const cartStore = useCartStore()
const wishlistStore = useWishlistStore()

const cartCount = computed(() => cartStore.totalItems())
const wishlistCount = computed(() => wishlistStore.items.length)

const sidebarBackgroundStyle = computed(() => ({
  background: props.expanded
    ? 'linear-gradient(180deg, #ffffff 0%, #fef7f6 50%, #fff5f4 100%)'
    : 'linear-gradient(180deg, #ffffff 0%, #fef7f6 100%)',
  boxShadow: '2px 0 20px rgba(255, 75, 62, 0.08)'
}))

function isActive(path) {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}

function logout() {
  authStore.logout()
  router.push('/auth')
}
</script>
