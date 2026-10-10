import type { ApiResponse } from '../types'

/** HTTP 客户端配置 */
export interface ApiConfig {
  /** 接口基础地址，如 https://api.example.com */
  baseUrl: string
  /** 请求超时（毫秒） */
  timeout: number
  /** 附加请求头 */
  headers: Record<string, string>
  /** 取 token 的函数，默认读 localStorage 的 blog_admin_token */
  getToken: () => string | null
}

const config: ApiConfig = {
  baseUrl: '',
  timeout: 10000,
  headers: {},
  getToken: () => {
    try {
      return localStorage.getItem('blog_admin_token')
    } catch {
      return null
    }
  },
}

/** 修改客户端配置（在应用入口调用一次即可） */
export function configureApi(patch: Partial<ApiConfig>): void {
  Object.assign(config, patch)
}

/** 读取当前配置（只读快照） */
export function getApiConfig(): Readonly<ApiConfig> {
  return config
}

/** 业务错误 */
export class ApiError extends Error {
  code: number
  constructor(message: string, code = -1) {
    super(message)
    this.name = 'ApiError'
    this.code = code
  }
}

/**
 * 通用请求方法。
 * 约定后端返回 { code, message, data } 结构，code 为 0 表示成功。
 * 目前项目默认走本地 mock（见 api/blog.ts），接入真实后端时把 baseUrl 配上即可。
 */
export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = config.getToken()
  const url = /^https?:\/\//.test(path) ? path : `${config.baseUrl}${path}`

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), config.timeout)

  try {
    const response = await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init.headers as Record<string, string> | undefined),
      },
    })

    if (!response.ok) {
      throw new ApiError(`请求失败：${response.status} ${response.statusText}`, response.status)
    }

    const payload = (await response.json()) as ApiResponse<T>
    if (typeof payload?.code === 'number' && payload.code !== 0) {
      throw new ApiError(payload.message || '接口返回异常', payload.code)
    }
    return (payload?.data ?? (payload as unknown as T)) as T
  } finally {
    clearTimeout(timer)
  }
}
