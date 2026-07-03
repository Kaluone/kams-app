import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    // The PDF export engine (@react-pdf/renderer) is a large but lazy-loaded chunk;
    // raise the advisory limit so it doesn't flag on every build.
    chunkSizeWarningLimit: 1600,
  },
})
