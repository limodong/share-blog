/** 侧边栏导航项 */
export interface NavItem {
  /** 路由路径 */
  path: string
  /** 展示文案 */
  label: string
  /** 图标名（对应 AppIcon 的 name） */
  icon: IconName
  /** 移动端底部导航展示文案（若不填则用 label） */
  shortLabel?: string
}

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
}

/** 博客分类 */
export interface Category {
  /** slug，对应路由 /blog/:slug */
  slug: string
  /** 展示名称 */
  name: string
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
  /** 外链地址 */
  link: string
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
