import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

const page = process.env.CLAUDE_PAGE === '1' // the private Claude page "Chela preview"

export default defineConfig({
  define: { __NO_LOGIN__: JSON.stringify(page) }, // that page cannot talk to Supabase
  plugins: [
    react(),
    // Makes the app installable, and lets it open without internet.
    VitePWA({
      disable: page, // it cannot be installed either
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'icon-180.png'],
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2}'] },
      manifest: {
        id: '/',
        name: 'Chela',
        short_name: 'Chela',
        description: 'One small task a day.',
        start_url: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#080A10',
        theme_color: '#080A10',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-mask-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
