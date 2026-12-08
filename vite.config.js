import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://event-yw9j.onrender.com',
        changeOrigin: true,
      },
    },
  },
})
