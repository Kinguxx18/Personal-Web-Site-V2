import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { devApiPlugin } from './server/devApiPlugin.ts'

// https://vite.dev/config/
//
// devApiPlugin serves POST /api/contact, but only inside the dev server
// (`npm run dev`). `npm run build` outputs static files with no API, so the
// production site needs the handler deployed separately (see DEPLOYMENT.md).
export default defineConfig({
  plugins: [react(), devApiPlugin()],
})
