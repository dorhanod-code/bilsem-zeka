import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon-hilal.svg', 'icon-hilal-192.png', 'icon-hilal-512.png'],
      manifest: {
        id: '/',
        name: 'BİLSEM Zeka Atölyesi',
        short_name: 'BİLSEM Zeka',
        description: 'BİLSEM hazırlık ve zeka oyunları atölyesi',
        lang: 'tr-TR',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'any',
        background_color: '#1e1b4b',
        theme_color: '#312e81',
        icons: [
          {
            src: '/icon-hilal-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable',
          },
          {
            src: '/icon-hilal-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,webp,woff2,webmanifest,mp3,wav}'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//, /^\/audio\//],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
      },
      devOptions: {
        enabled: true,
      },
    }),
  ],
  server: {
    hmr: false,
    ws: false,
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vendor-firestore',
              test: /[\\/]node_modules[\\/]@firebase[\\/]firestore[\\/]/,
              priority: 30,
            },
            {
              name: 'vendor-auth',
              test: /[\\/]node_modules[\\/]@firebase[\\/]auth[\\/]/,
              priority: 30,
            },
            {
              name: 'vendor-react',
              test: /[\\/]node_modules[\\/](?:react|react-dom|scheduler)[\\/]/,
              priority: 30,
            },
            {
              name: 'vendor-firebase',
              test: /[\\/]node_modules[\\/](?:firebase|@firebase)[\\/]/,
              priority: 10,
            },
            {
              name: 'vendor-icons',
              test: /[\\/]node_modules[\\/]lucide-react[\\/]/,
              priority: 10,
            },
          ],
        },
      },
    },
  },
});