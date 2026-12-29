import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/** GitHub Pages serves 404.html for unknown paths. A copy of the app there lets inner screens open directly. */
const pagesFallback = (): Plugin => ({
  name: 'pages-fallback',
  enforce: 'post',
  generateBundle(_, bundle) {
    const page = bundle['index.html']
    if (page?.type === 'asset') this.emitFile({ type: 'asset', fileName: '404.html', source: page.source })
  },
})

export default defineConfig(({ command, isPreview }) => ({
  // The published site lives under the repository name; local development stays at the root.
  base: command === 'build' || isPreview ? '/FocusAcademy/' : '/',
  plugins: [react(), pagesFallback()],
  // host: true opens the dev server to other devices on the same Wi-Fi (phone testing).
  server: { host: true, port: 5173, strictPort: true },
}))
