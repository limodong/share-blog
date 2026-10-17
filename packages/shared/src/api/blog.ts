import type {
  AdminUser,
  Category,
  ContentStatus,
  DashboardStat,
  Moment,
  PageResult,
  Post,
} from '../types'
import { CATEGORIES, registerCategories } from '../constants'
import { http } from './client'

/**
 * 业务数据层。
 *
 * 全部走真实后端接口（share-blog-server）。接口契约见 `./client.ts`：
 * 统一响应体 `{ code, message, data }`，成功码 200，拦截器已解包，
 * 因此这里拿到的直接就是业务数据。
 *
 * 字段映射说明：后端 VO 的命名已对齐前端模型
 * （`date` / `category` / `views` / `createdAt` / `updatedAt`），
 * 这里无需再做转换。
 */

/* ------------------------------ 类型 ------------------------------ */

export interface PostPayload {
  title: string
  date: string
  category: string
  content: string
  summary?: string
  status?: ContentStatus
  views?: number
}

export interface MomentPayload {
  date: string
  content: string
  favors?: number
  location?: string
  status?: ContentStatus
}

export interface PostQuery {
  keyword?: string
  category?: string
  status?: ContentStatus | ''
  page?: number
  pageSize?: number
}

export interface MomentQuery {
  keyword?: string
  status?: ContentStatus | ''
  page?: number
  pageSize?: number
}

/** 分类新增 / 修改的提交体 */
export interface CategoryPayload {
  /** 展示名称 */
  name: string
  /** 分类标识，对应 /blog/:slug */
  slug: string
  /** 排序值，越小越靠前；不传则后端自动排到末尾 */
  sortOrder?: number
}

/* ------------------------------ 文章 ------------------------------ */

export const postApi = {
  /** 分页查询 */
  list(query: PostQuery = {}): Promise<PageResult<Post>> {
    const { keyword = '', category = '', status = '', page = 1, pageSize = 10 } = query
    return http.get<PageResult<Post>>('/article/page', {
      params: {
        page,
        pageSize,
        // 空串会被后端当成有效筛选值，这里统一省略
        keyword: keyword || undefined,
        category: category || undefined,
        status: status || undefined,
      },
    })
  },

  /** 全量列表（展示端时间轴用） */
  all(params: { category?: string; status?: ContentStatus } = {}): Promise<Post[]> {
    return http.get<Post[]>('/article/all', {
      params: {
        category: params.category && params.category !== 'all' ? params.category : undefined,
        status: params.status,
      },
    })
  },

  /** 单条详情（编辑页回填用） */
  get(id: number): Promise<Post> {
    return http.get<Post>(`/article/${id}`)
  },

  create(payload: PostPayload): Promise<number> {
    return http.post<number>('/article', payload)
  },

  update(id: number, payload: PostPayload): Promise<void> {
    return http.put<void>(`/article/${id}`, payload)
  },

  remove(id: number): Promise<void> {
    return http.del<void>(`/article/${id}`)
  },
}

/* ------------------------------ 动态 ------------------------------ */

export const momentApi = {
  list(query: MomentQuery = {}): Promise<PageResult<Moment>> {
    const { keyword = '', status = '', page = 1, pageSize = 10 } = query
    return http.get<PageResult<Moment>>('/moment/page', {
      params: {
        page,
        pageSize,
        keyword: keyword || undefined,
        status: status || undefined,
      },
    })
  },

  /** 全量列表（展示端朋友圈用） */
  all(): Promise<Moment[]> {
    return http.get<Moment[]>('/moment/all')
  },

  create(payload: MomentPayload): Promise<number> {
    return http.post<number>('/moment', payload)
  },

  update(id: number, payload: MomentPayload): Promise<void> {
    return http.put<void>(`/moment/${id}`, payload)
  },

  remove(id: number): Promise<void> {
    return http.del<void>(`/moment/${id}`)
  },
}

/* ------------------------------ 分类 ------------------------------ */

export const categoryApi = {
  /**
   * 带内容数量的分类列表（来自后端统计）。
   *
   * 顺带把结果同步到共享层的运行时注册表，供同步的 `getCategoryName()` 解析分类名。
   */
  async list(): Promise<Category[]> {
    const list = await http.get<Category[]>('/category/list')
    registerCategories(list)
    return list
  },

  /** 新增分类，返回新分类主键 */
  create(payload: CategoryPayload): Promise<number> {
    return http.post<number>('/category', payload)
  },

  /** 修改分类 */
  update(id: number, payload: CategoryPayload): Promise<void> {
    return http.put<void>(`/category/${id}`, payload)
  },

  /** 删除分类（分类下有文章时后端会拒绝） */
  remove(id: number): Promise<void> {
    return http.del<void>(`/category/${id}`)
  },

  /**
   * 全部分类（含「全部」伪分类）。
   *
   * 这是展示端分类标签的完整清单，属于站点配置而非业务数据，仍取自共享常量。
   */
  all(): Category[] {
    return CATEGORIES
  },

  /** 真实分类（不含「全部」伪分类），取自后端 */
  real(): Promise<Category[]> {
    return this.list()
  },
}

/* ------------------------------ 仪表盘 ------------------------------ */

export const dashboardApi = {
  stats(): Promise<DashboardStat> {
    return http.get<DashboardStat>('/dashboard/stats')
  },
}

/* ------------------------------ 鉴权 ------------------------------ */

/** 后端登录响应（share-blog-server 的 LoginResponse） */
interface LoginResult {
  tokenName: string
  tokenValue: string
  userId: number
  username: string
  nickname: string
  role: string
}

export const authApi = {
  /**
   * 登录。成功后返回前端统一的 `AdminUser`（含 token）。
   * token 的持久化由调用方（后台 auth store）负责。
   */
  async login(username: string, password: string): Promise<AdminUser> {
    const result = await http.post<LoginResult>('/auth/login', { username, password })
    return {
      id: result.userId,
      username: result.username,
      nickname: result.nickname ?? result.username,
      role: result.role === 'admin' ? 'admin' : 'editor',
      token: result.tokenValue,
    }
  },

  /** 当前登录用户信息 */
  me(): Promise<AdminUser> {
    return http.get<AdminUser>('/auth/me')
  },

  /** 登出 */
  logout(): Promise<void> {
    return http.post<void>('/auth/logout')
  },
}
