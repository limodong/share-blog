import type {
  AdminUser,
  Category,
  ContentStatus,
  DashboardStat,
  Moment,
  PageResult,
  Post,
} from '../types'
import { CATEGORIES, REAL_CATEGORIES } from '../constants'
import { moments as seedMoments } from '../data/moments'
import { posts as seedPosts } from '../data/posts'
import { clone, nextId, paginate, sortByDateDesc } from '../utils'

/**
 * 本地数据层（mock 后端）。
 *
 * 目前项目没有真实服务端，这里用 localStorage 模拟持久化，
 * 让管理后台的增删改查可以完整跑通。后续接入真实接口时，
 * 只需把各方法内部替换为 request(...) 调用，函数签名保持不变。
 */

const STORAGE_KEY = 'blog_admin_db_v1'

interface DbShape {
  posts: Post[]
  moments: Moment[]
}

export interface PostPayload {
  title: string
  date: string
  category: string
  /** 引用链接（选填） */
  link?: string
  /** 文章正文，富文本 HTML（选填） */
  content?: string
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

function createSeed(): DbShape {
  return {
    posts: clone(seedPosts).map((item) => ({ ...item, status: item.status ?? 'published' })),
    moments: clone(seedMoments).map((item) => ({ ...item, status: item.status ?? 'published' })),
  }
}

function load(): DbShape {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as DbShape
  } catch {
    /* 忽略解析失败，回退到种子数据 */
  }
  const seed = createSeed()
  persist(seed)
  return seed
}

function persist(db: DbShape): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
  } catch {
    /* 存储不可用时静默降级为内存态 */
  }
}

/** 模拟网络延迟 */
function delay<T>(data: T, ms = 180): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms))
}

function now(): string {
  const d = new Date()
  const p = (n: number) => (n < 10 ? `0${n}` : String(n))
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

/* ------------------------------ 文章 ------------------------------ */

export const postApi = {
  /** 分页查询 */
  async list(query: PostQuery = {}): Promise<PageResult<Post>> {
    const { keyword = '', category = '', status = '', page = 1, pageSize = 10 } = query
    const db = load()

    const filtered = sortByDateDesc(db.posts).filter((item) => {
      const kw = keyword.toLowerCase()
      const matchKeyword =
        !keyword ||
        item.title.toLowerCase().includes(kw) ||
        (item.link ?? '').toLowerCase().includes(kw) ||
        (item.summary ?? '').toLowerCase().includes(kw)
      const matchCategory = !category || item.category === category
      const matchStatus = !status || item.status === status
      return matchKeyword && matchCategory && matchStatus
    })

    return delay(paginate(filtered, page, pageSize))
  },

  /** 全量列表（展示端 / 导出用） */
  async all(): Promise<Post[]> {
    return delay(sortByDateDesc(load().posts))
  },

  /** 单条详情（编辑页回填用） */
  async get(id: number): Promise<Post> {
    const db = load()
    const found = db.posts.find((item) => item.id === id)
    if (!found) throw new Error(`文章不存在：${id}`)
    return delay(found)
  },

  async create(payload: PostPayload): Promise<Post> {
    const db = load()
    const post: Post = {
      ...payload,
      id: nextId(db.posts),
      status: payload.status ?? 'published',
      views: payload.views ?? 0,
      createdAt: now(),
      updatedAt: now(),
    }
    db.posts.push(post)
    persist(db)
    return delay(post)
  },

  async update(id: number, payload: Partial<PostPayload>): Promise<Post> {
    const db = load()
    const index = db.posts.findIndex((item) => item.id === id)
    if (index === -1) throw new Error(`文章不存在：${id}`)
    const next = { ...db.posts[index], ...payload, updatedAt: now() }
    db.posts[index] = next
    persist(db)
    return delay(next)
  },

  async remove(id: number): Promise<void> {
    const db = load()
    db.posts = db.posts.filter((item) => item.id !== id)
    persist(db)
    await delay(null)
  },
}

/* ------------------------------ 动态 ------------------------------ */

export interface MomentQuery {
  keyword?: string
  page?: number
  pageSize?: number
}

export const momentApi = {
  async list(query: MomentQuery = {}): Promise<PageResult<Moment>> {
    const { keyword = '', page = 1, pageSize = 10 } = query
    const db = load()
    const filtered = sortByDateDesc(db.moments).filter(
      (item) => !keyword || item.content.includes(keyword),
    )
    return delay(paginate(filtered, page, pageSize))
  },

  async all(): Promise<Moment[]> {
    return delay(sortByDateDesc(load().moments))
  },

  async create(payload: MomentPayload): Promise<Moment> {
    const db = load()
    const moment: Moment = {
      ...payload,
      id: nextId(db.moments),
      favors: payload.favors ?? 0,
      status: payload.status ?? 'published',
      createdAt: now(),
      updatedAt: now(),
    }
    db.moments.push(moment)
    persist(db)
    return delay(moment)
  },

  async update(id: number, payload: Partial<MomentPayload>): Promise<Moment> {
    const db = load()
    const index = db.moments.findIndex((item) => item.id === id)
    if (index === -1) throw new Error(`动态不存在：${id}`)
    const next = { ...db.moments[index], ...payload, updatedAt: now() }
    db.moments[index] = next
    persist(db)
    return delay(next)
  },

  async remove(id: number): Promise<void> {
    const db = load()
    db.moments = db.moments.filter((item) => item.id !== id)
    persist(db)
    await delay(null)
  },
}

/* ------------------------------ 分类 ------------------------------ */

export const categoryApi = {
  /** 带内容数量的分类列表 */
  async list(): Promise<Category[]> {
    const db = load()
    const list = REAL_CATEGORIES.map((item) => ({
      ...item,
      count: db.posts.filter((post) => post.category === item.slug).length,
    }))
    return delay(list)
  },

  /** 全部分类（含「全部」伪分类） */
  all(): Category[] {
    return CATEGORIES
  },
}

/* ------------------------------ 仪表盘 ------------------------------ */

export const dashboardApi = {
  async stats(): Promise<DashboardStat> {
    const db = load()
    return delay({
      posts: db.posts.length,
      moments: db.moments.length,
      categories: REAL_CATEGORIES.length,
      views: db.posts.reduce((sum, item) => sum + (item.views ?? 0), 0),
    })
  },
}

/* ------------------------------ 鉴权（演示用） ------------------------------ */

const DEMO_ACCOUNT = { username: 'admin', password: 'admin123' }

export const authApi = {
  /** 演示登录：admin / admin123 */
  async login(username: string, password: string): Promise<AdminUser> {
    if (username !== DEMO_ACCOUNT.username || password !== DEMO_ACCOUNT.password) {
      throw new Error('用户名或密码错误')
    }
    const user: AdminUser = {
      id: 1,
      username: 'admin',
      nickname: '李末动',
      role: 'admin',
      token: `mock-token-${Date.now().toString(36)}`,
    }
    return delay(user)
  },
}

/** 重置本地数据为种子数据 */
export function resetDatabase(): void {
  persist(createSeed())
}
