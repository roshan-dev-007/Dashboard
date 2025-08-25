import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
// https://vite.dev/config/
export default defineConfig({
  server: {
    proxy: {
      '/wallet/api/v1': {
        target: 'http://64.227.189.27',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/wallet\/api\/v1/, '/wallet/api/v1'),
      },
      '/transaction_history': {
        target: 'https://dev.expressfintech.in',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/transaction_history/, '/transaction_history'),
      },
    },
  },
  plugins: [react() , tailwindcss()],
  
})
