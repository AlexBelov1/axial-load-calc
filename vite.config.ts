import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// ВАЖНО: если репозиторий называется НЕ axial-load-calc,
// замени base на '/<имя-репозитория>/'
export default defineConfig({
  base: '/axial-load-calc/',
  build: { outDir: 'dist', target: 'es2020' },
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'Расчёт осевых нагрузок',
        short_name: 'Осевые нагрузки',
        description: 'Расчёт осевых нагрузок автопоезда по ПП РФ № 2200',
        theme_color: '#0f172a',
        background_color: '#0f172a',
        display: 'standalone',
        start_url: '.',
        scope: '.',
        lang: 'ru',
        icons: [
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'maskable' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}']
      }
    })
  ]
});
