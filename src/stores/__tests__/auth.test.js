import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

const { mockGet, mockPost, headers } = vi.hoisted(() => {
  const headers = { common: {} }
  return {
    mockGet: vi.fn(),
    // mockPost must return a thenable so .catch() chaining in logout() works
    mockPost: vi.fn().mockResolvedValue({}),
    headers,
  }
})

vi.mock('../../services/api', () => ({
  default: {
    get: mockGet,
    post: mockPost,
    put: vi.fn(),
    delete: vi.fn(),
    defaults: { headers },
  },
}))

import { useAuthStore } from '../auth'

describe('useAuthStore', () => {
  let store

  beforeEach(() => {
    localStorage.clear()
    Object.keys(headers.common).forEach((k) => delete headers.common[k])
    mockGet.mockReset()
    mockPost.mockReset()
    // Keep mockPost returning a resolved promise for .catch() chaining
    mockPost.mockResolvedValue({})
    setActivePinia(createPinia())
    store = useAuthStore()
  })

  describe('isAuthenticated', () => {
    it('returns false when no token', () => {
      expect(store.isAuthenticated).toBe(false)
    })

    it('returns true when token exists', () => {
      store.token = 'abc123'
      expect(store.isAuthenticated).toBe(true)
    })
  })

  describe('isAdmin', () => {
    it('returns false when not authenticated', () => {
      expect(store.isAdmin).toBe(false)
    })

    it('returns true for an admin role user with is_admin flag', () => {
      store.$patch({ user: { id: 1, name: 'Admin', is_admin: true, role: 'admin' } })
      expect(store.isAdmin).toBe(true)
    })

    it('returns true for a super_admin role user', () => {
      store.$patch({ user: { id: 2, name: 'Root', is_admin: true, role: 'super_admin' } })
      expect(store.isAdmin).toBe(true)
    })

    it('returns false for a customer', () => {
      store.$patch({ user: { id: 3, name: 'Jane', is_admin: false, role: 'customer' } })
      expect(store.isAdmin).toBe(false)
    })

    it('returns false when is_admin is true but role is not admin', () => {
      store.$patch({ user: { id: 4, name: 'Staff', is_admin: true, role: 'customer' } })
      expect(store.isAdmin).toBe(false)
    })

    it('returns false when role is admin but is_admin flag is missing', () => {
      store.$patch({ user: { id: 5, name: 'Imposter', is_admin: false, role: 'admin' } })
      expect(store.isAdmin).toBe(false)
    })
  })

  describe('setAuth', () => {
    const authData = { token: 'jwt-token-xyz', user: { id: 1, name: 'Alice', email: 'alice@test.com' } }

    it('sets token and user', () => {
      store.setAuth(authData)
      expect(store.token).toBe('jwt-token-xyz')
      expect(store.user).toEqual(authData.user)
    })

    it('stores token and user in localStorage', () => {
      store.setAuth(authData)
      expect(localStorage.getItem('token')).toBe('jwt-token-xyz')
      expect(JSON.parse(localStorage.getItem('user'))).toEqual(authData.user)
    })

    it('sets the Authorization header', () => {
      store.setAuth(authData)
      expect(headers.common['Authorization']).toBe('Bearer jwt-token-xyz')
    })
  })

  describe('fetchUser', () => {
    it('updates user on success', async () => {
      const userData = { id: 1, name: 'Alice', email: 'alice@test.com' }
      mockGet.mockResolvedValue({ data: userData })

      const result = await store.fetchUser()

      expect(mockGet).toHaveBeenCalledWith('/me')
      expect(store.user).toEqual(userData)
      expect(result).toEqual(userData)
    })

    it('calls logout on 401', async () => {
      const err = new Error('Unauthorized')
      err.response = { status: 401 }
      mockGet.mockRejectedValue(err)
      // Set via $patch to ensure internal state is consistent
      store.$patch({ token: 'old-token', user: { name: 'Bob' } })

      const result = await store.fetchUser()

      expect(store.token).toBe('')
      expect(store.user).toBeNull()
      expect(result).toBeNull()
    })

    it('calls logout on 403', async () => {
      const err = new Error('Forbidden')
      err.response = { status: 403 }
      mockGet.mockRejectedValue(err)
      store.$patch({ token: 'old-token' })

      await store.fetchUser()

      expect(store.token).toBe('')
    })

    it('keeps existing session on non-auth errors when token exists', async () => {
      const err = new Error('Server error')
      err.response = { status: 500 }
      mockGet.mockRejectedValue(err)
      store.$patch({ token: 'existing-token', user: { name: 'Charlie' } })

      const result = await store.fetchUser()

      expect(store.token).toBe('existing-token')
      expect(store.user).toEqual({ name: 'Charlie' })
      expect(result).toEqual({ name: 'Charlie' })
    })

    it('keeps existing session when response is undefined (network error) and token exists', async () => {
      mockGet.mockRejectedValue(new Error('Network error'))
      store.$patch({ token: 'existing-token', user: { name: 'Dave' } })

      const result = await store.fetchUser()

      expect(store.token).toBe('existing-token')
      expect(store.user).toEqual({ name: 'Dave' })
      expect(result).toEqual({ name: 'Dave' })
    })

    it('calls logout on non-auth errors if no token', async () => {
      const err = new Error('Server error')
      err.response = { status: 500 }
      mockGet.mockRejectedValue(err)

      const result = await store.fetchUser()

      expect(result).toBeNull()
    })
  })

  describe('validateSession', () => {
    afterEach(() => {
      vi.useRealTimers()
    })

    it('fetches the user on first validation', async () => {
      const userData = { id: 1, name: 'Alice' }
      mockGet.mockResolvedValue({ data: userData })
      store.$patch({ token: 'tok' })

      const result = await store.validateSession()

      expect(mockGet).toHaveBeenCalledWith('/me')
      expect(result).toEqual(userData)
    })

    it('skips the /me request when validated recently', async () => {
      vi.useFakeTimers()
      const userData = { id: 1, name: 'Alice' }
      mockGet.mockResolvedValue({ data: userData })
      store.$patch({ token: 'tok', user: userData })

      await store.validateSession() // first check → fetches
      mockGet.mockClear()
      vi.advanceTimersByTime(30_000) // well within the 60s TTL

      const result = await store.validateSession()

      expect(mockGet).not.toHaveBeenCalled()
      expect(result).toEqual(userData)
    })

    it('re-fetches after the TTL expires', async () => {
      vi.useFakeTimers()
      const userData = { id: 1, name: 'Alice' }
      mockGet.mockResolvedValue({ data: userData })
      store.$patch({ token: 'tok', user: userData })

      await store.validateSession()
      mockGet.mockClear()
      vi.advanceTimersByTime(120_000) // past the 60s TTL

      await store.validateSession()

      expect(mockGet).toHaveBeenCalledTimes(1)
    })

    it('re-validates after logout resets the timestamp', async () => {
      const userData = { id: 1, name: 'Alice' }
      mockGet.mockResolvedValue({ data: userData })
      store.$patch({ token: 'tok', user: userData })

      await store.validateSession()
      store.logout()
      store.$patch({ token: 'new-tok', user: userData })
      mockGet.mockClear()

      await store.validateSession()

      expect(mockGet).toHaveBeenCalledTimes(1)
    })

    it('keeps re-validating after a stale session is cleared (no cache entry)', async () => {
      const err = new Error('Unauthorized')
      err.response = { status: 401 }
      mockGet.mockRejectedValue(err)
      store.$patch({ token: 'stale-token' })

      await store.validateSession()
      await store.validateSession()

      expect(mockGet).toHaveBeenCalledTimes(2)
    })
  })

  describe('logout', () => {
    it('clears token, user, localStorage, and Authorization header', () => {
      store.$patch({ token: 'abc', user: { name: 'Test' } })
      headers.common['Authorization'] = 'Bearer abc'
      localStorage.setItem('token', 'abc')
      localStorage.setItem('user', JSON.stringify({ name: 'Test' }))

      store.logout()

      expect(store.token).toBe('')
      expect(store.user).toBeNull()
      expect(localStorage.getItem('token')).toBeNull()
      expect(localStorage.getItem('user')).toBeNull()
      expect(headers.common['Authorization']).toBeUndefined()
    })

    it('posts to /logout if token existed (flagged so the interceptor never errors)', () => {
      store.$patch({ token: 'abc' })

      store.logout()

      expect(mockPost).toHaveBeenCalledWith('/logout', null, { __LOGOUT: true })
    })

    it('does not post to /logout if no token', () => {
      store.logout()
      expect(mockPost).not.toHaveBeenCalled()
    })
  })
})
