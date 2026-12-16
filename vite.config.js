import { defineConfig } from 'vite';

// BASE_PATH portability: defaults to '/' on docs.minhtilab.com,
// or set BASE_PATH='/docs/' to relocate seamlessly under minhtilab.com/docs/
const rawBase = process.env.BASE_PATH || '/';
const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

export default defineConfig({
  base: normalizedBase,
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2022',
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/exceljs')) return 'vendor-exceljs';
          if (id.includes('node_modules/docx/') || id.includes('node_modules/docxtemplater')) return 'vendor-docx';
          if (id.includes('node_modules/jszip') || id.includes('node_modules/pizzip') || id.includes('node_modules/@xmldom')) {
            return 'vendor-ooxml-zip';
          }
          if (id.includes('node_modules/dexie')) return 'vendor-dexie';
        },
      },
    },
  },
});
