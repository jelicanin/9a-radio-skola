import { fileURLToPath } from 'node:url';
import { defineConfig, normalizePath } from 'vite';
import { loadApprovedCompanions } from './scripts/approved-companions.mjs';

const companionsId = 'virtual:approved-question-companions';
const resolvedCompanionsId = '\0' + companionsId;
const privateFiles = normalizePath(fileURLToPath(new URL('./.local/**', import.meta.url)));

export default defineConfig(async ({ isPreview }) => {
  const companions = isPreview ? {} : await loadApprovedCompanions();
  return {
    base: './',
    publicDir: false,
    server: {
      fs: {
        deny: [
          '.env', '.env.*', '*.{crt,pem,key,p12,pfx,cer,der}', '.npmrc', '.yarnrc.yml', '**/.git/**',
          privateFiles, '**/data/learning-companion-approvals.json',
        ],
      },
    },
    define: { __APPROVED_COMPANION_IDS__: JSON.stringify(Object.keys(companions)) },
    plugins: [{
      name: 'approved-question-companions',
      resolveId(id) {
        if (id === companionsId) return resolvedCompanionsId;
      },
      load(id) {
        if (id === resolvedCompanionsId) return `export default ${JSON.stringify(companions)};`;
      },
    }],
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
  };
});
