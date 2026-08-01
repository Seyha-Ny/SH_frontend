<template>
  <a href="#main-content" class="skip-link">Skip to main content</a>
  <div class="flex min-h-screen bg-slate-50 text-slate-900">
    <div v-if="error" class="fixed inset-0 bg-red-50 flex items-center justify-center z-50">
      <div class="bg-white p-8 rounded-lg shadow-lg max-w-md">
        <h2 class="text-xl font-bold text-red-600 mb-4">Error Loading App</h2>
        <p class="text-slate-700 mb-4">{{ error }}</p>
        <button @click="location.reload()" class="btn-primary">Reload Page</button>
      </div>
    </div>
    <!-- Desktop sidebar (expand / collapse) -->
    <Sidebar
      v-else
      :is-desktop="true"
      :expanded="sidebarExpanded"
      @toggle="toggleSidebar"
    />

    <!-- Mobile drawer backdrop -->
    <transition
      enter-active-class="transition-opacity duration-300"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-200"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="mobileOpen"
        class="fixed inset-0 z-30 bg-slate-900/50 backdrop-blur-sm lg:hidden"
        @click="mobileOpen = false"
      />
    </transition>

    <!-- Mobile sidebar drawer -->
    <Sidebar
      class="lg:hidden"
      :is-desktop="false"
      :model-value="mobileOpen"
      :expanded="true"
      @update:modelValue="mobileOpen = $event"
    />

    <div :class="['flex flex-col flex-1 min-w-0 transition-[margin] duration-300', sidebarExpanded ? 'lg:ml-64' : 'lg:ml-0']">
      <Navbar @toggle-sidebar="mobileOpen = true" />
      <main id="main-content" class="flex-1" tabindex="-1">
        <RouterView v-slot="{ Component }">
          <transition
            enter-active-class="transition-all duration-300 ease-out"
            enter-from-class="opacity-0 translate-y-3"
            enter-to-class="opacity-100 translate-y-0"
            leave-active-class="transition-all duration-200 ease-in"
            leave-from-class="opacity-100 translate-y-0"
            leave-to-class="opacity-0 -translate-y-2"
            mode="out-in"
          >
            <component :is="Component" />
          </transition>
        </RouterView>
      </main>
      <Footer />
    </div>
    <!-- Online status banner -->
    <Teleport to="body">
      <transition
        enter-active-class="transition-all duration-300 ease-out"
        enter-from-class="opacity-0 -translate-y-full"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="transition-all duration-200 ease-in"
        leave-from-class="opacity-100 translate-y-0"
        leave-to-class="opacity-0 -translate-y-full"
      >
        <div
          v-if="!isOnline"
          class="fixed top-0 inset-x-0 z-[60] bg-amber-50 border-b border-amber-200 text-amber-800 px-4 py-2.5 text-sm font-medium flex items-center justify-center gap-3 shadow-sm"
          role="alert"
          aria-live="assertive"
        >
          <svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M18.364 5.636a9 9 0 11-12.728 0M12 9v4m0 4h.01"/>
          </svg>
          <span>{{ $t('offline.banner') }}</span>
          <button
            type="button"
            class="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-amber-200/80 hover:bg-amber-300/80 text-amber-900 transition-all focus-visible:outline-2 focus-visible:outline-amber-600 whitespace-nowrap"
            :disabled="checking"
            @click="checkConnection"
          >
            <svg
              v-if="checking"
              class="w-3.5 h-3.5 animate-spin"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <svg
              v-else
              class="w-3.5 h-3.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              stroke-width="2.5"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            {{ checking ? $t('common.checking') : $t('common.retryNow') }}
          </button>
        </div>
      </transition>
    </Teleport>

    <LoadingBar />
    <Toast />
  </div>
</template>

<script setup>
import { ref, watch, onErrorCaptured } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from './stores/auth'
import Navbar from './components/Navbar.vue'
import Sidebar from './components/Sidebar.vue'
import Footer from './components/Footer.vue'
import Toast from './components/Toast.vue'
import LoadingBar from './components/LoadingBar.vue'
import { useOnlineStatus } from './composables/useOnlineStatus'
import { setPageHead } from './utils/seo'

const { t, locale } = useI18n()
const error = ref(null)
const authStore = useAuthStore()
const route = useRoute()
const router = useRouter()
const sidebarExpanded = ref(true)
const mobileOpen = ref(false)
const wasAuthenticated = ref(authStore.isAuthenticated)

watch(() => authStore.isAuthenticated, (isAuth) => {
  if (wasAuthenticated.value && !isAuth) {
    const currentRoute = router.currentRoute.value
    if (currentRoute.name !== 'auth') {
      router.replace({ name: 'auth', query: { redirect: currentRoute.fullPath } })
    }
  }
  wasAuthenticated.value = isAuth
})

// Online status tracking — shows persistent banner + toast on transitions
const { isOnline, checking, checkConnection } = useOnlineStatus(true)

function updateSEO(route) {
  const seoKey = route.meta?.seo
  if (!seoKey) {
    setPageHead({})
    return
  }
  const title = t(`seo.${seoKey}`)
  const description = t(`seo.${seoKey}Desc`)
  setPageHead({
    title: title === `seo.${seoKey}` ? '' : title,
    description: description === `seo.${seoKey}Desc` ? '' : description,
  })
}

// Scroll to top and update head on route change
watch(
  () => route.fullPath,
  () => {
    updateSEO(route)
    mobileOpen.value = false
    // Smooth scroll to top with progressive enhancement
    window.scrollTo({ top: 0, behavior: 'smooth' })
  },
  { immediate: true }
)

// Update head when locale changes
watch(locale, () => {
  updateSEO(route)
})

onErrorCaptured((err) => {
  console.error('App error:', err)
  error.value = err.message || 'Unknown error occurred'
  return false
})

function toggleSidebar() {
  sidebarExpanded.value = !sidebarExpanded.value
}
</script>
