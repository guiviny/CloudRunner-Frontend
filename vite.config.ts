import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    // O backend é outro projeto e precisa estar rodando na porta 8787
    // changeOrigin mantém o retorno do login na porta 8787, a cadastrada no Google
    proxy: { '/api': { target: 'http://localhost:8787', changeOrigin: true } },
  },
})
