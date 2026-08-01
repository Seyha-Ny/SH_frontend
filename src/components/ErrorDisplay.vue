<template>
  <div class="flex flex-col items-center justify-center text-center py-16 px-6">
    <div class="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center mb-5">
      <svg class="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
      </svg>
    </div>
    <h3 class="text-lg font-semibold text-slate-900 mb-1">{{ title }}</h3>
    <p v-if="message" class="text-sm text-slate-500 max-w-sm mb-6">{{ message }}</p>
    <p v-else class="text-sm text-slate-500 max-w-sm mb-6">An unexpected error occurred. Please try again.</p>
    <div class="flex gap-3">
      <button v-if="retryable" type="button" class="btn-primary px-6 py-2.5" @click="$emit('retry')">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
        </svg>
        Try Again
      </button>
      <button v-if="showBack" type="button" class="btn-secondary px-6 py-2.5" @click="$emit('back')">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18"/>
        </svg>
        Go Back
      </button>
    </div>
    <div v-if="showDetails && details" class="mt-6 w-full max-w-lg">
      <details class="text-left">
        <summary class="text-xs text-slate-400 cursor-pointer hover:text-slate-600 font-medium">Error details</summary>
        <pre class="mt-2 p-3 bg-slate-50 rounded-lg text-xs text-slate-600 overflow-auto max-h-40 font-mono">{{ details }}</pre>
      </details>
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: { type: String, default: 'Something went wrong' },
  message: { type: String, default: '' },
  retryable: { type: Boolean, default: true },
  showBack: { type: Boolean, default: false },
  showDetails: { type: Boolean, default: false },
  details: { type: String, default: '' },
})

defineEmits(['retry', 'back'])

defineOptions({ name: 'ErrorDisplay' })
</script>
