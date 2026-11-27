import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'

export default defineConfig({
  plugins: [react()],
  build: {
    // the design kit lives in public/assets, so Vite's own bundle goes to dist/app
    assetsDir: 'app',
    rollupOptions: {
      input: { main: resolve('index.html'), admin: resolve('admin.html') },
    },
  },
  // the API (server/index.js) runs on :3001
  server: { proxy: { '/api': 'http://localhost:3001' } },
  preview: { proxy: { '/api': 'http://localhost:3001' } },
})
