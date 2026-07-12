import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '../services/api'
import { useUiStore } from './ui'

export const useNotificationStore = defineStore('notifications', () => {
  const unreadCount = ref(0)
  const items = ref([])
  const loading = ref(false)

  function getUi() {
    try {
      return useUiStore()
    } catch {
      return null
    }
  }

  async function loadUnreadCount() {
    try {
      const res = await api.get('/notifications/unread-count')
      unreadCount.value = res.data.count
    } catch {
      unreadCount.value = 0
    }
  }

  async function loadNotifications() {
    loading.value = true
    try {
      const res = await api.get('/notifications')
      items.value = res.data
      unreadCount.value = items.value.filter((n) => !n.read_at).length
    } catch {
      items.value = []
      getUi()?.error('Notifications', 'Failed to load notifications.')
    } finally {
      loading.value = false
    }
  }

  async function markAsRead(notificationId) {
    try {
      await api.put(`/notifications/${notificationId}/read`)
      const notification = items.value.find((n) => n.id === notificationId)
      if (notification) notification.read_at = new Date().toISOString()
      unreadCount.value = Math.max(0, unreadCount.value - 1)
    } catch (e) {
      getUi()?.error('Notifications', e.response?.data?.message || 'Failed to mark notification as read.')
      throw e
    }
  }

  async function markAllRead() {
    try {
      await Promise.all(
        items.value
          .filter((n) => !n.read_at)
          .map((n) => api.put(`/notifications/${n.id}/read`).catch(() => {})),
      )
      items.value = items.value.map((n) => ({ ...n, read_at: n.read_at || new Date().toISOString() }))
      unreadCount.value = 0
    } catch (e) {
      getUi()?.error('Notifications', 'Failed to mark all as read.')
      throw e
    }
  }

  return { unreadCount, items, loading, loadUnreadCount, loadNotifications, markAsRead, markAllRead }
})
