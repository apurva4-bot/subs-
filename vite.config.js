import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
// viteSingleFile puts JS and CSS inside index.html, so dist/index.html works on its own.
export default defineConfig({ plugins: [react(), tailwindcss(), viteSingleFile()] })
