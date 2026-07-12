<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '../services/api'
import { useAuthStore } from '../stores/auth'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const activeTab = ref(route.query.tab || 'login')
const showPassword = ref(false)
const showConfirmPassword = ref(false)
const submitting = ref(false)
const error = ref('')
const googleLoading = ref(false)
const hasGoogleClient = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID)
const googleButtonEl = ref(null)

const loginForm = ref({ email: '', password: '' })
const registerForm = ref({ name: '', email: '', password: '', password_confirmation: '' })

function switchTab(tab) {
  activeTab.value = tab
  error.value = ''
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

  if (!clientId) {
    return
  }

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

  if (gsiReady) {
    return
  }

  const script = document.createElement('script')
  script.src = 'https://accounts.google.com/gsi/client'
  script.async = true
  script.defer = true
  script.onload = () => {
    if (!window.google?.accounts?.id) {
      return
    }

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

async function handleLogin() {
  if (!loginForm.value.email || !loginForm.value.password) {
    error.value = 'Please fill in all fields.'
    return
  }
  submitting.value = true
  error.value = ''
  try {
    const res = await api.post('/login', loginForm.value)
    authStore.setAuth(res.data)
    router.push(route.query.redirect || '/')
  } catch (e) {
    error.value = e.response?.data?.message || 'Login failed. Please try again.'
  } finally {
    submitting.value = false
  }
}

async function handleRegister() {
  if (!registerForm.value.name || !registerForm.value.email || !registerForm.value.password || !registerForm.value.password_confirmation) {
    error.value = 'Please fill in all fields.'
    return
  }
  if (registerForm.value.password !== registerForm.value.password_confirmation) {
    error.value = 'Passwords do not match.'
    return
  }
  submitting.value = true
  error.value = ''
  try {
    const res = await api.post('/register', registerForm.value)
    authStore.setAuth(res.data)
    router.push(route.query.redirect || '/')
  } catch (e) {
    error.value = e.response?.data?.message || 'Registration failed. Please try again.'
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
          <h2 class="mt-8 text-3xl font-bold tracking-tight leading-tight">Shop more,<br />live better.</h2>
          <p class="mt-3 text-orange-100/90 text-sm max-w-xs">Join thousands of happy shoppers and enjoy great prices with fast, reliable delivery.</p>
        </div>
        <ul class="relative space-y-3 text-sm">
          <li class="flex items-center gap-3">
            <span class="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25">
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" /></svg>
            </span>
            Secure checkout with Stripe
          </li>
          <li class="flex items-center gap-3">
            <span class="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25">
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" /></svg>
            </span>
            Fast, reliable delivery
          </li>
          <li class="flex items-center gap-3">
            <span class="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25">
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" /></svg>
            </span>
            Save your favourites to a wishlist
          </li>
        </ul>
      </div>

      <!-- Form side -->
      <div class="p-8 sm:p-10">
        <div class="mb-6">
          <h1 class="text-2xl font-bold text-slate-900 tracking-tight">
            {{ activeTab === 'login' ? 'Welcome back' : 'Create your account' }}
          </h1>
          <p class="text-sm text-slate-500 mt-1">
            {{ activeTab === 'login' ? 'Sign in to continue shopping.' : 'It only takes a minute to get started.' }}
          </p>
        </div>
        <div class="flex mb-6 bg-slate-100 rounded-xl p-1">
          <button
            @click="switchTab('login')"
            class="flex-1 py-2.5 text-center font-semibold text-sm rounded-lg transition-all duration-200"
            :class="activeTab === 'login' ? 'bg-white text-orange-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'"
            :aria-pressed="activeTab === 'login'"
            role="tab"
          >
            Sign In
          </button>
          <button
            @click="switchTab('register')"
            class="flex-1 py-2.5 text-center font-semibold text-sm rounded-lg transition-all duration-200"
            :class="activeTab === 'register' ? 'bg-white text-orange-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'"
            :aria-pressed="activeTab === 'register'"
            role="tab"
          >
            Create Account
          </button>
        </div>

        <div v-if="error" class="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm font-medium">
          <div class="flex items-center gap-2">
            <svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            {{ error }}
          </div>
        </div>

        <form v-if="activeTab === 'login'" @submit.prevent="handleLogin" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
            <input v-model="loginForm.email" type="email" class="input-field" placeholder="you@example.com" />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
            <div class="relative">
              <input :type="showPassword ? 'text' : 'password'" v-model="loginForm.password" class="input-field pr-11" placeholder="••••••••" />
              <button type="button" @click="showPassword = !showPassword" class="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all" :aria-label="showPassword ? 'Hide password' : 'Show password'">
                <svg v-if="showPassword" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l-3.293-3.293m7.536 7.536l3.293 3.293M3 3l18 18"/>
                </svg>
                <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.543 7-1.275 4.057-5.065 7-9.543 7-4.477 0-8.268-2.943-9.543-7z"/>
                </svg>
              </button>
            </div>
          </div>
          <button type="submit" :disabled="submitting" class="btn-primary w-full justify-center py-3">
            <svg v-if="submitting" class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
            {{ submitting ? 'Signing in...' : 'Sign In' }}
          </button>

          <div v-if="activeTab === 'login' && hasGoogleClient" class="mt-4">
            <div ref="googleButtonEl" class="flex justify-center"></div>
          </div>
        </form>

        <form v-else @submit.prevent="handleRegister" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1.5">Full Name</label>
            <input v-model="registerForm.name" type="text" class="input-field" placeholder="John Doe" />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
            <input v-model="registerForm.email" type="email" class="input-field" placeholder="you@example.com" />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
            <div class="relative">
              <input :type="showPassword ? 'text' : 'password'" v-model="registerForm.password" class="input-field pr-11" placeholder="Min 6 characters" />
              <button type="button" @click="showPassword = !showPassword" class="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all" :aria-label="showPassword ? 'Hide password' : 'Show password'">
                <svg v-if="showPassword" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l-3.293-3.293m7.536 7.536l3.293 3.293M3 3l18 18"/>
                </svg>
                <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.543 7-1.275 4.057-5.065 7-9.543 7-4.477 0-8.268-2.943-9.543-7z"/>
                </svg>
              </button>
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1.5">Confirm Password</label>
            <div class="relative">
              <input :type="showConfirmPassword ? 'text' : 'password'" v-model="registerForm.password_confirmation" class="input-field pr-11" placeholder="Confirm your password" />
              <button type="button" @click="showConfirmPassword = !showConfirmPassword" class="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all" :aria-label="showConfirmPassword ? 'Hide password' : 'Show password'">
                <svg v-if="showConfirmPassword" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l-3.293-3.293m7.536 7.536l3.293 3.293M3 3l18 18"/>
                </svg>
                <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.543 7-1.275 4.057-5.065 7-9.543 7-4.477 0-8.268-2.943-9.543-7z"/>
                </svg>
              </button>
            </div>
          </div>
          <button type="submit" :disabled="submitting" class="btn-primary w-full justify-center py-3">
            <svg v-if="submitting" class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
            {{ submitting ? 'Creating Account...' : 'Create Account' }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>
