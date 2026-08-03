import axios from 'axios'
import { useAuthStore } from '../stores/auth'
import { useUiStore } from '../stores/ui'
import { getActivePinia } from 'pinia'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
})

function getUiStore() {
  try {
    const pinia = getActivePinia?.()
    if (!pinia) return null
    return useUiStore()
  } catch {
    return null
  }
}

function logToConsole(method, url, status, data) {
  if (import.meta.env.DEV) {
    const prefix = status >= 400 ? '❌' : '✓'
    console.debug(`[API] ${prefix} ${method.toUpperCase()} ${url} ${status}`, data || '')
  }
}

// --- Loading bar helpers ---
function showLoadingBar() {
  window.__loadingBar?.show()
}

function hideLoadingBar() {
  window.__loadingBar?.hide()
}

api.interceptors.request.use(
  (config) => {
    if (import.meta.env.DEV) {
      console.debug(`[API] ➡ ${(config.method || 'get').toUpperCase()} ${config.url}`, config.params || config.data || '')
    }
    // Don't show loading bar for health-check retries
    if (!config.__RETRY_CHECK) {
      showLoadingBar()
    }
    return config
  },
  (error) => {
    hideLoadingBar()
    return Promise.reject(error)
  }
)

api.interceptors.response.use(
  (response) => {
    hideLoadingBar()
    logToConsole(
      response.config.method || 'get',
      response.config.url || '',
      response.status,
      response.data
    )
    return response
  },
  (error) => {
    hideLoadingBar()
    const config = error.config || {}

    // Health-check retries suppress interceptor toasts — the caller handles feedback.
    // A user-initiated logout must never be treated as an expired-session event
    // (no "Session expired" toast, no recursive logout) — see authStore.logout().
    if (config.__RETRY_CHECK || config.__LOGOUT) {
      return Promise.reject(error)
    }

    const status = error.response?.status
    const isNetworkError = !error.response && error.code !== 'ERR_CANCELED'
    const message = error.response?.data?.message || error.message || 'Something went wrong.'
    const method = (config.method || 'get').toUpperCase()
    const url = config.url || '?'

    logToConsole(method, url, status || 0, { error: message })

    const uiStore = getUiStore()

    if (isNetworkError) {
      uiStore?.error('Connection error', 'Could not reach the server. Please check your connection.')
    } else if (status === 429) {
      uiStore?.error('Too many requests', 'Please wait a moment before trying again.')
    } else if (status === 401 && useAuthStore().isAuthenticated) {
      const authStore = useAuthStore()
      authStore.logout()
      uiStore?.error('Session expired', 'Please sign in again.')
    }
    // Other HTTP errors (403, 404, 422, 500+) are handled contextually
    // by views and stores with more specific messages.
    // The interceptor only catches critical/unhandled cases above.

    return Promise.reject(error)
  }
)

export default api
