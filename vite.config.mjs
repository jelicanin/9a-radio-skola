import { fileURLToPath } from 'node:url';
import { defineConfig, normalizePath } from 'vite';

const privateFiles = normalizePath(fileURLToPath(new URL('./.local/**', import.meta.url)));

export default defineConfig({
  base: './',
  publicDir: false,
  server: {
    fs: {
      deny: [
        '.env', '.env.*', '*.{crt,pem,key,p12,pfx,cer,der}', '.npmrc', '.yarnrc.yml', '**/.git/**',
        privateFiles,
      ],
    },
  },
  build: {
    outDir: 'dist',
    rollupOptions: {
      output: {
        entryFileNames: 'assets/app.js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name][extname]',
      },
    },
  },
});
