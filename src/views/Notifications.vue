<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '../services/api'
import { useNotificationStore } from '../stores/notifications'
import { useAuthStore } from '../stores/auth'
import { useUiStore } from '../stores/ui'

const router = useRouter()
const notificationStore = useNotificationStore()
const authStore = useAuthStore()
const uiStore = useUiStore()

onMounted(() => {
  if (!authStore.isAuthenticated) {
    router.replace('/auth')
    return
  }
  notificationStore.loadNotifications()
})

async function handleMarkRead(notification) {
  try {
    await notificationStore.markAsRead(notification.id)
    uiStore.success('Notification', 'Marked as read.')
  } catch {
    // Error toast already shown by the store
  }
}

async function handleMarkAll() {
  try {
    await notificationStore.markAllRead()
    uiStore.success('Notifications', 'All marked as read.')
  } catch {
    // Error toast already shown by the store
  }
}
</script>

<template>
  <div class="page-container">
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-3xl font-bold text-slate-900">Notifications</h1>
      <button v-if="notificationStore.unreadCount" type="button" class="btn-secondary" @click="handleMarkAll" aria-label="Mark all notifications as read">
        Mark all read
      </button>
    </div>

    <div v-if="notificationStore.loading" class="space-y-4">
      <div v-for="n in 3" :key="n" class="card-surface p-5"><div class="skeleton h-16 w-full"></div></div>
    </div>

    <div v-else-if="notificationStore.items.length" class="space-y-4">
      <div
        v-for="item in notificationStore.items"
        :key="item.id"
        class="card-surface p-5"
        :class="item.read_at ? 'opacity-70' : 'border-indigo-100 bg-indigo-50/40'"
      >
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p class="font-semibold text-slate-900">{{ item.title }}</p>
            <p class="text-sm text-slate-600 mt-1">{{ item.message }}</p>
            <p class="text-xs text-slate-500 mt-2">{{ new Date(item.created_at).toLocaleString() }}</p>
          </div>
          <button
            v-if="!item.read_at"
            type="button"
            class="btn-secondary"
            style="width: auto"
            @click="handleMarkRead(item)"
            :aria-label="`Mark notification ${item.id} as read`"
          >
            Mark read
          </button>
        </div>
      </div>
    </div>

    <div v-else class="empty-state">
      <p class="text-lg font-medium">No notifications yet</p>
      <p class="text-sm text-slate-500">When you have activity, it will show up here.</p>
    </div>
  </div>
</template>
