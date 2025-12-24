import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://ec2-3-137-207-13.us-east-2.compute.amazonaws.com:5050',
        changeOrigin: true,
      }
    }
  }
})