<script setup>
import { RouterLink } from 'vue-router'
</script>

<template>
  <div class="page-container">
    <div class="card-surface overflow-hidden">
      <div
        class="relative bg-gradient-to-br from-orange-600 via-orange-700 to-red-700 px-8 py-12 md:px-16 md:py-20 text-white">
        <div class="relative z-10 max-w-2xl">
          <h1 class="text-3xl md:text-4xl font-bold tracking-tight">{{ $t('contact.title') }}</h1>
          <p class="mt-3 text-orange-100 md:text-lg">
            {{ $t('contact.subtitle') }}
          </p>
        </div>
        <div class="absolute inset-0 opacity-10">
          <div class="absolute top-10 right-10 w-72 h-72 bg-white rounded-full blur-3xl"></div>
          <div class="absolute bottom-10 left-10 w-96 h-96 bg-orange-300 rounded-full blur-3xl"></div>
        </div>
      </div>

      <div class="p-6 md:p-10">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <!-- Left column: contact info -->
          <div class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="card-surface p-5 card-hover hover:border-orange-200 animate-slide-up stagger-1 group">
                <div class="flex items-start gap-3">
                  <div
                    class="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-50 to-red-50 text-orange-600 group-hover:from-orange-600 group-hover:to-red-600 group-hover:text-white transition-all duration-300">
                    <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75"
                        d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                  </div>
                  <div>
                    <p class="text-sm font-semibold text-slate-900">{{ $t('contact.phone') }}</p>
                    <p class="mt-1 text-sm text-slate-700">0715714175</p>
                    <p class="mt-0.5 text-sm text-slate-700">+855 715714175</p>
                  </div>
                </div>
              </div>

              <div class="card-surface p-5 card-hover hover:border-orange-200 animate-slide-up stagger-2 group">
                <div class="flex items-start gap-3">
                  <div
                    class="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-50 to-red-50 text-orange-600 group-hover:from-orange-600 group-hover:to-red-600 group-hover:text-white transition-all duration-300">
                    <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75"
                        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <p class="text-sm font-semibold text-slate-900">{{ $t('contact.email') }}</p>
                    <p class="mt-1 text-sm text-slate-700 break-all">seyha.ny@student.passerellesnumeriques.org</p>
                  </div>
                </div>
              </div>

              <div class="card-surface p-5 card-hover hover:border-orange-200 animate-slide-up stagger-3 group">
                <div class="flex items-start gap-3">
                  <div
                    class="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-50 to-red-50 text-orange-600 group-hover:from-orange-600 group-hover:to-red-600 group-hover:text-white transition-all duration-300">
                    <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75"
                        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75"
                        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <div>
                    <p class="text-sm font-semibold text-slate-900">{{ $t('contact.location') }}</p>
                    <p class="mt-1 text-sm text-slate-700 leading-relaxed">BP 511, Phum Tropeang Chhuk (Borey Sorla)
                      Sangtak, Street 371, Phnom Penh</p>
                  </div>
                </div>
              </div>

              <div class="card-surface p-5 card-hover hover:border-orange-200 animate-slide-up stagger-4 group">
                <div class="flex items-start gap-3">
                  <div
                    class="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-50 to-red-50 text-orange-600 group-hover:from-orange-600 group-hover:to-red-600 group-hover:text-white transition-all duration-300">
                    <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75"
                        d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                  </div>
                  <div>
                    <p class="text-sm font-semibold text-slate-900">{{ $t('contact.telegram') }}</p>
                    <p class="mt-1 text-sm text-slate-700">+855 715714175</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Right column: map -->
          <div class="flex flex-col gap-3">
            <h2 class="text-lg font-bold text-slate-900">{{ $t('contact.mapTitle') }}</h2>
            <div
              class="card-surface overflow-hidden border border-slate-200 rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-orange-200/60">
              <div
                class="relative w-full h-[360px] md:h-[460px] lg:h-full min-h-[360px] transition-transform duration-500 hover:scale-[1.02]">
                <iframe title="SH_store location"
                  src="https://www.openstreetmap.org/export/embed.html?bbox=104.8700%2C11.5500%2C104.9200%2C11.5900&layer=mapnik&marker=11.5700%2C104.8950"
                  class="absolute inset-0 h-full w-full border-0" loading="lazy" allowfullscreen></iframe>
              </div>
            </div>
            <p class="text-xs text-slate-500">
              {{ $t('contact.mapRef') }}
            </p>
          </div>
        </div>

        <div class="mt-8 flex flex-wrap items-center gap-3">
          <RouterLink to="/" class="btn-primary">{{ $t('contact.backToShop') }}</RouterLink>
          <a class="btn-secondary" :href="`mailto:${'seyha.ny@student.passerellesnumeriques.org'}`">{{
            $t('contact.emailUs') }}</a>
        </div>
      </div>
    </div>
  </div>
</template>
