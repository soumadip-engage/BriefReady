import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), {
    name: 'allow-local-hmr',
    apply: 'serve',
    transformIndexHtml(html) {
      return html.replace("connect-src https:", "connect-src 'self' https:");
    },
  }],
  build: {
    rollupOptions: { input: ['index.html','device.html'] },
    outDir: 'dist',
    sourcemap: false,
    target: 'es2022',
  },
  server: {
    port: 5173,
    strictPort: false,
  },
  preview: {
    port: 4173,
    strictPort: true,
  },
});
