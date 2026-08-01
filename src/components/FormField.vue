<template>
  <div class="form-field" :class="{ 'form-field--error': hasError, 'form-field--success': touched && !hasError && valid }">
    <label
      v-if="label"
      :for="inputId"
      class="block text-sm font-medium mb-1.5"
      :class="hasError ? 'text-red-700' : 'text-slate-700'"
    >
      {{ label }}
      <span v-if="required" class="text-red-400 ml-0.5">*</span>
    </label>

    <!-- Input slot or default input rendering -->
    <div class="relative">
      <slot name="default">
        <input
          :id="inputId"
          :type="inputType"
          v-bind="$attrs"
          :value="modelValue"
          @input="onInput"
          @blur="onBlur"
          class="input-field transition-all duration-200"
          :class="[
            showPasswordToggle || showIcon ? 'pr-11' : '',
            hasError
              ? '!border-red-300 !bg-red-50/50 !shadow-none focus:!border-red-500 focus:!ring-red-200'
              : touched && valid
                ? '!border-emerald-300 !bg-emerald-50/30 focus:!border-emerald-500 focus:!ring-emerald-200'
                : ''
          ]"
          :aria-invalid="hasError ? 'true' : 'false'"
          :aria-describedby="hasError ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined"
        />
      </slot>

      <!-- Password toggle button -->
      <button
        v-if="showPasswordToggle"
        type="button"
        @click="showPassword = !showPassword"
        class="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg transition-all"
        :class="hasError ? 'text-red-400 hover:text-red-600 hover:bg-red-50' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'"
        :aria-label="showPassword ? 'Hide password' : 'Show password'"
      >
        <svg v-if="showPassword" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l-3.293-3.293m7.536 7.536l3.293 3.293M3 3l18 18"/>
        </svg>
        <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.543 7-1.275 4.057-5.065 7-9.543 7-4.477 0-8.268-2.943-9.543-7z"/>
        </svg>
      </button>

      <!-- Right icon indicator -->
      <div v-if="!showPasswordToggle && showIcon && (touched || hasError)" class="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
        <svg v-if="hasError" class="w-4 h-4 text-red-400 animate-scale-in" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
        </svg>
        <svg v-else-if="touched && valid" class="w-4 h-4 text-emerald-400 animate-bounce-in" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
        </svg>
      </div>
    </div>

    <!-- Hint text -->
    <p v-if="hint && !hasError" :id="`${inputId}-hint`" class="mt-1.5 text-xs text-slate-400">{{ hint }}</p>

    <!-- Error message (animated) -->
    <transition
      enter-active-class="transition-all duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-1"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition-all duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-1"
    >
      <p
        v-if="hasError"
        :id="`${inputId}-error`"
        class="mt-1.5 text-xs font-medium text-red-500 flex items-center gap-1"
        role="alert"
      >
        <svg class="w-3 h-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
        </svg>
        {{ displayError }}
      </p>
    </transition>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  modelValue: { type: [String, Number], default: '' },
  label: { type: String, default: '' },
  name: { type: String, default: '' },
  errors: { type: [Object, Array, String], default: null },
  required: { type: Boolean, default: false },
  hint: { type: String, default: '' },
  showIcon: { type: Boolean, default: true },
  rules: { type: Array, default: () => [] },
  validateOnMount: { type: Boolean, default: false },
  showPasswordToggle: { type: Boolean, default: false },
  type: { type: String, default: 'text' },
})

const emit = defineEmits(['update:modelValue'])

const showPassword = ref(false)

// Expose the input type (override with showPasswordToggle)
const inputType = computed(() => {
  if (props.showPasswordToggle) {
    return showPassword.value ? 'text' : 'password'
  }
  return props.type
})

const touched = ref(false)
const localError = ref('')

const inputId = computed(() => props.name || `field-${Math.random().toString(36).slice(2, 8)}`)

// Get field-specific error from errors prop (supports object with field keys, array, or string)
const fieldErrors = computed(() => {
  if (!props.errors) return []
  if (typeof props.errors === 'string') return [props.errors]
  if (Array.isArray(props.errors)) return props.errors
  if (typeof props.errors === 'object') {
    // Try to find error for this field name
    const fieldError = props.errors[props.name]
    if (!fieldError) return []
    if (typeof fieldError === 'string') return [fieldError]
    if (Array.isArray(fieldError)) return fieldError
    return [String(fieldError)]
  }
  return []
})

const hasError = computed(() => fieldErrors.value.length > 0 || (touched.value && localError.value))
const displayError = computed(() => fieldErrors.value[0] || localError.value || '')
const valid = computed(() => !hasError.value)

function onInput(e) {
  const val = e.target?.value ?? e
  emit('update:modelValue', val)
}

function onBlur() {
  touched.value = true
  // Run local validation rules
  if (props.rules.length) {
    const val = typeof props.modelValue === 'string' ? props.modelValue.trim() : props.modelValue
    for (const rule of props.rules) {
      const err = rule(val)
      if (err) {
        localError.value = err
        return
      }
    }
    localError.value = ''
  }
}

// Validate on mount if requested
if (props.validateOnMount) {
  touched.value = true
}
</script>
