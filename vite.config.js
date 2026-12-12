import { defineConfig } from 'vite'
export default defineConfig({
  build: {
    target: 'es2022',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('three/build/three.core')) return 'core'
          if (id.includes('three/build/three.module')) return 'renderer'
          if (id.includes('three/examples/')) return 'effects'
        },
      },
    },
  },
})
