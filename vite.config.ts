import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// Vite proxy solves CORS for browser → MaaS API calls in development.
// In production, move calls to a backend server and never expose the API key in the bundle.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const targetUrl = env.VITE_MAAS_TARGET_URL

  if (!targetUrl) {
    throw new Error('VITE_MAAS_TARGET_URL is not set in .env.local')
  }

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': {
          target: targetUrl,
          changeOrigin: true,
          secure: true,
          rewrite: (path) => path.replace(/^\/api/, ''),
        },
      },
    },
  }
})
