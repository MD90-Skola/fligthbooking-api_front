// vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,          // FRONTEND-porten (inte 8080)
    strictPort: true,
    proxy: {

      '/api': {
        target: 'http://localhost:8080', // BACKEND
        changeOrigin: true
      },

      "/images": {
        target: "http://localhost:8080",
        changeOrigin: true,
      }

    }
  },
  optimizeDeps: { force: true }
})
