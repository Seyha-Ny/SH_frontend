<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import api from '../services/api'
import { useNotificationStore } from '../stores/notifications'
import { useAuthStore } from '../stores/auth'
import { useUiStore } from '../stores/ui'
import { setPageHead } from '../utils/seo'
import BaseSkeleton from '../components/BaseSkeleton.vue'

const { t, locale } = useI18n()
const router = useRouter()
const notificationStore = useNotificationStore()
const authStore = useAuthStore()
const uiStore = useUiStore()

// SEO
onMounted(() => {
  setPageHead({
    title: t('seo.notifications'),
    description: t('seo.notificationsDesc'),
  })
})

watch(locale, () => {
  setPageHead({
    title: t('seo.notifications'),
    description: t('seo.notificationsDesc'),
  })
})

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
      <div>
        <h1 class="text-3xl font-bold text-slate-900 tracking-tight">Notifications</h1>
        <p v-if="notificationStore.items.length && !notificationStore.loading" class="text-sm text-slate-500 mt-1">
          {{ notificationStore.unreadCount }} unread
        </p>
      </div>
      <button v-if="notificationStore.unreadCount" type="button" class="btn-secondary" @click="handleMarkAll" aria-label="Mark all notifications as read">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
        </svg>
        Mark all read
      </button>
    </div>

    <!-- Loading skeleton -->
    <div v-if="notificationStore.loading" class="space-y-4">
      <BaseSkeleton v-for="n in 4" :key="n" variant="row" />
    </div>

    <!-- Notification list -->
    <div v-else-if="notificationStore.items.length" class="space-y-3">
      <div
        v-for="(item, idx) in notificationStore.items"
        :key="item.id"
        :class="[
          'card-surface p-5 animate-slide-up stagger-' + ((idx % 6) + 1),
          item.read_at ? 'opacity-70' : 'border-indigo-100 bg-indigo-50/40'
        ]"
      >
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="flex items-start gap-3 min-w-0">
            <div class="w-2 h-2 rounded-full mt-2 flex-shrink-0" :class="item.read_at ? 'bg-transparent' : 'bg-indigo-500'"></div>
            <div class="min-w-0">
              <p class="font-semibold text-slate-900">{{ item.title }}</p>
              <p class="text-sm text-slate-600 mt-1">{{ item.message }}</p>
              <p class="text-xs text-slate-400 mt-2">{{ new Date(item.created_at).toLocaleString() }}</p>
            </div>
          </div>
          <button
            v-if="!item.read_at"
            type="button"
            class="btn-secondary whitespace-nowrap"
            @click="handleMarkRead(item)"
            :aria-label="`Mark notification ${item.id} as read`"
          >
            Mark read
          </button>
        </div>
      </div>
    </div>

    <!-- Empty state -->
    <div v-else class="empty-state animate-fade-in-up">
      <div class="w-20 h-20 rounded-2xl bg-slate-50 flex items-center justify-center mb-5">
        <svg class="w-10 h-10 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
        </svg>
      </div>
      <p class="text-lg font-semibold text-slate-700">No notifications yet</p>
      <p class="text-sm text-slate-400 mt-1 max-w-xs">When you have activity—order updates, promotions, or alerts—they'll show up here.</p>
    </div>
  </div>
</template>
