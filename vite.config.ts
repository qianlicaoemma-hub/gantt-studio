import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// 部署在子路径时设置环境变量，例如 GitHub Pages 项目站：VITE_BASE=/仓库名/
// 根域名或 Vercel/Netlify 默认子域使用默认的 "/"
const base = process.env.VITE_BASE?.replace(/\/?$/, '/') ?? '/'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base,
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
  },
  preview: {
    host: true,
    port: 4173,
  },
})
