import { defineConfig } from 'vite';

export default defineConfig({
  base: '/',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/exceljs')) return 'vendor-excel';
          if (id.includes('node_modules/docx') || id.includes('node_modules/pizzip') || id.includes('node_modules/jszip')) {
            return 'vendor-docx';
          }
          if (id.includes('node_modules/dexie')) return 'vendor-dexie';
        },
      },
    },
  },
});
