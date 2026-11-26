import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
export default defineConfig({ plugins: [react(), tailwindcss()], build: {outDir:'dist/client', chunkSizeWarningLimit:700,rollupOptions:{output:{entryFileNames:'assets/app-[name]-[hash].js',chunkFileNames:'assets/app-[name]-[hash].js',assetFileNames:'assets/app-[name]-[hash][extname]'}}}, server:{host:'127.0.0.1'} });
