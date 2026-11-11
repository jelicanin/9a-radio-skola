import { defineConfig } from 'vite';
export default defineConfig({base:'./', publicDir:false, build:{outDir:'dist', rollupOptions:{output:{entryFileNames:'assets/app.js',chunkFileNames:'assets/[name]-[hash].js',assetFileNames:'assets/[name][extname]'}}}});
