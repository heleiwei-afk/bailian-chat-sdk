import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [
    vue(),
    react({
      include: /\.(tsx|jsx)$/,  // 只对 .tsx/.jsx 文件使用 React 插件
    }),
  ],
  server: {
    port: 4001,
  },
});
