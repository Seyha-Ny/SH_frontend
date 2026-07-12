import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../services/api'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('token') || '')
  const user = ref(JSON.parse(localStorage.getItem('user') || 'null'))

  const isAuthenticated = computed(() => !!token.value)

  function setAuth(data) {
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

  function logout() {
    if (token.value) {
      api.post('/logout').catch((err) => {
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

  return { token, user, isAuthenticated, setAuth, fetchUser, logout }
})
