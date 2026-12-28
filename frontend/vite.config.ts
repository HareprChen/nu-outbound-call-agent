import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
// `base`: the app's sub-path. `/` everywhere except the GitHub Pages demo build
// (`npm run build:pages`), which serves the app under /nu-outbound-call-agent/app/, below
// the project page (`site/`).
export default defineConfig(({ mode }) => ({
  base: mode === 'pages' ? '/nu-outbound-call-agent/app/' : '/',
  plugins: [react()],
}))
