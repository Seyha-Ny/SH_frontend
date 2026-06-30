<template>
  <div class="flex items-center gap-2 select-none group">
    <svg viewBox="0 0 48 48" class="h-9 w-9 shrink-0 transition-all duration-300 group-hover:scale-110" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="logo-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FF4B3E" />
          <stop offset="100%" stop-color="#FF6B5B" />
        </linearGradient>
        <filter id="logo-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#FF4B3E" flood-opacity="0.25"/>
        </filter>
      </defs>

      <circle cx="24" cy="24" r="22" fill="white" stroke="url(#logo-gradient)" stroke-width="2.5" filter="url(#logo-shadow)" />

      <g transform="translate(24 20)">
        <path d="M -4.5 4 C -4.5 0, -3 -4.5, 0 -4.5 C 3 -4.5, 4.5 0, 4.5 4" stroke="url(#logo-gradient)" stroke-width="2.2" stroke-linecap="round" fill="none" />
        <path d="M -7.5 4 L -7.5 12 C -7.5 15.5, -6 16, -4 16 L 4 16 C 6 16, 7.5 15.5, 7.5 12 L 7.5 4" stroke="url(#logo-gradient)" stroke-width="2.2" stroke-linejoin="round" fill="none" />
        <line x1="-6" y1="6" x2="6" y2="6" stroke="url(#logo-gradient)" stroke-width="1.2" stroke-linecap="round" opacity="0.2" />
        <rect x="-3.5" y="8.5" width="7" height="3.5" rx="1" fill="url(#logo-gradient)" opacity="0.1" />
      </g>
    </svg>

    <span class="hidden sm:inline-flex items-baseline gap-0.5 text-lg leading-none">
      <span class="font-extrabold tracking-tight text-[#FF4B3E]">SH</span>
      <span class="font-extrabold tracking-tight text-[#FF6B5B]/50">_</span>
      <span class="font-semibold text-[#FF4B3E]">store</span>
    </span>
  </div>
</template>

<script setup>
defineOptions({
  inheritAttrs: false,
})
</script>
