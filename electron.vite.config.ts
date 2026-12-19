import { resolve } from 'path'
import { defineConfig } from 'electron-vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  main: {
    build: { externalizeDeps: { exclude: ['yaml'] } },
    resolve: { alias: { '@shared': resolve('src/shared') } }
  },
  preload: {
    build: { externalizeDeps: true }
  },
  renderer: {
    build: { minify: true },
    resolve: { alias: { '@shared': resolve('src/shared') } },
    plugins: [react()]
  }
})
