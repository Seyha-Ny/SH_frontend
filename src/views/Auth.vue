<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import api from '../services/api'
import { useAuthStore } from '../stores/auth'
import { setPageHead } from '../utils/seo'
import FormField from '../components/FormField.vue'

const { t, locale } = useI18n()
const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const activeTab = ref(route.query.tab || 'login')
const showPassword = ref(false)
const showConfirmPassword = ref(false)
const submitting = ref(false)
const error = ref('')
const formErrors = ref({})
const googleLoading = ref(false)
const hasGoogleClient = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID)
const googleButtonEl = ref(null)

// Touched tracking for inline validation
const loginTouched = ref({ email: false, password: false })
const registerTouched = ref({ name: false, email: false, password: false, password_confirmation: false })

const loginForm = ref({ email: '', password: '' })
const registerForm = ref({ name: '', email: '', password: '', password_confirmation: '' })

// SEO
onMounted(() => {
  setPageHead({
    title: t(activeTab.value === 'login' ? 'seo.auth' : 'seo.auth'),
    description: t('seo.authDesc'),
  })
})

watch(locale, () => {
  setPageHead({
    title: t(activeTab.value === 'login' ? 'seo.auth' : 'seo.auth'),
    description: t('seo.authDesc'),
  })
})

// Inline validation rules
function getLoginErrors(field) {
  if (!loginTouched.value[field]) return []
  if (field === 'email') {
    if (!loginForm.value.email) return ['Email is required']
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginForm.value.email)) return ['Enter a valid email address']
  }
  if (field === 'password') {
    if (!loginForm.value.password) return ['Password is required']
    if (loginForm.value.password.length < 6) return ['Password must be at least 6 characters']
  }
  return []
}

function getRegisterErrors(field) {
  if (!registerTouched.value[field]) return []
  if (field === 'name') {
    if (!registerForm.value.name.trim()) return ['Name is required']
    if (registerForm.value.name.trim().length < 2) return ['Name must be at least 2 characters']
  }
  if (field === 'email') {
    if (!registerForm.value.email) return ['Email is required']
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(registerForm.value.email)) return ['Enter a valid email address']
  }
  if (field === 'password') {
    if (!registerForm.value.password) return ['Password is required']
    if (registerForm.value.password.length < 6) return ['Password must be at least 6 characters']
  }
  if (field === 'password_confirmation') {
    if (!registerForm.value.password_confirmation) return ['Please confirm your password']
    if (registerForm.value.password !== registerForm.value.password_confirmation) return ['Passwords do not match']
  }
  return []
}

const loginEmailErrors = computed(() => getLoginErrors('email'))
const loginPasswordErrors = computed(() => getLoginErrors('password'))
const regNameErrors = computed(() => getRegisterErrors('name'))
const regEmailErrors = computed(() => getRegisterErrors('email'))
const regPasswordErrors = computed(() => getRegisterErrors('password'))
const regConfirmErrors = computed(() => getRegisterErrors('password_confirmation'))

function switchTab(tab) {
  activeTab.value = tab
  error.value = ''
  formErrors.value = {}
  router.replace({ query: { ...route.query, tab } })
}

async function handleGoogleCredential(response) {
  googleLoading.value = true
  error.value = ''
  try {
    const res = await api.post('/auth/social/callback', {
      provider: 'google',
      token: response.credential,
    })
    authStore.setAuth(res.data)
    router.push(route.query.redirect || '/')
  } catch (e) {
    error.value = e.response?.data?.message || 'Google login failed. Please try again.'
  } finally {
    googleLoading.value = false
  }
}

let gsiReady = false

onMounted(() => {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
  if (!clientId) return

  const renderButton = () => {
    if (googleButtonEl.value && window.google?.accounts?.id) {
      window.google.accounts.id.renderButton(googleButtonEl.value, {
        theme: 'outline',
        width: 400,
        text: 'continue_with',
      })
    }
  }

  if (window.google?.accounts?.id) {
    renderButton()
    return
  }

  if (gsiReady) return

  const script = document.createElement('script')
  script.src = 'https://accounts.google.com/gsi/client'
  script.async = true
  script.defer = true
  script.onload = () => {
    if (!window.google?.accounts?.id) return
    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: handleGoogleCredential,
      auto_select: false,
      cancel_on_tap_outside: true,
    })
    gsiReady = true
    renderButton()
  }
  document.head.appendChild(script)
})

function validateLogin() {
  loginTouched.value = { email: true, password: true }
  return !loginEmailErrors.value.length && !loginPasswordErrors.value.length
}

function validateRegister() {
  registerTouched.value = { name: true, email: true, password: true, password_confirmation: true }
  return !regNameErrors.value.length && !regEmailErrors.value.length && !regPasswordErrors.value.length && !regConfirmErrors.value.length
}

async function handleLogin() {
  if (!validateLogin()) {
    error.value = 'Please fix the highlighted fields.'
    return
  }
  submitting.value = true
  error.value = ''
  try {
    const res = await api.post('/login', loginForm.value)
    authStore.setAuth(res.data)
    router.push(route.query.redirect || '/')
  } catch (e) {
    const msg = e.response?.data?.message || 'Login failed. Please try again.'
    // Set field-level errors from server
    const serverErrors = e.response?.data?.errors
    if (serverErrors) {
      formErrors.value = serverErrors
      loginTouched.value = { email: true, password: true }
    }
    error.value = msg
  } finally {
    submitting.value = false
  }
}

async function handleRegister() {
  if (!validateRegister()) {
    error.value = 'Please fix the highlighted fields.'
    return
  }
  submitting.value = true
  error.value = ''
  try {
    const res = await api.post('/register', registerForm.value)
    authStore.setAuth(res.data)
    router.push(route.query.redirect || '/')
  } catch (e) {
    const msg = e.response?.data?.message || 'Registration failed. Please try again.'
    const serverErrors = e.response?.data?.errors
    if (serverErrors) {
      formErrors.value = serverErrors
      registerTouched.value = { name: true, email: true, password: true, password_confirmation: true }
    }
    error.value = msg
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="page-container min-h-[calc(100vh-6rem)] flex items-center justify-center">
    <div class="w-full max-w-5xl grid lg:grid-cols-2 rounded-3xl overflow-hidden border border-slate-200/70 bg-white shadow-xl shadow-slate-200/60 animate-slide-up">
      <!-- Brand panel -->
      <div class="relative hidden lg:flex flex-col justify-between bg-gradient-to-br from-orange-600 via-orange-700 to-red-700 p-10 text-white overflow-hidden">
        <div class="absolute -top-16 -right-16 h-56 w-56 rounded-full bg-white/10 blur-2xl"></div>
        <div class="absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-white/10 blur-2xl"></div>
        <div class="relative">
          <span class="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider ring-1 ring-white/25 backdrop-blur-sm">
            SH_store
          </span>
          <h2 class="mt-8 text-3xl font-bold tracking-tight leading-tight">{{ $t('auth.brandTagline') }}</h2>
          <p class="mt-3 text-orange-100/90 text-sm max-w-xs">{{ $t('auth.brandDescription') }}</p>
        </div>
        <ul class="relative space-y-3 text-sm">
          <li v-for="(feature, i) in [$t('auth.feature1'), $t('auth.feature2'), $t('auth.feature3')]" :key="i" class="flex items-center gap-3">
            <span class="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25">
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" /></svg>
            </span>
            {{ feature }}
          </li>
        </ul>
      </div>

      <!-- Form side -->
      <div class="p-8 sm:p-10">
        <div class="mb-6">
          <h1 class="text-2xl font-bold text-slate-900 tracking-tight">
            {{ activeTab === 'login' ? $t('auth.welcomeBack') : $t('auth.createAccount') }}
          </h1>
          <p class="text-sm text-slate-500 mt-1">
            {{ activeTab === 'login' ? $t('auth.signInSubtitle') : $t('auth.registerSubtitle') }}
          </p>
        </div>

        <!-- Tab switcher -->
        <div class="flex mb-6 bg-slate-100 rounded-xl p-1">
          <button
            @click="switchTab('login')"
            class="flex-1 py-2.5 text-center font-semibold text-sm rounded-lg transition-all duration-200"
            :class="activeTab === 'login' ? 'bg-white text-orange-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'"
            :aria-pressed="activeTab === 'login'"
            role="tab"
          >{{ $t('auth.signIn') }}</button>
          <button
            @click="switchTab('register')"
            class="flex-1 py-2.5 text-center font-semibold text-sm rounded-lg transition-all duration-200"
            :class="activeTab === 'register' ? 'bg-white text-orange-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'"
            :aria-pressed="activeTab === 'register'"
            role="tab"
          >{{ $t('auth.createAccountBtn') }}</button>
        </div>

        <!-- Global error -->
        <transition
          enter-active-class="transition-all duration-300 ease-out"
          enter-from-class="opacity-0 -translate-y-2"
          enter-to-class="opacity-100 translate-y-0"
          leave-active-class="transition-all duration-200 ease-in"
          leave-from-class="opacity-100 translate-y-0"
          leave-to-class="opacity-0 -translate-y-2"
        >
          <div v-if="error" class="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-medium flex items-center gap-2">
            <svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            {{ error }}
          </div>
        </transition>

        <!-- Login Form -->
        <form v-if="activeTab === 'login'" @submit.prevent="handleLogin" class="space-y-4">
          <FormField
            v-model="loginForm.email"
            name="email"
            :label="$t('auth.email')"
            :errors="formErrors.email || loginEmailErrors"
            required
            :placeholder="$t('auth.emailPlaceholder')"
            type="email"
            autocomplete="email"
            @blur="loginTouched.email = true"
          />
          <FormField
            v-model="loginForm.password"
            name="password"
            :label="$t('auth.password')"
            :errors="formErrors.password || loginPasswordErrors"
            required
            :placeholder="$t('auth.passwordPlaceholder')"
            :type="showPassword ? 'text' : 'password'"
            autocomplete="current-password"
            @blur="loginTouched.password = true"
          >
            <template #default>
              <div class="relative">
                <input
                  v-model="loginForm.password"
                  :type="showPassword ? 'text' : 'password'"
                  class="input-field pr-11"
                  :class="loginPasswordErrors.length ? '!border-red-300 !bg-red-50/50' : loginTouched.password && loginForm.password ? '!border-emerald-300' : ''"
                  :placeholder="$t('auth.passwordPlaceholder')"
                  autocomplete="current-password"
                  @blur="loginTouched.password = true"
                />
                <button type="button" @click="showPassword = !showPassword" class="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all" :aria-label="showPassword ? 'Hide password' : 'Show password'">
                  <svg v-if="showPassword" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l-3.293-3.293m7.536 7.536l3.293 3.293M3 3l18 18"/>
                  </svg>
                  <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.543 7-1.275 4.057-5.065 7-9.543 7-4.477 0-8.268-2.943-9.543-7z"/>
                  </svg>
                </button>
              </div>
            </template>
          </FormField>

          <button type="submit" :disabled="submitting" class="btn-primary w-full justify-center py-3 text-base">
            <svg v-if="submitting" class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            {{ submitting ? $t('auth.signingIn') : $t('auth.signIn') }}
          </button>

          <div v-if="activeTab === 'login' && hasGoogleClient" class="mt-4">
            <div class="relative my-4">
              <div class="absolute inset-0 flex items-center"><div class="w-full border-t border-slate-200"></div></div>
              <div class="relative flex justify-center"><span class="bg-white px-3 text-xs text-slate-400">or continue with</span></div>
            </div>
            <div ref="googleButtonEl" class="flex justify-center"></div>
          </div>
        </form>

        <!-- Register Form -->
        <form v-else @submit.prevent="handleRegister" class="space-y-4">
          <FormField
            v-model="registerForm.name"
            name="name"
            :label="$t('auth.fullName')"
            :errors="formErrors.name || regNameErrors"
            required
            :placeholder="$t('auth.namePlaceholder')"
            autocomplete="name"
            @blur="registerTouched.name = true"
          />
          <FormField
            v-model="registerForm.email"
            name="email"
            :label="$t('auth.email')"
            :errors="formErrors.email || regEmailErrors"
            required
            :placeholder="$t('auth.emailPlaceholder')"
            type="email"
            autocomplete="email"
            @blur="registerTouched.email = true"
          />
          <FormField
            v-model="registerForm.password"
            name="password"
            :label="$t('auth.password')"
            :errors="formErrors.password || regPasswordErrors"
            required
            :placeholder="$t('auth.passwordPlaceholder')"
            :type="showPassword ? 'text' : 'password'"
            autocomplete="new-password"
            hint="Minimum 6 characters"
            @blur="registerTouched.password = true"
          >
            <template #default>
              <div class="relative">
                <input
                  v-model="registerForm.password"
                  :type="showPassword ? 'text' : 'password'"
                  class="input-field pr-11"
                  :class="regPasswordErrors.length ? '!border-red-300 !bg-red-50/50' : registerTouched.password && registerForm.password && !regPasswordErrors.length ? '!border-emerald-300' : ''"
                  :placeholder="$t('auth.passwordPlaceholder')"
                  autocomplete="new-password"
                  @blur="registerTouched.password = true"
                />
                <button type="button" @click="showPassword = !showPassword" class="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all" :aria-label="showPassword ? 'Hide password' : 'Show password'">
                  <svg v-if="showPassword" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l-3.293-3.293m7.536 7.536l3.293 3.293M3 3l18 18"/>
                  </svg>
                  <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.543 7-1.275 4.057-5.065 7-9.543 7-4.477 0-8.268-2.943-9.543-7z"/>
                  </svg>
                </button>
              </div>
            </template>
          </FormField>
          <FormField
            v-model="registerForm.password_confirmation"
            name="password_confirmation"
            :label="$t('auth.confirmPassword')"
            :errors="formErrors.password_confirmation || regConfirmErrors"
            required
            :placeholder="$t('auth.confirmPasswordPlaceholder')"
            :type="showConfirmPassword ? 'text' : 'password'"
            autocomplete="new-password"
            @blur="registerTouched.password_confirmation = true"
          >
            <template #default>
              <div class="relative">
                <input
                  v-model="registerForm.password_confirmation"
                  :type="showConfirmPassword ? 'text' : 'password'"
                  class="input-field pr-11"
                  :class="regConfirmErrors.length ? '!border-red-300 !bg-red-50/50' : registerTouched.password_confirmation && registerForm.password_confirmation && !regConfirmErrors.length ? '!border-emerald-300' : ''"
                  :placeholder="$t('auth.confirmPasswordPlaceholder')"
                  autocomplete="new-password"
                  @blur="registerTouched.password_confirmation = true"
                />
                <button type="button" @click="showConfirmPassword = !showConfirmPassword" class="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all" :aria-label="showConfirmPassword ? 'Hide password' : 'Show password'">
                  <svg v-if="showConfirmPassword" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l-3.293-3.293m7.536 7.536l3.293 3.293M3 3l18 18"/>
                  </svg>
                  <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.543 7-1.275 4.057-5.065 7-9.543 7-4.477 0-8.268-2.943-9.543-7z"/>
                  </svg>
                </button>
              </div>
            </template>
          </FormField>
          <button type="submit" :disabled="submitting" class="btn-primary w-full justify-center py-3 text-base">
            <svg v-if="submitting" class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            {{ submitting ? $t('auth.creatingAccount') : $t('auth.createAccountBtn') }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>
