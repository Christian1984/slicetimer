import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: '/slicetimer/',
  plugins: [
    VitePWA({
      // "prompt" without a prompt: a new version waits until every open copy of the app is closed.
      registerType: 'prompt',
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2}'] },
      manifest: {
        name: 'SliceTimer',
        short_name: 'SliceTimer',
        description: 'A visual countdown timer.',
        display: 'standalone',
        background_color: '#dfe9e0',
        theme_color: '#dfe9e0',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
});
