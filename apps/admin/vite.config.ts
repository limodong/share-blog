import { fileURLToPath, URL } from 'node:url'

import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')

  return {
    // 生产环境部署到 /admin 子路径，开发环境保持根路径
    base: command === 'build' ? '/admin/' : '/',
    plugins: [vue()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
        // 注意：更具体的路径必须排在前面，否则会被 '@blog/shared' 前缀先命中
        '@blog/shared/styles': fileURLToPath(
          new URL('../../packages/shared/src/styles', import.meta.url),
        ),
        '@blog/shared': fileURLToPath(
          new URL('../../packages/shared/src/index.ts', import.meta.url),
        ),
      },
    },
    server: {
      port: 5174,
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
