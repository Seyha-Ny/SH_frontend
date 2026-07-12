<template>
  <header class="sticky top-0 z-50 animate-slide-down">
    <div class="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
      <div class="mt-3 mb-3 rounded-2xl bg-white/95 backdrop-blur-xl border border-slate-200/60 shadow-lg hover:shadow-xl transition-all duration-300">
        <div class="flex items-center justify-between h-16 gap-4 px-4 sm:px-6">
          <div class="flex items-center gap-3">
            <button
              class="lg:hidden p-2 rounded-xl text-slate-500 hover:bg-[#FFF0EE] hover:text-[#FF4B3E] transition-all duration-200 btn-press hover:scale-110"
              @click="$emit('toggleSidebar')"
              :aria-label="$t('nav.openMenu')"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <RouterLink to="/" class="flex items-center select-none group">
              <Logo />
            </RouterLink>
            <div class="hidden lg:flex items-center ml-4 h-8 border-l border-slate-200 pl-4 gap-1">
              <RouterLink to="/about" class="relative px-3 py-1.5 text-sm font-medium transition-all duration-200 rounded-lg" :class="isActive('/about') ? 'text-[#FF4B3E] bg-[#FFF0EE]' : 'text-slate-500 hover:text-[#FF4B3E] hover:bg-[#FFF0EE]'">{{ $t('nav.about') }}</RouterLink>
              <RouterLink to="/contact" class="relative px-3 py-1.5 text-sm font-medium transition-all duration-200 rounded-lg" :class="isActive('/contact') ? 'text-[#FF4B3E] bg-[#FFF0EE]' : 'text-slate-500 hover:text-[#FF4B3E] hover:bg-[#FFF0EE]'">{{ $t('nav.contact') }}</RouterLink>
            </div>
          </div>

          <form class="hidden md:flex flex-1 max-w-md mx-4 group" @submit.prevent="submitSearch">
            <div class="relative w-full group">
              <svg class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 transition-all duration-200 group-focus-within:text-[#FF4B3E] group-focus-within:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                v-model="search"
                type="search"
                :placeholder="$t('nav.search')"
                class="w-full pl-10 pr-4 py-2.5 bg-slate-100/80 border border-slate-200/60 rounded-full text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#FF4B3E] focus:ring-2 focus:ring-[#FF4B3E]/15 transition-all duration-200"
              />
            </div>
          </form>

          <div class="flex items-center gap-1 sm:gap-1.5">
            <div ref="langMenuRef" class="relative">
              <button
                type="button"
                @click="langMenuOpen = !langMenuOpen"
                :class="[
                  'flex items-center gap-1.5 pl-2 pr-1.5 py-1.5 rounded-lg text-sm font-semibold transition-all btn-press active:scale-95',
                  langMenuOpen ? 'bg-[#FFF0EE] text-[#FF4B3E]' : 'text-slate-700 hover:bg-[#FFF0EE] hover:text-[#FF4B3E]'
                ]"
                :aria-label="`${$t('nav.language')}: ${locale === 'km' ? 'ភាសាខ្មែរ' : 'English'}`"
              >
                <svg class="w-4 h-4 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M2 12h20" />
                  <path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10" />
                  <path d="M12 2a15.3 15.3 0 00-4 10 15.3 15.3 0 004 10" />
                </svg>
                <span class="hidden sm:inline">{{ locale === 'km' ? 'ភាសាខ្មែរ' : 'English' }}</span>
                <svg class="h-3 w-3 text-slate-400 transition-transform duration-200" :class="langMenuOpen ? 'rotate-180' : ''" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <transition
                enter-active-class="transition-all duration-200 ease-out"
                enter-from-class="opacity-0 scale-95 -translate-y-2"
                enter-to-class="opacity-100 scale-100 translate-y-0"
                leave-active-class="transition-all duration-150 ease-in"
                leave-from-class="opacity-100 scale-100 translate-y-0"
                leave-to-class="opacity-0 scale-95 -translate-y-2"
              >
                <div v-if="langMenuOpen" class="absolute right-0 mt-2 w-40 rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg ring-1 ring-black/5 origin-top-right z-50">
                  <button @click="setLocale('en'); langMenuOpen = false" class="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm transition-colors" :class="locale === 'en' ? 'text-amber-700 bg-amber-50' : 'text-slate-700 hover:bg-slate-50'">
                    English
                  </button>
                  <button @click="setLocale('km'); langMenuOpen = false" class="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm transition-colors" :class="locale === 'km' ? 'text-amber-700 bg-amber-50' : 'text-slate-700 hover:bg-slate-50'">
                    ភាសាខ្មែរ
                  </button>
                </div>
              </transition>
            </div>

              <RouterLink to="/cart" :class="[
                'relative p-2 rounded-xl transition-all duration-200 group btn-press hover:scale-110 active:scale-95',
                isActive('/cart') ? 'bg-[#FFF0EE] text-[#FF4B3E]' : 'text-slate-500 hover:bg-[#FFF0EE] hover:text-[#FF4B3E]'
              ]" :title="$t('nav.cart')" :aria-label="$t('nav.cart')">
              <svg class="w-5 h-5 transition-transform duration-300 group-hover:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
              </svg>
              <span v-if="cartCount" class="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF4B3E] text-[9px] font-bold text-white ring-2 ring-white">{{ cartCount }}</span>
            </RouterLink>

            <template v-if="authStore.isAuthenticated">
              <RouterLink to="/wishlist" :class="[
                'hidden sm:flex relative p-2 rounded-xl transition-all duration-200 group btn-press active:scale-95',
                isActive('/wishlist') ? 'bg-[#FFF0EE] text-[#FF4B3E]' : 'text-slate-500 hover:bg-[#FFF0EE] hover:text-[#FF4B3E]'
              ]" :title="$t('nav.wishlist')" :aria-label="$t('nav.wishlist')">
                <svg class="w-5 h-5 transition-transform duration-300 group-hover:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                <span v-if="wishlistCount" class="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF4B3E] text-[9px] font-bold text-white ring-2 ring-white">{{ wishlistCount }}</span>
              </RouterLink>

              <button type="button" :class="[
                'relative p-2 rounded-xl transition-all duration-200 group btn-press hover:scale-110 active:scale-95',
                isActive('/notifications') ? 'bg-[#FFF0EE] text-[#FF4B3E]' : 'text-slate-500 hover:bg-[#FFF0EE] hover:text-[#FF4B3E]'
              ]" @click="toggleNotifications" :title="$t('nav.notifications')" :aria-label="$t('nav.notifications')">
                <svg class="w-5 h-5 transition-transform duration-300 group-hover:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                <span v-if="notificationUnread" class="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF4B3E] text-[9px] font-bold text-white ring-2 ring-white">{{ notificationUnread }}</span>
              </button>

              <div ref="accountMenuRef" class="relative">
                <button type="button" @click="accountMenuOpen = !accountMenuOpen" class="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-all duration-200 btn-press hover:scale-105" :class="accountMenuOpen ? 'bg-slate-50' : ''" :aria-label="$t('nav.account')">
                  <div class="flex h-7 w-7 items-center justify-center rounded-full overflow-hidden bg-gradient-to-br from-[#FF4B3E] to-[#FF6B5B] text-white text-[11px] font-bold ring-2 ring-transparent transition-all duration-200 group-hover:ring-[#FF4B3E]/30">
                    <img v-if="userAvatarUrl" :src="userAvatarUrl" alt="Avatar" class="w-full h-full object-cover" />
                    <span v-else>{{ (authStore.user?.name || 'U')[0].toUpperCase() }}</span>
                  </div>
                  <span class="hidden sm:inline max-w-[100px] truncate">{{ authStore.user?.name?.split(' ')[0] || $t('nav.account') }}</span>
                  <svg class="hidden sm:inline h-3 w-3 text-slate-400 transition-transform duration-200" :class="accountMenuOpen ? 'rotate-180' : ''" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                <transition
                  enter-active-class="transition-all duration-200 ease-out"
                  enter-from-class="opacity-0 scale-95 -translate-y-2"
                  enter-to-class="opacity-100 scale-100 translate-y-0"
                  leave-active-class="transition-all duration-150 ease-in"
                  leave-from-class="opacity-100 scale-100 translate-y-0"
                  leave-to-class="opacity-0 scale-95 -translate-y-2"
                >
                  <div v-if="accountMenuOpen" class="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg ring-1 ring-black/5 origin-top-right">
                    <div class="px-4 py-3 border-b border-slate-100">
                      <div class="flex items-center gap-3">
                        <div class="flex-shrink-0 h-10 w-10 rounded-full overflow-hidden bg-gradient-to-br from-[#FF4B3E] to-[#FF6B5B] text-white text-base font-bold flex items-center justify-center">
                          <img v-if="userAvatarUrl" :src="userAvatarUrl" alt="Avatar" class="w-full h-full object-cover" />
                          <span v-else>{{ (authStore.user?.name || 'U')[0].toUpperCase() }}</span>
                        </div>
                        <div class="min-w-0">
                          <p class="text-sm font-semibold text-slate-900 truncate">{{ authStore.user?.name || 'User' }}</p>
                          <p class="text-xs text-slate-500 truncate">{{ authStore.user?.email }}</p>
                        </div>
                      </div>
                    </div>
                    <RouterLink to="/orders" @click="accountMenuOpen = false" class="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-[#FFF0EE] hover:text-[#FF4B3E] transition-colors">
                      <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                      {{ $t('nav.myOrders') }}
                    </RouterLink>
                    <RouterLink to="/profile" @click="accountMenuOpen = false" class="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-[#FFF0EE] hover:text-[#FF4B3E] transition-colors">
                      <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                      {{ $t('nav.profile') }}
                    </RouterLink>
                    <div class="my-1 border-t border-slate-100" />
                    <button @click="logout()" class="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors">
                      <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                      {{ $t('nav.logout') }}
                    </button>
                  </div>
                </transition>
              </div>
            </template>
            <template v-else>
              <RouterLink to="/auth" class="inline-flex items-center gap-1.5 px-4 py-2 bg-[#FF4B3E] text-white text-sm font-semibold rounded-full hover:bg-[#E03D32] hover:shadow-lg hover:shadow-[#FF4B3E]/30 active:scale-[0.97] transition-all duration-200 btn-press hover:scale-105">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" /></svg>
                {{ $t('nav.signIn') }}
              </RouterLink>
            </template>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '../stores/auth'
import { useCartStore } from '../stores/cart'
import { useWishlistStore } from '../stores/wishlist'
import { useNotificationStore } from '../stores/notifications'
import { setLocale } from '../i18n'
import { getCdnImageUrl } from '../utils/helpers'
import Logo from './Logo.vue'

defineEmits(['toggleSidebar'])

const { locale } = useI18n()
const authStore = useAuthStore()
const route = useRoute()
const router = useRouter()
const cartStore = useCartStore()
const wishlistStore = useWishlistStore()
const notificationStore = useNotificationStore()
const accountMenuOpen = ref(false)
const accountMenuRef = ref(null)
const langMenuOpen = ref(false)
const langMenuRef = ref(null)
const search = ref('')

const userAvatarUrl = computed(() => {
  const raw = authStore.user?.avatar || ''
  if (!raw) return ''
  if (raw.startsWith('http')) return raw
  return getCdnImageUrl(raw)
})

const isActive = (path) => {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}

function handleClickOutside(event) {
  if (accountMenuOpen.value && accountMenuRef.value && !accountMenuRef.value.contains(event.target)) {
    accountMenuOpen.value = false
  }
  if (langMenuOpen.value && langMenuRef.value && !langMenuRef.value.contains(event.target)) {
    langMenuOpen.value = false
  }
}

const cartCount = computed(() => cartStore.totalItems)
const wishlistCount = computed(() => wishlistStore.items.length)
const notificationUnread = computed(() => notificationStore.unreadCount)

onMounted(() => {
  if (authStore.isAuthenticated) {
    notificationStore.loadUnreadCount()
  }
  document.addEventListener('click', handleClickOutside)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
})

router.afterEach(() => {
  if (authStore.isAuthenticated) {
    notificationStore.loadUnreadCount()
  }
  accountMenuOpen.value = false
})

async function logout() {
  await authStore.logout()
  accountMenuOpen.value = false
  router.push('/auth')
}

function submitSearch() {
  const query = search.value.trim()
  if (query) {
    router.push({ path: '/products', query: { search: query } })
  } else {
    router.push('/products')
  }
}

function toggleNotifications() {
  router.push('/notifications')
}
</script>
