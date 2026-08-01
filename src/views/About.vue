<script setup>
import { onMounted, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import { setPageHead } from '../utils/seo'

const { t, locale } = useI18n()

onMounted(() => {
  setPageHead({
    title: t('seo.about'),
    description: t('seo.aboutDesc'),
  })
})

watch(locale, () => {
  setPageHead({
    title: t('seo.about'),
    description: t('seo.aboutDesc'),
  })
})
</script>

<template>
  <div class="page-container">
    <div class="card-surface overflow-hidden">
      <div class="relative bg-gradient-to-br from-orange-600 via-orange-700 to-red-700 px-8 py-12 md:px-16 md:py-20 text-white">
        <div class="relative z-10 max-w-2xl">
          <h1 class="text-3xl md:text-4xl font-bold tracking-tight">{{ $t('about.title') }}</h1>
          <p class="mt-3 text-orange-100 md:text-lg">{{ $t('about.subtitle') }}</p>
        </div>
        <div class="absolute inset-0 opacity-10">
          <div class="absolute top-10 right-10 w-72 h-72 bg-white rounded-full blur-3xl"></div>
          <div class="absolute bottom-10 left-10 w-96 h-96 bg-orange-300 rounded-full blur-3xl"></div>
        </div>
      </div>

      <div class="p-6 md:p-10 space-y-6">
        <section class="space-y-3">
          <h2 class="text-2xl font-bold text-slate-900">{{ $t('about.whoWeAre') }}</h2>
          <p class="text-base text-slate-700 leading-relaxed">{{ $t('about.whoWeAreText') }}</p>
        </section>

        <section class="space-y-4">
          <h2 class="text-2xl font-bold text-slate-900">{{ $t('about.whatWeValue') }}</h2>
          <ul class="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-slate-700">
            <li class="card-surface p-6 card-hover hover:border-orange-200 group">
              <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-50 to-red-50 text-orange-600 flex items-center justify-center mb-4 transition-all duration-200 group-hover:scale-110 group-hover:from-orange-600 group-hover:to-red-600 group-hover:text-white">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              </div>
              <p class="font-semibold text-slate-900 text-base">{{ $t('about.value1Title') }}</p>
              <p class="mt-2 text-slate-600 leading-relaxed">{{ $t('about.value1Text') }}</p>
            </li>
            <li class="card-surface p-6 card-hover hover:border-orange-200 group">
              <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-50 to-red-50 text-orange-600 flex items-center justify-center mb-4 transition-all duration-200 group-hover:scale-110 group-hover:from-orange-600 group-hover:to-red-600 group-hover:text-white">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
              </div>
              <p class="font-semibold text-slate-900 text-base">{{ $t('about.value2Title') }}</p>
              <p class="mt-2 text-slate-600 leading-relaxed">{{ $t('about.value2Text') }}</p>
            </li>
            <li class="card-surface p-6 card-hover hover:border-orange-200 group">
              <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-50 to-red-50 text-orange-600 flex items-center justify-center mb-4 transition-all duration-200 group-hover:scale-110 group-hover:from-orange-600 group-hover:to-red-600 group-hover:text-white">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z"/></svg>
              </div>
              <p class="font-semibold text-slate-900 text-base">{{ $t('about.value3Title') }}</p>
              <p class="mt-2 text-slate-600 leading-relaxed">{{ $t('about.value3Text') }}</p>
            </li>
          </ul>
        </section>

        <section class="space-y-3">
          <h2 class="text-2xl font-bold text-slate-900">{{ $t('about.ourMission') }}</h2>
          <p class="text-base text-slate-700 leading-relaxed">{{ $t('about.missionText') }}</p>
        </section>

        <div class="pt-4"><RouterLink to="/" class="btn-primary">{{ $t('about.backToShop') }}</RouterLink></div>
      </div>
    </div>
  </div>
</template>
