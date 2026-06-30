import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUiStore = defineStore('ui', () => {
  const toasts = ref([])

  function pushToast(payload) {
    const id = Date.now() + Math.floor(Math.random() * 1000)
    const toast = {
      id,
      kind: payload.kind || 'info',
      duration: payload.duration ?? 3500,
      ...payload,
    }
    toasts.value.push(toast)
    if (toasts.value.length > 5) toasts.value.shift()
    setTimeout(() => dismissToast(id), toast.duration)
  }

  function dismissToast(id) {
    const index = toasts.value.findIndex((t) => t.id === id)
    if (index >= 0) toasts.value.splice(index, 1)
  }

  function success(title, message) {
    pushToast({ kind: 'success', title, message })
  }

  function error(title, message) {
    pushToast({ kind: 'error', title, message })
  }

  function info(title, message) {
    pushToast({ kind: 'info', title, message })
  }

  return { toasts, pushToast, dismissToast, success, error, info }
})
