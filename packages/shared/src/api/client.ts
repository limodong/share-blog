import axios, { AxiosError, AxiosHeaders } from 'axios'
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios'
import type { ApiResponse } from '../types'

/**
 * 基于 axios 的 HTTP 客户端。
 *
 * 对接后端（share-blog-server，Spring Boot + Sa-Token）的约定：
 * - 统一响应体 `{ code, message, data }`，**成功码为 200**（ResultCode.SUCCESS）
 * - HTTP 状态恒为 200，业务成败由 `code` 区分（401 未登录、403 无权限、4000 业务失败…）
 * - 登录态通过请求头 `satoken: <tokenValue>` 传递，无 Bearer 前缀
 *
 * 响应拦截器会直接把 `data` 解包出来，因此业务代码拿到的就是最终数据：
 *
 * ```ts
 * const page = await http.get<PageResult<Post>>('/article/page', { params: { page: 1 } })
 * ```
 */

/* ------------------------------ 配置 ------------------------------ */

/** 登录 token 在 localStorage 中的键名（与后台 auth store 保持一致） */
const TOKEN_KEY = 'blog_admin_token'

/** HTTP 客户端配置 */
export interface ApiConfig {
  /** 接口基础地址，如 https://api.example.com；留空表示同源 */
  baseUrl: string
  /** 请求超时（毫秒） */
  timeout: number
  /** 附加请求头（对所有请求生效） */
  headers: Record<string, string>
  /** 取 token 的函数，默认读 localStorage 的 blog_admin_token */
  getToken: () => string | null
  /** 携带 token 的请求头名；后端为 Sa-Token，默认 satoken */
  tokenHeader: string
  /** token 前缀，如 'Bearer '；Sa-Token 无前缀，默认空串 */
  tokenPrefix: string
  /** 业务成功码；后端 ResultCode.SUCCESS 为 200 */
  successCode: number
  /** 是否携带跨域 cookie */
  withCredentials: boolean
}

const config: ApiConfig = {
  baseUrl: '',
  timeout: 15000,
  headers: {},
  getToken: () => {
    try {
      return localStorage.getItem(TOKEN_KEY)
    } catch {
      return null
    }
  },
  tokenHeader: 'satoken',
  tokenPrefix: '',
  successCode: 200,
  withCredentials: false,
}

/** 修改客户端配置（在应用入口调用一次即可） */
export function configureApi(patch: Partial<ApiConfig>): void {
  Object.assign(config, patch)
}

/** 读取当前配置（只读快照） */
export function getApiConfig(): Readonly<ApiConfig> {
  return config
}

/* ------------------------------ 错误 ------------------------------ */

/** 错误分类，便于调用方按类型分流处理 */
export type ApiErrorType =
  /** HTTP 200 但业务码非成功 */
  | 'business'
  /** 4xx / 5xx */
  | 'http'
  /** 超时 */
  | 'timeout'
  /** 断网、DNS 失败、CORS 拦截等 */
  | 'network'
  /** 主动取消 */
  | 'cancel'
  | 'unknown'

export interface ApiErrorInit {
  type?: ApiErrorType
  /** 业务码；无业务码时退化为 HTTP 状态码 */
  code?: number
  /** HTTP 状态码 */
  status?: number
  /** 后端返回的原始数据（便于表单回填等场景） */
  data?: unknown
  /** 原始异常对象 */
  original?: unknown
}

/** 统一的业务错误 */
export class ApiError extends Error {
  readonly type: ApiErrorType
  readonly code: number
  readonly status?: number
  readonly data?: unknown
  readonly original?: unknown

  constructor(message: string, init: ApiErrorInit = {}) {
    super(message)
    this.name = 'ApiError'
    this.type = init.type ?? 'unknown'
    this.code = init.code ?? -1
    this.status = init.status
    this.data = init.data
    this.original = init.original
  }

  /**
   * 登录态失效（需要重新登录）。
   * 后端 HTTP 恒 200，未登录时以业务码 401 返回，故这里同时判断 code 与 status。
   */
  get isUnauthorized(): boolean {
    return this.status === 401 || this.code === 401
  }
}

/** 类型守卫：判断是否为 ApiError */
export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}

/* ------------------------------ 全局钩子 ------------------------------ */

type ApiErrorHandler = (error: ApiError) => void

let unauthorizedHandler: ApiErrorHandler | null = null
let globalErrorHandler: ApiErrorHandler | null = null

/**
 * 注册 401 未授权处理（如：清理登录态并跳转登录页）。
 * 传 null 可取消注册。
 */
export function setUnauthorizedHandler(handler: ApiErrorHandler | null): void {
  unauthorizedHandler = handler
}

/**
 * 注册全局错误处理（如：统一弹 message 提示）。
 * 主动取消（type === 'cancel'）的请求不会触发。传 null 可取消注册。
 */
export function setErrorHandler(handler: ApiErrorHandler | null): void {
  globalErrorHandler = handler
}

/* ------------------------------ 内部工具 ------------------------------ */

/** 判断是否为后端统一响应结构 */
function isEnvelope(value: unknown): value is ApiResponse<unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'code' in value &&
    typeof (value as { code: unknown }).code === 'number'
  )
}

function isFormData(value: unknown): boolean {
  return typeof FormData !== 'undefined' && value instanceof FormData
}

/** 把任意异常归一化为 ApiError */
function toApiError(error: unknown): ApiError {
  if (isApiError(error)) return error

  if (axios.isAxiosError(error)) {
    const err = error as AxiosError

    // 主动取消
    if (axios.isCancel(err) || err.code === 'ERR_CANCELED') {
      return new ApiError('请求已取消', { type: 'cancel', original: err })
    }

    // 超时
    if (err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT') {
      return new ApiError(`请求超时（${config.timeout}ms）`, { type: 'timeout', original: err })
    }

    // 有响应：HTTP 层错误
    if (err.response) {
      const { status, data } = err.response
      const envelope = data as Partial<ApiResponse<unknown>> | undefined
      const message =
        (typeof envelope?.message === 'string' && envelope.message) || `请求失败：${status}`
      const code = typeof envelope?.code === 'number' ? envelope.code : status
      return new ApiError(message, {
        type: 'http',
        code,
        status,
        data: envelope?.data ?? data,
        original: err,
      })
    }

    // 无响应：网络层
    return new ApiError(err.message || '网络异常，请检查网络连接', {
      type: 'network',
      original: err,
    })
  }

  if (error instanceof Error) {
    return new ApiError(error.message, { type: 'unknown', original: error })
  }
  return new ApiError(String(error ?? '未知错误'), { type: 'unknown', original: error })
}

/** 统一分发错误到全局钩子 */
function dispatchError(error: ApiError): void {
  if (error.isUnauthorized) unauthorizedHandler?.(error)
  if (error.type !== 'cancel') globalErrorHandler?.(error)
}

/** 解包统一响应结构 */
function unwrapResponse(response: AxiosResponse): unknown {
  const payload = response.data
  if (!isEnvelope(payload)) return payload

  if (payload.code !== config.successCode) {
    throw new ApiError(payload.message || `接口返回异常（code ${payload.code}）`, {
      type: 'business',
      code: payload.code,
      status: response.status,
      data: payload.data,
    })
  }
  return payload.data
}

/* ------------------------------ 实例与拦截器 ------------------------------ */

/**
 * 惰性创建 axios 实例。
 *
 * 刻意不在模块顶层创建：`@blog/shared` 是 barrel 导出，展示端（apps/web）
 * 只用其中的数据与类型，若此处存在模块级副作用（axios.create + 注册拦截器），
 * 打包器就无法摇树剔除，会把 axios 白白打进展示端产物。改为按需创建后，
 * 未调用请求方法的应用可以完整剔除这一层。
 */
let cachedInstance: AxiosInstance | null = null

function createInstance(): AxiosInstance {
  const instance = axios.create()

  instance.interceptors.request.use((cfg) => {
    const headers = AxiosHeaders.from(cfg.headers)

    // 基础配置每次下发，保证 configureApi 改动即时生效
    cfg.baseURL = config.baseUrl
    cfg.timeout = config.timeout
    cfg.withCredentials = config.withCredentials

    // 附加全局请求头
    Object.entries(config.headers).forEach(([key, value]) => headers.set(key, value))

    // 默认 JSON 请求体（FormData 交给浏览器自动带 boundary）
    if (cfg.data !== undefined && !isFormData(cfg.data) && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json')
    }

    // 注入登录态（Sa-Token：请求头 satoken: <tokenValue>）
    const token = config.getToken()
    if (token) headers.set(config.tokenHeader, `${config.tokenPrefix}${token}`)
    else headers.delete(config.tokenHeader)

    cfg.headers = headers
    return cfg
  })

  instance.interceptors.response.use(
    (response) => {
      try {
        // 拦截器统一解包，业务侧直接拿到 data
        return unwrapResponse(response) as unknown as AxiosResponse
      } catch (error) {
        const apiError = toApiError(error)
        dispatchError(apiError)
        return Promise.reject(apiError)
      }
    },
    (error) => {
      const apiError = toApiError(error)
      dispatchError(apiError)
      return Promise.reject(apiError)
    },
  )

  return instance
}

/** 获取已配置好的 axios 实例（首次调用时创建） */
export function getAxiosInstance(): AxiosInstance {
  cachedInstance ??= createInstance()
  return cachedInstance
}

/* ------------------------------ 请求方法 ------------------------------ */

/** 通用请求：泛型即解包后的业务数据类型 */
export function request<T = unknown>(cfg: AxiosRequestConfig): Promise<T> {
  return getAxiosInstance().request(cfg) as unknown as Promise<T>
}

function get<T = unknown>(url: string, cfg?: AxiosRequestConfig): Promise<T> {
  return request<T>({ ...cfg, url, method: 'GET' })
}

function post<T = unknown>(url: string, data?: unknown, cfg?: AxiosRequestConfig): Promise<T> {
  return request<T>({ ...cfg, url, method: 'POST', data })
}

function put<T = unknown>(url: string, data?: unknown, cfg?: AxiosRequestConfig): Promise<T> {
  return request<T>({ ...cfg, url, method: 'PUT', data })
}

function patch<T = unknown>(url: string, data?: unknown, cfg?: AxiosRequestConfig): Promise<T> {
  return request<T>({ ...cfg, url, method: 'PATCH', data })
}

function del<T = unknown>(url: string, cfg?: AxiosRequestConfig): Promise<T> {
  return request<T>({ ...cfg, url, method: 'DELETE' })
}

/**
 * 便捷方法集合，推荐业务代码统一从这里调用：
 *
 * ```ts
 * http.get<PageResult<Post>>('/posts', { params: { page: 1 } })
 * http.post<Post>('/posts', payload)
 * ```
 */
export const http = { request, get, post, put, patch, del }
