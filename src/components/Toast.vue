<template>
  <Teleport to="body">
    <div class="fixed inset-0 pointer-events-none z-50 flex flex-col items-end justify-end gap-3 p-4 sm:p-6">
      <TransitionGroup
        enter-active-class="transition-all duration-300 ease-out"
        enter-from-class="opacity-0 translate-x-8 scale-95"
        enter-to-class="opacity-100 translate-x-0 scale-100"
        leave-active-class="transition-all duration-200 ease-in"
        leave-from-class="opacity-100 translate-x-0 scale-100"
        leave-to-class="opacity-0 translate-x-8 scale-95"
      >
        <div
          v-for="toast in uiStore.toasts"
          :key="toast.id"
          class="pointer-events-auto w-full max-w-sm rounded-xl border shadow-xl backdrop-blur-sm"
          :class="badgeClass(toast.kind)"
        >
          <div class="flex items-start gap-3 p-4">
            <span v-if="toast.kind === 'success'" class="flex-shrink-0 w-5 h-5 rounded-full bg-green-500 text-white flex items-center justify-center">
              <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" /></svg>
            </span>
            <span v-else-if="toast.kind === 'error'" class="flex-shrink-0 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center">
              <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M6 18L18 6M6 6l12 12" /></svg>
            </span>
            <span v-else class="flex-shrink-0 w-5 h-5 rounded-full bg-indigo-500 text-white flex items-center justify-center">
              <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </span>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-semibold">{{ toast.title }}</p>
              <p v-if="toast.message" class="text-sm mt-1 opacity-85 leading-relaxed">{{ toast.message }}</p>
            </div>
          </div>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<script setup>
import { useUiStore } from '../stores/ui'

const uiStore = useUiStore()

function badgeClass(kind) {
  if (kind === 'success') return 'border-green-200 bg-green-50/95 text-green-800'
  if (kind === 'error') return 'border-red-200 bg-red-50/95 text-red-800'
  return 'border-slate-200 bg-white/95 text-slate-800'
}
</script>
