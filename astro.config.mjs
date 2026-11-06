import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import guestbookPreview from './dev/guestbook-preview.mjs';

export default defineConfig({ output: 'static', devToolbar: { enabled: false }, integrations: [react()], vite: { plugins: [tailwindcss(), guestbookPreview()] } });
