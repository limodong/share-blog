import { fileURLToPath, URL } from 'node:url'

import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import UnoCSS from 'unocss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')

  return {
    plugins: [vue(), UnoCSS()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
        // 注意：更具体的路径必须排在前面，否则会被 '@blog/shared' 前缀先命中
        // （正文排版样式与后台共用同一份，见 packages/shared/src/styles/article.css）
        '@blog/shared/styles': fileURLToPath(
          new URL('../../packages/shared/src/styles', import.meta.url),
        ),
        // 共享包直接引用源码，改动即时生效，无需先构建
        '@blog/shared': fileURLToPath(
          new URL('../../packages/shared/src/index.ts', import.meta.url),
        ),
      },
    },
    server: {
      port: 5173,
      host: '127.0.0.1',
      // 配置 VITE_API_TARGET 后，/api 前缀的请求转发到后端并去掉 /api 前缀
      proxy: env.VITE_API_TARGET
        ? {
            '/api': {
              target: env.VITE_API_TARGET,
              changeOrigin: true,
              rewrite: (path) => path.replace(/^\/api/, ''),
            },
          }
        : undefined,
    },
  }
})
