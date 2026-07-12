import { ref, onMounted, onUnmounted } from 'vue'
import { useUiStore } from '../stores/ui'
import { useI18n } from 'vue-i18n'
import api from '../services/api'

/**
 * Reactive online/offline status tracker.
 *
 * Provides:
 * - `isOnline` — reactive boolean reflecting navigator.onLine
 * - `checkConnection()` — makes a lightweight HEAD request to the API to
 *    verify real connectivity. Updates `isOnline` and shows a toast.
 *
 * Automatically shows toasts on browser online/offline events.
 */
export function useOnlineStatus(showToasts = true) {
  const isOnline = ref(navigator.onLine)
  const checking = ref(false)
  let uiStore = null
  const { t } = useI18n()

  function notifyOffline() {
    if (!showToasts) return
    try {
      if (!uiStore) uiStore = useUiStore()
      uiStore.error(t('offline.toastTitle'), t('offline.toastMessage'))
    } catch {
      // Pinia or i18n not ready yet
    }
  }

  function notifyOnline() {
    if (!showToasts) return
    try {
      if (!uiStore) uiStore = useUiStore()
      uiStore.success(t('offline.backTitle'), t('offline.backMessage'))
    } catch {
      // Pinia or i18n not ready yet
    }
  }

  function handleOnline() {
    isOnline.value = true
    notifyOnline()
  }

  function handleOffline() {
    isOnline.value = false
    notifyOffline()
  }

  /**
   * Lightweight connectivity check.
   * Makes a GET request to the API health endpoint (with a short timeout).
   * On success: marks online, shows restored toast.
   * On failure: keeps offline state, shows a "still offline" message.
   */
  async function checkConnection() {
    if (checking.value) return
    checking.value = true
    try {
      // Lightweight public endpoint with a 5-second timeout
      await api.get('/categories', {
        timeout: 5000,
        __RETRY_CHECK: true,
      })
      // If we get here, we're online
      isOnline.value = true
      if (showToasts) {
        try {
          if (!uiStore) uiStore = useUiStore()
          uiStore.success(t('offline.backTitle'), t('offline.backMessage'))
        } catch {
          // ignore
        }
      }
    } catch {
      // Still offline — no additional toast (the banner stays up)
    } finally {
      checking.value = false
    }
  }

  onMounted(() => {
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    // If the user is already offline on mount, show the toast
    if (!navigator.onLine) {
      notifyOffline()
    }
  })

  onUnmounted(() => {
    window.removeEventListener('online', handleOnline)
    window.removeEventListener('offline', handleOffline)
  })

  return { isOnline, checking, checkConnection }
}
