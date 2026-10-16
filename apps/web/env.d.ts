/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

interface ImportMetaEnv {
  /** 后端接口基础地址，默认 /api；跨域时填完整地址 */
  readonly VITE_API_BASE_URL?: string
  /** 请求超时（毫秒），默认 15000 */
  readonly VITE_API_TIMEOUT?: string
  /** 开发环境代理目标，配置后 /api 前缀请求转发到该地址（仅 vite dev server 生效） */
  readonly VITE_API_TARGET?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
