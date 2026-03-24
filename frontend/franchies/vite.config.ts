import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

const API_GATE_WAY = 'https://api-gate-way.onrender.com'
const AUTH_SERVICE = 'https://auth-service-wq2a.onrender.com'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const API_GATEWAY = env.VITE_API_GATEWAY || 'https://api-gate-way.onrender.com'

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src'),
      },
    },
    server: {
      proxy: {
      '/api/auth-service': {
        target: AUTH_SERVICE,
        changeOrigin: true,
        secure: false,
        headers: {
          'ngrok-skip-browser-warning': '1',
        },
      },
      '/api': {
        target: API_GATE_WAY,
        changeOrigin: true,
        secure: false,
        headers: {
          'ngrok-skip-browser-warning': '1',
          },
        },
      }
    }
  }
})
