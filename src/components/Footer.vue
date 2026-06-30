<script setup>
import { RouterLink } from 'vue-router'
import Logo from './Logo.vue'
</script>

<template>
  <footer class="border-t border-slate-200 bg-white mt-auto">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-12">
        <div class="col-span-2 md:col-span-1">
          <Logo />
          <p class="mt-4 text-sm text-slate-600 max-w-xs leading-relaxed">
            {{ $t('footer.tagline') }}
          </p>
        </div>
        <div>
          <h4 class="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">{{ $t('footer.shop') }}</h4>
          <ul class="space-y-3 text-sm">
            <li><RouterLink to="/products" class="link-underline text-slate-600 hover:text-[#FF4B3E] transition-colors duration-200 inline-block">{{ $t('footer.allProducts') }}</RouterLink></li>
            <li><RouterLink to="/wishlist" class="link-underline text-slate-600 hover:text-[#FF4B3E] transition-colors duration-200 inline-block">{{ $t('sidebar.wishlist') }}</RouterLink></li>
            <li><RouterLink to="/cart" class="link-underline text-slate-600 hover:text-[#FF4B3E] transition-colors duration-200 inline-block">{{ $t('sidebar.cart') }}</RouterLink></li>
          </ul>
        </div>
        <div>
          <h4 class="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">{{ $t('footer.company') }}</h4>
          <ul class="space-y-3 text-sm">
            <li><RouterLink to="/about" class="link-underline text-slate-600 hover:text-[#FF4B3E] transition-colors duration-200 inline-block">{{ $t('nav.about') }}</RouterLink></li>
            <li><RouterLink to="/contact" class="link-underline text-slate-600 hover:text-[#FF4B3E] transition-colors duration-200 inline-block">{{ $t('nav.contact') }}</RouterLink></li>
          </ul>
        </div>
        <div>
          <h4 class="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">{{ $t('footer.account') }}</h4>
          <ul class="space-y-3 text-sm">
            <li><RouterLink to="/orders" class="link-underline text-slate-600 hover:text-[#FF4B3E] transition-colors duration-200 inline-block">{{ $t('nav.myOrders') }}</RouterLink></li>
            <li><RouterLink to="/profile" class="link-underline text-slate-600 hover:text-[#FF4B3E] transition-colors duration-200 inline-block">{{ $t('nav.profile') }}</RouterLink></li>
          </ul>
        </div>
      </div>
      <div class="mt-12 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
        <p class="text-sm text-slate-500">{{ $t('footer.copyright') }}</p>
        <p class="text-xs text-slate-400 uppercase tracking-widest font-medium">{{ $t('footer.slogan') }}</p>
      </div>
    </div>
  </footer>
</template>
