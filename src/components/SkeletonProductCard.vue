<template>
  <div class="card-surface overflow-hidden rounded-2xl animate-pulse">
    <!-- Image skeleton -->
    <div class="skeleton h-56 w-full !rounded-none"></div>
    <!-- Content -->
    <div class="p-5 space-y-3">
      <!-- Category badge -->
      <div class="skeleton h-4 w-16 rounded-full"></div>
      <!-- Title -->
      <div class="skeleton h-5 w-full"></div>
      <div class="skeleton h-5 w-3/4"></div>
      <!-- Price -->
      <div class="skeleton h-6 w-24 mt-2"></div>
      <!-- Footer (rating + button) -->
      <div class="flex items-center justify-between pt-2">
        <div class="skeleton h-4 w-20"></div>
        <div class="skeleton h-9 w-28 rounded-xl"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineOptions({ name: 'SkeletonProductCard' })
</script>
