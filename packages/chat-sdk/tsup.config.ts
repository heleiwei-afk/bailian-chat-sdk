import { defineConfig } from 'tsup';

export default defineConfig([
  {
    entry: ['src/index.ts'],
    format: ['cjs'],
    dts: true,
    splitting: false,
    sourcemap: true,
    clean: true,
    outDir: 'dist/cjs',
    outExtension: () => ({ js: '.js' }),
    external: ['react', 'react-dom', 'react-markdown', 'remark-gfm'],
  },
  {
    entry: ['src/index.ts'],
    format: ['esm'],
    dts: false,
    splitting: false,
    sourcemap: true,
    clean: false,
    outDir: 'dist/esm',
    outExtension: () => ({ js: '.js' }),
    external: ['react', 'react-dom', 'react-markdown', 'remark-gfm'],
  },
]);
