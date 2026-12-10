import path from "path"
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    proxy: {
      // O backend do Render não libera CORS para localhost; o proxy evita o bloqueio.
      "/api": {
        target: process.env.VITE_API_PROXY_TARGET || "https://aluguel360-backend.onrender.com",
        changeOrigin: true,
        secure: true,
      },
    },
  },
})
