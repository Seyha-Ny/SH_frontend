<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import api from '../services/api'
import { useAuthStore } from '../stores/auth'
import { useUiStore } from '../stores/ui'
import { getCdnImageUrl } from '../utils/helpers'
import { setPageHead } from '../utils/seo'
import BaseSkeleton from '../components/BaseSkeleton.vue'
import FormField from '../components/FormField.vue'

const { t, locale } = useI18n()
const authStore = useAuthStore()
const uiStore = useUiStore()
const loading = ref(true)
const error = ref('')
const success = ref('')
const form = ref({ name: '', email: '', telegram_chat_id: '' })
const passwordForm = ref({ current_password: '', password: '', password_confirmation: '' })
const submitting = ref(false)
const avatarFile = ref(null)
const avatarPreview = ref('')
const avatarSubmitting = ref(false)

// Touched fields
const profileTouched = ref({ name: false, email: false })
const passwordTouched = ref({ current_password: false, password: false, password_confirmation: false })

// Field-level validation
function getProfileErrors(field) {
  if (!profileTouched.value[field]) return []
  const val = (form.value[field] || '').trim()
  if (field === 'name') {
    if (!val) return ['Name is required']
    if (val.length < 2) return ['Name must be at least 2 characters']
  }
  if (field === 'email') {
    if (!val) return ['Email is required']
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return ['Enter a valid email address']
  }
  return []
}

function getPasswordErrors(field) {
  if (!passwordTouched.value[field]) return []
  if (field === 'current_password') {
    if (!passwordForm.value.current_password) return ['Current password is required']
  }
  if (field === 'password') {
    if (!passwordForm.value.password) return ['New password is required']
    if (passwordForm.value.password.length < 6) return ['Password must be at least 6 characters']
  }
  if (field === 'password_confirmation') {
    if (!passwordForm.value.password_confirmation) return ['Please confirm your password']
    if (passwordForm.value.password !== passwordForm.value.password_confirmation) return ['Passwords do not match']
  }
  return []
}

const nameErrors = computed(() => getProfileErrors('name'))
const emailErrors = computed(() => getProfileErrors('email'))
const currentPasswordErrors = computed(() => getPasswordErrors('current_password'))
const newPasswordErrors = computed(() => getPasswordErrors('password'))
const confirmPasswordErrors = computed(() => getPasswordErrors('password_confirmation'))

const avatarUrl = computed(() => {
  const raw = authStore.user?.avatar || ''
  if (!raw) return ''
  if (raw.startsWith('http')) return raw
  return getCdnImageUrl(raw)
})

// SEO
onMounted(() => {
  setPageHead({
    title: t('seo.profile'),
    description: t('seo.profileDesc'),
  })
})

watch(locale, () => {
  setPageHead({
    title: t('seo.profile'),
    description: t('seo.profileDesc'),
  })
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

function validateProfile() {
  profileTouched.value = { name: true, email: true }
  return !nameErrors.value.length && !emailErrors.value.length
}

function validatePassword() {
  passwordTouched.value = { current_password: true, password: true, password_confirmation: true }
  return !currentPasswordErrors.value.length && !newPasswordErrors.value.length && !confirmPasswordErrors.value.length
}

async function updateProfile() {
  if (!validateProfile()) {
    error.value = 'Please fix the highlighted fields.'
    return
  }
  submitting.value = true
  error.value = ''
  success.value = ''
  try {
    const res = await api.put('/profile', form.value)
    authStore.user = res.data
    localStorage.setItem('user', JSON.stringify(res.data))
    success.value = t('profile.profileUpdated')
    uiStore.success('Profile', 'Profile updated successfully.')
    setTimeout(() => (success.value = ''), 3000)
  } catch (e) {
    error.value = e.response?.data?.message || 'Failed to update profile.'
    profileTouched.value = { name: true, email: true }
  } finally {
    submitting.value = false
  }
}

async function changePassword() {
  if (!validatePassword()) {
    error.value = 'Please fix the highlighted fields.'
    return
  }
  submitting.value = true
  error.value = ''
  success.value = ''
  try {
    await api.put('/change-password', passwordForm.value)
    passwordForm.value = { current_password: '', password: '', password_confirmation: '' }
    passwordTouched.value = { current_password: false, password: false, password_confirmation: false }
    success.value = t('profile.passwordChanged')
    uiStore.success('Password', 'Password changed successfully.')
    setTimeout(() => (success.value = ''), 3000)
  } catch (e) {
    error.value = e.response?.data?.message || 'Failed to change password.'
    passwordTouched.value = { current_password: true, password: true, password_confirmation: true }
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

    <!-- Loading skeleton -->
    <div v-if="loading">
      <BaseSkeleton variant="profile" />
    </div>

    <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <!-- Avatar Card -->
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
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
              </svg>
              {{ avatarPreview ? $t('profile.changePhoto') : $t('profile.uploadPhoto') }}
            </label>
            <button v-if="avatarPreview" type="button" class="btn-secondary w-full justify-center" :disabled="avatarSubmitting" @click="removeAvatar">{{ $t('profile.removePhoto') }}</button>
            <button v-if="avatarPreview && avatarFile" type="button" class="btn-primary w-full justify-center" :disabled="avatarSubmitting" @click="uploadAvatar">{{ $t('profile.savePhoto') }}</button>
          </div>
        </div>
      </div>

      <!-- Forms -->
      <div class="lg:col-span-2 space-y-6">
        <!-- Global messages -->
        <transition
          enter-active-class="transition-all duration-300 ease-out"
          enter-from-class="opacity-0 -translate-y-2"
          enter-to-class="opacity-100 translate-y-0"
          leave-active-class="transition-all duration-200 ease-in"
          leave-from-class="opacity-100 translate-y-0"
          leave-to-class="opacity-0 -translate-y-2"
        >
          <div v-if="error" class="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-medium flex items-center gap-2">
            <svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            {{ error }}
          </div>
        </transition>
        <transition
          enter-active-class="transition-all duration-300 ease-out"
          enter-from-class="opacity-0 -translate-y-2"
          enter-to-class="opacity-100 translate-y-0"
          leave-active-class="transition-all duration-200 ease-in"
          leave-from-class="opacity-100 translate-y-0"
          leave-to-class="opacity-0 -translate-y-2"
        >
          <div v-if="success" class="p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-sm font-medium flex items-center gap-2">
            <svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            {{ success }}
          </div>
        </transition>

        <!-- Profile Form -->
        <div class="card-surface p-6 shadow-sm card-hover hover:border-indigo-100">
          <h2 class="text-xl font-bold text-slate-900 mb-5">{{ $t('profile.updateProfile') }}</h2>
          <form class="space-y-4" @submit.prevent="updateProfile">
            <FormField
              v-model="form.name"
              name="name"
              :label="$t('profile.name')"
              :errors="nameErrors"
              required
              placeholder="Your name"
              @blur="profileTouched.name = true"
            />
            <FormField
              v-model="form.email"
              name="email"
              :label="$t('profile.email')"
              :errors="emailErrors"
              required
              type="email"
              placeholder="you@example.com"
              @blur="profileTouched.email = true"
            />
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1.5">{{ $t('profile.telegramChatId') }}</label>
              <input v-model="form.telegram_chat_id" type="text" class="input-field" :placeholder="$t('profile.telegramChatId')" />
              <p class="text-xs text-slate-400 mt-1.5">{{ $t('profile.telegramHint') }}</p>
            </div>
            <button type="submit" :disabled="submitting" class="btn-primary">
              <svg v-if="submitting" class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              {{ $t('profile.saveChanges') }}
            </button>
          </form>
        </div>

        <!-- Password Form -->
        <div class="card-surface p-6 shadow-sm card-hover hover:border-indigo-100">
          <h2 class="text-xl font-bold text-slate-900 mb-5">{{ $t('profile.changePassword') }}</h2>
          <form class="space-y-4" @submit.prevent="changePassword">
            <FormField
              v-model="passwordForm.current_password"
              name="current_password"
              :label="$t('profile.currentPassword')"
              :errors="currentPasswordErrors"
              required
              :placeholder="$t('profile.currentPasswordPlaceholder')"
              show-password-toggle
              autocomplete="current-password"
              @blur="passwordTouched.current_password = true"
            />
            <FormField
              v-model="passwordForm.password"
              name="password"
              :label="$t('profile.newPassword')"
              :errors="newPasswordErrors"
              required
              :placeholder="$t('profile.newPasswordPlaceholder')"
              show-password-toggle
              autocomplete="new-password"
              hint="Minimum 6 characters"
              @blur="passwordTouched.password = true"
            />
            <FormField
              v-model="passwordForm.password_confirmation"
              name="password_confirmation"
              :label="$t('profile.confirmNewPassword')"
              :errors="confirmPasswordErrors"
              required
              :placeholder="$t('profile.confirmPasswordPlaceholder')"
              show-password-toggle
              autocomplete="new-password"
              @blur="passwordTouched.password_confirmation = true"
            />
            <button type="submit" :disabled="submitting" class="btn-primary">
              <svg v-if="submitting" class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              {{ $t('profile.updatePassword') }}
            </button>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>
