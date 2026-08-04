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
  <div class="page-container overflow-hidden">
    <div class="card-surface overflow-hidden isolate relative">
      <!-- ── Split-screen hero with flat-lay ── -->
      <div class="grid grid-cols-1 lg:grid-cols-2 overflow-hidden">
        <!-- Left: flat-lay SVG -->
        <div class="relative bg-[#F7F0E2] flex items-center justify-center p-6 md:p-10 min-h-[340px] md:min-h-[460px]">
          <div class="w-full h-full max-w-[580px] mx-auto relative">
            <img
              src="/zenora-flatlay.svg"
              alt="Zenora flat-lay: t-shirt stack and cap"
              class="w-full h-full object-contain drop-shadow-xl"
              style="filter: drop-shadow(0 20px 48px -12px rgba(0,0,0,.35))"
            />
          </div>
          <!-- subtle textured overlay -->
          <div class="absolute inset-0 opacity-[.035] mix-blend-multiply pointer-events-none"
               style="background-image: repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,.08) 2px, rgba(0,0,0,.08) 3px)"></div>
        </div>

        <!-- Right: brand copy + heading -->
        <div class="flex flex-col justify-center p-8 md:p-12 lg:p-16 bg-gradient-to-br from-stone-800 via-[#1C1917] to-black text-white">
          <div class="max-w-lg motion-safe:animate-fade-in-up">
            <!-- Crown mark (same as storefront logo) -->
            <svg class="w-8 h-8 text-[#D97706] mb-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M5 16L3 7l4.5 4L12 4l4.5 7L21 7l-2 9H5z" />
            </svg>
            <h1 class="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight leading-tight">
              {{ $t('about.title') }}
            </h1>
            <p class="mt-4 text-stone-200 md:text-lg leading-relaxed">
              {{ $t('about.subtitle') }}
            </p>
            <div class="mt-8 flex flex-wrap gap-3">
              <RouterLink to="/products" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white font-semibold text-sm transition-all hover:shadow-lg hover:shadow-[#D97706]/25 hover:-translate-y-0.5 active:scale-[.97]">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>
                Shop Collection
              </RouterLink>
              <RouterLink to="/contact" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-stone-500/50 hover:border-stone-400 text-stone-200 hover:text-white font-semibold text-sm transition-all hover:-translate-y-0.5 active:scale-[.97]">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
                Contact Us
              </RouterLink>
            </div>
          </div>
        </div>
      </div>

      <!-- ── Content body ── -->
      <div class="p-6 md:p-10 lg:p-14 space-y-12 md:space-y-16">

        <!-- ── Who we are ── -->
        <section class="max-w-3xl mx-auto text-center">
          <span class="inline-block px-3 py-1 rounded-full bg-[#F5EFE6] text-[#92400E] text-xs font-semibold uppercase tracking-wider mb-4">Our story</span>
          <h2 class="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">{{ $t('about.whoWeAre') }}</h2>
          <div class="mt-4 w-14 h-1 rounded-full bg-gradient-to-r from-[#B45309] to-[#D97706] mx-auto"></div>
          <p class="mt-6 text-base md:text-lg text-slate-700 leading-relaxed max-w-2xl mx-auto">{{ $t('about.whoWeAreText') }}</p>
        </section>

        <!-- ── Brand timeline (i18n) ── -->
        <section class="max-w-4xl mx-auto space-y-6">
          <h2 class="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight text-center">{{ $t('about.timelineTitle') }}</h2>
          <div class="relative grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
            <div class="relative text-center group">
              <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#F5EFE6] to-[#EDE2CD] flex items-center justify-center mx-auto mb-4 transition-all duration-300 group-hover:scale-110 group-hover:from-[#B45309] group-hover:to-[#D97706] group-hover:text-white text-stone-700">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              </div>
              <span class="text-xs font-bold text-[#B45309] uppercase tracking-wider">{{ $t('about.timelineYear1') }}</span>
              <p class="mt-2 font-semibold text-slate-900 text-sm">{{ $t('about.timelineLabel1') }}</p>
              <p class="text-xs text-slate-600 mt-1 leading-relaxed">{{ $t('about.timelineDesc1') }}</p>
            </div>
            <div class="relative text-center group">
              <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#F5EFE6] to-[#EDE2CD] flex items-center justify-center mx-auto mb-4 transition-all duration-300 group-hover:scale-110 group-hover:from-[#B45309] group-hover:to-[#D97706] group-hover:text-white text-stone-700">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg>
              </div>
              <span class="text-xs font-bold text-[#B45309] uppercase tracking-wider">{{ $t('about.timelineYear2') }}</span>
              <p class="mt-2 font-semibold text-slate-900 text-sm">{{ $t('about.timelineLabel2') }}</p>
              <p class="text-xs text-slate-600 mt-1 leading-relaxed">{{ $t('about.timelineDesc2') }}</p>
            </div>
            <div class="relative text-center group">
              <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#F5EFE6] to-[#EDE2CD] flex items-center justify-center mx-auto mb-4 transition-all duration-300 group-hover:scale-110 group-hover:from-[#B45309] group-hover:to-[#D97706] group-hover:text-white text-stone-700">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
              </div>
              <span class="text-xs font-bold text-[#B45309] uppercase tracking-wider">{{ $t('about.timelineYear3') }}</span>
              <p class="mt-2 font-semibold text-slate-900 text-sm">{{ $t('about.timelineLabel3') }}</p>
              <p class="text-xs text-slate-600 mt-1 leading-relaxed">{{ $t('about.timelineDesc3') }}</p>
            </div>
          </div>
        </section>

        <!-- ── What we value ── -->
        <section class="space-y-6">
          <div class="text-center">
            <span class="inline-block px-3 py-1 rounded-full bg-[#F5EFE6] text-[#92400E] text-xs font-semibold uppercase tracking-wider mb-4">Our values</span>
            <h2 class="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">{{ $t('about.whatWeValue') }}</h2>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6 text-sm text-slate-700">
            <div class="card-surface p-7 card-hover hover:border-[#EDE2CD] group relative overflow-hidden">
              <div class="absolute inset-0 bg-gradient-to-br from-[#FBF7F0] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
              <div class="relative z-10">
                <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-[#F5EFE6] to-[#EDE2CD] text-stone-800 flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110 group-hover:from-[#B45309] group-hover:to-[#D97706] group-hover:text-white">
                  <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                </div>
                <p class="font-semibold text-slate-900 text-base">{{ $t('about.value1Title') }}</p>
                <p class="mt-2 text-slate-600 leading-relaxed">{{ $t('about.value1Text') }}</p>
              </div>
            </div>
            <div class="card-surface p-7 card-hover hover:border-[#EDE2CD] group relative overflow-hidden">
              <div class="absolute inset-0 bg-gradient-to-br from-[#FBF7F0] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
              <div class="relative z-10">
                <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-[#F5EFE6] to-[#EDE2CD] text-stone-800 flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110 group-hover:from-[#B45309] group-hover:to-[#D97706] group-hover:text-white">
                  <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
                </div>
                <p class="font-semibold text-slate-900 text-base">{{ $t('about.value2Title') }}</p>
                <p class="mt-2 text-slate-600 leading-relaxed">{{ $t('about.value2Text') }}</p>
              </div>
            </div>
            <div class="card-surface p-7 card-hover hover:border-[#EDE2CD] group relative overflow-hidden">
              <div class="absolute inset-0 bg-gradient-to-br from-[#FBF7F0] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
              <div class="relative z-10">
                <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-[#F5EFE6] to-[#EDE2CD] text-stone-800 flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110 group-hover:from-[#B45309] group-hover:to-[#D97706] group-hover:text-white">
                  <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z"/></svg>
                </div>
                <p class="font-semibold text-slate-900 text-base">{{ $t('about.value3Title') }}</p>
                <p class="mt-2 text-slate-600 leading-relaxed">{{ $t('about.value3Text') }}</p>
              </div>
            </div>
          </div>
        </section>

        <!-- ── Our mission ── -->
        <section class="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center">
          <div>
            <span class="inline-block px-3 py-1 rounded-full bg-[#F5EFE6] text-[#92400E] text-xs font-semibold uppercase tracking-wider mb-4">Mission</span>
            <h2 class="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">{{ $t('about.ourMission') }}</h2>
            <div class="mt-4 w-14 h-1 rounded-full bg-gradient-to-r from-[#B45309] to-[#D97706]"></div>
            <p class="mt-6 text-base md:text-lg text-slate-700 leading-relaxed">{{ $t('about.missionText') }}</p>
          </div>
          <div class="relative">
            <div class="aspect-[4/3] rounded-2xl bg-gradient-to-br from-[#F5EFE6] to-[#EDE2CD] overflow-hidden flex items-center justify-center p-8 border border-[#DCCFB6]/50">
              <div class="text-center">
                <svg class="w-14 h-14 text-[#D97706] mx-auto mb-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M5 16L3 7l4.5 4L12 4l4.5 7L21 7l-2 9H5z" />
                </svg>
                <p class="font-serif font-black text-2xl tracking-[.06em] text-slate-900">ZENORA</p>
                <p class="text-xs text-slate-500 mt-2 italic">Shop more, live better.</p>
              </div>
            </div>
          </div>
        </section>

        <!-- ── CTA ── -->
        <div class="text-center pt-4">
          <RouterLink to="/products" class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-black text-white font-semibold text-sm transition-all hover:shadow-xl hover:-translate-y-0.5 active:scale-[.97]">
            {{ $t('about.backToShop') }}
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"/></svg>
          </RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>