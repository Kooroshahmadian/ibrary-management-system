import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const { BACKEND_URL = 'http://127.0.0.1:8080' } = loadEnv(mode, process.cwd(), '')
  const proxy = Object.fromEntries(
    ['/api', '/login', '/logout'].map((path) => [path, { target: BACKEND_URL, autoRewrite: true }]),
  )
  return { plugins: [react()], server: { proxy }, preview: { proxy } }
})
