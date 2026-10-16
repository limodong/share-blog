import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import { configureApi, setErrorHandler } from '@blog/shared'
import './styles/index.css'

const app = createApp(App)

app.use(createPinia())
app.use(router)

/* ------------------------------ axios 初始化 ------------------------------ */

/** 读取超时配置，非法值回退默认 */
function readTimeout(): number {
  const raw = import.meta.env.VITE_API_TIMEOUT
  const parsed = Number(raw)
  return raw && Number.isFinite(parsed) && parsed > 0 ? parsed : 15000
}

configureApi({
  // 默认 /api（开发环境走 vite 代理，生产由网关/nginx 转发）
  baseUrl: import.meta.env.VITE_API_BASE_URL ?? '/api',
  timeout: readTimeout(),
})

// 展示端只读接口，无需登录态；错误由各页面自行展示，这里仅记录日志
if (import.meta.env.DEV) {
  setErrorHandler((error) => {
    console.warn(`[api] ${error.type} (code=${error.code}) ${error.message}`, error)
  })
}

app.mount('#app')
