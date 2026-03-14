import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

// API Gateway – all requests are routed through this single endpoint
const API_GATEWAY = 'http://localhost:8084'

import path from 'path'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(process.cwd(), 'src'),
    },
  },
  server: {
    port: 5173,
    open: true,
    proxy: {
      '/api': {
        target: API_GATEWAY,
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
