import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// base relativa: el sitio funciona con cualquier nombre de repositorio en GitHub Pages.
export default defineConfig({
  base: './',
  plugins: [vue()],
})
