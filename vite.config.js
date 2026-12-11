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
  },
});
