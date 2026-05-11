import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
        ws: true,
        configure: (proxy) => {
          proxy.on('error', (err) => console.log('[proxy error]', err))
          proxy.on('proxyReq', (_, req) => console.log('[proxy →]', req.method, req.url))
        }
      }
    }
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  }
})
