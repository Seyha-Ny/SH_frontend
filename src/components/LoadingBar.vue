<template>
  <div class="loading-bar-container" aria-hidden="true">
    <transition
      enter-active-class="transition-opacity duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-300 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div v-if="visible" class="loading-bar fixed top-0 left-0 right-0 z-[70] h-[3px]">
        <div class="loading-bar-inner h-full w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
        <div class="loading-bar-glint h-full w-full bg-gradient-to-r from-transparent via-white/40 to-transparent"></div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const visible = ref(false)
let timer = null
let activeRequests = 0

// Expose methods for the api interceptor to call
const loadingBar = {
  show() {
    activeRequests++
    if (timer) clearTimeout(timer)
    visible.value = true
  },
  hide() {
    activeRequests = Math.max(0, activeRequests - 1)
    if (activeRequests === 0) {
      // Animate to 100% then fade out
      const bar = document.querySelector('.loading-bar-inner')
      if (bar) {
        bar.style.width = '100%'
        bar.style.animation = 'none'
      }
      timer = setTimeout(() => {
        visible.value = false
      }, 350)
    }
  },
  forceHide() {
    activeRequests = 0
    if (timer) clearTimeout(timer)
    visible.value = false
  },
}

// Register on window for api.js to access
onMounted(() => {
  window.__loadingBar = loadingBar
})

onUnmounted(() => {
  window.__loadingBar = null
  if (timer) clearTimeout(timer)
})
</script>

<style scoped>
.loading-bar {
  overflow: hidden;
}

.loading-bar-inner {
  animation: loading-bar-fill 2s ease-in-out infinite;
  transform-origin: left center;
}

.loading-bar-glint {
  animation: loading-bar-glint 1.5s ease-in-out infinite;
}

@keyframes loading-bar-fill {
  0% { width: 0%; }
  20% { width: 20%; }
  40% { width: 35%; }
  60% { width: 55%; }
  80% { width: 75%; }
  95% { width: 90%; }
  100% { width: 92%; }
}

@keyframes loading-bar-glint {
  0% { transform: translateX(-100%); }
  50% { transform: translateX(100%); }
  100% { transform: translateX(200%); }
}
</style>
