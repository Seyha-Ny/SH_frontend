<template>
  <div class="flex items-center justify-center p-8">
    <div class="relative w-10 h-10">
      <div class="w-10 h-10 rounded-full border-[3px] border-indigo-100" />
      <div class="absolute inset-0 w-10 h-10 rounded-full border-[3px] border-transparent border-t-indigo-600 animate-spin" />
    </div>
  </div>
</template>

<script setup>
defineOptions({
  name: 'LoadingSpinner',
})
</script>
