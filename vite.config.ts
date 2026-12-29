import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// host: true opens the dev server to other devices on the same Wi-Fi (phone testing).
export default defineConfig({
  plugins: [react()],
  server: { host: true, port: 5173, strictPort: true },
})
