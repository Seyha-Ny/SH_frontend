<template>
  <div class="page-container min-h-[calc(100vh-6rem)] flex flex-col items-center justify-center text-center">
    <p class="text-[6rem] sm:text-[8rem] font-extrabold leading-none tracking-tighter bg-gradient-to-br from-indigo-600 to-violet-600 bg-clip-text text-transparent select-none">
      404
    </p>
    <h1 class="mt-2 text-2xl font-bold text-slate-900 tracking-tight">Page not found</h1>
    <p class="mt-2 text-sm text-slate-500 max-w-sm">
      The page you're looking for doesn't exist or may have been moved.
    </p>
    <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
      <RouterLink to="/" class="btn-primary px-6 py-2.5">Go Home</RouterLink>
      <RouterLink to="/products" class="btn-secondary px-6 py-2.5">Browse Products</RouterLink>
    </div>
  </div>
</template>

<script setup>
import { onMounted, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { setPageHead } from '../utils/seo'

const { t, locale } = useI18n()

onMounted(() => {
  setPageHead({
    title: t('seo.notFound'),
    description: t('seo.notFoundDesc'),
  })
})

watch(locale, () => {
  setPageHead({
    title: t('seo.notFound'),
    description: t('seo.notFoundDesc'),
  })
})

defineOptions({ name: 'NotFound' })
</script>
