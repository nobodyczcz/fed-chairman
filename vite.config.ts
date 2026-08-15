import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base './' so the built app works at any GitHub Pages path
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
