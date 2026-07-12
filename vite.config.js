/// <reference types="vitest" />
import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  const apiBase = env.VITE_API_BASE || 'http://127.0.0.1'

  return {
    plugins: [
      vue(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.svg', 'icon.svg', 'icon-192x192.png', 'icon-512x512.png', 'apple-touch-icon.png'],
        manifest: {
          name: 'SH_store — Shop More, Live Better',
          short_name: 'SH_store',
          description:
            'Your one-stop shop for everything you need — great prices, fast delivery, and a shopping experience you\'ll love.',
          theme_color: '#4f46e5',
          background_color: '#f8fafc',
          display: 'standalone',
          orientation: 'portrait-primary',
          scope: '/',
          start_url: '/',
          lang: 'en',
          categories: ['shopping', 'ecommerce'],
          icons: [
            {
              src: 'icon-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: 'icon-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: 'icon-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
            {
              src: 'icon.svg',
              sizes: '512x512',
              type: 'image/svg+xml',
              purpose: 'any',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2,json}'],
          navigateFallback: 'index.html',
          navigateFallbackDenylist: [/^\/api/, /^\/storage/],
          runtimeCaching: [
            {
              urlPattern: /^https?:\/\/.*\/api\/.*/i,
              handler: 'NetworkFirst',
              options: {
                cacheName: 'api-cache',
                expiration: {
                  maxEntries: 50,
                  maxAgeSeconds: 60 * 60 * 24, // 24 hours
                },
                networkTimeoutSeconds: 5,
              },
            },
            {
              urlPattern: /^https?:\/\/.*\/storage\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'storage-images',
                expiration: {
                  maxEntries: 100,
                  maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: false,
          type: 'module',
          navigateFallbackAllowlist: [/^index.html$/],
        },
      }),
    ],
    server: {
      host: '0.0.0.0',
      port: 5173,
      proxy: {
        '/api': {
          target: apiBase,
          changeOrigin: true,
          secure: false,
        },
        '/storage': {
          target: apiBase,
          changeOrigin: true,
          secure: false,
        },
      },
    },
    preview: {
      host: '0.0.0.0',
      port: 5173,
    },
    test: {
      environment: 'jsdom',
      globals: true,
      include: ['src/**/*.test.js'],
      setupFiles: ['vitest.setup.js'],
    },
    define: {
      'import.meta.env.VITE_STORAGE_URL': '"/storage"',
      'import.meta.env.VITE_CDN_BASE_URL': '""',
    },
  }
})
