<template>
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

    <div :class="['flex flex-col flex-1 min-w-0 transition-[margin] duration-300', sidebarExpanded ? 'lg:ml-64' : 'lg:ml-[72px]']">
      <Navbar @toggle-sidebar="mobileOpen = true" />
      <main class="flex-1">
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
  </div>
</template>

<script setup>
import { ref, watch, onErrorCaptured } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import { useAuthStore } from './stores/auth'
import Navbar from './components/Navbar.vue'
import Sidebar from './components/Sidebar.vue'
import Footer from './components/Footer.vue'

const error = ref(null)
const authStore = useAuthStore()
const route = useRoute()
const sidebarExpanded = ref(false)
const mobileOpen = ref(false)

onErrorCaptured((err) => {
  console.error('App error:', err)
  error.value = err.message || 'Unknown error occurred'
  return false
})

function toggleSidebar() {
  sidebarExpanded.value = !sidebarExpanded.value
}

// Close the mobile drawer whenever the route changes
watch(() => route.fullPath, () => {
  mobileOpen.value = false
})
</script>
