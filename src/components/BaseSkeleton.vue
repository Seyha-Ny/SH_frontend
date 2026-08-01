<template>
  <!-- Card skeleton (default) -->
  <div v-if="variant === 'card'" class="card-surface overflow-hidden rounded-2xl animate-pulse">
    <div class="skeleton h-56 w-full !rounded-none"></div>
    <div class="p-5 space-y-3">
      <div class="skeleton h-4 w-16 rounded-full"></div>
      <div class="skeleton h-5 w-full"></div>
      <div class="skeleton h-5 w-3/4"></div>
      <div class="skeleton h-6 w-24 mt-2"></div>
      <div class="flex items-center justify-between pt-2">
        <div class="skeleton h-4 w-20"></div>
        <div class="skeleton h-9 w-28 rounded-xl"></div>
      </div>
    </div>
  </div>

  <!-- List item skeleton (orders, notifications, reviews) -->
  <div v-else-if="variant === 'list-item'" class="card-surface p-5 animate-pulse">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div class="space-y-3 flex-1">
        <div class="flex items-center gap-3">
          <div class="skeleton h-5 w-28"></div>
          <div class="skeleton h-5 w-24 rounded-full"></div>
        </div>
        <div class="skeleton h-4 w-48"></div>
        <div class="skeleton h-4 w-36"></div>
        <div class="skeleton h-6 w-20"></div>
      </div>
      <div class="flex gap-2">
        <div class="skeleton h-9 w-24 rounded-xl"></div>
        <div class="skeleton h-9 w-28 rounded-xl"></div>
      </div>
    </div>
  </div>

  <!-- Cart item skeleton -->
  <div v-else-if="variant === 'cart-item'" class="card-surface p-4 rounded-2xl animate-pulse">
    <div class="flex gap-4">
      <div class="skeleton w-24 h-24 rounded-xl flex-shrink-0"></div>
      <div class="flex-1 space-y-3">
        <div class="skeleton h-5 w-3/4"></div>
        <div class="skeleton h-4 w-1/3"></div>
        <div class="flex items-center gap-3">
          <div class="skeleton h-9 w-28 rounded-lg"></div>
          <div class="skeleton h-4 w-16"></div>
          <div class="skeleton h-4 w-12"></div>
        </div>
      </div>
    </div>
  </div>

  <!-- Checkout skeleton -->
  <div v-else-if="variant === 'checkout'" class="animate-pulse space-y-6">
    <div class="card-surface p-6">
      <div class="skeleton h-7 w-48 mb-5"></div>
      <div class="space-y-4">
        <div class="skeleton h-12 w-full rounded-xl"></div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="skeleton h-12 rounded-xl"></div>
          <div class="skeleton h-12 rounded-xl"></div>
          <div class="skeleton h-12 rounded-xl"></div>
        </div>
        <div class="skeleton h-12 w-full rounded-xl"></div>
        <div class="skeleton h-12 w-full rounded-xl mt-6"></div>
      </div>
    </div>
    <div class="card-surface p-6">
      <div class="skeleton h-7 w-32 mb-4"></div>
      <div class="divide-y divide-slate-100">
        <div v-for="n in 3" :key="n" class="flex items-center justify-between py-3" :class="n === 1 ? 'pt-0' : ''">
          <div class="flex items-center gap-3">
            <div class="skeleton w-10 h-10 rounded-lg"></div>
            <div><div class="skeleton h-4 w-32"></div><div class="skeleton h-3 w-16 mt-1"></div></div>
          </div>
          <div class="skeleton h-4 w-20"></div>
        </div>
      </div>
    </div>
  </div>

  <!-- Order summary skeleton (sidebar) -->
  <div v-else-if="variant === 'order-summary'" class="card-surface p-5 sticky top-24 animate-pulse">
    <div class="skeleton h-6 w-32 mb-5"></div>
    <div class="space-y-3">
      <div class="flex justify-between"><div class="skeleton h-4 w-16"></div><div class="skeleton h-4 w-20"></div></div>
      <div class="flex justify-between"><div class="skeleton h-4 w-12"></div><div class="skeleton h-4 w-24"></div></div>
      <div class="flex justify-between"><div class="skeleton h-4 w-16"></div><div class="skeleton h-4 w-16"></div></div>
      <div class="border-t border-slate-100 my-4"></div>
      <div class="flex justify-between"><div class="skeleton h-6 w-12"></div><div class="skeleton h-6 w-24"></div></div>
      <div class="skeleton h-12 w-full rounded-xl mt-6"></div>
      <div class="border-t border-slate-100 my-4"></div>
      <div class="flex gap-2"><div class="skeleton h-10 flex-1 rounded-lg"></div><div class="skeleton h-10 w-16 rounded-lg"></div></div>
    </div>
  </div>

  <!-- Profile skeleton -->
  <div v-else-if="variant === 'profile'" class="animate-pulse grid grid-cols-1 lg:grid-cols-3 gap-8">
    <div class="lg:col-span-1">
      <div class="card-surface p-6 flex flex-col items-center text-center">
        <div class="skeleton w-28 h-28 rounded-full mb-4"></div>
        <div class="skeleton h-5 w-32 mb-1"></div>
        <div class="skeleton h-4 w-48"></div>
        <div class="skeleton h-10 w-full rounded-xl mt-4"></div>
        <div class="skeleton h-10 w-full rounded-xl mt-2"></div>
      </div>
    </div>
    <div class="lg:col-span-2 space-y-6">
      <div class="card-surface p-6">
        <div class="skeleton h-7 w-48 mb-5"></div>
        <div class="space-y-4">
          <div><div class="skeleton h-4 w-12 mb-1.5"></div><div class="skeleton h-12 w-full rounded-xl"></div></div>
          <div><div class="skeleton h-4 w-10 mb-1.5"></div><div class="skeleton h-12 w-full rounded-xl"></div></div>
          <div class="skeleton h-10 w-32 rounded-xl"></div>
        </div>
      </div>
      <div class="card-surface p-6">
        <div class="skeleton h-7 w-48 mb-5"></div>
        <div class="space-y-4">
          <div><div class="skeleton h-4 w-16 mb-1.5"></div><div class="skeleton h-12 w-full rounded-xl"></div></div>
          <div class="skeleton h-10 w-40 rounded-xl"></div>
        </div>
      </div>
    </div>
  </div>

  <!-- Product detail skeleton -->
  <div v-else-if="variant === 'product-detail'" class="animate-pulse">
    <div class="skeleton h-4 w-48 mb-6 rounded"></div>
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-16">
      <div class="space-y-4">
        <div class="skeleton aspect-square w-full rounded-2xl"></div>
        <div class="grid grid-cols-4 gap-3">
          <div v-for="n in 4" :key="n" class="skeleton aspect-square rounded-xl"></div>
        </div>
      </div>
      <div class="lg:pt-4 space-y-5">
        <div class="skeleton h-5 w-20 rounded-full"></div>
        <div class="skeleton h-10 w-3/4"></div>
        <div class="skeleton h-9 w-32"></div>
        <div class="space-y-2">
          <div class="skeleton h-4 w-full"></div>
          <div class="skeleton h-4 w-full"></div>
          <div class="skeleton h-4 w-2/3"></div>
        </div>
        <div class="skeleton h-14 w-full rounded-xl"></div>
        <div class="flex gap-3 pt-2">
          <div class="skeleton h-12 w-40 rounded-xl flex-1 sm:flex-none"></div>
          <div class="skeleton h-12 w-28 rounded-xl"></div>
        </div>
      </div>
    </div>
  </div>

  <!-- Text block skeleton -->
  <div v-else-if="variant === 'text'" class="animate-pulse space-y-3">
    <div v-for="n in count" :key="n" class="space-y-2">
      <div class="skeleton h-4 w-full" :class="n % 2 === 0 ? 'w-3/4' : 'w-full'"></div>
      <div class="skeleton h-4 w-full" :class="n % 3 === 0 ? 'w-2/3' : 'w-full'"></div>
      <div class="skeleton h-4 w-5/6"></div>
    </div>
  </div>

  <!-- Row skeleton (simple repeated rows) -->
  <div v-else-if="variant === 'row'" class="animate-pulse">
    <div v-for="n in count" :key="n" class="card-surface p-5 mb-4">
      <div class="skeleton h-16 w-full"></div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  variant: {
    type: String,
    default: 'card',
    validator: (v) => ['card', 'list-item', 'cart-item', 'checkout', 'order-summary', 'profile', 'product-detail', 'text', 'row'].includes(v),
  },
  count: {
    type: Number,
    default: 1,
  },
})

defineOptions({ name: 'BaseSkeleton' })
</script>
