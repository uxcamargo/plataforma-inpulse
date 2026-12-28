import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Base relativa: o site funciona em qualquer subpasta, como no GitHub Pages.
export default defineConfig({ base: './', plugins: [react()] });
