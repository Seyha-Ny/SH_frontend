<script setup>
import { ref, onMounted, computed } from 'vue'
import api from '../services/api'
import { useAuthStore } from '../stores/auth'
import { useUiStore } from '../stores/ui'
import { useI18n } from 'vue-i18n'
import { getImageUrl, getCdnImageUrl } from '../utils/helpers'

const authStore = useAuthStore()
const uiStore = useUiStore()
const { t } = useI18n()
const loading = ref(true)
const error = ref('')
const success = ref('')
const form = ref({ name: '', email: '', telegram_chat_id: '' })
const passwordForm = ref({ current_password: '', password: '', password_confirmation: '' })
const showCurrentPassword = ref(false)
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)
const submitting = ref(false)
const avatarFile = ref(null)
const avatarPreview = ref('')
const avatarSubmitting = ref(false)

const avatarUrl = computed(() => {
  const raw = authStore.user?.avatar || ''
  if (!raw) return ''
  if (raw.startsWith('http')) return raw
  return getCdnImageUrl(raw)
})

async function loadProfile() {
  loading.value = true
  error.value = ''
  try {
    const res = await api.get('/profile')
    const data = res.data
    form.value.name = data.name || ''
    form.value.email = data.email || ''
    form.value.telegram_chat_id = data.telegram_chat_id || ''
    authStore.user = { ...authStore.user, ...data }
    localStorage.setItem('user', JSON.stringify(authStore.user))
    avatarPreview.value = avatarUrl.value
  } catch (e) {
    error.value = e.response?.data?.message || 'Failed to load profile.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadProfile()
})

async function updateProfile() {
  submitting.value = true
  error.value = ''
  try {
    const res = await api.put('/profile', form.value)
    authStore.user = res.data
    localStorage.setItem('user', JSON.stringify(res.data))
    success.value = t('profile.profileUpdated')
    uiStore.success('Profile', 'Profile updated successfully.')
    setTimeout(() => (success.value = ''), 3000)
  } catch (e) {
    error.value = e.response?.data?.message || 'Failed to update profile.'
  } finally {
    submitting.value = false
  }
}

async function changePassword() {
  if (passwordForm.value.password !== passwordForm.value.password_confirmation) {
    error.value = 'New passwords do not match.'
    return
  }
  submitting.value = true
  error.value = ''
  try {
    await api.put('/change-password', passwordForm.value)
    passwordForm.value = { current_password: '', password: '', password_confirmation: '' }
    success.value = t('profile.passwordChanged')
    uiStore.success('Password', 'Password changed successfully.')
    setTimeout(() => (success.value = ''), 3000)
  } catch (e) {
    error.value = e.response?.data?.message || 'Failed to change password.'
  } finally {
    submitting.value = false
  }
}

function onAvatarChange(e) {
  const file = e.target.files?.[0]
  if (!file) return
  avatarFile.value = file
  avatarPreview.value = URL.createObjectURL(file)
}

async function uploadAvatar() {
  if (!avatarFile.value) return
  avatarSubmitting.value = true
  error.value = ''
  try {
    const base64 = await new Promise((resolve) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.readAsDataURL(avatarFile.value)
    })
    const payload = { avatar: base64 }
    const res = await api.post('/profile/avatar', payload)
    const avatar = res.data.avatar
    authStore.user = { ...authStore.user, avatar }
    localStorage.setItem('user', JSON.stringify(authStore.user))
    avatarPreview.value = avatarUrl.value
    avatarFile.value = null
    success.value = t('profile.photoUpdated')
    uiStore.success('Profile', 'Photo updated successfully.')
    setTimeout(() => (success.value = ''), 3000)
  } catch (e) {
    error.value = e.response?.data?.message || 'Failed to upload avatar.'
  } finally {
    avatarSubmitting.value = false
  }
}

async function removeAvatar() {
  avatarSubmitting.value = true
  error.value = ''
  try {
    await api.delete('/profile/avatar')
    authStore.user = { ...authStore.user, avatar: null }
    localStorage.setItem('user', JSON.stringify(authStore.user))
    avatarPreview.value = ''
    success.value = t('profile.photoRemoved')
    uiStore.success('Profile', 'Photo removed successfully.')
    setTimeout(() => (success.value = ''), 3000)
  } catch (e) {
    error.value = e.response?.data?.message || 'Failed to remove avatar.'
  } finally {
    avatarSubmitting.value = false
  }
}
</script>

<template>
  <div class="page-container">
    <h1 class="text-3xl font-bold text-slate-900 mb-6">{{ $t('profile.title') }}</h1>
    <div v-if="loading" class="card-surface p-6">
      <div class="space-y-3">
        <div class="skeleton h-4 w-1/3"></div>
        <div class="skeleton h-4 w-2/3"></div>
        <div class="skeleton h-4 w-1/2"></div>
      </div>
    </div>
    <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div class="lg:col-span-1">
        <div class="card-surface p-6 flex flex-col items-center text-center shadow-sm card-hover hover:border-indigo-100">
          <div class="relative mb-4 group">
            <div v-if="avatarPreview" class="w-28 h-28 rounded-full overflow-hidden bg-slate-100 border-2 border-indigo-100 shadow-sm transition-transform duration-300 group-hover:scale-105">
              <img :src="avatarPreview" alt="Avatar" class="w-full h-full object-cover" />
            </div>
            <div v-else class="w-28 h-28 rounded-full bg-gradient-to-br from-indigo-100 to-violet-100 text-indigo-600 flex items-center justify-center text-3xl font-bold ring-2 ring-indigo-100 transition-transform duration-300 group-hover:scale-105">
              {{ (authStore.user?.name || 'U')[0].toUpperCase() }}
            </div>
          </div>
          <p class="font-semibold text-slate-900 text-lg">{{ authStore.user?.name }}</p>
          <p class="text-sm text-slate-500">{{ authStore.user?.email }}</p>
          <div class="mt-4 w-full space-y-2">
            <label class="btn-secondary w-full cursor-pointer justify-center">
              <input type="file" class="hidden" accept="image/*" @change="onAvatarChange" />
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
              {{ avatarPreview ? 'Change Photo' : 'Upload Photo' }}
            </label>
            <button v-if="avatarPreview" type="button" class="btn-secondary w-full justify-center" :disabled="avatarSubmitting" @click="removeAvatar">Remove</button>
            <button v-if="avatarPreview && avatarFile" type="button" class="btn-primary w-full justify-center" :disabled="avatarSubmitting" @click="uploadAvatar">Save Photo</button>
          </div>
        </div>
      </div>
      <div class="lg:col-span-2 space-y-6">
        <div v-if="error" class="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm font-medium">{{ error }}</div>
        <div v-if="success" class="p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm font-medium">{{ success }}</div>

        <div class="card-surface p-6 shadow-sm card-hover hover:border-indigo-100">
          <h2 class="text-xl font-bold text-slate-900 mb-5">Update Profile</h2>
          <form class="space-y-4" @submit.prevent="updateProfile">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1.5">Name</label>
              <input v-model="form.name" type="text" class="input-field" />
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
              <input v-model="form.email" type="email" class="input-field" />
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1.5">Telegram Chat ID</label>
              <input v-model="form.telegram_chat_id" type="text" class="input-field" placeholder="123456789" />
              <p class="text-xs text-slate-400 mt-1.5">Optional. Receive order notifications via Telegram.</p>
            </div>
            <button type="submit" :disabled="submitting" class="btn-primary">Save Changes</button>
          </form>
        </div>

        <div class="card-surface p-6 shadow-sm card-hover hover:border-indigo-100">
          <h2 class="text-xl font-bold text-slate-900 mb-5">Change Password</h2>
          <form class="space-y-4" @submit.prevent="changePassword">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1.5">Current Password</label>
              <div class="relative">
                <input :type="showCurrentPassword ? 'text' : 'password'" v-model="passwordForm.current_password" class="input-field pr-11" placeholder="Enter current password" autocomplete="current-password" />
                <button type="button" @click="showCurrentPassword = !showCurrentPassword" class="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all" :aria-label="showCurrentPassword ? 'Hide current password' : 'Show current password'">
                  <svg v-if="showCurrentPassword" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l-3.293-3.293m7.536 7.536l3.293 3.293M3 3l18 18"/></svg>
                  <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.543 7-1.275 4.057-5.065 7-9.543 7-4.477 0-8.268-2.943-9.543-7z"/></svg>
                </button>
              </div>
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1.5">New Password</label>
              <div class="relative">
                <input :type="showNewPassword ? 'text' : 'password'" v-model="passwordForm.password" class="input-field pr-11" placeholder="Min 6 characters" autocomplete="new-password" />
                <button type="button" @click="showNewPassword = !showNewPassword" class="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all" :aria-label="showNewPassword ? 'Hide new password' : 'Show new password'">
                  <svg v-if="showNewPassword" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l-3.293-3.293m7.536 7.536l3.293 3.293M3 3l18 18"/></svg>
                  <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.543 7-1.275 4.057-5.065 7-9.543 7-4.477 0-8.268-2.943-9.543-7z"/></svg>
                </button>
              </div>
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1.5">Confirm New Password</label>
              <div class="relative">
                <input :type="showConfirmPassword ? 'text' : 'password'" v-model="passwordForm.password_confirmation" class="input-field pr-11" placeholder="Confirm your password" autocomplete="new-password" />
                <button type="button" @click="showConfirmPassword = !showConfirmPassword" class="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all" :aria-label="showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'">
                  <svg v-if="showConfirmPassword" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l-3.293-3.293m7.536 7.536l3.293 3.293M3 3l18 18"/></svg>
                  <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.543 7-1.275 4.057-5.065 7-9.543 7-4.477 0-8.268-2.943-9.543-7z"/></svg>
                </button>
              </div>
            </div>
            <button type="submit" :disabled="submitting" class="btn-primary">Update Password</button>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>
