import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

const API_GATE_WAY = 'https://api-gate-way.onrender.com'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],

  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },

  server: {
    proxy: {
      '/api': {
        target: API_GATE_WAY,
        changeOrigin: true,
        secure: false,
        headers: {
          'ngrok-skip-browser-warning': '1',
        },
      }
    }
  }
})