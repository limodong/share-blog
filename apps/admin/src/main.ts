import { createApp } from 'vue'
import { createPinia } from 'pinia'
import Antd from 'ant-design-vue'
import 'ant-design-vue/dist/reset.css'

import App from './App.vue'
import router from './router'
import { configureApi, setErrorHandler, setUnauthorizedHandler } from '@blog/shared'
import { useAuthStore } from './stores/auth'
import './styles/index.css'

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(Antd)

/* ------------------------------ axios 初始化 ------------------------------ */

/** 读取超时配置，非法值回退默认 */
function readTimeout(): number {
  const raw = import.meta.env.VITE_API_TIMEOUT
  const parsed = Number(raw)
  return raw && Number.isFinite(parsed) && parsed > 0 ? parsed : 15000
}

configureApi({
  // 默认 /api（开发环境走 vite 代理，生产由网关/nginx 转发）；
  // 跨域后端直接配 VITE_API_BASE_URL 完整地址即可
  baseUrl: import.meta.env.VITE_API_BASE_URL ?? '/api',
  timeout: readTimeout(),
})

// 登录态失效：清理本地登录信息并回到登录页
setUnauthorizedHandler(() => {
  const auth = useAuthStore()
  // token 已失效，无需再调登出接口，直接清本地状态
  auth.clear()

  const current = router.currentRoute.value
  if (current.name !== 'login') {
    router.replace({ name: 'login', query: { redirect: current.fullPath } })
  }
})

// 兜底日志：页面已自行 message 提示，这里只记录，避免重复弹窗。
// 若希望改为全局统一提示，把各页面的 message.error 去掉后在此调用 message.error 即可。
if (import.meta.env.DEV) {
  setErrorHandler((error) => {
    console.warn(`[api] ${error.type} (code=${error.code}) ${error.message}`, error)
  })
}

app.mount('#app')
