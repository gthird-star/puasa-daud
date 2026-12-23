import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons.svg', 'bg-pattern.svg'],
      manifest: {
        name: 'Puasa Daud',
        short_name: 'Puasa Daud',
        description: 'Aplikasi manajemen ibadah Puasa Daud',
        theme_color: '#4A6B53',
        background_color: '#FBF9F4',
        display: 'standalone',
        icons: [
          {
            src: 'pwa-512x512.svg',
            sizes: '512x512',
            type: 'image/svg+xml'
          },
          {
            src: 'pwa-512x512.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'any maskable'
          }
        ]
      }
    })
  ],
  base: '/puasa-daud/',
}))
