import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        home: resolve(__dirname, 'index.html'),
        grandtarotvelvet: resolve(__dirname, 'grandtarotvelvet/index.html'),
        gtvpiece: resolve(__dirname, 'grandtarotvelvet/piece/index.html'),
        about: resolve(__dirname, 'about/index.html'),
        nomadsinorbit: resolve(__dirname, 'nomadsinorbit/index.html'),
        nomadsinorbitauction: resolve(__dirname, 'nomadsinorbitauction/index.html'),
      },
    },
  },
})
