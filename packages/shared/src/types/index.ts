/**
 * 博客领域模型 —— 展示端（apps/web）与管理后台（apps/admin）共用。
 */

/** 图标名（对应展示端 AppIcon 的 name） */
export type IconName =
  | 'home'
  | 'order'
  | 'vip'
  | 'life'
  | 'translate'
  | 'people'
  | 'heart'
  | 'favor'
  | 'location'
  | 'link'
  | 'arrow'
  | 'sun'
  | 'moon'
  | 'search'
  | 'video'

/** 侧边栏导航项 */
export interface NavItem {
  /** 路由路径 */
  path: string
  /** 展示文案 */
  label: string
  /** 图标名 */
  icon: IconName
  /** 移动端底部导航展示文案（若不填则用 label） */
  shortLabel?: string
}

/** 内容发布状态 */
export type ContentStatus = 'published' | 'draft'

/** 图片附件 */
export interface MediaItem {
  /** 图片地址 */
  src: string
  /** 无障碍描述 */
  alt: string
}

/** 朋友圈动态 */
export interface Moment {
  id: number
  /** 发布时间，格式 YYYY-MM-DD */
  date: string
  /** 正文，支持 **加粗** 与 [文本](链接) 两种轻量标记 */
  content: string
  /** 配图 */
  images?: MediaItem[]
  /** 点赞数 */
  favors: number
  /** 定位（可选） */
  location?: string
  /** 发布状态，缺省视为已发布 */
  status?: ContentStatus
  createdAt?: string
  updatedAt?: string
}

/** 博客分类 */
export interface Category {
  /** slug，对应路由 /blog/:slug */
  slug: string
  /** 展示名称 */
  name: string
  /** 该分类下的内容数量（统计用，可由接口回填） */
  count?: number
}

/** 博客文章 */
export interface Post {
  id: number
  /** 文章标题 */
  title: string
  /** 发布日期 YYYY-MM-DD */
  date: string
  /** 所属分类 slug */
  category: string
  /**
   * 引用链接（可选）
   * 转载 / 引用来源地址；原创文章可留空。
   */
  link?: string
  /**
   * 文章正文（可选）
   * 由后台富文本编辑器产出的 HTML 片段，原创文章正文。
   */
  content?: string
  /** 摘要（后台维护用） */
  summary?: string
  /** 发布状态，缺省视为已发布 */
  status?: ContentStatus
  /** 阅读量（后台统计用） */
  views?: number
  createdAt?: string
  updatedAt?: string
}

/** 按年份分组的文章 */
export interface PostGroup {
  year: string
  posts: Post[]
}

/** 左侧边栏的平台成就 */
export interface PlatformStat {
  label: string
  link?: string
  icon: IconName
}

/** 统一响应结构 */
export interface ApiResponse<T> {
  code: number
  message: string
  data: T
}

/** 分页结果 */
export interface PageResult<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}

/** 后台登录用户 */
export interface AdminUser {
  id: number
  username: string
  nickname: string
  avatar?: string
  role: 'admin' | 'editor'
  token?: string
}

/** 后台仪表盘统计 */
export interface DashboardStat {
  posts: number
  moments: number
  categories: number
  views: number
}
