import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../services/api'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('token') || '')
  const user = ref(JSON.parse(localStorage.getItem('user') || 'null'))

  // A token must be a real string — leftover 'null'/'undefined' values from
  // older builds (or corrupted storage) must never fake an active session.
  const isAuthenticated = computed(
    () => !!token.value && token.value !== 'null' && token.value !== 'undefined'
  )

  // Role check for the unified login: admins (and super admins) are routed to
  // the admin panel after signing in through the same storefront form.
  const isAdmin = computed(
    () => !!user.value?.is_admin && ['admin', 'super_admin'].includes(user.value?.role)
  )

  // How long a successful /me validation stays fresh before the router guard
  // re-validates. Short enough to catch server-side revocations, long enough
  // to avoid a /me round-trip on every navigation between protected pages.
  const SESSION_VALIDATION_TTL_MS = 60_000
  let lastValidatedAt = 0

  function setAuth(data) {
    // A fresh login issues a new token — re-validate it before trusting it.
    lastValidatedAt = 0
    token.value = data.token
    user.value = data.user
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))
    api.defaults.headers.common['Authorization'] = `Bearer ${data.token}`
  }

  async function fetchUser() {
    try {
      const res = await api.get('/me')
      user.value = res.data
      localStorage.setItem('user', JSON.stringify(res.data))
      api.defaults.headers.common['Authorization'] = `Bearer ${token.value}`
      return res.data
    } catch (e) {
      const status = e?.response?.status
      if (status !== 401 && status !== 403 && token.value) {
        console.warn('fetchUser failed; keeping existing session for resilience.', status)
        return user.value
      }
      logout()
      return null
    }
  }

  // Validates the current session against the backend, but skips the /me
  // round-trip when a recent check (within SESSION_VALIDATION_TTL_MS) already
  // proved the token valid. Returns the current user, or null when the session
  // was cleared as stale. Never throws.
  async function validateSession() {
    if (lastValidatedAt && Date.now() - lastValidatedAt < SESSION_VALIDATION_TTL_MS) {
      return user.value
    }
    const result = await fetchUser()
    // Only record the check when the session wasn't cleared — a stale token
    // is removed by fetchUser (logout resets the timestamp anyway). On
    // network errors the session survives and the timestamp is still recorded,
    // which doubles as a short backoff so navigations don't retry a dead
    // connection (and toast) on every protected page visit.
    if (isAuthenticated.value) {
      lastValidatedAt = Date.now()
    }
    return result
  }

  function logout() {
    lastValidatedAt = 0
    if (token.value) {
      // __LOGOUT tells the API interceptor this is a user-initiated logout:
      // even if the backend responds 401/500 (expired session, revoked token),
      // it must never show a "Session expired" toast or recurse into logout.
      api.post('/logout', null, { __LOGOUT: true }).catch((err) => {
        console.warn('Logout API call failed:', err)
      })
    }
    token.value = ''
    user.value = null
    delete api.defaults.headers.common['Authorization']
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  if (token.value) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token.value}`
  }

  return { token, user, isAuthenticated, isAdmin, setAuth, fetchUser, validateSession, logout }
})
