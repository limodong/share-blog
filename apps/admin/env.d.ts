/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

interface ImportMetaEnv {
  /** 展示端地址，用于后台「访问前台」入口 */
  readonly VITE_SITE_URL?: string
  /** 后端接口基础地址，接入真实接口时配置 */
  readonly VITE_API_BASE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
