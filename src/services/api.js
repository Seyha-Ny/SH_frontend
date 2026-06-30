import axios from 'axios'
import { useAuthStore } from '../stores/auth'
import { useUiStore } from '../stores/ui'
import { getActivePinia } from 'pinia'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
})

function showToast(title, message) {
  try {
    const pinia = getActivePinia?.()
    if (!pinia) return
    const uiStore = useUiStore()
    uiStore.error(title, message)
  } catch {
    // ignore toast errors outside of an active app
  }
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const message = error.response?.data?.message || error.message || 'Something went wrong.'

    if (status === 401) {
      const authStore = useAuthStore()
      authStore.logout()
      window.location.href = '/auth'
      showToast('Session expired', 'Please sign in again.')
    } else if (status === 403) {
      showToast('Access denied', 'You do not have permission to do that.')
    } else if (status === 404) {
      showToast('Not found', 'The requested resource was not found.')
    } else if (status === 422) {
      showToast('Validation error', message)
    } else if (status && status >= 500) {
      showToast('Server error', 'Our team has been notified. Please try again later.')
    }

    return Promise.reject(error)
  }
)

export default api
