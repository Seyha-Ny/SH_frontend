<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  images: {
    type: Array,
    required: true
  },
  interval: {
    type: Number,
    default: 5000
  }
})

const currentIndex = ref(0)
const isPaused = ref(false)
let timer = null

function next() {
  if (!props.images.length) return
  currentIndex.value = (currentIndex.value + 1) % props.images.length
}

function prev() {
  if (!props.images.length) return
  currentIndex.value = (currentIndex.value - 1 + props.images.length) % props.images.length
}

function onMouseEnter() {
  isPaused.value = true
  clearInterval(timer)
}

function onMouseLeave() {
  isPaused.value = false
  startTimer()
}

function startTimer() {
  clearInterval(timer)
  if (props.images.length <= 1) return
  timer = setInterval(next, props.interval)
}

onMounted(() => {
  startTimer()
})

onUnmounted(() => {
  clearInterval(timer)
})
</script>

<template>
  <div
    class="relative overflow-hidden transition-all duration-500 hover:shadow-2xl hover:shadow-indigo-200/40"
    @mouseenter="onMouseEnter"
    @mouseleave="onMouseLeave"
  >
    <template v-for="(src, idx) in images" :key="idx">
      <img
        :src="src"
        alt=""
        class="absolute inset-0 h-full w-full object-cover pointer-events-none"
        :class="idx === currentIndex ? 'opacity-100 z-[1]' : 'opacity-0 z-0'"
        aria-hidden="true"
      />
    </template>

    <div class="absolute inset-0 bg-gradient-to-br from-orange-600/80 via-orange-700/80 to-red-700/80 z-[2]" />

    <div class="relative z-[3]">
      <slot />
    </div>

    <div class="absolute bottom-6 left-1/2 z-[4] flex -translate-x-1/2 gap-2">
      <button
        v-for="(_, idx) in images"
        :key="idx"
        type="button"
        class="h-2 rounded-full transition-all"
        :class="idx === currentIndex ? 'w-6 bg-white' : 'w-2 bg-white/50 hover:bg-white/75'"
        @click="currentIndex = idx"
        :aria-label="`Go to slide ${idx + 1}`"
      />
    </div>

    <button
      type="button"
      class="absolute left-4 top-1/2 z-[4] -translate-y-1/2 rounded-full bg-black/20 p-2.5 text-white backdrop-blur-sm transition-all duration-200 hover:bg-black/40 hover:scale-110"
      @click="prev"
      aria-label="Previous slide"
    >
      <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
      </svg>
    </button>
    <button
      type="button"
      class="absolute right-4 top-1/2 z-[4] -translate-y-1/2 rounded-full bg-black/20 p-2.5 text-white backdrop-blur-sm transition-all duration-200 hover:bg-black/40 hover:scale-110"
      @click="next"
      aria-label="Next slide"
    >
      <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
      </svg>
    </button>
  </div>
</template>

<style scoped>
img {
  transition: opacity 1s ease-in-out;
}
</style>
