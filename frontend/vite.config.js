import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const policySafeDevEnvPlugin = {
  name: 'policy-safe-dev-env-replacement',
  enforce: 'pre',
  transform(code, id) {
    if (!id.includes('/node_modules/') || !code.includes('process.env.NODE_ENV')) return null
    return code.replaceAll('process.env.NODE_ENV', '"development"')
  },
}

export default defineConfig(({ command }) => ({
  plugins: [vue(), ...(command === 'serve' ? [policySafeDevEnvPlugin] : [])],
  resolve: {
    preserveSymlinks: true,
  },
  esbuild: false,
  optimizeDeps: {
    noDiscovery: true,
    include: [],
  },
  build: {
    minify: false,
    cssMinify: false,
  },
  server: {
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
}))
