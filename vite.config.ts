import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { seoPlugin } from './scripts/seo';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  return {
    plugins: [
      react(),
      tailwindcss(),
      seoPlugin(process.env.VITE_PUBLIC_SITE_URL ?? env.VITE_PUBLIC_SITE_URL),
    ],
    base: process.env.VITE_BASE_PATH || '/',
    build: { outDir: 'dist', sourcemap: false },
  };
});
