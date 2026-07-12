<template>
  <div class="card-surface p-4 sm:p-5 flex flex-col sm:flex-row gap-4 hover:border-indigo-200 card-hover">
    <RouterLink :to="`/products/${item.product?.id}`" class="w-20 h-20 sm:w-24 sm:h-24 bg-slate-50 rounded-xl overflow-hidden flex-shrink-0 border border-slate-100">
      <img
        v-if="item.product?.image"
        :src="imageUrl"
        :alt="item.product?.name || 'Product'"
        class="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
        @error="$event.target.src = ''"
      />
      <div v-else class="w-full h-full flex items-center justify-center text-slate-300">
        <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </div>
    </RouterLink>
    <div class="flex-1 min-w-0">
      <div class="flex items-start justify-between gap-2">
        <div>
          <RouterLink :to="`/products/${item.product?.id}`" class="font-semibold text-slate-900 hover:text-indigo-600 transition-colors line-clamp-1">
            {{ item.product?.name }}
          </RouterLink>
          <p class="text-xs text-slate-500 mt-0.5 font-medium uppercase tracking-wide">{{ item.product?.category?.name }}</p>
        </div>
        <button
          @click="$emit('remove', item)"
          class="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all flex-shrink-0"
          aria-label="Remove item"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
        </button>
      </div>
      <div class="flex items-end justify-between mt-3">
        <div class="flex items-center gap-1 bg-slate-100 rounded-xl p-0.5 border border-slate-200 shadow-sm">
          <button
            @click="$emit('update:quantity', item, item.quantity - 1)"
            :disabled="updating || item.quantity <= 1"
            class="w-9 h-9 flex items-center justify-center rounded-lg text-slate-600 hover:bg-white hover:text-indigo-600 hover:shadow-sm disabled:opacity-40 transition-all text-lg font-semibold"
            aria-label="Decrease quantity"
          >
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M20 12H4" /></svg>
          </button>
          <span class="w-10 text-center font-bold text-slate-900 tabular-nums text-sm" aria-live="polite" aria-atomic="true">{{ item.quantity }}</span>
          <button
            @click="$emit('update:quantity', item, item.quantity + 1)"
            :disabled="updating || item.quantity >= (item.product?.stock || 0)"
            class="w-9 h-9 flex items-center justify-center rounded-lg text-slate-600 hover:bg-white hover:text-indigo-600 hover:shadow-sm disabled:opacity-40 transition-all text-lg font-semibold"
            aria-label="Increase quantity"
          >
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
          </button>
        </div>
        <div class="text-right">
          <p class="text-lg font-bold text-indigo-600">{{ formatPrice(item.product?.price * item.quantity) }}</p>
          <p v-if="(item.product?.stock || 0) > 0" class="text-[11px] text-slate-400 mt-0.5">{{ formatPrice(item.product?.price) }} each</p>
          <p v-else class="text-[11px] text-red-500 mt-0.5 font-medium">Out of stock</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { formatPrice, getCdnImageUrl } from '../utils/helpers'

const props = defineProps({
  item: {
    type: Object,
    required: true,
  },
  updating: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['remove', 'update:quantity'])

defineOptions({
  components: {
    RouterLink,
  },
})

const imageUrl = computed(() => getCdnImageUrl(props.item.product?.image))
</script>
